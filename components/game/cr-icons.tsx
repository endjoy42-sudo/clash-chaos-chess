'use client'

export function CrCrownIcon({ className = 'size-6' }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} fill="none">
      <path d="M6 36L4 15L15 23L24 9L33 23L44 15L42 36H6Z" fill="url(#crCrownGold)" stroke="#4A2500" strokeWidth="3.2" strokeLinejoin="round" />
      <rect x="6" y="34" width="36" height="6" rx="3" fill="#E68A00" stroke="#4A2500" strokeWidth="3" />
      <circle cx="24" cy="26" r="3.5" fill="#EF4444" stroke="#4A2500" strokeWidth="2" />
      <circle cx="13" cy="28" r="2.5" fill="#38BDF8" stroke="#4A2500" strokeWidth="1.8" />
      <circle cx="35" cy="28" r="2.5" fill="#38BDF8" stroke="#4A2500" strokeWidth="1.8" />
      <path d="M10 18L14 21M24 12V17" stroke="#FFFBEB" strokeWidth="2.2" strokeLinecap="round" opacity="0.8" />
      <defs>
        <linearGradient id="crCrownGold" x1="24" y1="9" x2="24" y2="36" gradientUnits="userSpaceOnUse">
          <stop stopColor="#FFF08A" />
          <stop offset="0.55" stopColor="#FFC125" />
          <stop offset="1" stopColor="#E07B00" />
        </linearGradient>
      </defs>
    </svg>
  )
}

export function CrTrophyIcon({ className = 'size-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} fill="none">
      <path d="M12 10H6C6 19 10 23 15 24M36 10H42C42 19 38 23 33 24" stroke="#F59E0B" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M13 8H35V20C35 27 30 31 24 31C18 31 13 27 13 20V8Z" fill="url(#crTrophyGrad)" stroke="#4A2500" strokeWidth="3" />
      <path d="M20 31H28V38H20V31Z" fill="#D97706" stroke="#4A2500" strokeWidth="2.8" />
      <rect x="14" y="37" width="20" height="6" rx="3" fill="#78350F" stroke="#4A2500" strokeWidth="2.8" />
      <path d="M17 12V19" stroke="#FEF9C3" strokeWidth="2.5" strokeLinecap="round" />
      <defs>
        <linearGradient id="crTrophyGrad" x1="24" y1="8" x2="24" y2="31" gradientUnits="userSpaceOnUse">
          <stop stopColor="#FDE047" />
          <stop offset="1" stopColor="#D97706" />
        </linearGradient>
      </defs>
    </svg>
  )
}

export function CrSwordsIcon({ className = 'size-6' }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} fill="none">
      <path d="M8 8L15 9L38 32L32 38L9 15L8 8Z" fill="#F8FAFC" stroke="#1E293B" strokeWidth="2.6" strokeLinejoin="round" />
      <path d="M40 8L33 9L10 32L16 38L39 15L40 8Z" fill="#E2E8F0" stroke="#1E293B" strokeWidth="2.6" strokeLinejoin="round" />
      <path d="M8 31L17 40M40 31L31 40" stroke="#F59E0B" strokeWidth="4" strokeLinecap="round" />
    </svg>
  )
}

export function CrElixirIcon({ className = 'size-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} fill="none">
      <path d="M24 6C24 6 38 21 38 31C38 38.7 31.7 44 24 44C16.3 44 10 38.7 10 31C10 21 24 6 24 6Z" fill="url(#crElixirGrad)" stroke="#3B0764" strokeWidth="3.2" />
      <ellipse cx="18" cy="27" rx="3" ry="6" transform="rotate(-20 18 27)" fill="#F5D0FE" opacity="0.8" />
      <defs>
        <linearGradient id="crElixirGrad" x1="24" y1="6" x2="24" y2="44" gradientUnits="userSpaceOnUse">
          <stop stopColor="#F0ABFC" />
          <stop offset="0.5" stopColor="#D946EF" />
          <stop offset="1" stopColor="#86198F" />
        </linearGradient>
      </defs>
    </svg>
  )
}

export function CrValkyrieAxeIcon({ className = 'size-8' }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} fill="none" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M23 8C18 5 10 7 6 13C2 20 5 28 11 31C15 33 19 31 22 27C17 29 12 26 11 21C10 16 15 12 22 13L23 8Z" />
      <path d="M25 8C30 5 38 7 42 13C46 20 43 28 37 31C33 33 29 31 26 27C31 29 36 26 37 21C38 16 33 12 26 13L25 8Z" />
      <path d="M22 12H26V42L24 45L22 42V12Z" />
      <path d="M19 15H29M20 19H28M22 38H26" />
    </svg>
  )
}

export function CrInfernoDragonIcon({ className = 'size-8' }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} fill="none" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M24 4C25 12 34 15 36 23C43 31 39 44 24 44C9 44 5 32 12 23C16 18 18 15 17 10C21 13 23 17 22 21C27 17 28 11 24 4Z" />
      <path d="M24 27C25 31 30 33 29 37C28 40 26 41 24 41C20 41 18 38 20 34C21 32 23 30 24 27Z" />
    </svg>
  )
}

export function CrFishermanAnchorIcon({ className = 'size-8' }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} fill="none" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M24 11V35M13 20H35M24 20V34C24 40 18 43 13 39L8 34M24 34C24 40 30 43 35 39L40 34" />
      <circle cx="24" cy="8" r="3" />
      <path d="M20 14H28M13 20L10 17M35 20L38 17" />
    </svg>
  )
}

export function CrPhoenixIcon({ className = 'size-8' }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} fill="none" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M24 17C21 12 21 8 24 4C27 8 27 12 24 17Z" />
      <path d="M23 19C17 14 11 14 5 16C9 20 13 24 19 26M25 19C31 14 37 14 43 16C39 20 35 24 29 26" />
      <path d="M24 14C20 19 19 24 21 30L24 38L27 30C29 24 28 19 24 14Z" />
      <path d="M20 28L15 31L20 34M28 28L33 31L28 34M21 34L18 40H30L27 34" />
      <path d="M18 42H30M21 45H27" />
    </svg>
  )
}
