import React, { useMemo, useState } from "react";
import { Upload, Search, Utensils, Film, Layers } from "lucide-react";
import { useRouter } from "../router/RouterContext";
import RecipeCard from "../components/RecipeCard";

export default function DashboardPage({ recipes, searchQuery, setSearchQuery, onOpenUpload }) {
  const { navigate } = useRouter();
  const [activeFilter, setActiveFilter] = useState("All");
  const [formatFilter, setFormatFilter] = useState("All"); // "All" | "Full Videos" | "Shorts"

  const filterChips = ["All", "Veg", "Non-Veg", "Breakfast", "Lunch", "Dinner", "Dessert"];
  const formatChips = ["All", "Full Videos", "Shorts"];

  const filtered = useMemo(() => {
    const q = (searchQuery || "").trim().toLowerCase();
    return recipes.filter((r) => {
      const isVeg = String(r.diet || "veg").toLowerCase() === "veg";
      const isPortrait = r.aspect_ratio === "portrait";
      const matchChip =
        activeFilter === "All" ||
        (activeFilter === "Veg" && isVeg) ||
        (activeFilter === "Non-Veg" && !isVeg) ||
        String(r.meal_type || "").toLowerCase() === activeFilter.toLowerCase();

      const matchFormat =
        formatFilter === "All" ||
        (formatFilter === "Full Videos" && !isPortrait) ||
        (formatFilter === "Shorts" && isPortrait);

      const matchQuery =
        !q ||
        [r.title, r.description, r.diet, r.meal_type, r.author_username]
          .filter(Boolean)
          .some((val) => String(val).toLowerCase().includes(q));

      return matchChip && matchFormat && matchQuery;
    });
  }, [recipes, searchQuery, activeFilter, formatFilter]);

  const landscapeVideos = filtered.filter((r) => r.aspect_ratio !== "portrait");
  const verticalShorts = filtered.filter((r) => r.aspect_ratio === "portrait");

  return (
    <main className="mx-auto max-w-7xl space-y-10 px-4 py-8 sm:px-6 lg:px-8">
      {/* Header + Mobile Search */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1
            className="text-3xl font-bold text-stone-900 sm:text-4xl"
            style={{ fontFamily: "'Fraunces', Georgia, serif" }}
          >
            Kitchen Dashboard
          </h1>
          <p className="mt-1 text-sm text-stone-500">
            Browse decoded family videos and vertical Shorts, or upload a new recipe.
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenUpload}
          className="inline-flex items-center gap-2 rounded-xl bg-orange-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-orange-600/20 transition hover:bg-orange-700"
        >
          <Upload className="h-4 w-4" />
          <span>Upload Video</span>
        </button>
      </div>

      {/* Mobile Search Input */}
      <div className="relative md:hidden">
        <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-stone-400" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search dishes, veg/non-veg, @username..."
          className="w-full rounded-xl border border-stone-200 bg-white py-2.5 pl-10 pr-4 text-sm shadow-sm focus:border-orange-500 focus:outline-none"
        />
      </div>

      {/* Filter Chips */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          {filterChips.map((chip) => {
            const active = activeFilter === chip;
            return (
              <button
                key={chip}
                type="button"
                onClick={() => setActiveFilter(chip)}
                className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                  active
                    ? "bg-stone-900 text-white shadow-sm"
                    : "border border-stone-200 bg-white text-stone-700 hover:border-orange-300"
                }`}
              >
                {chip}
              </button>
            );
          })}
        </div>

        {/* Format Filter: All / Full Videos / Shorts */}
        <div className="inline-flex w-fit items-center gap-1 rounded-full border border-stone-200 bg-white p-1 shadow-sm">
          {formatChips.map((fmt) => {
            const active = formatFilter === fmt;
            return (
              <button
                key={fmt}
                type="button"
                onClick={() => setFormatFilter(fmt)}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition ${
                  active
                    ? "bg-orange-600 text-white shadow-sm"
                    : "text-stone-600 hover:text-stone-900"
                }`}
              >
                {fmt === "Full Videos" && <Film className="h-3.5 w-3.5" />}
                {fmt === "Shorts" && <Layers className="h-3.5 w-3.5" />}
                <span>{fmt === "All" ? "All Formats" : fmt}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Empty State */}
      {filtered.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-stone-300 bg-white p-12 text-center">
          <Utensils className="mx-auto h-10 w-10 text-stone-300" />
          <h3
            className="mt-3 text-xl font-bold text-stone-800"
            style={{ fontFamily: "'Fraunces', Georgia, serif" }}
          >
            No matching recipes found
          </h3>
          <p className="mt-1 text-sm text-stone-500">
            Try clearing your search or switching category/format filters.
          </p>
        </div>
      ) : (
        <>
          {/* Shorts Shelf (9:16 Vertical Videos) */}
          {verticalShorts.length > 0 && (
            <section>
              <div className="mb-4 flex items-center gap-2">
                <Layers className="h-5 w-5 text-orange-600" />
                <h2
                  className="text-2xl font-bold text-stone-900"
                  style={{ fontFamily: "'Fraunces', Georgia, serif" }}
                >
                  Kitchen Shorts
                </h2>
                <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-900">
                  {verticalShorts.length}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
                {verticalShorts.map((r) => (
                  <RecipeCard
                    key={r.recipe_id}
                    recipe={r}
                    portrait
                    onSelect={(id) => navigate(`/recipe/${encodeURIComponent(id)}`)}
                  />
                ))}
              </div>
            </section>
          )}

          {/* Full Videos Grid (16:9 Landscape Videos) */}
          {landscapeVideos.length > 0 && (
            <section>
              <div className="mb-4 flex items-center gap-2">
                <Film className="h-5 w-5 text-orange-600" />
                <h2
                  className="text-2xl font-bold text-stone-900"
                  style={{ fontFamily: "'Fraunces', Georgia, serif" }}
                >
                  Full Recipe Videos
                </h2>
                <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-900">
                  {landscapeVideos.length}
                </span>
              </div>
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {landscapeVideos.map((r) => (
                  <RecipeCard
                    key={r.recipe_id}
                    recipe={r}
                    onSelect={(id) => navigate(`/recipe/${encodeURIComponent(id)}`)}
                  />
                ))}
              </div>
            </section>
          )}
        </>
      )}
    </main>
  );
}