export function RxMark({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M6.5 4.5h6.4a3.7 3.7 0 0 1 0 7.4H6.5V4.5Z" stroke="currentColor" strokeWidth="1.8" />
      <path d="M6.5 12h3.6" stroke="currentColor" strokeWidth="1.8" />
      <path d="M13.2 12.2 18.6 20" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M18.4 14.4 13.4 20" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

export function CanadaFlag({ width = 18, height = 12 }: { width?: number; height?: number }) {
  return (
    <svg width={width} height={height} viewBox="0 0 18 12" aria-hidden="true">
      <rect width="18" height="12" rx="1.2" fill="#FFFFFF" />
      <rect width="4.6" height="12" fill="#D52B1E" />
      <rect x="13.4" width="4.6" height="12" fill="#D52B1E" />
      <path
        d="M9 2.1 9.7 3.8h1.6l-1.2.9.5 1.6L9 5.4 7.4 6.3l.5-1.6-1.2-.9h1.6L9 2.1Z"
        fill="#D52B1E"
      />
      <path d="M9 5.2v4.2" stroke="#D52B1E" strokeWidth="0.7" />
    </svg>
  );
}

export function MicrosoftMark() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
      <rect width="8" height="8" fill="#F25022" />
      <rect x="10" width="8" height="8" fill="#7FBA00" />
      <rect y="10" width="8" height="8" fill="#00A4EF" />
      <rect x="10" y="10" width="8" height="8" fill="#FFB900" />
    </svg>
  );
}

export function PrescriptionArt({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 170 190" aria-hidden="true">
      <circle cx="112" cy="108" r="58" fill="#F4F0F8" />
      <rect x="18" y="22" width="92" height="124" rx="12" fill="#FFFFFF" stroke="#503279" strokeWidth="2.5" />
      <path d="M18 40h92v-6a12 12 0 0 0-12-12H30a12 12 0 0 0-12 12v6Z" fill="#503279" />
      <rect x="48" y="14" width="28" height="16" rx="4" fill="#89C7EC" />
      <text x="64" y="92" textAnchor="middle" fontFamily="Inter, sans-serif" fontSize="30" fontWeight="700" fill="#503279">
        Rx
      </text>
      <rect x="34" y="108" width="60" height="6" rx="3" fill="#E3DCEB" />
      <rect x="34" y="120" width="42" height="6" rx="3" fill="#E3DCEB" />
      <rect x="112" y="78" width="36" height="64" rx="10" fill="#503279" />
      <rect x="118" y="64" width="24" height="18" rx="5" fill="#89C7EC" />
      <path d="M130 96l2.2 4.4h4.6l-3.6 2.8 1.4 4.6-4.6-3-4.6 3 1.4-4.6-3.6-2.8h4.6L130 96Z" fill="#FFFFFF" />
      <rect x="86" y="146" width="40" height="16" rx="8" fill="#89C7EC" transform="rotate(-22 106 154)" />
      <rect x="118" y="150" width="40" height="16" rx="8" fill="#503279" transform="rotate(16 138 158)" />
    </svg>
  );
}
