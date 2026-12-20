import type { Species } from '../domain/types'

/** Friendly inline SVG animal face illustrations matching the VSNP mockups. */
export function AnimalFace({ species, size = 54 }: { species: Species | 'rat'; size?: number }) {
  switch (species) {
    case 'dog':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <path d="M14 14L22 26L14 34C11 26 11 19 14 14Z" fill="#9E5E2E" />
          <path d="M50 14L42 26L50 34C53 26 53 19 50 14Z" fill="#9E5E2E" />
          <circle cx="32" cy="35" r="19" fill="#C9884B" />
          <ellipse cx="32" cy="41" rx="11" ry="9" fill="#F8E7D2" />
          <circle cx="24" cy="31" r="2.6" fill="#102038" />
          <circle cx="40" cy="31" r="2.6" fill="#102038" />
          <ellipse cx="32" cy="38" rx="4" ry="3" fill="#102038" />
          <path d="M29 43C30.5 45 33.5 45 35 43" stroke="#102038" strokeWidth="2" strokeLinecap="round" />
        </svg>
      )
    case 'cat':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <path d="M14 13L26 22L16 32L14 13Z" fill="#7D899B" />
          <path d="M50 13L38 22L48 32L50 13Z" fill="#7D899B" />
          <path d="M17 17L24 23L18 29L17 17Z" fill="#F2A7B5" />
          <path d="M47 17L40 23L46 29L47 17Z" fill="#F2A7B5" />
          <circle cx="32" cy="36" r="18" fill="#9BA6B5" />
          <ellipse cx="32" cy="41" rx="9" ry="7" fill="#F5F7FA" />
          <circle cx="24" cy="33" r="2.5" fill="#102038" />
          <circle cx="40" cy="33" r="2.5" fill="#102038" />
          <path d="M30 39H34L32 42L30 39Z" fill="#E06D82" />
          <path d="M10 37H21M10 41H21M43 37H54M43 41H54" stroke="#3B495E" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      )
    case 'bird':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <ellipse cx="32" cy="36" rx="17" ry="18" fill="#8C542D" />
          <ellipse cx="32" cy="42" rx="11" ry="11" fill="#F6E6CF" />
          <circle cx="25" cy="30" r="2.5" fill="#102038" />
          <circle cx="39" cy="30" r="2.5" fill="#102038" />
          <path d="M28 33H36L32 40L28 33Z" fill="#F4B23E" />
          <path d="M27 54V58M37 54V58" stroke="#E09422" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      )
    case 'donkey':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <ellipse cx="21" cy="18" rx="5" ry="13" transform="rotate(-12 21 18)" fill="#8B7E74" />
          <ellipse cx="43" cy="18" rx="5" ry="13" transform="rotate(12 43 18)" fill="#8B7E74" />
          <ellipse cx="32" cy="37" rx="15" ry="18" fill="#A3958B" />
          <ellipse cx="32" cy="45" rx="11" ry="9" fill="#E8DDD5" />
          <circle cx="25" cy="32" r="2.4" fill="#102038" />
          <circle cx="39" cy="32" r="2.4" fill="#102038" />
          <circle cx="28" cy="44" r="1.8" fill="#4A413B" />
          <circle cx="36" cy="44" r="1.8" fill="#4A413B" />
        </svg>
      )
    case 'rabbit':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <ellipse cx="24" cy="19" rx="5" ry="14" fill="#F2E9DF" />
          <ellipse cx="40" cy="19" rx="5" ry="14" fill="#F2E9DF" />
          <ellipse cx="24" cy="19" rx="2.5" ry="10" fill="#F2B4BF" />
          <ellipse cx="40" cy="19" rx="2.5" ry="10" fill="#F2B4BF" />
          <circle cx="32" cy="39" r="16" fill="#F7F1EA" />
          <circle cx="25" cy="36" r="2.4" fill="#102038" />
          <circle cx="39" cy="36" r="2.4" fill="#102038" />
          <ellipse cx="32" cy="41" rx="2.5" ry="1.8" fill="#E06D82" />
          <path d="M29 45C30.5 47 33.5 47 35 45" stroke="#102038" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      )
    default:
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <circle cx="17" cy="24" r="9" fill="#9A8F9E" />
          <circle cx="47" cy="24" r="9" fill="#9A8F9E" />
          <circle cx="17" cy="24" r="5" fill="#F0B1BC" />
          <circle cx="47" cy="24" r="5" fill="#F0B1BC" />
          <circle cx="32" cy="37" r="16" fill="#B1A6B5" />
          <circle cx="25" cy="34" r="2.3" fill="#102038" />
          <circle cx="39" cy="34" r="2.3" fill="#102038" />
          <circle cx="32" cy="41" r="3.2" fill="#E66A7F" />
          <path d="M12 40H23M12 44H23M41 40H52M41 44H52" stroke="#3B495E" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      )
  }
}
