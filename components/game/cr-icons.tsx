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
    <svg viewBox="0 0 48 48" className={className} fill="none">
      <path d="M21 18L27 15L31 42L25 44L21 18Z" fill="#A76526" stroke="#4A2500" strokeWidth="3" strokeLinejoin="round" />
      <path d="M23 22L29 19L30 28L24 31L23 22Z" fill="#C58A42" />
      <path d="M24 16C16 15 10 19 7 25C12 26 16 24 19 22C16 28 17 33 21 36C24 29 25 23 24 16Z" fill="#CBD5E1" stroke="#334155" strokeWidth="3" strokeLinejoin="round" />
      <path d="M24 16C32 15 38 19 41 25C36 26 32 24 29 22C32 28 31 33 27 36C24 29 23 23 24 16Z" fill="#E2E8F0" stroke="#334155" strokeWidth="3" strokeLinejoin="round" />
      <path d="M9 24L19 21M39 24L29 21" stroke="#F8FAFC" strokeWidth="2" strokeLinecap="round" />
      <circle cx="24" cy="17" r="4" fill="#F59E0B" stroke="#4A2500" strokeWidth="2.5" />
    </svg>
  )
}

export function CrInfernoDragonIcon({ className = 'size-8' }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} fill="none">
      <path d="M5 27C11 23 16 24 21 27C16 29 12 32 8 37L5 27Z" fill="#FB923C" stroke="#7C2D12" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M8 27C13 25 17 26 20 29C16 30 13 32 10 34L8 27Z" fill="#FEF08A" />
      <path d="M17 12L24 7L34 11L40 20L35 32L29 36H20L13 30L12 19L17 12Z" fill="#EF4444" stroke="#5C1D12" strokeWidth="3" strokeLinejoin="round" />
      <path d="M18 13L24 10L31 12L35 18L31 20L18 18L14 20L14 16L18 13Z" fill="#F97316" />
      <path d="M15 17L9 13L12 21L16 22L15 17Z" fill="#FACC15" stroke="#7C2D12" strokeWidth="2" strokeLinejoin="round" />
      <path d="M33 17L40 12L37 22L32 23L33 17Z" fill="#FACC15" stroke="#7C2D12" strokeWidth="2" strokeLinejoin="round" />
      <path d="M19 20H31V27H19V20Z" fill="#1E293B" stroke="#451A03" strokeWidth="2.5" />
      <circle cx="25" cy="23.5" r="4.5" fill="#38BDF8" stroke="#075985" strokeWidth="2" />
      <circle cx="26" cy="23" r="1.8" fill="#FEF3C7" />
      <path d="M31 23H38" stroke="#FDE047" strokeWidth="3" strokeLinecap="round" />
      <path d="M37 21L44 19M37 24L43 27" stroke="#FB923C" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  )
}
