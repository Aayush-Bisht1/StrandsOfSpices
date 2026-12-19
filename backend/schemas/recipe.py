from typing import Literal, Union
from pydantic import BaseModel, Field

class IngredientItem(BaseModel):
    qty: float | int
    unit: str
    item: str


class FlaggedCue(BaseModel):
    cue_id: str
    cue_type: Literal["quantity", "visual_state"]
    spoken_phrase: str
    start_sec: float
    end_sec: float
    frame_s3_keys: list[str] = Field(default_factory=list)


class GroundedObservation(BaseModel):
    cue_id: str
    andaaz_phrase: str | None = None
    interpreted_value: str
    visual_checkpoint: str
    confidence_note: str
    timestamp_sec: float
    frame_s3_keys: list[str]
    frame_url: str | None = None


class RecipeStep(BaseModel):
    step_number: int
    title: str
    instruction: str
    timestamp_sec: float
    cues_applied: list[GroundedObservation] = Field(default_factory=list)


class RecipeDocument(BaseModel):
    recipe_id: str
    title: str
    description: str = ""
    author_sub: str
    author_username: str = "family_cook"
    diet: Literal["veg", "non-veg"] = "veg"
    meal_type: str = "Lunch"
    aspect_ratio: Literal["landscape", "portrait"] = "landscape"
    duration: str = "02:30"
    servings_base: int = 4
    video_s3_key: str
    thumbnail_s3_key: str
    transcript_s3_key: str
    ingredients: list[Union[str, IngredientItem]]
    steps: list[RecipeStep]
    all_cues: list[FlaggedCue]