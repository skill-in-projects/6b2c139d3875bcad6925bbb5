// Calls the app's backend. An error keeps the backend's code (for example database_resting) so a page can react to it.
export class ApiError extends Error {
  constructor(message, code) {
    super(message)
    this.code = code
  }
}

export async function api(path, body) {
  const response = await fetch(`${window.CONFIG?.API_URL ?? ''}${path}`, {
    method: body === undefined ? 'GET' : 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  })
  const data = await response.json().catch(() => ({}))
  if (!response.ok) {
    throw new ApiError(data.error || 'Something went wrong. Please try again.', data.code)
  }
  return data
}
