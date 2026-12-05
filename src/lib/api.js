const BASE = (import.meta.env.VITE_API_URL || 'http://localhost:3000').replace(/\/$/, '')
const API = `${BASE}/api/v1`

export class ApiError extends Error {
  constructor(message, status = 0) {
    super(message)
    this.status = status
  }
}

export async function request(path, { method = 'GET', body, token } = {}) {
  const headers = {}
  if (body) headers['Content-Type'] = 'application/json'
  // The API reads the JWT from a header named "token" (not Authorization).
  if (token) headers.token = token

  let res
  try {
    res = await fetch(`${API}${path}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    })
  } catch {
    throw new ApiError("Can't reach the store server. Check that the API is running and try again.", 0)
  }

  let data = null
  try {
    data = await res.json()
  } catch {
    /* non-JSON response */
  }
  if (!res.ok) {
    throw new ApiError(data?.err || data?.message || `Request failed (${res.status})`, res.status)
  }
  return data
}

// The API builds image URLs as BASE_URL + "product/" + file. If BASE_URL is not set
// on the server this becomes "undefinedproduct/file", so we repair it here.
export function imgUrl(url) {
  if (!url || /\/undefined$/.test(url)) return null
  const clean = url.replace(/^undefined/, '')
  if (/^https?:\/\//.test(clean)) return clean
  return `${BASE}/${clean.replace(/^\//, '')}`
}
