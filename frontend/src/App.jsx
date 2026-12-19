import React, { useCallback, useEffect, useState } from "react";
import { apiClient } from "./api/client";
import { SEED_RECIPES } from "./data/seedRecipes";
import { ROUTES, RouterProvider, useRouter } from "./router/RouterContext";
import ProtectedRoute from "./router/ProtectedRoute";
import Navbar from "./components/Navbar";
import UploadModal from "./components/UploadModal";
import LandingPage from "./pages/LandingPage";
import LoginPage from "./pages/LoginPage";
import DashboardPage from "./pages/DashboardPage";
import RecipeDetailPage from "./pages/RecipeDetailPage";

function AppShell() {
  const { routeKey, params, navigate } = useRouter();
  const [token, setToken] = useState(() => {
    try {
      return localStorage.getItem("sos_token") || "";
    } catch {
      return "";
    }
  });
  const [email, setEmail] = useState(() => {
    try {
      return localStorage.getItem("sos_email") || "";
    } catch {
      return "";
    }
  });
  const [recipes, setRecipes] = useState(SEED_RECIPES);
  const [searchQuery, setSearchQuery] = useState("");
  const [uploadOpen, setUploadOpen] = useState(false);

  const username = email ? email.split("@")[0] : "";

  const loadRecipes = useCallback(async () => {
    try {
      const list = await apiClient.fetchRecipes();
      if (list.length > 0) setRecipes(list);
    } catch {
      // Keep seed dishes if live API is offline
    }
  }, []);

  useEffect(() => {
    loadRecipes();
  }, [loadRecipes]);

  const handleAuthenticated = (newToken, userEmail) => {
    setToken(newToken);
    setEmail(userEmail);
    try {
      localStorage.setItem("sos_token", newToken);
      localStorage.setItem("sos_email", userEmail);
    } catch {
      // Ignore storage errors
    }
    navigate(ROUTES.DASHBOARD);
  };

  const handleLogout = () => {
    setToken("");
    setEmail("");
    try {
      localStorage.removeItem("sos_token");
      localStorage.removeItem("sos_email");
    } catch {
      // Ignore storage errors
    }
    navigate(ROUTES.HOME);
  };

  const renderPage = () => {
    switch (routeKey) {
      case "login":
        return <LoginPage onAuthenticated={handleAuthenticated} />;
      case "dashboard":
        return (
          <ProtectedRoute isAuthenticated={Boolean(token)}>
            <DashboardPage
              recipes={recipes}
              searchQuery={searchQuery}
              setSearchQuery={setSearchQuery}
              onOpenUpload={() => setUploadOpen(true)}
            />
          </ProtectedRoute>
        );
      case "recipe":
        return (
          <ProtectedRoute isAuthenticated={Boolean(token)}>
            <RecipeDetailPage recipeId={params.id} recipes={recipes} />
          </ProtectedRoute>
        );
      case "home":
      default:
        return <LandingPage />;
    }
  };

  return (
    <div
      className="min-h-screen bg-[#FDFBF7] text-stone-900"
      style={{ fontFamily: "'Plus Jakarta Sans', system-ui, -apple-system, sans-serif" }}
    >
      <Navbar
        isAuthenticated={Boolean(token)}
        username={username}
        onLogout={handleLogout}
        onOpenUpload={() => setUploadOpen(true)}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
      />
      {renderPage()}
      <UploadModal
        isOpen={uploadOpen}
        onClose={() => setUploadOpen(false)}
        token={token}
        username={username}
        onUploaded={(newRecipe) => {
          setRecipes((prev) => [newRecipe, ...prev]);
          navigate(`/recipe/${encodeURIComponent(newRecipe.recipe_id)}`);
        }}
      />
    </div>
  );
}

export default function App() {
  return (
    <RouterProvider>
      <AppShell />
    </RouterProvider>
  );
}