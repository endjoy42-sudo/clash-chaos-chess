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
      <defs>
        <linearGradient id="valkyrie-axe-steel" x1="5" y1="10" x2="42" y2="32" gradientUnits="userSpaceOnUse">
          <stop stopColor="#FFF7D6" />
          <stop offset=".42" stopColor="#CBD5E1" />
          <stop offset="1" stopColor="#64748B" />
        </linearGradient>
        <linearGradient id="valkyrie-axe-wood" x1="21" y1="9" x2="28" y2="45" gradientUnits="userSpaceOnUse">
          <stop stopColor="#F6C66A" />
          <stop offset=".45" stopColor="#9A5525" />
          <stop offset="1" stopColor="#4A2500" />
        </linearGradient>
      </defs>
      <path d="M22 10C15 6 7 9 4 16C0 25 6 34 15 34C20 34 23 31 25 27C18 30 11 25 11 19C11 15 16 12 23 13L22 10Z" fill="url(#valkyrie-axe-steel)" stroke="#8A4B08" strokeWidth="3.2" strokeLinejoin="round" />
      <path d="M26 10C33 6 41 9 44 16C48 25 42 34 33 34C28 34 25 31 23 27C30 30 37 25 37 19C37 15 32 12 25 13L26 10Z" fill="url(#valkyrie-axe-steel)" stroke="#8A4B08" strokeWidth="3.2" strokeLinejoin="round" />
      <path d="M7 16C10 11 15 10 19 12M41 16C38 11 33 10 29 12" stroke="#FFF7D6" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M22 12H26V43L24 46L22 43V12Z" fill="url(#valkyrie-axe-wood)" stroke="#4A2500" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M19 16H29M20 20H28" stroke="#FCD34D" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M22 39H26" stroke="#FDE68A" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  )
}

export function CrInfernoDragonIcon({ className = 'size-8' }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} fill="none">
      <defs>
        <linearGradient id="inferno-steel" x1="9" y1="9" x2="38" y2="39" gradientUnits="userSpaceOnUse">
          <stop stopColor="#64748B" />
          <stop offset=".4" stopColor="#26364D" />
          <stop offset="1" stopColor="#111827" />
        </linearGradient>
        <linearGradient id="inferno-lens" x1="27" y1="17" x2="39" y2="31" gradientUnits="userSpaceOnUse">
          <stop stopColor="#FFF7AE" />
          <stop offset=".38" stopColor="#FB923C" />
          <stop offset="1" stopColor="#DC2626" />
        </linearGradient>
        <linearGradient id="inferno-beam" x1="34" y1="24" x2="49" y2="24" gradientUnits="userSpaceOnUse">
          <stop stopColor="#F97316" stopOpacity=".9" />
          <stop offset="1" stopColor="#FDE047" stopOpacity=".18" />
        </linearGradient>
        <filter id="inferno-glow" x="26" y="12" width="27" height="26" filterUnits="userSpaceOnUse">
          <feGaussianBlur stdDeviation="2.2" />
        </filter>
      </defs>
      <path d="M29 19L47 13L42 23L48 25L41 28L47 35L29 29Z" fill="url(#inferno-beam)" filter="url(#inferno-glow)" />
      <path d="M31 21L47 17L42 23L47 25L41 27L46 32L31 28Z" fill="url(#inferno-beam)" />
      <path d="M14 15L10 8L19 12M32 12L37 7L38 16" fill="#475569" stroke="#111827" strokeWidth="2.8" strokeLinejoin="round" />
      <path d="M9 18C9 11 16 8 24 8C32 8 39 11 39 18V30C39 36 32 40 24 40C16 40 9 36 9 30V18Z" fill="url(#inferno-steel)" stroke="#0B1220" strokeWidth="3" />
      <path d="M11 17C16 21 32 21 37 17M11 32C16 28 32 28 37 32" stroke="#94A3B8" strokeWidth="2.2" />
      <path d="M13 17C17 19 31 19 35 17M13 32C17 30 31 30 35 32" stroke="#0F172A" strokeWidth="1.5" />
      <circle cx="15" cy="13" r="1.2" fill="#CBD5E1" />
      <circle cx="33" cy="13" r="1.2" fill="#CBD5E1" />
      <circle cx="15" cy="36" r="1.2" fill="#CBD5E1" />
      <circle cx="33" cy="36" r="1.2" fill="#CBD5E1" />
      <path d="M18 22H31V28H18V22Z" fill="#0B1220" stroke="#94A3B8" strokeWidth="2" />
      <circle cx="31" cy="25" r="6.4" fill="url(#inferno-lens)" stroke="#7C2D12" strokeWidth="2.4" />
      <circle cx="31" cy="25" r="3.3" fill="#FDBA74" opacity=".85" />
      <path d="M29 23L32 22" stroke="#FFF7AE" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M35 20L39 18M36 25H41M35 30L39 32" stroke="#FDE047" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  )
}

