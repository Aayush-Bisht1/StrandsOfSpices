import React, { useEffect, useRef, useState } from "react";
import {
  Loader2,
  ArrowLeft,
  CheckCircle2,
  Play,
  Scale,
  Eye,
  Maximize2,
  AlertTriangle,
  Clock,
} from "lucide-react";
import { ROUTES, useRouter } from "../router/RouterContext";
import { apiClient } from "../api/client";

function formatSec(sec) {
  const total = Math.max(0, Math.floor(Number(sec || 0)));
  return `${String(Math.floor(total / 60)).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;
}

export default function RecipeDetailPage({ recipeId, recipes }) {
  const { navigate } = useRouter();
  const [data, setData] = useState(null);
  const [checked, setChecked] = useState({});
  const [lightboxUrl, setLightboxUrl] = useState("");
  const [processingStage, setProcessingStage] = useState(0);
  const videoRef = useRef(null);

  useEffect(() => {
    let active = true;
    let pollTimer = null;

    const load = async () => {
      try {
        const res = await apiClient.fetchRecipeDetail(recipeId, recipes);
        if (!active) return;
        setData(res);

        const status = res?.meta?.status;
        if (status === "PROCESSING" || status === "UPLOADING") {
          pollTimer = setTimeout(load, 5000);
        }
      } catch (e) {
        console.error(e);
      }
    };

    load();
    return () => {
      active = false;
      if (pollTimer) clearTimeout(pollTimer);
    };
  }, [recipeId, recipes]);

  const isProcessing =
    data?.meta?.status === "PROCESSING" || data?.meta?.status === "UPLOADING";
  const isFailed = data?.meta?.status === "FAILED";

  useEffect(() => {
    if (!isProcessing) {
      setProcessingStage(0);
      return;
    }
    const stepTimer = setInterval(() => {
      setProcessingStage((prev) => (prev < 3 ? prev + 1 : 3));
    }, 3500);
    return () => clearInterval(stepTimer);
  }, [isProcessing]);

  const jumpTo = (sec) => {
    if (!videoRef.current) return;
    videoRef.current.currentTime = Number(sec || 0);
    videoRef.current.play();
    videoRef.current.scrollIntoView({ behavior: "smooth", block: "nearest" });
  };

  if (!data) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-orange-600" />
      </div>
    );
  }

  const { meta, video_url, recipe } = data;
  const pipelineStages = [
    { label: "Transcribing Hinglish / English audio", sub: "Amazon Transcribe" },
    { label: "Flagging spoken 'andaaz' cues", sub: "Cue Parser Tool" },
    { label: "Extracting keyframes around cues", sub: "FFmpeg Frame Extractor" },
    { label: "Grounding quantities & visual checkpoints", sub: "Bedrock Nova Vision" },
  ];

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <button
        type="button"
        onClick={() => navigate(ROUTES.DASHBOARD)}
        className="mb-5 inline-flex items-center gap-1.5 text-sm font-semibold text-stone-600 transition hover:text-orange-600"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Dashboard
      </button>

      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="mb-2 flex flex-wrap items-center gap-2 text-xs font-semibold">
            <span
              className={`rounded-full px-2.5 py-0.5 ${
                meta.diet === "non-veg"
                  ? "bg-red-100 text-red-700"
                  : "bg-emerald-100 text-emerald-800"
              }`}
            >
              {meta.diet === "non-veg" ? "Non-Veg" : "Veg"}
            </span>
            <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-amber-900">
              {meta.meal_type || "Lunch"}
            </span>
            <span className="text-stone-500">
              by @{meta.author_username || "dadi_rasoi"}
            </span>
          </div>
          <h1
            className="text-3xl font-bold text-stone-900 sm:text-4xl"
            style={{ fontFamily: "'Fraunces', Georgia, serif" }}
          >
            {meta.title}
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-stone-600">{meta.description}</p>
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left column: Video / Cover + Ingredients */}
        <div className="space-y-6 lg:col-span-5">
          <div className="overflow-hidden rounded-2xl border border-stone-200 bg-stone-950 shadow-lg">
            {video_url ? (
              <video
                ref={videoRef}
                src={video_url}
                controls
                className="aspect-video w-full object-contain"
              />
            ) : (
              <div className="relative">
                <img
                  src={meta.thumbnail_url}
                  alt={meta.title}
                  className="aspect-video w-full object-cover"
                />
                <span className="absolute bottom-3 left-3 rounded-full bg-stone-950/75 px-3 py-1 text-xs font-semibold text-white backdrop-blur-sm">
                  {meta.duration || "02:30"} • Sample Cover
                </span>
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-stone-200/80 bg-white p-6 shadow-sm">
            <h2
              className="text-xl font-bold text-stone-900"
              style={{ fontFamily: "'Fraunces', Georgia, serif" }}
            >
              Ingredients
            </h2>

            {isProcessing ? (
              <div className="mt-4 flex items-center gap-2.5 rounded-xl bg-amber-50 p-3.5 text-xs font-medium text-amber-900">
                <Loader2 className="h-4 w-4 shrink-0 animate-spin text-orange-600" />
                <span>Extracting ingredients from your cooking video...</span>
              </div>
            ) : isFailed ? (
              <div className="mt-4 flex items-center gap-2.5 rounded-xl bg-red-50 p-3.5 text-xs font-medium text-red-700">
                <AlertTriangle className="h-4 w-4 shrink-0" />
                <span>Could not decode ingredients for this video.</span>
              </div>
            ) : (
              <ul className="mt-4 divide-y divide-stone-100">
                {(recipe?.ingredients || []).map((ing, i) => {
                  const isObj = ing && typeof ing === "object";
                  const label = isObj ? `${ing.qty} ${ing.unit} ${ing.item}` : String(ing);
                  return (
                    <li
                      key={i}
                      onClick={() => setChecked((prev) => ({ ...prev, [i]: !prev[i] }))}
                      className="flex cursor-pointer items-start gap-2.5 py-2.5 text-sm transition hover:text-orange-700"
                    >
                      <CheckCircle2
                        className={`mt-0.5 h-4 w-4 shrink-0 ${
                          checked[i] ? "text-emerald-600" : "text-stone-300"
                        }`}
                      />
                      <span className={checked[i] ? "text-stone-400 line-through" : "text-stone-800"}>
                        {label}
                      </span>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>

        {/* Right column: Live Processing Pipeline OR Steps + Grounded Visual Cues */}
        <div className="space-y-5 lg:col-span-7">
          {isProcessing ? (
            <section className="rounded-2xl border border-amber-200 bg-gradient-to-br from-amber-50 via-white to-orange-50/40 p-6 shadow-sm sm:p-8">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-orange-600 text-white shadow-sm">
                  <Loader2 className="h-5 w-5 animate-spin" />
                </div>
                <div>
                  <h3
                    className="text-xl font-bold text-stone-900"
                    style={{ fontFamily: "'Fraunces', Georgia, serif" }}
                  >
                    Decoding Your Recipe...
                  </h3>
                  <p className="text-xs text-stone-500">
                    Stay on this page — steps & ingredients will appear automatically.
                  </p>
                </div>
              </div>

              <div className="mt-6 space-y-3">
                {pipelineStages.map((st, idx) => {
                  const done = idx < processingStage;
                  const current = idx === processingStage;
                  return (
                    <div
                      key={st.label}
                      className={`flex items-center justify-between rounded-xl border px-4 py-3 transition ${
                        current
                          ? "border-orange-300 bg-white shadow-sm"
                          : done
                          ? "border-emerald-200 bg-emerald-50/60"
                          : "border-stone-200/70 bg-stone-50/50 opacity-60"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        {done ? (
                          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                        ) : current ? (
                          <Loader2 className="h-4 w-4 shrink-0 animate-spin text-orange-600" />
                        ) : (
                          <Clock className="h-4 w-4 shrink-0 text-stone-400" />
                        )}
                        <div>
                          <p className="text-sm font-semibold text-stone-900">{st.label}</p>
                          <p className="text-[11px] text-stone-500">{st.sub}</p>
                        </div>
                      </div>
                      <span className="text-[11px] font-semibold text-stone-500">
                        {done ? "Done" : current ? "Running" : "Queued"}
                      </span>
                    </div>
                  );
                })}
              </div>
            </section>
          ) : isFailed ? (
            <section className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center">
              <AlertTriangle className="mx-auto h-8 w-8 text-red-600" />
              <h3
                className="mt-2 text-lg font-bold text-red-900"
                style={{ fontFamily: "'Fraunces', Georgia, serif" }}
              >
                Processing Failed
              </h3>
              <p className="mt-1 text-xs text-red-700">
                Please check the worker logs or try uploading the video again.
              </p>
            </section>
          ) : (
            (recipe?.steps || []).map((step) => (
              <section
                key={step.step_number}
                className="rounded-2xl border border-stone-200/80 bg-white p-6 shadow-sm"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3
                    className="text-xl font-bold text-stone-900"
                    style={{ fontFamily: "'Fraunces', Georgia, serif" }}
                  >
                    Step {step.step_number}: {step.title}
                  </h3>
                  <button
                    type="button"
                    onClick={() => jumpTo(step.timestamp_sec)}
                    className="inline-flex items-center gap-1 rounded-full bg-stone-900 px-3 py-1 text-xs font-semibold text-white transition hover:bg-orange-600"
                  >
                    <Play className="h-3 w-3 fill-current" />
                    {formatSec(step.timestamp_sec)}
                  </button>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-stone-700">
                  {step.instruction}
                </p>

                {(step.cues_applied || []).map((cue) => (
                  <div
                    key={cue.cue_id}
                    onClick={() => jumpTo(cue.timestamp_sec)}
                    className="mt-4 cursor-pointer rounded-xl border border-amber-200 bg-amber-50/75 p-4 transition hover:border-orange-300"
                  >
                    {cue.andaaz_phrase && (
                      <p className="mb-2 text-xs font-bold text-orange-800">
                        Spoken &ldquo;Andaaz&rdquo; Phrase: &ldquo;{cue.andaaz_phrase}&rdquo;
                      </p>
                    )}
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div className="flex items-start gap-2">
                        <Scale className="mt-0.5 h-4 w-4 shrink-0 text-orange-600" />
                        <div>
                          <span className="text-[10px] font-bold uppercase tracking-wider text-orange-800">
                            Interpreted Measurement
                          </span>
                          <p className="text-xs font-semibold text-stone-900">
                            {cue.interpreted_value}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-start gap-2">
                        <Eye className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
                        <div>
                          <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800">
                            Visual Checkpoint
                          </span>
                          <p className="text-xs text-stone-800">{cue.visual_checkpoint}</p>
                        </div>
                      </div>
                    </div>
                    {cue.confidence_note && (
                      <p className="mt-2 text-[11px] font-medium text-stone-500">
                        {cue.confidence_note}
                      </p>
                    )}
                    {cue.frame_url && (
                      <div className="mt-3">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setLightboxUrl(cue.frame_url);
                          }}
                          className="group relative overflow-hidden rounded-lg border border-amber-200"
                        >
                          <img
                            src={cue.frame_url}
                            alt="Extracted keyframe"
                            className="h-28 w-48 object-cover transition group-hover:scale-105"
                          />
                          <div className="absolute bottom-1.5 right-1.5 flex h-6 w-6 items-center justify-center rounded-md bg-stone-950/70 text-white">
                            <Maximize2 className="h-3.5 w-3.5" />
                          </div>
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </section>
            ))
          )}
        </div>
      </div>

      {lightboxUrl && (
        <div
          onClick={() => setLightboxUrl("")}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
        >
          <img
            src={lightboxUrl}
            alt="Keyframe preview"
            className="max-h-[82vh] rounded-2xl shadow-2xl"
          />
        </div>
      )}
    </main>
  );
}