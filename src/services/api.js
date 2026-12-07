const API_BASE = (import.meta.env.VITE_API_BASE_URL || "").replace(/\/$/, "");
const TOKEN_STORAGE_KEY = "portfolio_admin_token_v1";

const getStoredToken = () => {
  try {
    return typeof sessionStorage !== "undefined"
      ? sessionStorage.getItem(TOKEN_STORAGE_KEY) || ""
      : "";
  } catch {
    return "";
  }
};

const setStoredToken = (token) => {
  try {
    if (typeof sessionStorage !== "undefined" && token) {
      sessionStorage.setItem(TOKEN_STORAGE_KEY, token);
    }
  } catch {
    // Ignore storage restriction errors
  }
};

const clearStoredToken = () => {
  try {
    if (typeof sessionStorage !== "undefined") {
      sessionStorage.removeItem(TOKEN_STORAGE_KEY);
    }
  } catch {
    // Ignore storage restriction errors
  }
};

export const resolveAssetUrl = (url) => {
  if (!url) return "";
  if (url.startsWith("http://") || url.startsWith("https://") || url.startsWith("data:")) {
    return url;
  }
  if (url.startsWith("/uploads/") && API_BASE) {
    return `${API_BASE}${url}`;
  }
  return url;
};

export const getResumeDownloadUrl = () => `${API_BASE}/api/public/resume/download`;

