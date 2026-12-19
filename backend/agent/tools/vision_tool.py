import json
import os
import boto3
from strands import tool

REGION = os.getenv("AWS_REGION", "ap-south-1")
VISION_MODEL_ID = os.getenv("BEDROCK_VISION_MODEL_ID", "apac.amazon.nova-pro-v1:0")
s3 = boto3.client("s3", region_name=REGION)
bedrock = boto3.client("bedrock-runtime", region_name=REGION)


@tool
def ground_cue_with_vision(bucket: str, cue_json: str) -> str:
    """Send cue keyframes + spoken phrase to Amazon Bedrock multimodal model to estimate amounts/visuals."""
    cue = json.loads(cue_json)
    content_blocks: list[dict] = []

    for key in cue.get("frame_s3_keys", []):
        img_bytes = s3.get_object(Bucket=bucket, Key=key)["Body"].read()
        content_blocks.append({
            "image": {
                "format": "jpeg",
                "source": {"bytes": img_bytes},
            }
        })

    prompt = (
        f"You are analyzing a home-cooking video cue.\n"
        f"Cue type: {cue['cue_type']}\n"
        f"Timestamp window: {cue['start_sec']}s to {cue['end_sec']}s\n"
        f"Spoken phrase: \"{cue['spoken_phrase']}\"\n\n"
        "Look at the frames and return ONLY valid JSON with keys:\n"
        '{"interpreted_value": "...", "visual_checkpoint": "...", "confidence_note": "..."}\n'
        "For quantity cues (like 'thoda sa'), estimate practical spoon/cup/hand equivalents from visible hand/spoon/pan scale. "
        "For visual_state cues, describe exact color, moisture, texture, or reduction cues a first-timer should look for."
    )
    content_blocks.append({"text": prompt})

    resp = bedrock.converse(
        modelId=VISION_MODEL_ID,
        messages=[{"role": "user", "content": content_blocks}],
        inferenceConfig={"temperature": 0.2, "maxTokens": 400},
    )

    raw_text = resp["output"]["message"]["content"][0]["text"].strip()
    cleaned = raw_text.removeprefix("```json").removeprefix("```").removesuffix("```").strip()
    parsed = json.loads(cleaned)
    parsed["cue_id"] = cue["cue_id"]
    parsed["timestamp_sec"] = round((cue["start_sec"] + cue["end_sec"]) / 2.0, 2)
    parsed["frame_s3_keys"] = cue.get("frame_s3_keys", [])
    return json.dumps(parsed)
