import Cookies from "js-cookie";
const BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "https://api.ideaboxai.com";

interface RequestOptions extends RequestInit {
  params?: Record<string, string>;
}

export async function httpClient<T>(endpoint: string, options: RequestOptions = {}): Promise<T> {
  const { params, headers: customHeaders, ...rest } = options;

  // Add query parameters if they exist
  const url = new URL(endpoint, BASE_URL);
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      url.searchParams.append(key, value);
    });
  }

  // Get the auth token from cookies
  const token = getAuthToken();

  // Merge custom headers with default headers
  // Skip adding auth token for authentication endpoints
  const headers = {
    "Content-Type": "application/json",
    ...(!endpoint.includes("/auth/") && token && { Authorization: `Bearer ${token}` }),
    ...customHeaders
  };

  const response = await fetch(url.toString(), {
    headers,
    ...rest
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.message || `HTTP error! status: ${response.status}`);
  }

  return response.json();
}

// Convenience methods
export const get = <T>(endpoint: string, options?: RequestOptions) => httpClient<T>(endpoint, { ...options, method: "GET" });

export const post = <T>(endpoint: string, data?: any, options?: RequestOptions) =>
  httpClient<T>(endpoint, {
    ...options,
    method: "POST",
    body: JSON.stringify(data)
  });

export const put = <T>(endpoint: string, data?: any, options?: RequestOptions) =>
  httpClient<T>(endpoint, {
    ...options,
    method: "PUT",
    body: JSON.stringify(data)
  });

export const del = <T>(endpoint: string, options?: RequestOptions) => httpClient<T>(endpoint, { ...options, method: "DELETE" });

export const getAuthToken = () => {
  return Cookies.get("auth_token");
};
