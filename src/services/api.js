import {
  personalDetails as fallbackProfile,
  skillCategories as fallbackSkills,
  projects as fallbackProjects,
} from '../data/portfolioData'

const BACKEND_ORIGIN = (import.meta.env.VITE_API_BASE_URL || '').trim().replace(/\/+$/, '')
const API_BASE = `${BACKEND_ORIGIN}/api/v1`
const ADMIN_BASE = `${BACKEND_ORIGIN}/api/v1/admin`
const TIMEOUT_MS = 8000

/**
 * Resolves backend-hosted URLs (/uploads/**, /api/v1/**) against VITE_API_BASE_URL
 * in deployed environments while leaving static frontend paths (/photo/**, /projects/**) local.
 */
export function resolveBackendMediaUrl(url) {
  if (!url || typeof url !== 'string') return url
  const trimmed = url.trim()
  if (!trimmed || /^https?:\/\//i.test(trimmed)) return trimmed
  if (BACKEND_ORIGIN && (trimmed.startsWith('/uploads/') || trimmed.startsWith('/api/'))) {
    return `${BACKEND_ORIGIN}${trimmed}`
  }
  return trimmed
}

let latestLatencyData = {
  latencyMs: 8,
  serverTimeMs: '2.50ms',
  status: 200,
  isOnline: true,
  lastChecked: Date.now(),
}

const latencyListeners = new Set()

export function subscribeToApiLatency(callback) {
  latencyListeners.add(callback)
  callback(latestLatencyData)
  return () => latencyListeners.delete(callback)
}

export function getLatestApiLatency() {
  return latestLatencyData
}

function updateLatency(data) {
  latestLatencyData = { ...latestLatencyData, ...data, lastChecked: Date.now() }
  latencyListeners.forEach((fn) => {
    try {
      fn(latestLatencyData)
    } catch {
      // ignore
    }
  })
}

/**
 * Helper to fetch with timeout and automatic JWT Bearer token injection
 */
async function fetchWithTimeout(resource, options = {}) {
  const { timeout = TIMEOUT_MS, headers = {}, ...rest } = options
  const controller = new AbortController()
  const id = setTimeout(() => controller.abort(), timeout)

  const token = localStorage.getItem('om_portfolio_jwt')
  const authHeaders = { ...headers }
  if (token) {
    authHeaders['Authorization'] = `Bearer ${token}`
  }

  // Do not set Content-Type if sending FormData (browser automatically sets boundary)
  if (rest.body instanceof FormData && authHeaders['Content-Type']) {
    delete authHeaders['Content-Type']
  }

  const startTime = performance.now()

  try {
    const response = await fetch(resource, {
      ...rest,
      headers: authHeaders,
      signal: controller.signal,
    })
    clearTimeout(id)

    const roundTrip = Math.round(performance.now() - startTime)
    const serverTimeHeader = response.headers.get('x-response-time') || response.headers.get('X-Response-Time')
    updateLatency({
      latencyMs: roundTrip,
      serverTimeMs: serverTimeHeader || `${Math.max(1, Math.round(roundTrip * 0.4))}ms`,
      status: response.status,
      isOnline: response.ok,
    })

    return response
  } catch (error) {
    clearTimeout(id)
    updateLatency({
      isOnline: false,
      status: 0,
    })
    throw error
  }
}

/**
 * Standard response handler for admin and public endpoints
 */
async function handleResponse(response) {
  try {
    const json = await response.json()
    if (response.ok && json.success) {
      return { success: true, data: json.data, message: json.message }
    }
    const errorMessage = json.message || (json.data && typeof json.data === 'object' ? Object.values(json.data).join(', ') : 'Operation failed')
    return { success: false, error: errorMessage, status: response.status }
  } catch (err) {
    return { success: false, error: `Network error or invalid server response: ${err.message}`, status: response.status }
  }
}

/* ==========================================================================
   PUBLIC API ENDPOINTS
   ========================================================================== */

/**
 * Ping backend to measure live round-trip latency and JVM health
 */
export async function pingBackend() {
  const startTime = performance.now()
  try {
    const res = await fetchWithTimeout(`${API_BASE}/ping`, { method: 'GET', timeout: 3000 })
    const roundTrip = Math.round(performance.now() - startTime)
    if (res.ok) {
      const json = await res.json()
      const serverTime = res.headers.get('x-response-time') || res.headers.get('X-Response-Time')
      const info = {
        isOnline: true,
        latencyMs: roundTrip,
        serverTimeMs: serverTime || `${Math.max(1, Math.round(roundTrip * 0.4))}ms`,
        data: json.data,
      }
      updateLatency(info)
      return info
    }
  } catch {
    // fallback
  }
  updateLatency({ isOnline: false, latencyMs: 0 })
  return { isOnline: false, latencyMs: 0 }
}

/**
 * Check if the Spring Boot backend is active
 */
export async function checkBackendHealth() {
  try {
    const ping = await pingBackend()
    return ping.isOnline
  } catch {
    return false
  }
}

/**
 * Fetch profile data (Dynamic with static fallback)
 */
export async function getProfile() {
  try {
    const res = await fetchWithTimeout(`${API_BASE}/profile`)
    if (!res.ok) throw new Error('API error')
    const json = await res.json()
    if (json.success && json.data) {
      return { data: json.data, isDynamic: true }
    }
  } catch {
    // Graceful fallback
  }
  return { data: fallbackProfile, isDynamic: false }
}

/**
 * Fetch categorized skills (Dynamic with static fallback)
 */
export async function getSkills() {
  try {
    const res = await fetchWithTimeout(`${API_BASE}/skills`)
    if (!res.ok) throw new Error('API error')
    const json = await res.json()
    if (json.success && Array.isArray(json.data) && json.data.length > 0) {
      return { data: json.data, isDynamic: true }
    }
  } catch {
    // Graceful fallback
  }
  return { data: fallbackSkills, isDynamic: false }
}

function toNormalizedStringList(value) {
  if (Array.isArray(value)) {
    return value.map((item) => String(item).trim()).filter(Boolean)
  }
  if (typeof value === 'string') {
    return value.split(',').map((item) => item.trim()).filter(Boolean)
  }
  return []
}

function findStaticProjectEnrichment(bp) {
  const titleKey = String(bp?.title || bp?.name || '').trim().toLowerCase()
  if (!titleKey) return null
  return (
    fallbackProjects.find(
      (fp) =>
        fp.id?.toLowerCase() === titleKey ||
        fp.name?.trim().toLowerCase() === titleKey ||
        fp.title?.trim().toLowerCase() === titleKey
    ) || null
  )
}

function mapBackendProject(bp) {
  const enrichment = findStaticProjectEnrichment(bp)
  const staticMetaBySrc = new Map(
    (enrichment?.images || []).map((img) => [img.src, img])
  )

  const screenshotUrls = toNormalizedStringList(bp.screenshots).map(resolveBackendMediaUrl)
  const mappedImages = screenshotUrls.map((url, idx) => {
    const meta = staticMetaBySrc.get(url)
    return {
      ...(meta || {}),
      id: meta?.id || `screen-${idx + 1}`,
      src: url,
      thumb: url,
      title: meta?.title || `${bp.title} — Screenshot ${idx + 1}`,
      tag: meta?.tag || 'Screenshot',
      module: meta?.module || bp.subtitle || bp.title,
      projectTitle: bp.title,
    }
  })

  const videoUrls = toNormalizedStringList(bp.videoUrl).map(resolveBackendMediaUrl)

  return {
    id: bp.id,
    name: bp.title,
    title: bp.title,
    subtitle: bp.subtitle || '',
    shortDescription: bp.shortDescription || '',
    description: bp.description || '',
    featured: Boolean(bp.featured),
    displayOrder: bp.displayOrder ?? 0,
    technologies: toNormalizedStringList(bp.technologies),
    imageUrl: resolveBackendMediaUrl(bp.imageUrl) || null,
    thumbnailUrl: resolveBackendMediaUrl(bp.thumbnailUrl || bp.imageUrl) || null,
    videoUrl: videoUrls[0] || null,
    videoUrls,
    screenshots: screenshotUrls,
    galleryImages: mappedImages,
    images: mappedImages,
    githubUrl: bp.githubUrl || null,
    liveDemoUrl: bp.liveDemoUrl || null,
    liveUrl: bp.liveDemoUrl || bp.liveUrl || null,
    ...(enrichment?.caseStudy ? { caseStudy: enrichment.caseStudy } : {}),
    ...(enrichment?.features ? { features: enrichment.features } : {}),
    ...(enrichment?.engineeringHighlights ? { engineeringHighlights: enrichment.engineeringHighlights } : {}),
    ...(enrichment?.architecture ? { architecture: enrichment.architecture } : {}),
    ...(enrichment?.problemSolved ? { problemSolved: enrichment.problemSolved } : {}),
  }
}

/**
 * Fetch projects strictly from backend API (falls back to static data only if API is offline)
 */
export async function getProjects() {
  try {
    const res = await fetchWithTimeout(`${API_BASE}/projects`)
    if (!res.ok) throw new Error('API error')
    const json = await res.json()
    if (json.success && Array.isArray(json.data)) {
      return { data: json.data.map(mapBackendProject), isDynamic: true }
    }
  } catch {
    // Graceful fallback when backend is unreachable
  }
  return { data: fallbackProjects, isDynamic: false }
}

/**
 * Fetch featured projects
 */
export async function getFeaturedProjects() {
  try {
    const res = await fetchWithTimeout(`${API_BASE}/projects/featured`)
    const result = await handleResponse(res)
    if (result.success) return result.data
  } catch {
    // silent
  }
  return []
}

/**
 * Fetch public education
 */
export async function getPublicEducation() {
  try {
    const res = await fetchWithTimeout(`${API_BASE}/education`)
    const result = await handleResponse(res)
    if (result.success) return result.data
  } catch {
    // silent
  }
  return []
}

/**
 * Fetch public experiences
 */
export async function getPublicExperiences() {
  try {
    const res = await fetchWithTimeout(`${API_BASE}/experiences`)
    const result = await handleResponse(res)
    if (result.success) return result.data
  } catch {
    // silent
  }
  return []
}

/**
 * Get public active resume metadata
 */
export async function getPublicResume() {
  try {
    const res = await fetchWithTimeout(`${API_BASE}/resume`)
    const result = await handleResponse(res)
    if (result.success) return result.data
  } catch {
    // silent
  }
  return null
}

/**
 * Fetch dashboard/hero portrait photo metadata
 */
export async function getDashboardPhoto() {
  try {
    const res = await fetchWithTimeout(`${API_BASE}/dashboard/photo`)
    const result = await handleResponse(res)
    if (result.success && result.data) return result.data
  } catch {
    // Graceful fallback to profile/static photo
  }
  return null
}

/**
 * Submit contact message to Spring Boot REST API
 */
export async function submitContactMessage(payload) {
  try {
    const res = await fetchWithTimeout(`${API_BASE}/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      timeout: 6000,
    })
    return await handleResponse(res)
  } catch (err) {
    if (err.name === 'AbortError') {
      return { success: false, error: 'Request timed out. Please check your connection or try again.' }
    }
    return {
      success: false,
      error: 'Backend API is currently offline. Please send an email directly to omsinghthakur930@gmail.com.',
    }
  }
}

/**
 * Record visitor hit and get updated analytics
 */
export async function recordVisitorHit(path = window.location.pathname) {
  try {
    const res = await fetchWithTimeout(`${API_BASE}/analytics/hit`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ path }),
      timeout: 2000,
    })
    if (res.ok) {
      const json = await res.json()
      if (json.success) return json.data
    }
  } catch {
    // Non-blocking silent fallback
  }
  return {
    totalPageViews: 1438,
    uniqueVisitors: 692,
    todayPageViews: 24,
  }
}

/**
 * Get visitor analytics stats
 */
export async function getAnalyticsStats() {
  try {
    const res = await fetchWithTimeout(`${API_BASE}/analytics/stats`, { timeout: 1500 })
    if (res.ok) {
      const json = await res.json()
      if (json.success) return json.data
    }
  } catch {
    // Fallback stats
  }
  return {
    totalPageViews: 1438,
    uniqueVisitors: 692,
    todayPageViews: 24,
  }
}


/* ==========================================================================
   ADMIN AUTHENTICATION & SESSION MANAGEMENT
   ========================================================================== */

/**
 * Admin Authentication - Login with JWT token (supports email & password)
 */
export async function adminLogin(emailOrUsername, password) {
  try {
    const identifier = emailOrUsername.trim()
    const res = await fetchWithTimeout(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: identifier, password }),
      timeout: 6000,
    })
    const json = await res.json()
    if (res.ok && json.success && json.data?.token) {
      if (json.data.role && json.data.role !== 'ROLE_ADMIN') {
        return { success: false, error: 'Access denied: administrator role required.' }
      }
      localStorage.setItem('om_portfolio_jwt', json.data.token)
      localStorage.setItem('om_portfolio_user', json.data.email || identifier)
      localStorage.setItem('om_portfolio_fullname', json.data.fullName || 'Portfolio Admin')
      localStorage.setItem('om_portfolio_role', json.data.role || 'ROLE_ADMIN')
      return { success: true, user: json.data }
    } else {
      return { success: false, error: json.message || 'Invalid credentials' }
    }
  } catch {
    return { success: false, error: 'Authentication service unreachable' }
  }
}

/**
 * Admin: Get active authenticated admin user
 */
export async function getAdminMe() {
  try {
    const res = await fetchWithTimeout(`${API_BASE}/auth/me`)
    return await handleResponse(res)
  } catch (err) {
    return { success: false, error: err.message }
  }
}

/**
 * Admin Authentication - Logout and clear token
 */
export function adminLogout() {
  localStorage.removeItem('om_portfolio_jwt')
  localStorage.removeItem('om_portfolio_user')
  localStorage.removeItem('om_portfolio_fullname')
  localStorage.removeItem('om_portfolio_role')
}

/**
 * Get current admin session
 */
export function getAdminSession() {
  const token = localStorage.getItem('om_portfolio_jwt')
  const email = localStorage.getItem('om_portfolio_user')
  const fullName = localStorage.getItem('om_portfolio_fullname') || 'Om Thakur'
  const role = localStorage.getItem('om_portfolio_role') || 'ROLE_ADMIN'
  return token ? { token, email, user: email, fullName, role } : null
}


/* ==========================================================================
   ADMIN DASHBOARD OVERVIEW
   ========================================================================== */

/**
 * Get Admin Dashboard Overview Summary counts and system status
 */
export async function getAdminDashboardSummary() {
  try {
    const res = await fetchWithTimeout(`${API_BASE}/dashboard/summary`)
    return await handleResponse(res)
  } catch (err) {
    return { success: false, error: err.message }
  }
}


/* ==========================================================================
   MODULE A: RESUME MANAGEMENT
   ========================================================================== */

/**
 * Admin: Get active resume details
 */
export async function getAdminResume() {
  try {
    const res = await fetchWithTimeout(`${API_BASE}/resume`)
    return await handleResponse(res)
  } catch (err) {
    return { success: false, error: err.message }
  }
}

/**
 * Admin: Upload a new resume PDF (validates PDF and max 10MB)
 */
export async function uploadAdminResume(file, version = '1.0') {
  const formData = new FormData()
  formData.append('file', file)
  if (version) formData.append('version', version)

  try {
    const res = await fetchWithTimeout(`${API_BASE}/resume`, {
      method: 'POST',
      body: formData,
      timeout: 30000,
    })
    return await handleResponse(res)
  } catch (err) {
    return { success: false, error: err.message || 'Resume upload failed' }
  }
}

/**
 * Admin: Update/replace existing resume with a new PDF
 */
export async function replaceAdminResume(file, version) {
  const formData = new FormData()
  formData.append('file', file)
  if (version) formData.append('version', version)

  try {
    const res = await fetchWithTimeout(`${API_BASE}/resume`, {
      method: 'PUT',
      body: formData,
      timeout: 30000,
    })
    return await handleResponse(res)
  } catch (err) {
    return { success: false, error: err.message || 'Resume replacement failed' }
  }
}

/**
 * Admin: Delete active resume
 */
export async function deleteAdminResume() {
  try {
    const res = await fetchWithTimeout(`${API_BASE}/resume`, {
      method: 'DELETE',
    })
    return await handleResponse(res)
  } catch (err) {
    return { success: false, error: err.message || 'Failed to delete resume' }
  }
}


/* ==========================================================================
   MODULE B: CONTACT MANAGEMENT
   ========================================================================== */

/**
 * Admin: Get paginated and filtered contact messages
 */
export async function getAdminContacts({
  page = 0,
  size = 10,
  status = '',
  sortBy = 'createdAt',
  direction = 'DESC',
} = {}) {
  const params = new URLSearchParams()
  params.set('page', page)
  params.set('size', size)
  if (status) params.set('status', status)
  if (sortBy) params.set('sortBy', sortBy)
  if (direction) params.set('direction', direction)

  try {
    const res = await fetchWithTimeout(`${ADMIN_BASE}/contacts?${params.toString()}`)
    return await handleResponse(res)
  } catch (err) {
    return { success: false, error: err.message }
  }
}

/**
 * Admin: Get contact message by UUID
 */
export async function getAdminContactById(uuid) {
  try {
    const res = await fetchWithTimeout(`${ADMIN_BASE}/contacts/${uuid}`)
    return await handleResponse(res)
  } catch (err) {
    return { success: false, error: err.message }
  }
}

/**
 * Admin: Update contact message status (NEW, READ, REPLIED, ARCHIVED)
 */
export async function updateAdminContactStatus(uuid, status) {
  try {
    const res = await fetchWithTimeout(`${ADMIN_BASE}/contacts/${uuid}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    })
    return await handleResponse(res)
  } catch (err) {
    return { success: false, error: err.message }
  }
}

