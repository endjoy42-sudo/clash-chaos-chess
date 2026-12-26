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
