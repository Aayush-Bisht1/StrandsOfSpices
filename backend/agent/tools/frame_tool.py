import json
import os
import subprocess
from pathlib import Path
import boto3
from strands import tool

REGION = os.getenv("AWS_REGION", "ap-south-1")
s3 = boto3.client("s3", region_name=REGION)


@tool
def extract_cue_frames(bucket: str, video_key: str, recipe_id: str, cues_json: str) -> str:
    """Download video from S3, extract frames around each cue window with ffmpeg, and upload to S3."""
    cues: list[dict] = json.loads(cues_json)
    work_dir = Path(f"/tmp/{recipe_id}")
    work_dir.mkdir(parents=True, exist_ok=True)

    local_video = work_dir / "raw.mp4"
    s3.download_file(bucket, video_key, str(local_video))

    # Extract a cover thumbnail at 5 seconds
    thumb_local = work_dir / "thumb.jpg"
    subprocess.run(
        ["ffmpeg", "-y", "-ss", "5.0", "-i", str(local_video), "-frames:v", "1", "-q:v", "3", str(thumb_local)],
        check=True,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )
    thumb_key = f"frames/{recipe_id}/thumbnail.jpg"
    s3.upload_file(str(thumb_local), bucket, thumb_key, ExtraArgs={"ContentType": "image/jpeg"})

    offsets = [-1.0, 0.0, 1.5]
    for cue in cues:
        anchor = (cue["start_sec"] + cue["end_sec"]) / 2.0
        uploaded_keys: list[str] = []
        for i, off in enumerate(offsets):
            ts = max(0.0, round(anchor + off, 2))
            out_file = work_dir / f"{cue['cue_id']}_f{i}.jpg"
            subprocess.run(
                ["ffmpeg", "-y", "-ss", f"{ts}", "-i", str(local_video), "-frames:v", "1", "-q:v", "2", str(out_file)],
                check=True,
                stdout=subprocess.DEVNULL,
                stderr=subprocess.DEVNULL,
            )
            key = f"frames/{recipe_id}/{cue['cue_id']}_f{i}.jpg"
            s3.upload_file(str(out_file), bucket, key, ExtraArgs={"ContentType": "image/jpeg"})
            uploaded_keys.append(key)
        cue["frame_s3_keys"] = uploaded_keys

    return json.dumps({"thumbnail_s3_key": thumb_key, "cues_with_frames": cues})