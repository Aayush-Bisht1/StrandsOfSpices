import json
from strands import tool

QUANTITY_TRIGGERS = [
    "thoda", "thodi", "thoda sa", "mutthi", "chutki", "andaaz",
    "bas itna", "kuch", "chammach", "katori", "a little", "some", "handful"
]

VISUAL_TRIGGERS = [
    "rang", "color", "golden", "brown", "bhun", "sukh", "gaadha",
    "thick", "ghee", "chhod", "ubal", "boil", "shrink", "soft", "pighal"
]


@tool
def detect_ambiguous_cues(words_json: str, window_words: int = 8) -> str:
    """Scan timestamped words for imprecise amounts ('thoda sa') or visual cues ('rang/golden/ghee')."""
    words: list[dict] = json.loads(words_json)
    cues: list[dict] = []

    for idx, entry in enumerate(words):
        w = entry["word"].lower().strip(".,!?।")
        cue_type = None
        if any(tok in w for tok in QUANTITY_TRIGGERS):
            cue_type = "quantity"
        elif any(tok in w for tok in VISUAL_TRIGGERS):
            cue_type = "visual_state"

        if cue_type:
            left = max(0, idx - 3)
            right = min(len(words), idx + window_words)
            snippet = words[left:right]
            phrase = " ".join(item["word"] for item in snippet)
            start_sec = snippet[0]["start_sec"]
            end_sec = snippet[-1]["end_sec"]

            # Merge overlapping cues within 3 seconds
            if cues and (start_sec - cues[-1]["end_sec"]) < 3.0 and cues[-1]["cue_type"] == cue_type:
                cues[-1]["end_sec"] = max(cues[-1]["end_sec"], end_sec)
                cues[-1]["spoken_phrase"] = f"{cues[-1]['spoken_phrase']} ... {phrase}"
            else:
                cues.append({
                    "cue_id": f"cue_{len(cues) + 1}",
                    "cue_type": cue_type,
                    "spoken_phrase": phrase,
                    "start_sec": start_sec,
                    "end_sec": end_sec,
                })

    return json.dumps(cues)