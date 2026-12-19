import json
import os
import re
import boto3
from strands import Agent
from strands.models import BedrockModel
from agent.tools.transcribe_tool import transcribe_cooking_video
from agent.tools.cue_parser_tool import detect_ambiguous_cues
from agent.tools.frame_tool import extract_cue_frames
from agent.tools.vision_tool import ground_cue_with_vision

REGION = os.getenv("AWS_REGION", "ap-south-1")
AGENT_MODEL_ID = os.getenv("BEDROCK_AGENT_MODEL_ID", "apac.amazon.nova-pro-v1:0")
s3 = boto3.client("s3", region_name=REGION)


def run_recipe_pipeline(
    recipe_id: str,
    title: str,
    author_sub: str,
    bucket: str,
    video_key: str,
    description: str = "",
    diet: str = "veg",
    meal_type: str = "Lunch",
    aspect_ratio: str = "landscape",
    duration: str = "02:30",
    author_username: str = "family_cook",
) -> dict:
    job_name = f"andaaz-{recipe_id.replace('-', '')[:24]}"

    # Step 1: Transcribe via Amazon Transcribe
    tx_data = json.loads(
        transcribe_cooking_video(bucket=bucket, video_key=video_key, job_name=job_name)
    )
    words = tx_data.get("words", [])
    
    # Build a compact timestamped transcript (e.g., "[00:15] pyaaz daal kar ...")
    ts_lines: list[str] = []
    chunk: list[str] = []
    chunk_start = 0.0
    for w in words:
        if not chunk:
            chunk_start = float(w.get("start_sec", 0.0))
        chunk.append(w.get("word", ""))
        if len(chunk) >= 12 or float(w.get("end_sec", 0.0)) - chunk_start >= 8.0:
            mm, ss = divmod(int(chunk_start), 60)
            ts_lines.append(f"[{mm:02d}:{ss:02d} | {int(chunk_start)}s] {' '.join(chunk)}")
            chunk = []
    if chunk:
        mm, ss = divmod(int(chunk_start), 60)
        ts_lines.append(f"[{mm:02d}:{ss:02d} | {int(chunk_start)}s] {' '.join(chunk)}")
    timestamped_transcript = "\n".join(ts_lines) or tx_data.get("transcript_text", "")[:3500]

    # Step 2: Detect quantity & visual state cues deterministically
    cues = json.loads(detect_ambiguous_cues(words_json=json.dumps(words)))

    # Step 3: Extract video frames around detected cues
    frames_data = json.loads(
        extract_cue_frames(
            bucket=bucket,
            video_key=video_key,
            recipe_id=recipe_id,
            cues_json=json.dumps(cues),
        )
    )
    thumb_key = frames_data.get("thumbnail_s3_key", f"frames/{recipe_id}/thumbnail.jpg")
    cues_with_frames = frames_data.get("cues_with_frames", [])

    # Step 4: Ground up to 6 cues via Bedrock Vision (converse API)
    grounded_cues: list[dict] = []
    for cue in cues_with_frames[:6]:
        if cue.get("frame_s3_keys"):
            obs = json.loads(ground_cue_with_vision(bucket=bucket, cue_json=json.dumps(cue)))
            grounded_cues.append(obs)

    # Step 5: Synthesize beginner-friendly recipe with Strands Agent (no tools -> avoids Nova ToolUse error)
    model = BedrockModel(
        model_id=AGENT_MODEL_ID,
        region_name=REGION,
        streaming=False,
        max_tokens=4096,
        temperature=0.2,
    )
    agent = Agent(
        model=model,
        system_prompt=(
            "You convert home-cooking transcripts and visual cue observations into clear beginner recipes. "
            "Aim for 8 to 10 clear, detailed steps. "
            "Use the timestamps from the transcript ([MM:SS | Xs]) to set an accurate numeric `timestamp_sec` for EVERY step in chronological order. "
            "Only attach real cue objects provided in the input 'Grounded visual cues' list; do NOT invent fake frame_s3_keys. "
            "Respond ONLY with valid JSON matching this schema:\n"
            "{\n"
            '  "ingredients": ["string"],\n'
            '  "steps": [\n'
            "    {\n"
            '      "step_number": 1,\n'
            '      "title": "string",\n'
            '      "instruction": "string",\n'
            '      "timestamp_sec": 0.0,\n'
            '      "cues_applied": [\n'
            "        {\n"
            '          "cue_id": "string",\n'
            '          "interpreted_value": "string",\n'
            '          "visual_checkpoint": "string",\n'
            '          "confidence_note": "string",\n'
            '          "timestamp_sec": 0.0,\n'
            '          "frame_s3_keys": ["string"]\n'
            "        }\n"
            "      ]\n"
            "    }\n"
            "  ]\n"
            "}"
        ),
    )

    prompt = (
        f"Recipe title: {title}\n"
        f"Timestamped Transcript:\n{timestamped_transcript[:4500]}\n"
        f"Grounded visual cues: {json.dumps(grounded_cues)}\n"
        "Create clear, step-by-step instructions (8-10 steps) for a first-time cook. "
        "Make sure every step has the matching numeric `timestamp_sec` from the transcript and attach matching grounded cues to cues_applied."
    )
    raw_response = str(agent(prompt)).strip()
    cleaned = raw_response.removeprefix("```json").removeprefix("```").removesuffix("```").strip()
    try:
        structured = json.loads(cleaned)
    except json.JSONDecodeError:
        match = re.search(r"\{[\s\S]*\}", cleaned)
        if not match:
            raise
        structured = json.loads(match.group(0))

    recipe_doc = {
        "recipe_id": recipe_id,
        "title": title,
        "description": description,
        "author_sub": author_sub,
        "author_username": author_username,
        "diet": diet,
        "meal_type": meal_type,
        "aspect_ratio": aspect_ratio,
        "duration": duration,
        "servings_base": 4,
        "video_s3_key": video_key,
        "thumbnail_s3_key": thumb_key,
        "transcript_s3_key": tx_data.get("transcript_s3_key", f"transcripts/{job_name}.json"),
        "ingredients": structured.get("ingredients", []),
        "steps": structured.get("steps", []),
        "all_cues": cues_with_frames,
    }

    recipe_key = f"recipes/{recipe_id}/recipe.json"
    s3.put_object(
        Bucket=bucket,
        Key=recipe_key,
        Body=json.dumps(recipe_doc, indent=2).encode("utf-8"),
        ContentType="application/json",
    )

    return {
        "recipe_s3_key": recipe_key,
        "thumbnail_s3_key": thumb_key,
        "cue_count": len(cues_with_frames),
    }