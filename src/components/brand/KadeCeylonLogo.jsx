import logoTransparent from '../../assets/kade-ceylon-logo-transparent.png';
import logoDark from '../../assets/kade-ceylon-logo-dark.png';

/**
 * Genuine Kade Ceylon Brand Logo.
 * Uses the original Kade Ceylon artwork (white geometric KADE CEYLON + cobalt accent).
 * - variant="badge": places the transparent artwork inside a deep obsidian-violet plaque for light surfaces.
 * - variant="transparent": renders the transparent artwork directly on dark surfaces.
 * - variant="dark": renders the cropped dark-backed artwork.
 */
export default function KadeCeylonLogo({
  variant = 'badge',
  size = 'md',
  className = ''
}) {
  const sizeHeights = {
    xs: 'h-6',
    sm: 'h-7',
    md: 'h-8 sm:h-9',
    lg: 'h-11 sm:h-12',
    xl: 'h-14'
  };

  const plaquePadding = {
    xs: 'px-2.5 py-1 rounded-lg',
    sm: 'px-2.5 py-1.5 rounded-xl',
    md: 'px-3.5 py-1.5 rounded-xl',
    lg: 'px-4 py-2 rounded-2xl',
    xl: 'px-5 py-2.5 rounded-2xl'
  };

  const imgHeight = sizeHeights[size] || sizeHeights.md;

  if (variant === 'transparent') {
    return (
      <img
        src={logoTransparent}
        alt="Kade Ceylon — Lifestyle | Accessories"
        className={`${imgHeight} w-auto object-contain select-none ${className}`}
      />
    );
  }

  if (variant === 'dark') {
    return (
      <img
        src={logoDark}
        alt="Kade Ceylon — Lifestyle | Accessories"
        className={`${imgHeight} w-auto object-contain rounded-xl select-none ${className}`}
      />
    );
  }

  return (
    <span
      className={`inline-flex items-center justify-center bg-[#141028] border border-[#322966] shadow-xs shrink-0 ${
        plaquePadding[size] || plaquePadding.md
      } ${className}`}
    >
      <img
        src={logoTransparent}
        alt="Kade Ceylon — Lifestyle | Accessories"
        className={`${imgHeight} w-auto object-contain select-none`}
      />
    </span>
  );
}
