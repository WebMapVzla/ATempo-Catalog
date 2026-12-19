import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';

interface WatchIntroLoaderProps {
  onComplete: () => void;
}

/**
 * Generates an accurate SVG gear path centered strictly at (0, 0).
 */
function buildCenteredGearPath(
  teeth: number,
  outerR: number,
  rootR: number
): string {
  const step = (Math.PI * 2) / teeth;
  const points: string[] = [];

  for (let i = 0; i < teeth; i++) {
    const a0 = i * step;
    const a1 = a0 + step * 0.18;
    const a2 = a0 + step * 0.34;
    const a3 = a0 + step * 0.66;
    const a4 = a0 + step * 0.82;

    const coords = [
      [rootR * Math.cos(a0), rootR * Math.sin(a0)],
      [rootR * Math.cos(a1), rootR * Math.sin(a1)],
      [outerR * Math.cos(a2), outerR * Math.sin(a2)],
      [outerR * Math.cos(a3), outerR * Math.sin(a3)],
      [rootR * Math.cos(a4), rootR * Math.sin(a4)],
    ];

    coords.forEach(([x, y], idx) => {
      const cmd = i === 0 && idx === 0 ? 'M' : 'L';
      points.push(`${cmd}${x.toFixed(2)},${y.toFixed(2)}`);
    });
  }

  return `${points.join(' ')} Z`;
}

const EASE_LUXURY: [number, number, number, number] = [0.16, 1, 0.3, 1];
const VIEWBOX_SIZE = 280;

/**
 * Converts an SVG center (cx, cy) and bounding radius into exact CSS percentage
 * box dimensions so an HTML motion.div rotates strictly around (cx, cy) with zero drift.
 */
function gearBoxStyle(cx: number, cy: number, boxRadius: number) {
  return {
    left: `${((cx - boxRadius) / VIEWBOX_SIZE) * 100}%`,
    top: `${((cy - boxRadius) / VIEWBOX_SIZE) * 100}%`,
    width: `${((boxRadius * 2) / VIEWBOX_SIZE) * 100}%`,
    height: `${((boxRadius * 2) / VIEWBOX_SIZE) * 100}%`,
  };
}