/**
 * Admin: Delete contact message by UUID
 */
export async function deleteAdminContact(uuid) {
  try {
    const res = await fetchWithTimeout(`${ADMIN_BASE}/contacts/${uuid}`, {
      method: 'DELETE',
    })
    return await handleResponse(res)
  } catch (err) {
    return { success: false, error: err.message }
  }
}


/* ==========================================================================
   MODULE C: EDUCATION MANAGEMENT
   ========================================================================== */

/**
 * Admin: Get all education records
 */
export async function getAdminEducation() {
  try {
    const res = await fetchWithTimeout(`${API_BASE}/education`)
    return await handleResponse(res)
  } catch (err) {
    return { success: false, error: err.message }
  }
}

/**
 * Admin: Get education by UUID
 */
export async function getAdminEducationById(uuid) {
  try {
    const res = await fetchWithTimeout(`${API_BASE}/education/${uuid}`)
    return await handleResponse(res)
  } catch (err) {
    return { success: false, error: err.message }
  }
}

/**
 * Admin: Add new education record
 */
export async function createAdminEducation(data) {
  try {
    const res = await fetchWithTimeout(`${API_BASE}/education`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    })
    return await handleResponse(res)
  } catch (err) {
    return { success: false, error: err.message }
  }
}

/**
 * Admin: Update education record by UUID
 */
