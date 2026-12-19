import React from "react";
import { Sparkles, Video, ArrowRight, ShieldCheck, Mic, Film, Cpu, FileJson } from "lucide-react";
import { ROUTES, useRouter } from "../router/RouterContext";
import { SEED_RECIPES } from "../data/seedRecipes";

export default function LandingPage() {
  const { navigate } = useRouter();

  const pipelineSteps = [
    { icon: Mic, label: "Amazon Transcribe", desc: "Captures Hinglish & regional voice instructions." },
    { icon: Sparkles, label: "Cue Detection", desc: "Flags vague phrases like 'thoda sa' or 'andaaz se'." },
    { icon: Film, label: "FFmpeg Frames", desc: "Extracts crisp keyframes around every spoken cue." },
    { icon: Cpu, label: "Bedrock Vision", desc: "Grounds pan color, oil separation & spoon volume." },
    { icon: FileJson, label: "Structured JSON", desc: "Outputs beginner-ready ingredients & timed steps." },
  ];

  return (
    <main className="mx-auto max-w-7xl space-y-20 px-4 py-10 sm:px-6 lg:px-8">
      {/* Section 1: Editorial Hero (NO Dashboard link on Landing Page) */}
      <section className="relative overflow-hidden rounded-3xl border border-amber-900/10 bg-gradient-to-br from-amber-50 via-orange-50/60 to-[#FDFBF7] p-8 shadow-sm sm:p-14">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-orange-200 bg-white/90 px-3.5 py-1 text-xs font-semibold text-orange-700 shadow-sm">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Every &ldquo;thoda sa&rdquo; has a visual measurement</span>
            </div>
            <h1
              className="mt-5 text-4xl font-bold leading-tight tracking-tight text-stone-900 sm:text-5xl lg:text-6xl"
              style={{ fontFamily: "'Fraunces', Georgia, serif" }}
            >
              Preserve Dadi&apos;s Kitchen Wisdom, Frame by Frame.
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-stone-600 sm:text-lg">
              Family cooks measure with instinct—not grams.{" "}
              <strong className="text-stone-900">StrandsOfSpices</strong> aligns spoken cooking
              commentary with video keyframes using AI vision so first-timers know exactly how much
              &ldquo;andaaz se&rdquo; looks in the pan.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => navigate(ROUTES.LOGIN)}
                className="inline-flex items-center gap-2 rounded-xl bg-orange-600 px-6 py-3.5 text-sm font-semibold text-white shadow-md shadow-orange-600/25 transition hover:bg-orange-700"
              >
                <Video className="h-4 w-4" />
                <span>Sign In / Get Started</span>
                <ArrowRight className="h-4 w-4" />
              </button>
              <span className="inline-flex items-center gap-1.5 px-2 text-xs font-medium text-stone-500">
                <ShieldCheck className="h-4 w-4 text-emerald-600" />
                Protected studio for verified cooks
              </span>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="overflow-hidden rounded-2xl border border-amber-900/10 bg-white p-3 shadow-xl shadow-orange-950/10">
              <img
                src="https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?auto=format&fit=crop&w=1000&q=80"
                alt="Traditional Indian curry cooked in kadhai"
                className="aspect-[4/3] w-full rounded-xl object-cover"
              />
              <div className="mt-3 flex items-center justify-between rounded-xl bg-amber-50/80 px-3.5 py-2.5">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-orange-700">
                    Grounded Visual Cue
                  </p>
                  <p className="text-xs font-semibold text-stone-900">
                    &ldquo;masala tel chhod de&rdquo; → Oil separates at pan rim
                  </p>
                </div>
                <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800">
                  93% Match
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: Multimodal AI Pipeline */}
      <section>
        <div className="max-w-2xl">
          <h2
            className="text-3xl font-bold text-stone-900 sm:text-4xl"
            style={{ fontFamily: "'Fraunces', Georgia, serif" }}
          >
            From Home Video to Structured Recipe
          </h2>
          <p className="mt-2 text-sm text-stone-600 sm:text-base">
            An event-driven AWS pipeline turns raw cooking clips into measurable, step-by-step guides.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {pipelineSteps.map((step, idx) => {
            const Icon = step.icon;
            return (
              <div
                key={step.label}
                className="relative flex flex-col rounded-2xl border border-stone-200/80 bg-white p-5 shadow-sm"
              >
                <span className="text-[11px] font-bold text-orange-600">0{idx + 1}</span>
                <div className="mt-2 flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-orange-600">
                  <Icon className="h-5 w-5" />
                </div>
                <h3
                  className="mt-4 text-base font-bold text-stone-900"
                  style={{ fontFamily: "'Fraunces', Georgia, serif" }}
                >
                  {step.label}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-stone-600">{step.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Section 3: Showcase Gallery (Display-only dummy decoded recipes) */}
      <section>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2
              className="text-3xl font-bold text-stone-900 sm:text-4xl"
              style={{ fontFamily: "'Fraunces', Georgia, serif" }}
            >
              Sample Decoded Family Recipes
            </h2>
            <p className="mt-1.5 text-sm text-stone-600">
              Sign in to access the full protected kitchen dashboard, upload videos, and inspect visual cues.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate(ROUTES.LOGIN)}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-orange-600 hover:underline"
          >
            <span>Sign in to unlock</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-7 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {SEED_RECIPES.map((recipe) => {
            const isNonVeg = recipe.diet === "non-veg";
            return (
              <article
                key={recipe.recipe_id}
                className="overflow-hidden rounded-2xl border border-stone-200/80 bg-white shadow-sm"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-stone-100">
                  <img
                    src={recipe.thumbnail_url}
                    alt={recipe.title}
                    className="h-full w-full object-cover"
                  />
                  <span className="absolute right-2.5 top-2.5 rounded-full bg-stone-950/75 px-2 py-0.5 text-[10px] font-semibold text-white backdrop-blur-sm">
                    {recipe.meal_type}
                  </span>
                </div>
                <div className="p-4">
                  <div className="mb-1.5 flex items-center gap-1.5 text-[11px] font-semibold">
                    <span
                      className={`rounded-full px-2 py-0.5 ${
                        isNonVeg ? "bg-red-100 text-red-700" : "bg-emerald-100 text-emerald-800"
                      }`}
                    >
                      {isNonVeg ? "Non-Veg" : "Veg"}
                    </span>
                    <span className="text-stone-400">•</span>
                    <span className="text-stone-500">{recipe.cue_count} cues</span>
                  </div>
                  <h3
                    className="line-clamp-1 text-base font-bold text-stone-900"
                    style={{ fontFamily: "'Fraunces', Georgia, serif" }}
                  >
                    {recipe.title}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-xs text-stone-600">{recipe.description}</p>
                  <p className="mt-3 text-xs font-semibold text-stone-500">
                    @{recipe.author_username}
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </main>
  );
}