import React, { useState } from "react";
import { X, Film, Image as ImageIcon, AlertCircle, Sparkles } from "lucide-react";
import { apiClient, HAS_LIVE_API } from "../api/client";

function formatSec(sec) {
  const total = Math.max(0, Math.floor(Number(sec || 0)));
  return `${String(Math.floor(total / 60)).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;
}

function formatScaledQty(qty, scale) {
  const val = Number(qty) * scale;
  if (!Number.isFinite(val)) return qty;
  return Number.isInteger(val) ? String(val) : val.toFixed(1).replace(/\.0$/, "");
}

export default function UploadModal({ isOpen, onClose, token, username, onUploaded }) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [diet, setDiet] = useState("veg");
  const [mealType, setMealType] = useState("Lunch");
  const [file, setFile] = useState(null);
  const [customThumb, setCustomThumb] = useState("");
  const [autoThumb, setAutoThumb] = useState("");
  const [aspectRatio, setAspectRatio] = useState("landscape");
  const [durationLabel, setDurationLabel] = useState("00:00");
  const [progress, setProgress] = useState(0);
  const [stage, setStage] = useState("idle");
  const [error, setError] = useState("");

  if (!isOpen) return null;

  const extractVideoMeta = (videoFile) => {
    const objectUrl = URL.createObjectURL(videoFile);
    const vid = document.createElement("video");
    vid.preload = "metadata";
    vid.muted = true;
    vid.playsInline = true;
    vid.src = objectUrl;

    vid.onloadedmetadata = () => {
      const isPortrait = vid.videoHeight > vid.videoWidth;
      setAspectRatio(isPortrait ? "portrait" : "landscape");
      const dur = Number(vid.duration || 0);
      setDurationLabel(formatSec(dur));
      // Jump to ~85% of the video where cooking videos typically show the finished dish
      vid.currentTime = dur > 4 ? Math.min(dur - 1.5, dur * 0.85) : Math.max(0.5, dur * 0.5);
    };

    vid.onseeked = () => {
      try {
        const canvas = document.createElement("canvas");
        canvas.width = vid.videoWidth || 640;
        canvas.height = vid.videoHeight || 360;
        const ctx = canvas.getContext("2d");
        if (ctx) {
          ctx.drawImage(vid, 0, 0, canvas.width, canvas.height);
          setAutoThumb(canvas.toDataURL("image/jpeg", 0.8));
        }
      } catch {
        // Ignore cross-origin canvas error
      } finally {
        URL.revokeObjectURL(objectUrl);
      }
    };
  };

  const handleFileChange = (e) => {
    const selected = e.target.files?.[0] || null;
    setFile(selected);
    setAutoThumb("");
    if (selected) extractVideoMeta(selected);
  };

  const handleThumbChange = (e) => {
    const img = e.target.files?.[0];
    if (!img) return;
    const reader = new FileReader();
    reader.onload = () => setCustomThumb(String(reader.result || ""));
    reader.readAsDataURL(img);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    setError("");

    const resolvedThumb =
      customThumb ||
      autoThumb ||
      "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=1200&q=80";

    if (!HAS_LIVE_API || !file) {
      const demoItem = {
        recipe_id: `demo-${Date.now()}`,
        title: title.trim(),
        description:
          description.trim() || "Freshly uploaded family recipe decoded by StrandsOfSpices AI.",
        author_username: username || "family_cook",
        status: "READY",
        diet,
        meal_type: mealType,
        aspect_ratio: aspectRatio,
        duration: durationLabel !== "00:00" ? durationLabel : aspectRatio === "portrait" ? "00:45" : "03:15",
        cue_count: 2,
        servings_base: 4,
        created_at: new Date().toISOString(),
        thumbnail_url: resolvedThumb,
        video_url: file ? URL.createObjectURL(file) : "",
        ingredients: [
          { qty: 2, unit: "cups", item: "primary ingredient" },
          { qty: 1.5, unit: "tbsp", item: "desi ghee or cooking oil" },
          { qty: 1, unit: "tsp", item: "aromatic house spice blend" },
        ],
        steps: [
          {
            step_number: 1,
            title: "Temper & build flavor base",
            instruction:
              "Warm the pan gently and follow the visual shimmer and aroma cues captured in the video.",
            timestamp_sec: 12,
            cues_applied: [
              {
                cue_id: `demo-c-${Date.now()}`,
                andaaz_phrase: "thoda sa ghee aur masale",
                interpreted_value: "~1.5 tbsp ghee, medium-low heat",
                visual_checkpoint: "Spices bloom gently without darkening.",
                confidence_note: "Demo preview extraction",
                timestamp_sec: 12,
                frame_url: resolvedThumb,
              },
            ],
          },
        ],
      };
      onUploaded(demoItem);
      setTitle("");
      setDescription("");
      setFile(null);
      setCustomThumb("");
      setAutoThumb("");
      setStage("idle");
      onClose();
      return;
    }

    try {
      setStage("uploading");
      setProgress(0);
      const thumbToUpload = customThumb || autoThumb;
      const { recipe_id, upload_url, thumbnail_upload_url } = await apiClient.getUploadUrl(
        {
          title: title.trim(),
          description: description.trim(),
          diet,
          meal_type: mealType,
          aspect_ratio: aspectRatio,
          duration: durationLabel !== "00:00" ? durationLabel : aspectRatio === "portrait" ? "00:45" : "03:15",
          content_type: file.type || "video/mp4",
          thumbnail_content_type: thumbToUpload ? "image/jpeg" : null,
        },
        token
      );
      await apiClient.uploadToS3(upload_url, file, setProgress);
      if (thumbnail_upload_url && thumbToUpload) {
        const thumbBlob = await fetch(thumbToUpload).then((r) => r.blob());
        await apiClient.uploadToS3(thumbnail_upload_url, thumbBlob);
      }
      setStage("queuing");
      await apiClient.triggerProcessing(recipe_id, token);
      onUploaded({
        recipe_id,
        title: title.trim(),
        description: description.trim() || "Decoding spoken cues & keyframes...",
        author_username: username || "family_cook",
        status: "PROCESSING",
        diet,
        meal_type: mealType,
        aspect_ratio: aspectRatio,
        duration: durationLabel,
        cue_count: 0,
        created_at: new Date().toISOString(),
        thumbnail_url: resolvedThumb,
      });
      setTitle("");
      setDescription("");
      setFile(null);
      setCustomThumb("");
      setAutoThumb("");
      setStage("idle");
      onClose();
    } catch (err) {
      setError(err.message || "Upload failed");
      setStage("error");
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/55 p-4 backdrop-blur-sm">
      <div className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-3xl border border-stone-200 bg-white p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2
              className="text-2xl font-bold text-stone-900"
              style={{ fontFamily: "'Fraunces', Georgia, serif" }}
            >
              Upload a Kitchen Video
            </h2>
            <p className="mt-0.5 text-sm text-stone-500">
              Auto-detects Shorts vs. horizontal video & extracts the best cover frame.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-1.5 text-stone-400 transition hover:bg-stone-100 hover:text-stone-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-stone-500">
              Dish Title
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Nani's Masala Chai or Paneer Bhurji"
              className="w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/15"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-stone-500">
              Description
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Tell beginners what makes this dish special..."
              className="w-full rounded-xl border border-stone-300 px-3.5 py-2 text-sm focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/15"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-stone-500">
                Diet
              </label>
              <select
                value={diet}
                onChange={(e) => setDiet(e.target.value)}
                className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2.5 text-sm focus:border-orange-500 focus:outline-none"
              >
                <option value="veg">Veg</option>
                <option value="non-veg">Non-Veg</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-stone-500">
                Meal Type
              </label>
              <select
                value={mealType}
                onChange={(e) => setMealType(e.target.value)}
                className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2.5 text-sm focus:border-orange-500 focus:outline-none"
              >
                <option value="Breakfast">Breakfast</option>
                <option value="Lunch">Lunch</option>
                <option value="Dinner">Dinner</option>
                <option value="Dessert">Dessert</option>
              </select>
            </div>
          </div>

          <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-amber-300 bg-amber-50/40 p-5 text-center transition hover:border-orange-500">
            <Film className="h-7 w-7 text-orange-600" />
            <span className="mt-2 text-sm font-semibold text-stone-800">
              {file ? file.name : "Choose cooking video (.mp4 / .mov)"}
            </span>
            <span className="mt-1 text-xs text-stone-500">
              {file
                ? `Detected: ${aspectRatio === "portrait" ? "Vertical Short (9:16)" : "Horizontal (16:9)"} • ${durationLabel}`
                : "Supports both horizontal recipes and vertical Shorts"}
            </span>
            <input type="file" accept="video/*" className="hidden" onChange={handleFileChange} />
          </label>

          <div className="flex items-center gap-3 rounded-xl border border-stone-200 bg-stone-50 p-3">
            <div className="h-14 w-20 shrink-0 overflow-hidden rounded-lg bg-stone-200">
              {customThumb || autoThumb ? (
                <img
                  src={customThumb || autoThumb}
                  alt="Thumbnail preview"
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-stone-400">
                  <ImageIcon className="h-5 w-5" />
                </div>
              )}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-stone-800">
                {customThumb
                  ? "Custom thumbnail selected"
                  : autoThumb
                  ? "Auto-captured best video frame"
                  : "Thumbnail (Optional)"}
              </p>
              <label className="mt-1 inline-block cursor-pointer text-xs font-semibold text-orange-600 hover:underline">
                Upload custom image
                <input type="file" accept="image/*" className="hidden" onChange={handleThumbChange} />
              </label>
            </div>
          </div>

          {(stage === "uploading" || stage === "queuing") && (
            <div className="rounded-xl bg-amber-50 p-3">
              <div className="flex justify-between text-xs font-semibold text-stone-700">
                <span>
                  {stage === "uploading"
                    ? "Uploading to Amazon S3..."
                    : "Queueing Strands multimodal pipeline..."}
                </span>
                <span>{progress}%</span>
              </div>
              <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-amber-200/70">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-amber-500 to-orange-600 transition-all"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          )}

          {error && (
            <div className="flex items-start gap-2 rounded-xl bg-red-50 p-3 text-xs text-red-700">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={stage === "uploading" || stage === "queuing"}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 py-3 text-sm font-semibold text-white shadow-md shadow-orange-600/20 transition hover:brightness-105 disabled:opacity-50"
          >
            <Sparkles className="h-4 w-4" />
            <span>
              {stage === "uploading" || stage === "queuing"
                ? "Processing Video..."
                : "Upload & Decode Andaaz Cues"}
            </span>
          </button>
        </form>
      </div>
    </div>
  );
}