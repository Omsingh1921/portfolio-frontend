import { useState, useEffect } from 'react'
import { personalDetails, problemSolving } from '../data/portfolioData'
import { getProfile, getPublicResume, getDashboardPhoto, resolveBackendMediaUrl } from '../services/api'
import { PortfolioContext } from './PortfolioContext'

function mergeProfileData(apiData, activeResume, dashboardPhoto) {
  const dynamicPhotoUrl = resolveBackendMediaUrl(dashboardPhoto?.photoUrl || apiData?.profilePhoto || null)

  if (!apiData) {
    return {
      profile: {
        ...personalDetails,
        profilePhoto: dynamicPhotoUrl || personalDetails.profilePhoto,
        resumeUrl: resolveBackendMediaUrl(activeResume?.fileUrl || activeResume?.downloadUrl) || personalDetails.resumeUrl,
      },
      leetcodeStats: problemSolving,
      isDynamic: Boolean(activeResume || dashboardPhoto),
    }
  }

  const resolvedResumeUrl = resolveBackendMediaUrl(
    activeResume?.downloadUrl ||
    activeResume?.fileUrl ||
    apiData.resumeDetails?.downloadUrl ||
    apiData.resumeDetails?.fileUrl ||
    apiData.resumeUrl ||
    personalDetails.resumeUrl
  )

  const mergedProfile = {
    ...personalDetails,
    name: apiData.name || personalDetails.name,
    greeting: apiData.greeting || personalDetails.greeting,
    role: apiData.role || personalDetails.role,
    headline: apiData.headline || personalDetails.headline,
    bio: apiData.bio || '',
    location: apiData.location || personalDetails.location,
    email: apiData.email || personalDetails.email,
    phone: apiData.phone || personalDetails.phone,
    educationSummary: apiData.educationSummary || personalDetails.educationSummary,
    profilePhoto: dynamicPhotoUrl || personalDetails.profilePhoto,
    resumeUrl: resolvedResumeUrl,
    status: apiData.status || 'Available for Opportunities',
    socialLinks: {
      github: apiData.socialLinks?.github || personalDetails.socialLinks.github,
      linkedin: apiData.socialLinks?.linkedin || personalDetails.socialLinks.linkedin,
    },
  }

  const stats = apiData.leetcodeStats
  const mergedLeetCode = {
    ...problemSolving,
    platform: stats?.platform || problemSolving.platform,
    problemsSolved: stats?.problemsSolved || problemSolving.problemsSolved,
    topics:
      Array.isArray(stats?.topics) && stats.topics.length > 0
        ? stats.topics
        : problemSolving.topics,
  }

  return {
    profile: mergedProfile,
    leetcodeStats: mergedLeetCode,
    isDynamic: true,
  }
}

export function PortfolioProvider({ children }) {
  const [state, setState] = useState({
    profile: personalDetails,
    leetcodeStats: problemSolving,
    isDynamic: false,
  })

  useEffect(() => {
    let cancelled = false

    Promise.all([getProfile(), getPublicResume(), getDashboardPhoto()]).then(
      ([profileRes, resumeRes, photoRes]) => {
        if (cancelled) return
        const apiData = profileRes?.isDynamic ? profileRes.data : null
        if (apiData || resumeRes || photoRes) {
          setState(mergeProfileData(apiData, resumeRes, photoRes))
        }
      }
    )

    return () => {
      cancelled = true
    }
  }, [])

  return (
    <PortfolioContext.Provider value={state}>
      {children}
    </PortfolioContext.Provider>
  )
}