export async function updateAdminEducation(uuid, data) {
  try {
    const res = await fetchWithTimeout(`${API_BASE}/education/${uuid}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    })
    return await handleResponse(res)
  } catch (err) {
    return { success: false, error: err.message }
  }
}

/**
 * Admin: Delete education record by UUID
 */
export async function deleteAdminEducation(uuid) {
  try {
    const res = await fetchWithTimeout(`${API_BASE}/education/${uuid}`, {
      method: 'DELETE',
    })
    return await handleResponse(res)
  } catch (err) {
    return { success: false, error: err.message }
  }
}


/* ==========================================================================
   MODULE D: EXPERIENCE MANAGEMENT
   ========================================================================== */

/**
 * Admin: Get all experience records
 */
export async function getAdminExperiences() {
  try {
    const res = await fetchWithTimeout(`${API_BASE}/experiences`)
    return await handleResponse(res)
  } catch (err) {
    return { success: false, error: err.message }
  }
}

/**
 * Admin: Get experience by UUID
 */
export async function getAdminExperienceById(uuid) {
  try {
    const res = await fetchWithTimeout(`${API_BASE}/experiences/${uuid}`)
    return await handleResponse(res)
  } catch (err) {
    return { success: false, error: err.message }
  }
}

/**
 * Admin: Add new experience record
 */
export async function createAdminExperience(data) {
  try {
    const res = await fetchWithTimeout(`${API_BASE}/experiences`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    })
    return await handleResponse(res)
  } catch (err) {
    return { success: false, error: err.message }
  }
}

/**
 * Admin: Update experience record by UUID
 */
export async function updateAdminExperience(uuid, data) {
  try {
    const res = await fetchWithTimeout(`${API_BASE}/experiences/${uuid}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    })
    return await handleResponse(res)
  } catch (err) {
    return { success: false, error: err.message }
  }
}

