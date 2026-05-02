const resolveApiBase = () => {
  const configuredBase = import.meta.env.VITE_API_BASE_URL
  if (!configuredBase) {
    return `/api`
  }
  try {
    const url = new URL(configuredBase)
    const isLocalAddress = ['localhost', '127.0.0.1'].includes(url.hostname)
    const currentIsLocal = ['localhost', '127.0.0.1'].includes(window.location.hostname)
    if (isLocalAddress && !currentIsLocal) {
      url.hostname = window.location.hostname
      return url.toString().replace(/\/$/, '')
    }
    return configuredBase
  } catch {
    return configuredBase
  }
}

const API_BASE = resolveApiBase()
const DEBUG_AI = import.meta.env.VITE_DEBUG_AI === 'true'

const request = async (path, options = {}) => {
  const {token, ...fetchOptions} = options
  const headers = {
    'Content-Type': 'application/json',
    ...fetchOptions.headers
  }
  if (token) {
    headers['Authorization'] = `Bearer ${token}`
  }

  if (DEBUG_AI && path.includes('/forms/generate')) {
    console.log('[api] Generate request:', fetchOptions.body)
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...fetchOptions,
    headers
  })

  const data = await response.json().catch(() => ({}))

  if (!response.ok) {
    const error = new Error(data.message || `Request failed with status ${response.status}`)
    error.status = response.status
    throw error
  }

  return data
}

export const api = {
  // Auth
  signup: (body) => request('/auth/signup', {method: 'POST', body: JSON.stringify(body)}),
  login: (body) => request('/auth/login', {method: 'POST', body: JSON.stringify(body)}),
  me: (token) => request('/auth/me', {token}),

  // Forms (protected)
  listForms: (token) => request('/forms', {token}),
  generateForm: (prompt, token) => request('/forms/generate', {method: 'POST', token, body: JSON.stringify({prompt})}),
  getForm: (id, token) => request(`/forms/${id}`, {token}),
  updateForm: (id, body, token) => request(`/forms/${id}`, {method: 'PUT', token, body: JSON.stringify(body)}),
  getDashboard: (id, token) => request(`/forms/${id}/dashboard`, {token}),

  // Public
  getPublicForm: (slug) => request(`/public/forms/${slug}`),
  submitResponse: (slug, answers) => request(`/public/forms/${slug}/responses`, {method: 'POST', body: JSON.stringify({answers})}),

  // Health
  health: () => request('/health')
}
