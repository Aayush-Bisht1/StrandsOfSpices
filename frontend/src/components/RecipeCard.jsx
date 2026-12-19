import React from "react";
import { Sparkles, AlertTriangle, Loader2, Play, Clock } from "lucide-react";

export default function RecipeCard({ recipe, onSelect, portrait = false }) {
  const isReady = recipe.status === "READY";
  const isFailed = recipe.status === "FAILED";
  const isNonVeg = String(recipe.diet || "veg").toLowerCase() === "non-veg";

  return (
    <article
      onClick={() => onSelect(recipe.recipe_id)}
      className="group flex h-full cursor-pointer flex-col overflow-hidden rounded-2xl border border-stone-200/80 bg-white shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-orange-300 hover:shadow-xl hover:shadow-orange-950/5"
    >
      <div
        className={`relative w-full overflow-hidden bg-stone-100 ${
          portrait ? "aspect-[9/16]" : "aspect-video"
        }`}
      >
        <img
          src={recipe.thumbnail_url}
          alt={recipe.title}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
        />

        {/* Top-left Status / Cue Badge */}
        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          {isReady ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-950/80 px-2.5 py-1 text-[11px] font-semibold text-emerald-200 backdrop-blur-sm">
              <Sparkles className="h-3 w-3 text-amber-400" />
              {recipe.cue_count || 0} Cues
            </span>
          ) : isFailed ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-red-950/85 px-2.5 py-1 text-[11px] font-semibold text-red-200">
              <AlertTriangle className="h-3 w-3" /> Failed
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-950/80 px-2.5 py-1 text-[11px] font-semibold text-amber-200 backdrop-blur-sm">
              <Loader2 className="h-3 w-3 animate-spin" /> Decoding
            </span>
          )}
        </div>

        {/* Bottom-right Duration */}
        <span className="absolute bottom-2.5 right-2.5 rounded-md bg-stone-950/80 px-2 py-0.5 text-[11px] font-semibold text-white backdrop-blur-sm">
          {recipe.duration || "02:30"}
        </span>

        {/* Hover Play Overlay */}
        <div className="absolute inset-0 flex items-center justify-center bg-stone-950/0 transition group-hover:bg-stone-950/15">
          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-white/95 text-stone-900 opacity-0 shadow-lg transition-all group-hover:scale-105 group-hover:opacity-100">
            <Play className="ml-0.5 h-5 w-5 fill-current" />
          </div>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="mb-2 flex flex-wrap items-center gap-1.5 text-[11px] font-semibold">
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 ${
              isNonVeg ? "bg-red-100 text-red-700" : "bg-emerald-100 text-emerald-800"
            }`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${isNonVeg ? "bg-red-600" : "bg-emerald-600"}`}
            />
            {isNonVeg ? "Non-Veg" : "Veg"}
          </span>
          <span className="rounded-full bg-amber-100 px-2 py-0.5 text-amber-900">
            {recipe.meal_type || "Lunch"}
          </span>
        </div>

        <h3
          className="line-clamp-1 text-lg font-bold text-stone-900 transition-colors group-hover:text-orange-600"
          style={{ fontFamily: "'Fraunces', Georgia, serif" }}
        >
          {recipe.title}
        </h3>
        <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-stone-600">
          {recipe.description}
        </p>

        <div className="mt-auto flex items-center justify-between pt-3 text-xs text-stone-500">
          <span className="font-semibold text-stone-700">@{recipe.author_username || "dadi_rasoi"}</span>
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3.5 w-3.5" />
            {recipe.created_at ? new Date(recipe.created_at).toLocaleDateString() : "Today"}
          </span>
        </div>
      </div>
    </article>
  );
}