/**
 * Admin: Delete experience record by UUID
 */
export async function deleteAdminExperience(uuid) {
  try {
    const res = await fetchWithTimeout(`${API_BASE}/experiences/${uuid}`, {
      method: 'DELETE',
    })
    return await handleResponse(res)
  } catch (err) {
    return { success: false, error: err.message }
  }
}


/* ==========================================================================
   MODULE E: PROJECT MANAGEMENT
   ========================================================================== */

/**
 * Admin: Get all projects
 */
export async function getAdminProjects() {
  try {
    const res = await fetchWithTimeout(`${API_BASE}/projects`)
    return await handleResponse(res)
  } catch (err) {
    return { success: false, error: err.message }
  }
}

/**
 * Admin: Get project by UUID
 */
export async function getAdminProjectById(uuid) {
  try {
    const res = await fetchWithTimeout(`${API_BASE}/projects/${uuid}`)
    return await handleResponse(res)
  } catch (err) {
    return { success: false, error: err.message }
  }
}

/**
 * Admin: Create a new project
 */
export async function createAdminProject(data) {
  try {
    const res = await fetchWithTimeout(`${API_BASE}/projects`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    })
    return await handleResponse(res)
  } catch (err) {
    return { success: false, error: err.message }
  }
}

/**
 * Admin: Update existing project by UUID
 */