export function CrFishermanAnchorIcon({ className = 'size-8' }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} fill="none">
      <defs>
        <linearGradient id="fisherman-anchor-metal" x1="9" y1="12" x2="39" y2="43" gradientUnits="userSpaceOnUse">
          <stop stopColor="#BAE6FD" />
          <stop offset=".45" stopColor="#38BDF8" />
          <stop offset="1" stopColor="#075985" />
        </linearGradient>
      </defs>
      <path d="M38 5V12C38 17 34 19 30 20" stroke="#FBBF24" strokeWidth="2.8" strokeLinecap="round" />
      <path d="M35 6C35 4.3 36.3 3 38 3C39.7 3 41 4.3 41 6C41 7.7 39.7 9 38 9C36.3 9 35 7.7 35 6Z" fill="#FDE68A" stroke="#92400E" strokeWidth="1.8" />
      <path d="M24 12V35M13 20H35M24 20V34C24 40 18 43 13 39L8 34M24 34C24 40 30 43 35 39L40 34" stroke="#0C4A6E" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M24 12V35M13 20H35M24 20V34C24 40 18 43 13 39L8 34M24 34C24 40 30 43 35 39L40 34" stroke="url(#fisherman-anchor-metal)" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M13 20H35M24 24V31" stroke="#FDE68A" strokeWidth="1.2" strokeLinecap="round" opacity=".9" />
      <circle cx="24" cy="13" r="3" fill="#FBBF24" stroke="#78350F" strokeWidth="2" />
      <path d="M7 34L11 35M37 35L41 34" stroke="#FBBF24" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  )
}

export function CrPhoenixIcon({ className = 'size-8' }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} fill="none">
      <defs>
        <linearGradient id="phoenix-feathers" x1="9" y1="10" x2="39" y2="41" gradientUnits="userSpaceOnUse">
          <stop stopColor="#FEF08A" />
          <stop offset=".45" stopColor="#FB923C" />
          <stop offset="1" stopColor="#DC2626" />
        </linearGradient>
      </defs>
      <path d="M23 28C18 21 11 17 4 17C8 23 9 29 8 35C14 32 18 32 22 35" fill="url(#phoenix-feathers)" stroke="#7C2D12" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M25 28C30 21 37 17 44 17C40 23 39 29 40 35C34 32 30 32 26 35" fill="url(#phoenix-feathers)" stroke="#7C2D12" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M23 13C25 17 28 18 31 19L28 22C32 23 34 26 33 30L29 29C30 34 27 39 24 43C21 39 18 34 19 29L15 31C14 27 16 23 20 21L17 19C20 18 22 16 23 13Z" fill="url(#phoenix-feathers)" stroke="#7C2D12" strokeWidth="2.8" strokeLinejoin="round" />
      <path d="M24 14L25 7L30 11L34 8L33 16L29 19" fill="#FACC15" stroke="#7C2D12" strokeWidth="2.2" strokeLinejoin="round" />
      <path d="M30 20L37 22L31 25Z" fill="#FDE047" stroke="#7C2D12" strokeWidth="1.8" strokeLinejoin="round" />
      <circle cx="28" cy="17" r="1.1" fill="#1F2937" />
      <path d="M22 28L24 35L26 28M12 22L18 27M36 22L30 27" stroke="#FFF7AE" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M18 38L16 43M24 39V46M30 38L32 43" stroke="#FB923C" strokeWidth="2" strokeLinecap="round" />
    </svg>
  )
}
