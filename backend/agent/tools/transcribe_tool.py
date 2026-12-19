import json
import os
import time
import urllib.request
import boto3
from strands import tool

REGION = os.getenv("AWS_REGION", "ap-south-1")
transcribe = boto3.client("transcribe", region_name=REGION)
s3 = boto3.client("s3", region_name=REGION)


@tool
def transcribe_cooking_video(bucket: str, video_key: str, job_name: str) -> str:
    """Run Amazon Transcribe with Hinglish/Hindi/English detection and save transcript JSON to S3."""
    media_uri = f"s3://{bucket}/{video_key}"
    output_key = f"transcripts/{job_name}.json"

    transcribe.start_transcription_job(
        TranscriptionJobName=job_name,
        Media={"MediaFileUri": media_uri},
        IdentifyLanguage=True,
        LanguageOptions=["hi-IN", "en-IN"],
        OutputBucketName=bucket,
        OutputKey=output_key,
    )

    while True:
        resp = transcribe.get_transcription_job(TranscriptionJobName=job_name)
        status = resp["TranscriptionJob"]["TranscriptionJobStatus"]
        if status == "COMPLETED":
            break
        if status == "FAILED":
            reason = resp["TranscriptionJob"].get("FailureReason", "Unknown error")
            raise RuntimeError(f"Transcribe failed: {reason}")
        time.sleep(3)

    obj = s3.get_object(Bucket=bucket, Key=output_key)
    data = json.loads(obj["Body"].read().decode("utf-8"))

    words: list[dict] = []
    full_text_parts: list[str] = []

    for item in data.get("results", {}).get("items", []):
        alts = item.get("alternatives", [])
        if not alts:
            continue
        content = alts[0].get("content", "")
        if item.get("type") == "pronunciation":
            words.append({
                "word": content,
                "start_sec": float(item.get("start_time", 0.0)),
                "end_sec": float(item.get("end_time", 0.0)),
            })
            full_text_parts.append(content)
        elif item.get("type") == "punctuation" and full_text_parts:
            full_text_parts[-1] += content

    return json.dumps({
        "transcript_s3_key": output_key,
        "transcript_text": " ".join(full_text_parts),
        "words": words,
    })