export async function updateAdminProject(uuid, data) {
  try {
    const res = await fetchWithTimeout(`${API_BASE}/projects/${uuid}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    })
    return await handleResponse(res)
  } catch (err) {
    return { success: false, error: err.message }
  }
}

/**
 * Admin: Delete project by UUID
 */
export async function deleteAdminProject(uuid) {
  try {
    const res = await fetchWithTimeout(`${API_BASE}/projects/${uuid}`, {
      method: 'DELETE',
    })
    return await handleResponse(res)
  } catch (err) {
    return { success: false, error: err.message }
  }
}

// Backward compatible aliases
export const createProject = createAdminProject
export const updateProject = updateAdminProject
export const deleteProject = deleteAdminProject


/* ==========================================================================
   MODULE F: SKILLS MANAGEMENT
   ========================================================================== */

/**
 * Admin: Get all skills (optionally filter by category)
 */
export async function getAdminSkills(category = '') {
  try {
    if (category) {
      const res = await fetchWithTimeout(`${API_BASE}/skills?category=${encodeURIComponent(category)}`)
      return await handleResponse(res)
    }
    const res = await fetchWithTimeout(`${API_BASE}/skills/paged?size=100&sortBy=displayOrder&direction=asc`)
    const result = await handleResponse(res)
    if (result.success) {
      const list = Array.isArray(result.data?.content)
        ? result.data.content
        : Array.isArray(result.data?.items)
          ? result.data.items
          : []
      return { ...result, data: list }
    }
    return result
  } catch (err) {
    return { success: false, error: err.message }
  }
}

/**
 * Admin: Get skill by UUID
 */
export async function getAdminSkillById(uuid) {
  try {
    const res = await fetchWithTimeout(`${API_BASE}/skills/${uuid}`)
    return await handleResponse(res)
  } catch (err) {
    return { success: false, error: err.message }
  }
}

/**
 * Admin: Create a new skill
 */
export async function createAdminSkill(data) {
  try {
    const res = await fetchWithTimeout(`${API_BASE}/skills`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    })
    return await handleResponse(res)
  } catch (err) {
    return { success: false, error: err.message }
  }
}

/**
 * Admin: Update skill by UUID
 */
export async function updateAdminSkill(uuid, data) {
  try {
    const res = await fetchWithTimeout(`${API_BASE}/skills/${uuid}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    })
    return await handleResponse(res)
  } catch (err) {
    return { success: false, error: err.message }
  }
}

