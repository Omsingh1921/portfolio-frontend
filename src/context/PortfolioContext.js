import { createContext, useContext } from 'react'
import { personalDetails, problemSolving } from '../data/portfolioData'

export const PortfolioContext = createContext({
  profile: personalDetails,
  leetcodeStats: problemSolving,
  isDynamic: false,
})

export function usePortfolio() {
  return useContext(PortfolioContext)
}
