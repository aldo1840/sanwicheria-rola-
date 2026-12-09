export function SqueezeBottleIcon({ size = 26, className = '' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 36 36"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <g
        transform="rotate(30 18 18)"
        stroke="currentColor"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M16 4h4l1 4h-6l1-4Z" />
        <path d="M13 8h10v3H13V8Z" />
        <rect x="11" y="11" width="14" height="20" rx="3" />
        <path d="M14.5 16v10" opacity="0.55" />
      </g>
    </svg>
  );
}

export function BurgerLineIcon({ size = 44, className = '' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <g stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 29c0-10 9-16 20-16s20 6 20 16H12Z" />
        <path d="M22 20h1M32 18h1M42 21h1M27 23h1" strokeWidth="2.8" />
        <path d="M9 34c3-2.2 6-2.2 9 0s6 2.2 9 0 6-2.2 9 0 6 2.2 9 0 6-2.2 9 0" />
        <rect x="11" y="38" width="42" height="7" rx="3.5" />
        <path d="M14 45h36v3a5 5 0 0 1-5 5H19a5 5 0 0 1-5-5v-3Z" />
      </g>
    </svg>
  );
}

export function SandwichLineIcon({ size = 44, className = '' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <g stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
        <path d="M10 31c2-9 13-14 25-14 10 0 19 4 19 10 0 4-6 6-14 7L10 31Z" />
        <path d="M22 21l3 3M32 19l3 3M42 20l3 3" />
        <path d="M10 36c4-2 8 2 12 0s8 2 12 0 8 2 12 0 6 1 8-1" />
        <path d="M11 41c9 3 29 3 42-2" />
        <path d="M12 43c2 5 11 7 22 6 11-1 18-4 19-9" />
      </g>
    </svg>
  );
}

export function PlateLineIcon({ size = 44, className = '' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <g stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
        <ellipse cx="32" cy="39" rx="25" ry="12" />
        <path d="M14 38c1-9 9-14 18-14s17 5 18 14c-6 4-30 4-36 0Z" />
        <path d="M21 31c3-2 7-2 11 0s8 2 11 0" />
        <path d="M26 27h1M35 28h1M31 33h1" strokeWidth="2.8" />
      </g>
    </svg>
  );
}

export function DrinkLineIcon({ size = 40, className = '' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <g stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
        <path d="M21 20h22l-3 33H24l-3-33Z" />
        <path d="M18 20h28" />
        <path d="M35 20l3-10h7" />
        <path d="M23 32h18" opacity="0.6" />
        <circle cx="29" cy="40" r="1.5" fill="currentColor" />
        <circle cx="35" cy="44" r="1.5" fill="currentColor" />
      </g>
    </svg>
  );
}

export function FriesLineIcon({ size = 40, className = '' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <g stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
        <path d="M18 28h28l-4 24H22l-4-24Z" />
        <path d="M22 28l-2-13h4l2 13M28 28V12h4v16M35 28l1-15h4l-1 15M42 28l2-11h3l-2 11" />
        <path d="M25 38h14" opacity="0.6" />
      </g>
    </svg>
  );
}

export function ExtraLineIcon({ size = 40, className = '' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <g stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="32" cy="32" r="18" />
        <path d="M32 23v18M23 32h18" />
      </g>
    </svg>
  );
}

export function ProductGlyph({ type = 'sandwich', size = 40, className = '' }) {
  switch (type) {
    case 'burger':
      return <BurgerLineIcon size={size} className={className} />;
    case 'plate':
      return <PlateLineIcon size={size} className={className} />;
    case 'drink':
      return <DrinkLineIcon size={size} className={className} />;
    case 'fries':
      return <FriesLineIcon size={size} className={className} />;
    case 'extra':
      return <ExtraLineIcon size={size} className={className} />;
    default:
      return <SandwichLineIcon size={size} className={className} />;
  }
}

export function InstagramIcon({ size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="2.5" y="2.5" width="19" height="19" rx="5.5" stroke="currentColor" strokeWidth="2" />
      <circle cx="12" cy="12" r="4.2" stroke="currentColor" strokeWidth="2" />
      <circle cx="17.6" cy="6.4" r="1.2" fill="currentColor" />
    </svg>
  );
}

export function WhatsAppIcon({ size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M20.5 11.8a8.5 8.5 0 0 1-12.5 7.5L3.5 20.5l1.3-4.3A8.5 8.5 0 1 1 20.5 11.8Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M9.4 8.9c-.2-.4-.4-.4-.7-.4h-.6c-.2 0-.6.1-.9.5-.3.4-1.1 1.1-1.1 2.7s1.1 3.1 1.3 3.3c.2.2 2.2 3.5 5.4 4.7 2.6 1 3.2.8 3.8.7.6-.1 1.9-.8 2.1-1.5.3-.7.3-1.3.2-1.5-.1-.2-.3-.3-.7-.5l-2.1-1c-.3-.1-.5-.2-.8.2-.2.4-.9 1.1-1.1 1.3-.2.2-.4.3-.8.1s-1.5-.6-2.9-1.8c-1.1-1-1.8-2.2-2-2.5-.2-.4 0-.6.2-.8l.5-.6c.2-.2.2-.4.3-.6.1-.2 0-.4 0-.6l-.9-2Z"
        fill="currentColor"
      />
    </svg>
  );
}
