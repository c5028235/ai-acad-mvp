const API_URL = (
  import.meta.env.VITE_API_URL ||
  "http://127.0.0.1:8000/api"
).replace(/\/+$/, "");

export async function apiRequest(
  path,
  {
    method = "GET",
    body,
    token,
  } = {}
) {
  let response;

  try {
    response = await fetch(`APIURL{path}`, {
      method,
      headers: {
        "Content-Type": "application/json",
        ...(token
          ? { Authorization: `Bearer ${token}` }
          : {}),
      },
      ...(body !== undefined
        ? { body: JSON.stringify(body) }
        : {}),
    });
  } catch {
    throw new Error(
      "Unable to connect to the server. Check that Django is running and the API URL and CORS settings are correct."
    );
  }

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const error = new Error(
      data.detail || JSON.stringify(data)
    );

    error.status = response.status;
    error.data = data;

    throw error;
  }

  return data;
}

export const authService = {
  register: (credentials) =>
    apiRequest("/auth/register/", {
      method: "POST",
      body: credentials,
    }),

  login: (credentials) =>
    apiRequest("/auth/login/", {
      method: "POST",
      body: credentials,
    }),

  refresh: (refreshToken) =>
    apiRequest("/auth/refresh/", {
      method: "POST",
      body: {
        refresh: refreshToken,
      },
    }),
};