export function WatchIntroLoader({ onComplete }: WatchIntroLoaderProps) {
  const shouldReduceMotion = useReducedMotion();
  const [visible, setVisible] = useState(true);

  const mainGearPath = useMemo(() => buildCenteredGearPath(16, 30, 24.5), []);
  const escapeGearPath = useMemo(() => buildCenteredGearPath(12, 20, 15.8), []);
  const balanceWheelPath = useMemo(() => buildCenteredGearPath(12, 13.5, 10.5), []);

  const hourMarkers = useMemo(
    () =>
      Array.from({ length: 12 }, (_, i) => {
        const angleDeg = i * 30;
        const rad = ((angleDeg - 90) * Math.PI) / 180;
        const isCardinal = i % 3 === 0;
        const innerR = i === 6 ? 60 : isCardinal ? 54 : 58;
        const outerR = 66;
        return {
          index: i,
          isCardinal,
          x1: 140 + innerR * Math.cos(rad),
          y1: 140 + innerR * Math.sin(rad),
          x2: 140 + outerR * Math.cos(rad),
          y2: 140 + outerR * Math.sin(rad),
          offsetX: Math.cos(rad) * 10,
          offsetY: Math.sin(rad) * 10,
        };
      }),
    []
  );

  useEffect(() => {
    if (shouldReduceMotion) {
      setVisible(false);
      onComplete();
      return;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const finishTimer = window.setTimeout(() => {
      setVisible(false);
    }, 3150);

    return () => {
      window.clearTimeout(finishTimer);
      document.body.style.overflow = previousOverflow;
    };
  }, [shouldReduceMotion, onComplete]);

  const handleSkip = () => {
    setVisible(false);
  };

  return (
    <AnimatePresence onExitComplete={onComplete}>
      {visible && (
        <motion.div
          key="atempo-watch-intro"
          initial={{ opacity: 1 }}
          exit={{
            opacity: 0,
            y: -18,
            transition: { duration: 0.55, ease: EASE_LUXURY },
          }}
          className="fixed inset-0 z-50 bg-[#050505] flex flex-col items-center justify-center px-6 overflow-hidden select-none"
          role="status"
          aria-live="polite"
          aria-label="Cargando colección ATempo"
        >
          {/* Ambient radial gold studio illumination */}
          <motion.div
            aria-hidden="true"
            initial={{ opacity: 0, scale: 0.75 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1.4, ease: EASE_LUXURY }}
            className="pointer-events-none absolute w-[420px] h-[420px] sm:w-[540px] sm:h-[540px] rounded-full bg-[radial-gradient(circle,rgba(217,164,91,0.16)_0%,rgba(217,164,91,0.03)_42%,rgba(5,5,5,0)_72%)]"
          />

          {/* Discreet skip button */}
          <button
            type="button"
            onClick={handleSkip}
            className="absolute top-5 right-5 sm:top-7 sm:right-8 px-3.5 py-2 text-[11px] font-medium tracking-[0.2em] uppercase text-[#A1A1AA] hover:text-[#FAFAFA] border border-[#262626] hover:border-[#D9A45B]/60 rounded transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#D9A45B]"
          >
            Saltar
          </button>

          {/*
            Concentric HTML-layered watch stage (280x280 logical space).
            Every rotating/scaling layer fills inset-0 so CSS transform-origin 50% 50%
            maps with mathematical precision to watch center (140, 140) across all browsers.
          */}
          <div
            className="relative w-64 h-64 sm:w-72 sm:h-72 drop-shadow-[0_24px_48px_rgba(0,0,0,0.92)]"
            aria-hidden="true"
          >
            {/* Subtle outer blueprint ring (fades out softly once watch completes) */}
            <motion.div
              initial={{ opacity: 0, rotate: -20, scale: 0.94 }}
              animate={{ opacity: [0, 0.35, 0.12], rotate: 18, scale: 1 }}
              transition={{ duration: 2.6, ease: 'easeOut' }}
              className="absolute inset-0 pointer-events-none"
            >
              <svg viewBox="0 0 280 280" className="w-full h-full">
                <circle
                  cx="140"
                  cy="140"
                  r="112"
                  fill="none"
                  stroke="#D9A45B"
                  strokeWidth="0.65"
                  strokeDasharray="3 5"
                />
              </svg>
            </motion.div>

            {/* Layer 1: Top bracelet lugs sliding cleanly into chassis */}
            <motion.div
              initial={{ opacity: 0, y: -26 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.14, ease: EASE_LUXURY }}
              className="absolute inset-0"
            >
              <svg viewBox="0 0 280 280" className="w-full h-full">
                <defs>
                  <linearGradient id="lugGoldTop" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#F3D49E" />
                    <stop offset="50%" stopColor="#D9A45B" />
                    <stop offset="100%" stopColor="#8E642A" />
                  </linearGradient>
                  <linearGradient id="lugSteelTop" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#141416" />
                    <stop offset="30%" stopColor="#2A2A2E" />
                    <stop offset="70%" stopColor="#1E1E22" />
                    <stop offset="100%" stopColor="#0E0E10" />
                  </linearGradient>
                </defs>
                <path
                  d="M104 68 L112 28 L168 28 L176 68 Z"
                  fill="url(#lugSteelTop)"
                  stroke="url(#lugGoldTop)"
                  strokeWidth="1.25"
                  strokeLinejoin="round"
                />
                <line x1="114" y1="40" x2="166" y2="40" stroke="#D9A45B" strokeWidth="0.8" strokeOpacity="0.45" />
                <line x1="111" y1="52" x2="169" y2="52" stroke="#D9A45B" strokeWidth="0.8" strokeOpacity="0.35" />
              </svg>
            </motion.div>

            {/* Layer 2: Bottom bracelet lugs sliding cleanly into chassis */}
            <motion.div
              initial={{ opacity: 0, y: 26 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.14, ease: EASE_LUXURY }}
              className="absolute inset-0"
            >
              <svg viewBox="0 0 280 280" className="w-full h-full">
                <defs>
                  <linearGradient id="lugGoldBot" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#F3D49E" />
                    <stop offset="50%" stopColor="#D9A45B" />
                    <stop offset="100%" stopColor="#8E642A" />
                  </linearGradient>
                  <linearGradient id="lugSteelBot" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#141416" />
                    <stop offset="30%" stopColor="#2A2A2E" />
                    <stop offset="70%" stopColor="#1E1E22" />
                    <stop offset="100%" stopColor="#0E0E10" />
                  </linearGradient>
                </defs>
                <path
                  d="M104 212 L112 252 L168 252 L176 212 Z"
                  fill="url(#lugSteelBot)"
                  stroke="url(#lugGoldBot)"
                  strokeWidth="1.25"
                  strokeLinejoin="round"
                />
                <line x1="114" y1="240" x2="166" y2="240" stroke="#D9A45B" strokeWidth="0.8" strokeOpacity="0.45" />
                <line x1="111" y1="228" x2="169" y2="228" stroke="#D9A45B" strokeWidth="0.8" strokeOpacity="0.35" />
              </svg>
            </motion.div>

            {/* Layer 3: Fluted Crown locking in at 3 o'clock */}
            <motion.div
              initial={{ opacity: 0, x: 22 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.45, delay: 0.58, ease: EASE_LUXURY }}
              className="absolute inset-0"
            >
              <svg viewBox="0 0 280 280" className="w-full h-full">
                <defs>
                  <linearGradient id="crownGold" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="#F3D49E" />
                    <stop offset="50%" stopColor="#D9A45B" />
                    <stop offset="100%" stopColor="#8E642A" />
                  </linearGradient>
                </defs>
                <rect x="220" y="131" width="6" height="18" rx="1.5" fill="#8E642A" />
                <rect
                  x="224"
                  y="128"
                  width="11"
                  height="24"
                  rx="2.5"
                  fill="url(#crownGold)"
                  stroke="#050505"
                  strokeWidth="0.7"
                />
                <line x1="227" y1="132" x2="233" y2="132" stroke="#080808" strokeWidth="0.9" strokeOpacity="0.55" />
                <line x1="227" y1="136" x2="233" y2="136" stroke="#080808" strokeWidth="0.9" strokeOpacity="0.55" />
                <line x1="227" y1="140" x2="233" y2="140" stroke="#080808" strokeWidth="0.9" strokeOpacity="0.55" />
                <line x1="227" y1="144" x2="233" y2="144" stroke="#080808" strokeWidth="0.9" strokeOpacity="0.55" />
                <line x1="227" y1="148" x2="233" y2="148" stroke="#080808" strokeWidth="0.9" strokeOpacity="0.55" />
              </svg>
            </motion.div>

            {/* Layer 4: Outer Watch Case & Movement Baseplate */}
            <motion.div
              initial={{ opacity: 0, scale: 0.86 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, ease: EASE_LUXURY }}
              className="absolute inset-0"
            >
              <svg viewBox="0 0 280 280" className="w-full h-full">
                <defs>
                  <linearGradient id="caseBody" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#323236" />
                    <stop offset="50%" stopColor="#18181B" />
                    <stop offset="100%" stopColor="#09090B" />
                  </linearGradient>
                </defs>
                <circle
                  cx="140"
                  cy="140"
                  r="84"
                  fill="url(#caseBody)"
                  stroke="#3F3F46"
                  strokeWidth="1.5"
                />
                <circle
                  cx="140"
                  cy="140"
                  r="72"
                  fill="#0C0C0E"
                  stroke="#262626"
                  strokeWidth="1"
                />
              </svg>
            </motion.div>

            {/* Layer 5: Interlocking Mechanical Gears clipped strictly inside the r=72 dial cavity */}
            <div
              className="absolute rounded-full overflow-hidden"
              style={gearBoxStyle(140, 140, 72)}
            >
              {/* Inner coordinate space matches 280x280 mapped to full watch container */}
              <div
                className="relative"
                style={{
                  width: `${(VIEWBOX_SIZE / 144) * 100}%`,
                  height: `${(VIEWBOX_SIZE / 144) * 100}%`,
                  left: `${-((140 - 72) / 144) * 100}%`,
                  top: `${-((140 - 72) / 144) * 100}%`,
                }}
              >
                {/* Gear 1: Mainspring Gear at (122, 126) rotating clockwise */}
                <motion.div
                  style={gearBoxStyle(122, 126, 33)}
                  initial={{ opacity: 0, scale: 0.5, rotate: -45 }}
                  animate={{ opacity: 0.9, scale: 1, rotate: 115 }}
                  transition={{
                    opacity: { duration: 0.35, delay: 0.2 },
                    scale: { duration: 0.45, delay: 0.2, ease: EASE_LUXURY },
                    rotate: { duration: 3.1, delay: 0.2, ease: 'linear' },
                  }}
                  className="absolute"
                >
                  <svg viewBox="-33 -33 66 66" className="w-full h-full">
                    <path d={mainGearPath} fill="none" stroke="#D9A45B" strokeWidth="1.5" />
                    <circle cx="0" cy="0" r="19" fill="none" stroke="#D9A45B" strokeWidth="1" strokeOpacity="0.7" />
                    <line x1="0" y1="-19" x2="0" y2="19" stroke="#D9A45B" strokeWidth="1.4" strokeOpacity="0.75" />
                    <line x1="-19" y1="0" x2="19" y2="0" stroke="#D9A45B" strokeWidth="1.4" strokeOpacity="0.75" />
                    <circle cx="0" cy="0" r="5" fill="#141416" stroke="#F3D49E" strokeWidth="1.25" />
                    <circle cx="0" cy="0" r="2" fill="#BE123C" />
                  </svg>
                </motion.div>

                {/* Gear 2: Escapement Gear at (164, 140) rotating counter-clockwise */}
                <motion.div
                  style={gearBoxStyle(164, 140, 22)}
                  initial={{ opacity: 0, scale: 0.5, rotate: 40 }}
                  animate={{ opacity: 0.85, scale: 1, rotate: -180 }}
                  transition={{
                    opacity: { duration: 0.35, delay: 0.3 },
                    scale: { duration: 0.45, delay: 0.3, ease: EASE_LUXURY },
                    rotate: { duration: 3.0, delay: 0.3, ease: 'linear' },
                  }}
                  className="absolute"
                >
                  <svg viewBox="-22 -22 44 44" className="w-full h-full">
                    <path d={escapeGearPath} fill="none" stroke="#A1A1AA" strokeWidth="1.4" />
                    <circle cx="0" cy="0" r="11" fill="none" stroke="#D9A45B" strokeWidth="0.9" />
                    <line x1="-11" y1="0" x2="11" y2="0" stroke="#A1A1AA" strokeWidth="1.1" />
                    <line x1="0" y1="-11" x2="0" y2="11" stroke="#A1A1AA" strokeWidth="1.1" />
                    <circle cx="0" cy="0" r="3.5" fill="#141416" stroke="#D9A45B" strokeWidth="1.1" />
                  </svg>
                </motion.div>

                {/* Gear 3: Symmetric Open-Heart Balance Wheel at 6 o'clock (140, 172) */}
                <motion.div
                  style={gearBoxStyle(140, 172, 16)}
                  initial={{ opacity: 0, scale: 0.45, rotate: -25 }}
                  animate={{ opacity: 1, scale: 1, rotate: [0, 34, -28, 30, -24, 26] }}
                  transition={{
                    opacity: { duration: 0.35, delay: 0.4 },
                    scale: { duration: 0.45, delay: 0.4, ease: EASE_LUXURY },
                    rotate: { duration: 2.6, delay: 0.45, ease: 'easeInOut' },
                  }}
                  className="absolute"
                >
                  <svg viewBox="-16 -16 32 32" className="w-full h-full">
                    <path d={balanceWheelPath} fill="none" stroke="#E8BC7B" strokeWidth="1.3" />
                    <circle cx="0" cy="0" r="7.5" fill="none" stroke="#F3D49E" strokeWidth="0.9" />
                    <line x1="-7.5" y1="0" x2="7.5" y2="0" stroke="#D9A45B" strokeWidth="0.9" />
                    <circle cx="0" cy="0" r="2.5" fill="#E11D48" />
                  </svg>
                </motion.div>
              </div>
            </div>

            {/* Layer 6: Obsidian Dial Face with Open-Heart Aperture + Guilloché Ring + ATEMPO */}
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.55, delay: 0.85, ease: EASE_LUXURY }}
              className="absolute inset-0"
            >
              <svg viewBox="0 0 280 280" className="w-full h-full">
                <defs>
                  <linearGradient id="apertureGold" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#F3D49E" />
                    <stop offset="100%" stopColor="#A67432" />
                  </linearGradient>
                </defs>
                {/* Dial plate with symmetric circular open-heart window centered at (140, 172) */}
                <path
                  d="M140 68 A72 72 0 1 0 140 212 A72 72 0 1 0 140 68 Z M140 157 A15 15 0 1 1 139.99 157 Z"
                  fill="#09090B"
                  fillOpacity="0.9"
                  fillRule="evenodd"
                />
                {/* Fine inner guilloché circle */}
                <circle
                  cx="140"
                  cy="140"
                  r="48"
                  fill="none"
                  stroke="#D9A45B"
                  strokeWidth="0.6"
                  strokeOpacity="0.35"
                />
                {/* Open-heart golden rim */}
                <circle
                  cx="140"
                  cy="172"
                  r="15"
                  fill="none"
                  stroke="url(#apertureGold)"
                  strokeWidth="1.25"
                />
                {/* Dial wordmark */}
                <text
                  x="140"
                  y="113"
                  textAnchor="middle"
                  fill="#E8BC7B"
                  fontSize="8.5"
                  letterSpacing="2.8"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  ATEMPO
                </text>
              </svg>
            </motion.div>

            {/* Layer 7: Brushed Gold Bezel Ring locking smoothly onto the case */}
            <motion.div
              initial={{ opacity: 0, scale: 1.07 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.45, ease: EASE_LUXURY }}
              className="absolute inset-0"
            >
              <svg viewBox="0 0 280 280" className="w-full h-full">
                <defs>
                  <linearGradient id="bezelGold" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#F3D49E" />
                    <stop offset="45%" stopColor="#D9A45B" />
                    <stop offset="100%" stopColor="#8E642A" />
                  </linearGradient>
                </defs>
                <motion.circle
                  cx="140"
                  cy="140"
                  r="77.5"
                  fill="none"
                  stroke="url(#bezelGold)"
                  strokeWidth="7.5"
                  transform="rotate(-90 140 140)"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.78, delay: 0.48, ease: EASE_LUXURY }}
                />
                <circle
                  cx="140"
                  cy="140"
                  r="72.5"
                  fill="none"
                  stroke="#080808"
                  strokeWidth="1.2"
                />
              </svg>
            </motion.div>

            {/* Layer 8: 12 Applied Gold Hour Markers snapping radially inward to exact coordinates */}
            <div className="absolute inset-0">
              <svg viewBox="0 0 280 280" className="w-full h-full">
                {hourMarkers.map((m) => (
                  <motion.line
                    key={m.index}
                    x1={m.x1}
                    y1={m.y1}
                    x2={m.x2}
                    y2={m.y2}
                    stroke={m.isCardinal ? '#F3D49E' : '#D9A45B'}
                    strokeWidth={m.index === 0 ? 3.2 : m.isCardinal ? 2.3 : 1.3}
                    strokeLinecap="round"
                    initial={{ opacity: 0, x: m.offsetX, y: m.offsetY }}
                    animate={{ opacity: 1, x: 0, y: 0 }}
                    transition={{
                      duration: 0.32,
                      delay: 0.92 + m.index * 0.025,
                      ease: EASE_LUXURY,
                    }}
                  />
                ))}
              </svg>
            </div>

            {/* Layer 9: Dauphine Hour Hand — rotates dead-center around (140, 140) to 10 o'clock (-58deg) */}
            <motion.div
              initial={{ opacity: 0, rotate: -155 }}
              animate={{ opacity: 1, rotate: -58 }}
              transition={{ duration: 0.72, delay: 1.28, ease: EASE_LUXURY }}
              className="absolute inset-0"
            >
              <svg viewBox="0 0 280 280" className="w-full h-full">
                <defs>
                  <linearGradient id="hourHandGold" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#F8E2B4" />
                    <stop offset="100%" stopColor="#C88F42" />
                  </linearGradient>
                </defs>
                <polygon
                  points="140,98 143.6,140 140,148 136.4,140"
                  fill="url(#hourHandGold)"
                />
                <line x1="140" y1="103" x2="140" y2="136" stroke="#FFFBEB" strokeWidth="0.7" strokeOpacity="0.7" />
              </svg>
            </motion.div>

            {/* Layer 10: Dauphine Minute Hand — rotates dead-center around (140, 140) to 2 o'clock (+58deg) */}
            <motion.div
              initial={{ opacity: 0, rotate: -70 }}
              animate={{ opacity: 1, rotate: 58 }}
              transition={{ duration: 0.76, delay: 1.35, ease: EASE_LUXURY }}
              className="absolute inset-0"
            >
              <svg viewBox="0 0 280 280" className="w-full h-full">
                <polygon
                  points="140,83 142.8,140 140,149 137.2,140"
                  fill="#FAFAFA"
                />
                <line x1="140" y1="88" x2="140" y2="136" stroke="#D9A45B" strokeWidth="0.75" />
              </svg>
            </motion.div>

            {/* Layer 11: Ultra-slim Seconds Hand — sweeps dead-center around (140, 140) */}
            <motion.div
              initial={{ opacity: 0, rotate: 135 }}
              animate={{ opacity: 1, rotate: 210 }}
              transition={{ duration: 1.1, delay: 1.48, ease: EASE_LUXURY }}
              className="absolute inset-0"
            >
              <svg viewBox="0 0 280 280" className="w-full h-full">
                <line
                  x1="140"
                  y1="80"
                  x2="140"
                  y2="154"
                  stroke="#D9A45B"
                  strokeWidth="1.05"
                  strokeLinecap="round"
                />
              </svg>
            </motion.div>

            {/* Layer 12: Central Gold Pinion Cap locking all three hands at (140, 140) */}
            <motion.div
              initial={{ opacity: 0, scale: 0 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.35, delay: 1.42, ease: EASE_LUXURY }}
              className="absolute inset-0"
            >
              <svg viewBox="0 0 280 280" className="w-full h-full">
                <circle cx="140" cy="140" r="4.6" fill="#E8BC7B" stroke="#080808" strokeWidth="0.8" />
                <circle cx="140" cy="140" r="1.8" fill="#080808" />
              </svg>
            </motion.div>

            {/* Layer 13: Sapphire Crystal Light Reflection Sweep */}
            <div
              className="absolute rounded-full overflow-hidden pointer-events-none"
              style={gearBoxStyle(140, 140, 73)}
            >
              <motion.div
                initial={{ x: '-140%', opacity: 0 }}
                animate={{ x: '160%', opacity: [0, 0.9, 0] }}
                transition={{ duration: 0.95, delay: 1.9, ease: 'easeInOut' }}
                className="w-full h-full -skew-x-24 bg-gradient-to-r from-transparent via-[#F8E7C4]/35 to-transparent"
              />
            </div>
          </div>

          {/* Brand signature & hairline assembly bar */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 1.25, ease: EASE_LUXURY }}
            className="mt-6 text-center"
          >
            <p className="font-display text-2xl sm:text-3xl font-semibold tracking-[0.34em] text-[#FAFAFA] pl-[0.34em]">
              ATEMPO
            </p>
            <p className="mt-2 text-[11px] tracking-[0.26em] uppercase text-[#D9A45B]">
              Precisión · Elegancia · Venezuela
            </p>

            {/* Hairline golden assembly progress bar */}
            <div className="mt-5 mx-auto w-36 h-[1.5px] bg-[#262626] overflow-hidden rounded-full">
              <motion.div
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 2.8, ease: [0.22, 1, 0.36, 1] }}
                className="h-full w-full bg-gradient-to-r from-[#8E642A] via-[#E8BC7B] to-[#D9A45B] origin-left"
              />
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
