export function Logo({ className = "" }: { className?: string }) {
  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <svg width="28" height="28" viewBox="0 0 32 32" fill="none" aria-hidden>
        <rect x="2" y="8" width="28" height="20" rx="4" fill="#1B2A4A" />
        <rect x="2" y="8" width="28" height="6" rx="4" fill="#D9A441" />
        <circle cx="16" cy="20" r="3" fill="#D9A441" />
        <path
          d="M10 8V6a6 6 0 0 1 12 0v2"
          stroke="#1B2A4A"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
      </svg>
      <span className="font-heading font-bold text-xl text-primary tracking-tight">
        Cofre
      </span>
    </div>
  );
}
