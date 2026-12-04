export const ROLE = {
  ADMIN: "admin",
  ANALYST: "analyst",
  USER: "user",
};

export const DEMO_MODE = import.meta.env.DEV && import.meta.env.MODE === "demo";
export const STORAGE_KEY = DEMO_MODE ? "intelsoc-preview-auth" : "intelsoc-auth";

export const ROLE_LABELS = {
  [ROLE.ADMIN]: "ADMIN",
  [ROLE.ANALYST]: "ANALYST",
  [ROLE.USER]: "USER",
};

export function getStoredSession() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return null;

  try {
    const parsed = JSON.parse(raw);
    if (!parsed?.token || !parsed?.user) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function persistSession(session) {
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify({
      token: session.token,
      user: {
        id: session.user.id,
        name: session.user.name,
        email: session.user.email,
        role: session.user.role,
      },
    })
  );
}

export function clearSession() {
  localStorage.removeItem(STORAGE_KEY);
}

export function getAuthToken() {
  return getStoredSession()?.token || null;
}