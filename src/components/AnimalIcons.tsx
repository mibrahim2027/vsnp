import type { Species } from '../domain/types'

/**
 * Refined duotone editorial illustrations of local Pakistani stray animals & wildlife.
 * Lightweight inline SVGs; never stock pedigree pets.
 */
export function AnimalFace({ species, size = 48 }: { species: Species | 'rat'; size?: number }) {
  switch (species) {
    case 'dog':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <path d="M18 22L11 33C9 36 12 40 16 38L22 30Z" fill="#A0653B" stroke="#162847" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M46 22L53 33C55 36 52 40 48 38L42 30Z" fill="#A0653B" stroke="#162847" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M21 53C21 44 25 38 32 38C39 38 43 44 43 53" fill="#C98A55" stroke="#162847" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="32" cy="29" r="15" fill="#C98A55" stroke="#162847" strokeWidth="2.2" />
          <ellipse cx="32" cy="34" rx="9" ry="7.5" fill="#F3E6D3" />
          <circle cx="26" cy="26.5" r="2.1" fill="#162847" />
          <circle cx="38" cy="26.5" r="2.1" fill="#162847" />
          <path d="M28.5 32.5C28.5 30.8 35.5 30.8 35.5 32.5C35.5 34.4 33.4 35.5 32 35.5C30.6 35.5 28.5 34.4 28.5 32.5Z" fill="#162847" />
          <path d="M32 35.5V37.8M29 38.2C30.5 39.6 33.5 39.6 35 38.2" stroke="#162847" strokeWidth="1.9" strokeLinecap="round" />
          <path d="M22 46H42" stroke="#164CA6" strokeWidth="3.2" strokeLinecap="round" />
        </svg>
      )
    case 'cat':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <path d="M19 25L15 11L27 19Z" fill="#8C9AB0" stroke="#162847" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M45 25L49 11L37 19Z" fill="#8C9AB0" stroke="#162847" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M19.5 22L17.6 15L24 19.5Z" fill="#E6B0BA" />
          <path d="M44.5 22L46.4 15L40 19.5Z" fill="#E6B0BA" />
          <path d="M21 53C21 44.5 25.5 39.5 32 39.5C38.5 39.5 43 44.5 43 53" fill="#9AA7BA" stroke="#162847" strokeWidth="2.2" strokeLinecap="round" />
          <ellipse cx="32" cy="31" rx="15.5" ry="13.5" fill="#9AA7BA" stroke="#162847" strokeWidth="2.2" />
          <path d="M28 19.5V23.5M32 18.5V24M36 19.5V23.5" stroke="#5D6B80" strokeWidth="2.2" strokeLinecap="round" />
          <ellipse cx="32" cy="35.5" rx="7.5" ry="5.8" fill="#EFF3F8" />
          <circle cx="25.5" cy="29.5" r="2.1" fill="#162847" />
          <circle cx="38.5" cy="29.5" r="2.1" fill="#162847" />
          <path d="M30 33.8H34L32 36.2Z" fill="#C97485" />
          <path d="M11 33.5H20.5M11.5 37.5H20.5M43.5 33.5H53M43.5 37.5H52.5" stroke="#394B66" strokeWidth="1.7" strokeLinecap="round" />
        </svg>
      )
    case 'bird':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <path d="M26 48V55M38 48V55M23 55H29M35 55H41" stroke="#C78A3B" strokeWidth="2.4" strokeLinecap="round" />
          <ellipse cx="32" cy="36" rx="15" ry="14" fill="#7C8FA6" stroke="#162847" strokeWidth="2.2" />
          <path d="M21 31C26 27 38 27 43 31C42 40 37.5 47 32 47C26.5 47 22 40 21 31Z" fill="#DFE7F2" />
          <path d="M17 33C17 39 20 44 25 45" stroke="#536882" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M47 33C47 39 44 44 39 45" stroke="#536882" strokeWidth="2.6" strokeLinecap="round" />
          <circle cx="32" cy="21" r="10.5" fill="#637B99" stroke="#162847" strokeWidth="2.2" />
          <path d="M24 26.5C29 29 35 29 40 26.5" stroke="#2D8C85" strokeWidth="2.8" strokeLinecap="round" />
          <circle cx="28" cy="20" r="1.9" fill="#162847" />
          <circle cx="36" cy="20" r="1.9" fill="#162847" />
          <path d="M29 22.8H35L32 27.6Z" fill="#D99B38" stroke="#162847" strokeWidth="1.7" strokeLinejoin="round" />
        </svg>
      )
    case 'donkey':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <path d="M22 23L16 8C15 6 20 5 22 8L28 21Z" fill="#8E857F" stroke="#162847" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M42 23L48 8C49 6 44 5 42 8L36 21Z" fill="#8E857F" stroke="#162847" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M23 53C23 45 26.5 41 32 41C37.5 41 41 45 41 53" fill="#9E948E" stroke="#162847" strokeWidth="2.2" strokeLinecap="round" />
          <rect x="20" y="19" width="24" height="28" rx="12" fill="#A59B95" stroke="#162847" strokeWidth="2.2" />
          <ellipse cx="32" cy="40" rx="10.5" ry="7.5" fill="#EBE3DC" stroke="#162847" strokeWidth="1.8" />
          <path d="M28 19C29.5 16.5 34.5 16.5 36 19" stroke="#4F4742" strokeWidth="3.2" strokeLinecap="round" />
          <circle cx="26.5" cy="29" r="2" fill="#162847" />
          <circle cx="37.5" cy="29" r="2" fill="#162847" />
          <circle cx="28.5" cy="39.5" r="1.6" fill="#4F4742" />
          <circle cx="35.5" cy="39.5" r="1.6" fill="#4F4742" />
        </svg>
      )
    case 'rabbit':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <ellipse cx="24" cy="18" rx="4.5" ry="12" transform="rotate(-10 24 18)" fill="#ECE3D8" stroke="#162847" strokeWidth="2.2" />
          <ellipse cx="40" cy="18" rx="4.5" ry="12" transform="rotate(10 40 18)" fill="#ECE3D8" stroke="#162847" strokeWidth="2.2" />
          <ellipse cx="24" cy="18" rx="2" ry="7.8" transform="rotate(-10 24 18)" fill="#E3B1BC" />
          <ellipse cx="40" cy="18" rx="2" ry="7.8" transform="rotate(10 40 18)" fill="#E3B1BC" />
          <path d="M22 53C22 45.5 26 42 32 42C38 42 42 45.5 42 53" fill="#F2EAE0" stroke="#162847" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="32" cy="35" r="13.5" fill="#F2EAE0" stroke="#162847" strokeWidth="2.2" />
          <circle cx="26.5" cy="32.5" r="2" fill="#162847" />
          <circle cx="37.5" cy="32.5" r="2" fill="#162847" />
          <ellipse cx="32" cy="37.5" rx="2.6" ry="1.8" fill="#CF7D8D" />
          <path d="M32 39.3V41.5M29.2 41.8C30.4 43 33.6 43 34.8 41.8" stroke="#162847" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      )
    default:
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <circle cx="19" cy="24" r="7.5" fill="#A89FA8" stroke="#162847" strokeWidth="2.2" />
          <circle cx="45" cy="24" r="7.5" fill="#A89FA8" stroke="#162847" strokeWidth="2.2" />
          <circle cx="19" cy="24" r="3.8" fill="#E3B1BC" />
          <circle cx="45" cy="24" r="3.8" fill="#E3B1BC" />
          <path d="M22 53C22 45 26 41 32 41C38 41 42 45 42 53" fill="#B5ACB6" stroke="#162847" strokeWidth="2.2" strokeLinecap="round" />
          <ellipse cx="32" cy="35" rx="14" ry="12.5" fill="#B5ACB6" stroke="#162847" strokeWidth="2.2" />
          <circle cx="26.5" cy="32" r="2" fill="#162847" />
          <circle cx="37.5" cy="32" r="2" fill="#162847" />
          <circle cx="32" cy="38.2" r="2.7" fill="#CF7D8D" stroke="#162847" strokeWidth="1.5" />
          <path d="M13 37.5H22M14 41.2H22M42 37.5H51M42 41.2H50" stroke="#394B66" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      )
  }
}

/** Minimal 8-point Pakistani geometric ceramic star-shield mark for VSNP branding. */
export function VsnLogoMark({ size = 28, className }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 36 36" fill="none" aria-hidden="true" className={className}>
      <rect x="6" y="6" width="24" height="24" rx="4" stroke="currentColor" strokeWidth="2.2" />
      <rect
        x="6"
        y="6"
        width="24"
        height="24"
        rx="4"
        transform="rotate(45 18 18)"
        stroke="currentColor"
        strokeWidth="2.2"
      />
      <circle cx="18" cy="18" r="4.5" fill="currentColor" />
    </svg>
  )
}

/** Ultra-subtle 5% opacity geometric Multan ceramic lattice reserved for the Home hero backdrop only. */
export function CeramicLatticeBg() {
  return (
    <svg
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.06]"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <pattern id="vsnp-multan-lattice" width="56" height="56" patternUnits="userSpaceOnUse">
          <path
            d="M28 4L52 28L28 52L4 28Z"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.1"
          />
          <rect
            x="16"
            y="16"
            width="24"
            height="24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.1"
          />
          <circle cx="28" cy="28" r="3" fill="none" stroke="currentColor" strokeWidth="1.1" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#vsnp-multan-lattice)" />
    </svg>
  )
}
