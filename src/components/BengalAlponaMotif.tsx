export function BengalAlponaDivider({ className = '' }: { className?: string }) {
  return (
    <div
      className={`flex items-center justify-center gap-4 ${className}`}
      aria-hidden="true"
    >
      <span className="h-px flex-1 bg-gradient-to-r from-transparent via-[#E6DEC8] to-[#C59B27]" />
      <svg
        viewBox="0 0 120 32"
        className="h-7 w-28 shrink-0 text-[#9A7214]"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.2"
      >
        {/* Central Bengal Alpona Lotus (Padma) */}
        <path d="M60 4 C64 11, 64 19, 60 26 C56 19, 56 11, 60 4 Z" />
        <path d="M60 26 C52 21, 47 14, 49 8 C54 11, 57 17, 60 26 Z" />
        <path d="M60 26 C68 21, 73 14, 71 8 C66 11, 63 17, 60 26 Z" />
        {/* Side Alpona Conch & Rice-Scroll Flourishes */}
        <path d="M44 16 C36 16, 32 10, 24 12 C18 13.5, 16 18, 22 20 C27 21.5, 31 18, 35 16" />
        <path d="M76 16 C84 16, 88 10, 96 12 C102 13.5, 104 18, 98 20 C93 21.5, 89 18, 85 16" />
        <circle cx="10" cy="16" r="1.6" fill="currentColor" />
        <circle cx="110" cy="16" r="1.6" fill="currentColor" />
        <circle cx="60" cy="28.5" r="1.3" fill="currentColor" />
      </svg>
      <span className="h-px flex-1 bg-gradient-to-l from-transparent via-[#E6DEC8] to-[#C59B27]" />
    </div>
  );
}

