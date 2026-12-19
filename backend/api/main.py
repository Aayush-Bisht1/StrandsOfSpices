from datetime import datetime, timezone
import json
import os
import uuid
import boto3
from botocore.config import Config
import httpx
import jwt
from fastapi import Depends, FastAPI, Header, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

REGION = os.getenv("AWS_REGION", "ap-south-1")
BUCKET = os.environ["S3_BUCKET"]
TABLE_NAME = os.environ["RECIPES_TABLE"]
QUEUE_URL = os.environ["SQS_QUEUE_URL"]
COGNITO_USER_POOL_ID = os.environ["COGNITO_USER_POOL_ID"]
COGNITO_APP_CLIENT_ID = os.environ["COGNITO_APP_CLIENT_ID"]

s3 = boto3.client(
    "s3",
    region_name=REGION,
    endpoint_url=f"https://s3.{REGION}.amazonaws.com",
    config=Config(signature_version="s3v4", s3={"addressing_style": "virtual"}),
)
sqs = boto3.client("sqs", region_name=REGION)
dynamodb = boto3.resource("dynamodb", region_name=REGION)
table = dynamodb.Table(TABLE_NAME)

app = FastAPI(title="Strands Of Spices API")
app.add_middleware(
    CORSMiddleware,
    allow_credentials=False,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

_JWKS_CACHE: dict | None = None


def verify_cognito_token(authorization: str = Header(...)) -> dict:
    global _JWKS_CACHE
    if not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Missing Bearer token")
    token = authorization.split(" ", 1)[1].strip()

    try:
        if _JWKS_CACHE is None:
            jwks_url = f"https://cognito-idp.{REGION}.amazonaws.com/{COGNITO_USER_POOL_ID}/.well-known/jwks.json"
            _JWKS_CACHE = httpx.get(jwks_url, timeout=10.0).json()

        header = jwt.get_unverified_header(token)
        key_data = next((k for k in _JWKS_CACHE["keys"] if k["kid"] == header.get("kid")), None)
        if not key_data:
            raise HTTPException(status_code=401, detail="Invalid token signing key")

        public_key = jwt.algorithms.RSAAlgorithm.from_jwk(json.dumps(key_data))
        claims = jwt.decode(
            token,
            public_key,
            algorithms=["RS256"],
            audience=COGNITO_APP_CLIENT_ID,
            issuer=f"https://cognito-idp.{REGION}.amazonaws.com/{COGNITO_USER_POOL_ID}",
        )
        return claims
    except HTTPException:
        raise
    except jwt.PyJWTError as exc:
        raise HTTPException(status_code=401, detail=f"Invalid JWT token: {exc}")

class UploadUrlRequest(BaseModel):
    title: str
    description: str = ""
    diet: str = "veg"
    meal_type: str = "Lunch"
    aspect_ratio: str = "landscape"
    duration: str = "02:30"
    content_type: str = "video/mp4"
    thumbnail_content_type: str | None = None


def presign_get(key: str | None, expires: int = 3600) -> str | None:
    if not key:
        return None
    return s3.generate_presigned_url(
        "get_object",
        Params={"Bucket": BUCKET, "Key": key},
        ExpiresIn=expires,
    )


@app.get("/recipes")
def list_recipes():
    items = table.scan().get("Items", [])
    for item in items:
        item["thumbnail_url"] = presign_get(item.get("thumbnail_s3_key"))
        if not item.get("author_username"):
            email = item.get("author_email", "")
            item["author_username"] = email.split("@")[0] if email else "family_cook"
        item["diet"] = (item.get("diet") or "veg").lower()
        item["meal_type"] = item.get("meal_type") or "Lunch"
        item["aspect_ratio"] = item.get("aspect_ratio") or "landscape"
        item["duration"] = item.get("duration") or "02:30"
    items.sort(key=lambda x: x.get("created_at", ""), reverse=True)
    return {"recipes": items}


@app.post("/recipes/upload-url")
def create_upload_url(req: UploadUrlRequest, user: dict = Depends(verify_cognito_token)):
    recipe_id = str(uuid.uuid4())
    video_key = f"videos/{recipe_id}/raw.mp4"
    now_iso = datetime.now(timezone.utc).isoformat()
    author_email = user.get("email", "")
    author_username = author_email.split("@")[0] if author_email else "family_cook"

    item = {
        "recipe_id": recipe_id,
        "title": req.title,
        "description": req.description,
        "diet": req.diet.lower() if req.diet else "veg",
        "meal_type": req.meal_type or "Lunch",
        "aspect_ratio": req.aspect_ratio or "landscape",
        "duration": req.duration or "02:30",
        "author_sub": user["sub"],
        "author_email": author_email,
        "author_username": author_username,
        "status": "UPLOADING",
        "video_s3_key": video_key,
        "cue_count": 0,
        "created_at": now_iso,
    }

    thumbnail_upload_url = None
    if req.thumbnail_content_type:
        thumb_key = f"frames/{recipe_id}/thumbnail.jpg"
        item["thumbnail_s3_key"] = thumb_key
        thumbnail_upload_url = s3.generate_presigned_url(
            "put_object",
            Params={"Bucket": BUCKET, "Key": thumb_key, "ContentType": req.thumbnail_content_type},
            ExpiresIn=900,
        )

    table.put_item(Item=item)

    upload_url = s3.generate_presigned_url(
        "put_object",
        Params={"Bucket": BUCKET, "Key": video_key, "ContentType": req.content_type},
        ExpiresIn=900,
    )
    return {
        "recipe_id": recipe_id,
        "upload_url": upload_url,
        "video_s3_key": video_key,
        "thumbnail_upload_url": thumbnail_upload_url,
    }


@app.post("/recipes/{recipe_id}/process")
def start_processing(recipe_id: str, user: dict = Depends(verify_cognito_token)):
    resp = table.get_item(Key={"recipe_id": recipe_id})
    item = resp.get("Item")
    if not item:
        raise HTTPException(status_code=404, detail="Recipe not found")

    table.update_item(
        Key={"recipe_id": recipe_id},
        UpdateExpression="SET #st = :proc",
        ExpressionAttributeNames={"#st": "status"},
        ExpressionAttributeValues={":proc": "PROCESSING"},
    )

    sqs.send_message(
        QueueUrl=QUEUE_URL,
        MessageBody=json.dumps({
            "recipe_id": recipe_id,
            "title": item["title"],
            "author_sub": user["sub"],
            "bucket": BUCKET,
            "video_key": item["video_s3_key"],
        }),
    )
    return {"recipe_id": recipe_id, "status": "PROCESSING"}


@app.get("/recipes/{recipe_id}")
def get_recipe_detail(recipe_id: str):
    item = table.get_item(Key={"recipe_id": recipe_id}).get("Item")
    if not item:
        raise HTTPException(status_code=404, detail="Recipe not found")

    if not item.get("author_username"):
        email = item.get("author_email", "")
        item["author_username"] = email.split("@")[0] if email else "family_cook"
    item["thumbnail_url"] = presign_get(item.get("thumbnail_s3_key"))
    item["diet"] = (item.get("diet") or "veg").lower()
    item["meal_type"] = item.get("meal_type") or "Lunch"
    item["aspect_ratio"] = item.get("aspect_ratio") or "landscape"
    item["duration"] = item.get("duration") or "02:30"

    response = {
        "meta": item,
        "video_url": presign_get(item.get("video_s3_key")),
        "recipe": None,
    }

    recipe_key = item.get("recipe_s3_key")
    if item.get("status") == "READY" and recipe_key:
        doc = json.loads(s3.get_object(Bucket=BUCKET, Key=recipe_key)["Body"].read().decode("utf-8"))
        for step in doc.get("steps", []):
            for cue in step.get("cues_applied", []):
                urls = [presign_get(k) for k in cue.get("frame_s3_keys", [])]
                cue["frame_urls"] = urls
                if urls and not cue.get("frame_url"):
                    cue["frame_url"] = urls[0]
        response["recipe"] = doc

    return response