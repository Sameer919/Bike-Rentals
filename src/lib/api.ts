const isServer = typeof window === "undefined";

export const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "/api";

export function getStoredToken(): string | null {
  if (isServer) return null;
  return localStorage.getItem("token");
}

export function setStoredToken(token: string | null) {
  if (isServer) return;
  if (token) {
    localStorage.setItem("token", token);
  } else {
    localStorage.removeItem("token");
  }
}

export interface FetchOptions extends RequestInit {
  params?: Record<string, string | number | boolean | undefined>;
}

export async function apiRequest<T = any>(
  endpoint: string,
  options: FetchOptions = {}
): Promise<T> {
  const { params, headers: customHeaders, ...restOptions } = options;

  let url = `${API_BASE_URL}${endpoint}`;
  if (params) {
    const searchParams = new URLSearchParams();
    Object.entries(params).forEach(([key, val]) => {
      if (val !== undefined) {
        searchParams.append(key, String(val));
      }
    });
    const queryString = searchParams.toString();
    if (queryString) {
      url += `?${queryString}`;
    }
  }

  const token = getStoredToken();
  const headers = new Headers(customHeaders);

  if (token && !headers.has("Authorization")) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  // Only set Content-Type to application/json if body is not FormData
  if (restOptions.body && !(restOptions.body instanceof FormData) && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const response = await fetch(url, {
    ...restOptions,
    headers,
    credentials: "include",
  });

  if (!response.ok) {
    let errorMessage = "An error occurred";
    try {
      const errorData = await response.json();
      errorMessage = errorData.detail || errorData.message || errorMessage;
    } catch (_) {
      // JSON parsing failed, fallback to status text
      errorMessage = response.statusText || errorMessage;
    }

    if (response.status === 401 && !isServer && !endpoint.includes("/auth/refresh") && !endpoint.includes("/auth/login")) {
      try {
        // Silently attempt session/token refresh using the HTTP-only refresh cookie
        const refreshResponse = await fetch(`${API_BASE_URL}/auth/refresh`, {
          method: "POST",
          credentials: "include",
        });
        if (refreshResponse.ok) {
          const refreshData = await refreshResponse.json();
          setStoredToken(refreshData.access_token);
          
          // Re-clone headers and retry the original fetch transparently
          const retryHeaders = new Headers(customHeaders);
          retryHeaders.set("Authorization", `Bearer ${refreshData.access_token}`);
          if (restOptions.body && !(restOptions.body instanceof FormData) && !retryHeaders.has("Content-Type")) {
            retryHeaders.set("Content-Type", "application/json");
          }
          const retryResponse = await fetch(url, {
            ...restOptions,
            headers: retryHeaders,
            credentials: "include",
          });
          if (retryResponse.ok) {
            try {
              return await retryResponse.json();
            } catch (_) {
              return {} as T;
            }
          }
        }
      } catch (refreshErr) {
        console.warn("Silent token refresh auto-attempt failed:", refreshErr);
      }

      // If refresh attempt failed, auto-logout the user session
      setStoredToken(null);
      window.dispatchEvent(new Event("auth_unauthorized"));
    }

    throw new Error(errorMessage);
  }

  try {
    return await response.json();
  } catch (_) {
    return {} as T;
  }
}
