import { SEED_RECIPES } from "../data/seedRecipes";

export const RUNTIME_ENV = {
  API_BASE: import.meta.env.VITE_API_BASE_URL || "",
  AWS_REGION: import.meta.env.VITE_AWS_REGION || "ap-south-1",
  COGNITO_CLIENT_ID: import.meta.env.VITE_COGNITO_APP_CLIENT_ID || "",
};

export const HAS_LIVE_API = Boolean(RUNTIME_ENV.API_BASE);
export const HAS_LIVE_COGNITO = Boolean(RUNTIME_ENV.COGNITO_CLIENT_ID);

async function cognitoRequest(target, payload) {
  const res = await fetch(`https://cognito-idp.${RUNTIME_ENV.AWS_REGION}.amazonaws.com/`, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-amz-json-1.1",
      "X-Amz-Target": `AWSCognitoIdentityProviderService.${target}`,
    },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.message || data.__type || `${target} failed`);
  }
  return data;
}

export const apiClient = {
  async cognitoSignIn(email, password) {
    if (!HAS_LIVE_COGNITO) {
      return `demo-jwt-${btoa(email || "guest").slice(0, 12)}`;
    }
    const data = await cognitoRequest("InitiateAuth", {
      AuthFlow: "USER_PASSWORD_AUTH",
      ClientId: RUNTIME_ENV.COGNITO_CLIENT_ID,
      AuthParameters: { USERNAME: email, PASSWORD: password },
    });
    return data.AuthenticationResult.IdToken;
  },

  async cognitoSignUp(email, password) {
    if (!HAS_LIVE_COGNITO) {
      return { UserSub: `demo-sub-${Date.now()}` };
    }
    return cognitoRequest("SignUp", {
      ClientId: RUNTIME_ENV.COGNITO_CLIENT_ID,
      Username: email,
      Password: password,
      UserAttributes: [{ Name: "email", Value: email }],
    });
  },

  async cognitoConfirmSignUp(email, code) {
    if (!HAS_LIVE_COGNITO) {
      return { confirmed: true };
    }
    return cognitoRequest("ConfirmSignUp", {
      ClientId: RUNTIME_ENV.COGNITO_CLIENT_ID,
      Username: email,
      ConfirmationCode: code.trim(),
    });
  },

  async fetchRecipes() {
    if (!HAS_LIVE_API) return SEED_RECIPES;
    const res = await fetch(`${RUNTIME_ENV.API_BASE}/recipes`);
    if (!res.ok) throw new Error("Failed to load recipes from API");
    const data = await res.json();
    return (data.recipes || []).map((r) => ({
      ...r,
      author_username:
        r.author_username || (r.author_email ? r.author_email.split("@")[0] : "family_cook"),
      diet: (r.diet || "veg").toLowerCase(),
      meal_type: r.meal_type || r.meal || "Lunch",
      aspect_ratio: r.aspect_ratio || "landscape",
      duration: r.duration || "02:30",
      thumbnail_url:
        r.thumbnail_url ||
        "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=1200&q=80",
    }));
  },

  async fetchRecipeDetail(recipeId, localRecipes = []) {
    const localMatch =
      localRecipes.find((r) => r.recipe_id === recipeId) ||
      SEED_RECIPES.find((r) => r.recipe_id === recipeId);

    if (!HAS_LIVE_API || String(recipeId).startsWith("seed-") || String(recipeId).startsWith("demo-")) {
      const found = localMatch || SEED_RECIPES[0];
      return { meta: found, video_url: found.video_url || "", recipe: found };
    }
    const res = await fetch(`${RUNTIME_ENV.API_BASE}/recipes/${encodeURIComponent(recipeId)}`);
    if (!res.ok) throw new Error("Failed to load recipe details");
    return res.json();
  },

  async getUploadUrl(payload, token) {
    const res = await fetch(`${RUNTIME_ENV.API_BASE}/recipes/upload-url`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.detail || "Could not initialize S3 presigned upload URL");
    }
    return res.json();
  },

  uploadToS3(uploadUrl, file, onProgress) {
    return new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhr.open("PUT", uploadUrl, true);
      xhr.setRequestHeader("Content-Type", file.type || "video/mp4");
      xhr.upload.onprogress = (evt) => {
        if (evt.lengthComputable && onProgress) {
          onProgress(Math.round((evt.loaded / evt.total) * 100));
        }
      };
      xhr.onload = () =>
        xhr.status >= 200 && xhr.status < 300
          ? resolve()
          : reject(new Error(`S3 upload failed (${xhr.status})`));
      xhr.onerror = () => reject(new Error("Network error during S3 upload"));
      xhr.send(file);
    });
  },

  async triggerProcessing(recipeId, token) {
    const res = await fetch(`${RUNTIME_ENV.API_BASE}/recipes/${encodeURIComponent(recipeId)}/process`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) throw new Error("Failed to queue Strands processing pipeline");
    return res.json();
  },
};