export function BengalAlponaCornerCrest({
  className = '',
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 64 64"
      className={`text-[#C59B27]/55 ${className}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.2"
      aria-hidden="true"
    >
      <path d="M4 4 L4 34 C4 20, 14 10, 28 10" />
      <path d="M4 4 L34 4 C20 4, 10 14, 10 28" />
      <path d="M12 12 C18 12, 22 16, 22 22 C16 22, 12 18, 12 12 Z" />
      <circle cx="28" cy="28" r="1.5" fill="currentColor" />
    </svg>
  );
}

export function BengalRoyalCrownCrest({
  className = '',
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 120 56"
      className={`text-[#8C6511] ${className}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.3"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {/* Royal Lotus Spire */}
      <path d="M60 6 C65 16, 65 26, 60 36 C55 26, 55 16, 60 6 Z" />
      <path d="M60 36 C49 30, 42 21, 45 13 C52 17, 56 25, 60 36 Z" />
      <path d="M60 36 C71 30, 78 21, 75 13 C68 17, 64 25, 60 36 Z" />
      {/* Crown Arches */}
      <path d="M24 38 C30 24, 42 22, 50 36" />
      <path d="M96 38 C90 24, 78 22, 70 36" />
      <path d="M14 40 C20 31, 28 31, 34 38" />
      <path d="M106 40 C100 31, 92 31, 86 38" />
      {/* Royal Base Band */}
      <path d="M18 42 L102 42" />
      <path d="M26 47 L94 47" />
      {/* Jewels */}
      <circle cx="60" cy="4" r="1.8" fill="#C59B27" stroke="none" />
      <circle cx="37" cy="24" r="1.6" fill="#C59B27" stroke="none" />
      <circle cx="83" cy="24" r="1.6" fill="#C59B27" stroke="none" />
      <circle cx="14" cy="36" r="1.4" fill="#C59B27" stroke="none" />
      <circle cx="106" cy="36" r="1.4" fill="#C59B27" stroke="none" />
    </svg>
  );
}

export function BengalShankhaKalkaCrest({
  className = '',
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 140 48"
      className={`text-[#8C6511] ${className}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.25"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {/* Left Kalka Paisley Scroll */}
      <path d="M48 26 C38 14, 22 14, 16 24 C12 31, 20 38, 30 35 C37 33, 41 28, 48 26 Z" />
      <path d="M24 23 C27 20, 32 21, 32 25 C32 29, 27 30, 24 27" />
      {/* Right Kalka Paisley Scroll */}
      <path d="M92 26 C102 14, 118 14, 124 24 C128 31, 120 38, 110 35 C103 33, 99 28, 92 26 Z" />
      <path d="M116 23 C113 20, 108 21, 108 25 C108 29, 113 30, 116 27" />
      {/* Central Shankha-Padma Medallion */}
      <path d="M70 7 C76 15, 76 26, 70 36 C64 26, 64 15, 70 7 Z" />
      <path d="M70 36 C60 31, 54 22, 57 14 C64 18, 67 26, 70 36 Z" />
      <path d="M70 36 C80 31, 86 22, 83 14 C76 18, 73 26, 70 36 Z" />
      <path d="M52 40 Q70 45 88 40" />
      {/* Subtle Bengali Sindoor Bindu & Gold Dots */}
      <circle cx="70" cy="21" r="2.3" fill="#8F2D24" stroke="none" />
      <circle cx="10" cy="25" r="1.5" fill="#C59B27" stroke="none" />
      <circle cx="130" cy="25" r="1.5" fill="#C59B27" stroke="none" />
    </svg>
  );
}

/**
 * Raja Krishnachandra Roy (Nadia Rajbari) inspired royal crest emblem
 * serving as Folkery's primary brand icon.
 */
export function RajaKrishnachandraRoyalIcon({
  className = '',
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 80 80"
      className={className}
      fill="none"
      aria-hidden="true"
    >
      {/* Royal Medallion Backdrop */}
      <circle
        cx="40"
        cy="40"
        r="37"
        fill="#FAF6EC"
        stroke="#C59B27"
        strokeWidth="2"
      />
      <circle
        cx="40"
        cy="40"
        r="33.5"
        stroke="#8C6511"
        strokeWidth="0.9"
        strokeDasharray="2.5 2"
      />

      {/* Scalloped Padma Lotus Halo Petals around Crest */}
      <path
        d="M40 7.5 L42.5 11.5 L37.5 11.5 Z"
        fill="#C59B27"
      />
      <circle cx="14" cy="40" r="1.5" fill="#8C6511" />
      <circle cx="66" cy="40" r="1.5" fill="#8C6511" />

      {/* Traditional Bengali Maharaja Pagri / Raj-Mukut & Kalgi Plume */}
      {/* Upright Kalgi Feather Plume */}
      <path
        d="M42 18 C44 12, 50 9.5, 53 12 C51 15.5, 47 18.5, 43.5 21 Z"
        fill="#C59B27"
        stroke="#6E4F0D"
        strokeWidth="1"
        strokeLinejoin="round"
      />
      {/* Central Sarpech Ruby Jewel */}
      <ellipse
        cx="40.5"
        cy="21.5"
        rx="2.3"
        ry="3"
        fill="#8F2D24"
        stroke="#6E4F0D"
        strokeWidth="0.9"
      />
      <circle cx="40.5" cy="17.5" r="1.3" fill="#FFFDF9" stroke="#6E4F0D" strokeWidth="0.7" />

      {/* Layered Royal Krishnanagar Pagri (Turban Crown) */}
      <path
        d="M23 33.5 C23 23.5, 30.5 18.5, 40 18.5 C49.5 18.5, 57 23.5, 57 33.5 C52 31.5, 46 30.8, 40 30.8 C34 30.8, 28 31.5, 23 33.5 Z"
        fill="#C59B27"
        stroke="#5C4008"
        strokeWidth="1.25"
        strokeLinejoin="round"
      />
      {/* Diagonal Pagri Gold Bands */}
      <path
        d="M25.5 28.5 Q39 23 54.5 28.5"
        stroke="#FAF6EC"
        strokeWidth="1.15"
        strokeLinecap="round"
      />
      <path
        d="M24 31.8 Q40 27.2 56 31.8"
        stroke="#5C4008"
        strokeWidth="1.1"
        strokeLinecap="round"
      />
      {/* Pearl Mukta-Mala Trim along Crown Rim */}
      <circle cx="29" cy="31.5" r="1" fill="#FFFDF9" />
      <circle cx="34.5" cy="30.6" r="1" fill="#FFFDF9" />
      <circle cx="40" cy="30.3" r="1.1" fill="#FFFDF9" />
      <circle cx="45.5" cy="30.6" r="1" fill="#FFFDF9" />
      <circle cx="51" cy="31.5" r="1" fill="#FFFDF9" />

      {/* Maharaja Visage & Dignified Royal Moustache */}
      <path
        d="M29.5 33.2 C29.2 41, 33.2 48.5, 40 49.5 C46.8 48.5, 50.8 41, 50.5 33.2"
        fill="#F2E4C6"
        stroke="#5C4008"
        strokeWidth="1.25"
        strokeLinejoin="round"
      />
      {/* Tilak Mark */}
      <path
        d="M40 33.2 L40 36.2"
        stroke="#8F2D24"
        strokeWidth="1.3"
        strokeLinecap="round"
      />
      {/* Serene Royal Eyes & Brows */}
      <path
        d="M33.2 37.8 Q35.5 36.8 37.5 37.8"
        stroke="#1A1815"
        strokeWidth="1.15"
        strokeLinecap="round"
      />
      <path
        d="M42.5 37.8 Q44.5 36.8 46.8 37.8"
        stroke="#1A1815"
        strokeWidth="1.15"
        strokeLinecap="round"
      />
      {/* Classic Curved Bengali Maharaja Moustache */}
      <path
        d="M40 42.5 C37.2 41.8, 34.5 44, 32 42.4 C34 45, 37.6 44.6, 40 43.3 C42.4 44.6, 46 45, 48 42.4 C45.5 44, 42.8 41.8, 40 42.5 Z"
        fill="#1A1815"
      />

      {/* Royal Choga Robe & Satlada Gold Pearl Collar */}
      <path
        d="M19.5 64.5 C21.5 53.5, 29.5 49.5, 40 49.5 C50.5 49.5, 58.5 53.5, 60.5 64.5 C54.5 69, 47.5 71, 40 71 C32.5 71, 25.5 69, 19.5 64.5 Z"
        fill="#8C6511"
        stroke="#5C4008"
        strokeWidth="1.25"
        strokeLinejoin="round"
      />
      {/* Royal Gold Kantha Necklace Loop */}
      <path
        d="M29.5 52 C33.5 58.5, 46.5 58.5, 50.5 52"
        stroke="#F6D878"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="M32 51 C35.5 55.2, 44.5 55.2, 48 51"
        stroke="#FFFDF9"
        strokeWidth="1"
        strokeLinecap="round"
      />
      <circle cx="40" cy="57.2" r="1.7" fill="#8F2D24" stroke="#F6D878" strokeWidth="0.8" />
    </svg>
  );
}