export async function apiRequest(endpoint, options = {}) {
  const url = `${API_BASE}${endpoint}`;
  const isFormData = options.body instanceof FormData;
  const token = getStoredToken();
  const needsAuthHeader =
    Boolean(token) &&
    (endpoint.startsWith("/api/admin") ||
      endpoint.startsWith("/api/auth") ||
      endpoint.includes("preview=true"));

  const headers = {
    ...(isFormData ? {} : { "Content-Type": "application/json" }),
    ...(needsAuthHeader ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  let response;
  try {
    response = await fetch(url, {
      ...options,
      headers,
      credentials: "include",
      body:
        options.body && !isFormData && typeof options.body !== "string"
          ? JSON.stringify(options.body)
          : options.body,
    });
  } catch {
    throw new Error(
      "Unable to reach the server right now. Check your connection or backend status and try again."
    );
  }

  const contentType = response.headers.get("content-type") || "";
  const data = contentType.includes("application/json")
    ? await response.json()
    : { success: response.ok, message: await response.text() };

  if (response.status === 401 && !endpoint.startsWith("/api/auth/login")) {
    clearStoredToken();
  }

  if (!response.ok) {
    const error = new Error(data.message || `Request failed (${response.status})`);
    error.status = response.status;
    error.errors = data.errors || null;
    throw error;
  }

  return data;
}

export const publicApi = {
  getPortfolio: async (preview = false) => {
    if (!preview && !API_BASE && typeof window !== "undefined" && window.__PORTFOLIO_PREFETCH__) {
      const prefetchPromise = window.__PORTFOLIO_PREFETCH__;
      window.__PORTFOLIO_PREFETCH__ = null;
      const prefetched = await prefetchPromise;
      if (prefetched && prefetched.success && prefetched.data) {
        return prefetched;
      }
    }
    return apiRequest(`/api/public/portfolio${preview ? "?preview=true" : ""}`);
  },
  submitContact: (payload) =>
    apiRequest("/api/public/contact", { method: "POST", body: payload }),
};

export const authApi = {
  login: async (credentials) => {
    const res = await apiRequest("/api/auth/login", {
      method: "POST",
      body: credentials,
    });
    if (res?.data?.token) setStoredToken(res.data.token);
    return res;
  },
  logout: async () => {
    try {
      return await apiRequest("/api/auth/logout", { method: "POST" });
    } finally {
      clearStoredToken();
    }
  },
  me: () => apiRequest("/api/auth/me"),
  changePassword: async (payload) => {
    const res = await apiRequest("/api/auth/password", {
      method: "PUT",
      body: payload,
    });
    if (res?.data?.token) setStoredToken(res.data.token);
    return res;
  },
};

export const adminApi = {
  getDashboard: () => apiRequest("/api/admin/dashboard"),
  getProfile: () => apiRequest("/api/admin/profile"),
  updateProfile: (payload) =>
    apiRequest("/api/admin/profile", { method: "PUT", body: payload }),
  getSettings: () => apiRequest("/api/admin/settings"),
  updateSettings: (payload) =>
    apiRequest("/api/admin/settings", { method: "PUT", body: payload }),
  reorderSections: (sections) =>
    apiRequest("/api/admin/settings/sections/reorder", {
      method: "PUT",
      body: { sections },
    }),

  // Generic collection CRUD
  listResource: (resource, params = {}) => {
    const qs = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== "" && v !== "all") qs.set(k, String(v));
    });
    const query = qs.toString() ? `?${qs.toString()}` : "";
    return apiRequest(`/api/admin/${resource}${query}`);
  },
  createResource: (resource, payload) =>
    apiRequest(`/api/admin/${resource}`, { method: "POST", body: payload }),
  updateResource: (resource, id, payload) =>
    apiRequest(`/api/admin/${resource}/${id}`, { method: "PUT", body: payload }),
  deleteResource: (resource, id) =>
    apiRequest(`/api/admin/${resource}/${id}`, { method: "DELETE" }),
  toggleResourceStatus: (resource, id, status) =>
    apiRequest(`/api/admin/${resource}/${id}/status`, {
      method: "PATCH",
      body: status ? { status } : {},
    }),
  reorderResource: (resource, orderedIds) =>
    apiRequest(`/api/admin/${resource}/reorder`, {
      method: "PUT",
      body: { orderedIds },
    }),

  // Messages
  listMessages: (params = {}) => {
    const qs = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== "") qs.set(k, String(v));
    });
    const query = qs.toString() ? `?${qs.toString()}` : "";
    return apiRequest(`/api/admin/messages${query}`);
  },
  updateMessageStatus: (id, status) =>
    apiRequest(`/api/admin/messages/${id}/status`, {
      method: "PATCH",
      body: { status },
    }),
  deleteMessage: (id) =>
    apiRequest(`/api/admin/messages/${id}`, { method: "DELETE" }),

  // Uploads
  uploadImage: (file, replaceUrl = "") => {
    const formData = new FormData();
    formData.append("file", file);
    if (replaceUrl) formData.append("replaceUrl", replaceUrl);
    return apiRequest("/api/admin/uploads/image", {
      method: "POST",
      body: formData,
    });
  },
  uploadImages: (files) => {
    const formData = new FormData();
    Array.from(files).forEach((file) => formData.append("files", file));
    return apiRequest("/api/admin/uploads/images", {
      method: "POST",
      body: formData,
    });
  },
  uploadDocument: (file, replaceUrl = "") => {
    const formData = new FormData();
    formData.append("file", file);
    if (replaceUrl) formData.append("replaceUrl", replaceUrl);
    return apiRequest("/api/admin/uploads/document", {
      method: "POST",
      body: formData,
    });
  },
  uploadResume: (file) => {
    const formData = new FormData();
    formData.append("file", file);
    return apiRequest("/api/admin/uploads/resume", {
      method: "POST",
      body: formData,
    });
  },
  deleteResume: () =>
    apiRequest("/api/admin/uploads/resume", { method: "DELETE" }),
  deleteUploadedFile: (url) =>
    apiRequest("/api/admin/uploads/file", {
      method: "DELETE",
      body: { url },
    }),

  // Smart Resume Auto-Parser & Review Import
  parseResumeFile: (file) => {
    const formData = new FormData();
    formData.append("file", file);
    return apiRequest("/api/admin/resume-import/parse", {
      method: "POST",
      body: formData,
    });
  },
  parseResumeText: (rawText) =>
    apiRequest("/api/admin/resume-import/parse", {
      method: "POST",
      body: { rawText },
    }),
  applyResumeImport: (payload) =>
    apiRequest("/api/admin/resume-import/apply", {
      method: "POST",
      body: payload,
    }),
};
