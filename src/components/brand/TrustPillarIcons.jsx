/**
 * Art-directed layered metallic & jewel-toned SVG emblems for the HomePage trust guarantees bar.
 */
export function VerifiedMerchantEmblem() {
  return (
    <div className="w-12 h-12 rounded-2xl bg-[linear-gradient(145deg,#24132F_0%,#41205F_52%,#6655C8_100%)] ring-1 ring-[#D8B779]/35 shadow-[0_10px_22px_-8px_rgba(65,32,95,0.5)] flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform duration-300">
      <svg viewBox="0 0 36 36" className="w-7 h-7" fill="none" aria-hidden="true">
        <defs>
          <linearGradient id="kc-gold-1" x1="8" y1="6" x2="28" y2="30" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFF8F0" />
            <stop offset="55%" stopColor="#D8B779" />
            <stop offset="100%" stopColor="#B89049" />
          </linearGradient>
          <linearGradient id="kc-glass-1" x1="9" y1="5" x2="27" y2="31" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#A694F5" stopOpacity="0.42" />
            <stop offset="100%" stopColor="#6655C8" stopOpacity="0.16" />
          </linearGradient>
        </defs>
        <path
          d="M18 4.5L7.5 9V17.4C7.5 24.1 11.95 29.8 18 31.5C24.05 29.8 28.5 24.1 28.5 17.4V9L18 4.5Z"
          fill="url(#kc-glass-1)"
          stroke="url(#kc-gold-1)"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        <path
          d="M18 8L10.5 11.2V17.3C10.5 22.1 13.65 26.2 18 27.6C22.35 26.2 25.5 22.1 25.5 17.3V11.2L18 8Z"
          fill="#24132F"
          fillOpacity="0.35"
        />
        <path
          d="M13.6 18.2L16.7 21.3L22.8 14.8"
          stroke="url(#kc-gold-1)"
          strokeWidth="2.3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}

export function CourierExpressEmblem() {
  return (
    <div className="w-12 h-12 rounded-2xl bg-[linear-gradient(145deg,#2E132D_0%,#7A2050_54%,#A52D68_100%)] ring-1 ring-[#D8B779]/35 shadow-[0_10px_22px_-8px_rgba(165,45,104,0.48)] flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform duration-300">
      <svg viewBox="0 0 36 36" className="w-7 h-7" fill="none" aria-hidden="true">
        <defs>
          <linearGradient id="kc-gold-2" x1="6" y1="6" x2="30" y2="30" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFF8F0" />
            <stop offset="55%" stopColor="#E97875" />
            <stop offset="100%" stopColor="#D8B779" />
          </linearGradient>
        </defs>
        <path
          d="M18 5L29 11V25L18 31L7 25V11L18 5Z"
          fill="#FFF8F0"
          fillOpacity="0.1"
          stroke="url(#kc-gold-2)"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        <path
          d="M7 11L18 17L29 11"
          stroke="url(#kc-gold-2)"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        <path
          d="M18 17V31"
          stroke="url(#kc-gold-2)"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        <path
          d="M12.5 8L23.5 14"
          stroke="#FFF8F0"
          strokeOpacity="0.7"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}

export function BuyerReturnEmblem() {
  return (
    <div className="w-12 h-12 rounded-2xl bg-[linear-gradient(145deg,#0C3529_0%,#145A45_54%,#197A5C_100%)] ring-1 ring-[#D8B779]/35 shadow-[0_10px_22px_-8px_rgba(20,90,69,0.48)] flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform duration-300">
      <svg viewBox="0 0 36 36" className="w-7 h-7" fill="none" aria-hidden="true">
        <defs>
          <linearGradient id="kc-gold-3" x1="8" y1="6" x2="28" y2="30" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFF8F0" />
            <stop offset="60%" stopColor="#D8B779" />
            <stop offset="100%" stopColor="#B89049" />
          </linearGradient>
        </defs>
        <path
          d="M27.5 14.5C26.1 10.1 22.3 7 17.8 7C12.9 7 8.8 10.6 8 15.3"
          stroke="#FFF8F0"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <path
          d="M24.2 14.6H28.3V10.5"
          stroke="#FFF8F0"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M8.5 21.5C9.9 25.9 13.7 29 18.2 29C23.1 29 27.2 25.4 28 20.7"
          stroke="url(#kc-gold-3)"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <path
          d="M11.8 21.4H7.7V25.5"
          stroke="url(#kc-gold-3)"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="18" cy="18" r="4.2" fill="url(#kc-gold-3)" fillOpacity="0.25" stroke="url(#kc-gold-3)" strokeWidth="1.5" />
      </svg>
    </div>
  );
}

export function SecureLkrPaymentEmblem() {
  return (
    <div className="w-12 h-12 rounded-2xl bg-[linear-gradient(145deg,#1B1642_0%,#342B83_54%,#5A4CC0_100%)] ring-1 ring-[#D8B779]/35 shadow-[0_10px_22px_-8px_rgba(52,43,131,0.5)] flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform duration-300">
      <svg viewBox="0 0 36 36" className="w-7 h-7" fill="none" aria-hidden="true">
        <defs>
          <linearGradient id="kc-gold-4" x1="7" y1="9" x2="29" y2="27" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFF8F0" />
            <stop offset="55%" stopColor="#D8B779" />
            <stop offset="100%" stopColor="#B89049" />
          </linearGradient>
        </defs>
        <rect
          x="5.5"
          y="9"
          width="25"
          height="18"
          rx="3.5"
          fill="#FFF8F0"
          fillOpacity="0.1"
          stroke="#FFF8F0"
          strokeOpacity="0.88"
          strokeWidth="1.5"
        />
        <path d="M5.5 14.5H30.5" stroke="#A694F5" strokeWidth="2.2" />
        <rect
          x="9.5"
          y="18"
          width="6.5"
          height="5"
          rx="1.2"
          fill="url(#kc-gold-4)"
        />
        <path
          d="M21 21.5H26.5"
          stroke="url(#kc-gold-4)"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}
