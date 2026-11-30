const BASE = import.meta.env.VITE_BACKEND_URL || "http://127.0.0.1:8000";

const NETWORK_ERROR = "Cannot reach the backend. Make sure the server is running.";

async function errorFromResponse(res) {
  let detail = res.statusText;
  try {
    const body = await res.json();
    const d = body?.detail ?? body;
    detail = typeof d === "string" ? d : JSON.stringify(d);
  } catch {
    /* response had no JSON body */
  }
  return new Error(detail || `Request failed (${res.status})`);
}

async function request(path, options) {
  let res;
  try {
    res = await fetch(`${BASE}${path}`, options);
  } catch {
    throw new Error(NETWORK_ERROR);
  }
  if (!res.ok) throw await errorFromResponse(res);
  return res.json();
}

const withJson = (method, body) => ({
  method,
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(body),
});

export const checkPhone = (phone) =>
  request(`/users/phone/${encodeURIComponent(phone)}`);

export const onboardUser = (payload) =>
  request("/users/onboard", withJson("POST", payload));

export const getProfile = (userId) =>
  request(`/users/profile/${encodeURIComponent(userId)}`);

export const updateProfile = (userId, payload) =>
  request(`/users/profile/${encodeURIComponent(userId)}`, withJson("PUT", payload));

/**
 * POST /chat and read the streamed plain-text response chunk by chunk.
 * onToken(text) is called for every decoded chunk.
 */
export async function streamChat({ userId, message, imageBase64, onToken, signal }) {
  let res;
  try {
    res = await fetch(`${BASE}/chat`, {
      ...withJson("POST", {
        user_id: userId,
        message,
        image_base64: imageBase64 ?? null,
      }),
      signal,
    });
  } catch (err) {
    if (err.name === "AbortError") throw err;
    throw new Error(NETWORK_ERROR);
  }
  if (!res.ok) throw await errorFromResponse(res);

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    const text = decoder.decode(value, { stream: true });
    if (text) onToken(text);
  }
  const tail = decoder.decode();
  if (tail) onToken(tail);
}

/** Read a File and return its raw base64 (no data: prefix). */
export function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result).split(",")[1]);
    reader.onerror = () => reject(new Error("Could not read the selected file."));
    reader.readAsDataURL(file);
  });
}
