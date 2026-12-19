import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

export const ROUTES = {
  HOME: "/",
  LOGIN: "/login",
  DASHBOARD: "/dashboard",
  RECIPE: "/recipe/:id",
};

const RouterContext = createContext({
  pathname: ROUTES.HOME,
  routeKey: "home",
  params: {},
  navigate: () => {},
});

function matchRoute(pathname) {
  if (pathname === ROUTES.LOGIN || pathname.startsWith(`${ROUTES.LOGIN}/`)) {
    return { routeKey: "login", params: {} };
  }
  if (pathname === ROUTES.DASHBOARD || pathname.startsWith(`${ROUTES.DASHBOARD}/`)) {
    return { routeKey: "dashboard", params: {} };
  }
  if (pathname.startsWith("/recipe/")) {
    return {
      routeKey: "recipe",
      params: { id: decodeURIComponent(pathname.slice("/recipe/".length)) },
    };
  }
  return { routeKey: "home", params: {} };
}

export function RouterProvider({ children }) {
  const [pathname, setPathname] = useState(() => {
    if (typeof window === "undefined") return ROUTES.HOME;
    // Sandboxed blob: previews have UUID pathnames that shouldn't hijack app routing
    if (window.location.protocol === "blob:") return ROUTES.HOME;
    return window.location.pathname || ROUTES.HOME;
  });

  const navigate = useCallback((to, options = {}) => {
    if (typeof window !== "undefined" && window.location.protocol !== "blob:") {
      try {
        if (window.location.pathname !== to) {
          if (options.replace) window.history.replaceState({}, "", to);
          else window.history.pushState({}, "", to);
        }
      } catch {
        // Gracefully fall back to React state routing inside restricted sandboxes
      }
    }
    setPathname(to);
    if (typeof window !== "undefined") {
      try {
        window.scrollTo({ top: 0, behavior: "smooth" });
      } catch {
        // Ignore scroll issues
      }
    }
  }, []);

  useEffect(() => {
    if (typeof window === "undefined" || window.location.protocol === "blob:") return;
    const onPop = () => setPathname(window.location.pathname || ROUTES.HOME);
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  const { routeKey, params } = useMemo(() => matchRoute(pathname), [pathname]);
  const value = useMemo(
    () => ({ pathname, routeKey, params, navigate }),
    [pathname, routeKey, params, navigate]
  );

  return <RouterContext.Provider value={value}>{children}</RouterContext.Provider>;
}

export function useRouter() {
  return useContext(RouterContext);
}