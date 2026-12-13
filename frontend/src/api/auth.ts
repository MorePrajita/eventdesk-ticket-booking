import type { AuthUser } from "../types/api";

const API_BASE_URL =
  import.meta.env.VITE_API_URL?.replace(/\/$/, "") || "http://localhost:5000";

export interface AuthResponse {
  token: string;
  user: AuthUser;
}

async function parseJsonSafe(response: Response): Promise<unknown> {
  return response.json().catch(() => null);
}

export async function loginUser(
  email: string,
  password: string
): Promise<AuthResponse> {
  const response = await fetch(`${API_BASE_URL}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });

  const data = await parseJsonSafe(response);
  if (!response.ok) {
    const message =
      data && typeof data === "object" && "message" in data && typeof data.message === "string"
        ? data.message
        : "We couldn't sign you in. Check your email and password, then try again.";
    throw new Error(message);
  }

  return data as AuthResponse;
}

export async function registerUser(
  name: string,
  email: string,
  password: string
): Promise<AuthResponse> {
  const response = await fetch(`${API_BASE_URL}/api/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, email, password }),
  });

  const data = await parseJsonSafe(response);
  if (!response.ok) {
    const message =
      data && typeof data === "object" && "message" in data && typeof data.message === "string"
        ? data.message
        : "Could not create your account. Please check your details and try again.";
    throw new Error(message);
  }

  // If backend returns { token, user }, use it; if it only returns user, sign in right after
  if (
    data &&
    typeof data === "object" &&
    "token" in data &&
    "user" in data &&
    typeof data.token === "string" &&
    data.user
  ) {
    return data as AuthResponse;
  }

  return loginUser(email, password);
}