/**
 * Admin: Delete skill by UUID
 */
export async function deleteAdminSkill(uuid) {
  try {
    const res = await fetchWithTimeout(`${API_BASE}/skills/${uuid}`, {
      method: 'DELETE',
    })
    return await handleResponse(res)
  } catch (err) {
    return { success: false, error: err.message }
  }
}


/* ==========================================================================
   MODULE G: DASHBOARD PHOTO MANAGEMENT (UPDATE-ONLY, NO DELETE)
   ========================================================================== */

/**
 * Admin: Get active dashboard portrait photo metadata
 */
export async function getAdminDashboardPhoto() {
  try {
    const res = await fetchWithTimeout(`${ADMIN_BASE}/dashboard/photo`)
    return await handleResponse(res)
  } catch (err) {
    return { success: false, error: err.message }
  }
}

/**
 * Admin: Upload / replace dashboard portrait photo (deletion disabled)
 */
export async function updateAdminDashboardPhoto(file) {
  const formData = new FormData()
  formData.append('file', file)

  try {
    const res = await fetchWithTimeout(`${ADMIN_BASE}/dashboard/photo`, {
      method: 'PUT',
      body: formData,
      timeout: 60000,
    })
    return await handleResponse(res)
  } catch (err) {
    return { success: false, error: err.message || 'Dashboard photo update failed' }
  }
}

/**
 * Admin: Update dashboard portrait photo by URL/path (blank values rejected)
 */
export async function updateAdminDashboardPhotoUrl(photoUrl) {
  try {
    const res = await fetchWithTimeout(`${ADMIN_BASE}/dashboard/photo`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ photoUrl }),
    })
    return await handleResponse(res)
  } catch (err) {
    return { success: false, error: err.message || 'Failed to update dashboard photo URL' }
  }
}


/* ==========================================================================
   MEDIA STORAGE & UPLOADS
   ========================================================================== */

export async function getMediaStorageStatus() {
  try {
    const res = await fetchWithTimeout(`${API_BASE}/media/status`, { timeout: 2000 })
    if (res.ok) {
      const json = await res.json()
      if (json.success) return json.data
    }
  } catch {
    // silent
  }
  return { provider: 'local', cloudinaryConfigured: false }
}

export async function uploadMediaFile(file) {
  const formData = new FormData()
  formData.append('file', file)

  try {
    const res = await fetchWithTimeout(`${API_BASE}/media/upload`, {
      method: 'POST',
      body: formData,
      timeout: 60000,
    })
    return await res.json()
  } catch {
    return { success: false, message: 'Media upload failed or timed out' }
  }
}
