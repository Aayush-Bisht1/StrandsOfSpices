import React from "react";
import { Flame, Search, Upload, UserCheck, LogOut, LogIn } from "lucide-react";
import { ROUTES, useRouter } from "../router/RouterContext"; 

export default function Navbar({
  isAuthenticated,
  username,
  onLogout,
  onOpenUpload,
  searchQuery,
  setSearchQuery,
}) {
  const { routeKey, navigate } = useRouter();

  return (
    <header className="sticky top-0 z-40 border-b border-amber-900/10 bg-[#FDFBF7]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={() => navigate(ROUTES.HOME)}
          className="group flex shrink-0 items-center gap-2.5 text-left focus:outline-none"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 text-white shadow-sm shadow-orange-600/25 transition-transform group-hover:scale-105">
            <Flame className="h-5 w-5" />
          </div>
          <div>
            <span
              className="text-xl font-bold tracking-tight text-stone-900"
              style={{ fontFamily: "'Fraunces', Georgia, serif" }}
            >
              Strands<span className="text-orange-600">Of</span>Spices
            </span>
            <p className="hidden text-[10px] font-semibold tracking-wider text-stone-500 sm:block">
              MULTIMODAL CULINARY MEMORY
            </p>
          </div>
        </button>

        {isAuthenticated && routeKey === "dashboard" && (
          <div className="relative hidden max-w-md flex-1 md:block">
            <Search className="pointer-events-none absolute left-3.5 top-2.5 h-4 w-4 text-stone-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search dishes, veg/non-veg, meal, @username..."
              className="w-full rounded-xl border border-stone-200 bg-white py-2 pl-10 pr-4 text-sm text-stone-900 shadow-sm transition placeholder:text-stone-400 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/15"
            />
          </div>
        )}

        <div className="flex items-center gap-2.5">
          {isAuthenticated ? (
            <>
              <button
                type="button"
                onClick={onOpenUpload}
                className="inline-flex items-center gap-2 rounded-xl bg-stone-900 px-3.5 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-orange-600"
              >
                <Upload className="h-4 w-4" />
                <span className="hidden sm:inline">Upload Video</span>
              </button>
              <div className="flex items-center gap-2 rounded-xl border border-stone-200 bg-white px-3 py-2 text-xs font-semibold text-stone-700 shadow-sm">
                <UserCheck className="h-4 w-4 text-emerald-600" />
                <span className="hidden sm:inline">@{username || "cook"}</span>
              </div>
              <button
                type="button"
                onClick={onLogout}
                title="Logout"
                className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 bg-white px-3 py-2 text-xs font-semibold text-stone-600 shadow-sm transition hover:border-red-200 hover:bg-red-50 hover:text-red-700"
              >
                <LogOut className="h-4 w-4" />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => navigate(ROUTES.LOGIN)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-stone-900 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-orange-600"
            >
              <LogIn className="h-4 w-4" />
              <span>Sign In / Sign Up</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}