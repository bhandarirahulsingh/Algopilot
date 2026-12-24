import React from 'react';

export default function AlgoPilotLogo({ size = 'default', showText = true }) {
  const iconSizes = {
    small: 'w-6 h-6',
    default: 'w-7 h-7',
    large: 'w-10 h-10',
  };

  const textSizes = {
    small: 'text-sm',
    default: 'text-base',
    large: 'text-2xl',
  };

  return (
    <div className="flex items-center gap-2 select-none group cursor-pointer">
      {/* Original AlgoPilot SVG Symbol: Code bracket + Pilot navigation compass */}
      <div className={`${iconSizes[size] || iconSizes.default} relative flex items-center justify-center shrink-0`}>
        <svg viewBox="0 0 32 32" fill="none" className="w-full h-full transform transition-transform group-hover:scale-105 duration-200">
          <defs>
            <linearGradient id="algoGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FFA116" />
              <stop offset="100%" stopColor="#f59e0b" />
            </linearGradient>
            <linearGradient id="pilotAccent" x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#f59e0b" />
              <stop offset="100%" stopColor="#fbbf24" />
            </linearGradient>
          </defs>
          {/* Hexagon/Diamond outer shield */}
          <path
            d="M16 2L28 8.5V23.5L16 30L4 23.5V8.5L16 2Z"
            stroke="url(#algoGrad)"
            strokeWidth="2.2"
            strokeLinejoin="round"
            className="opacity-90"
          />
          {/* Inner Pilot compass navigation / Code bracket arrow */}
          <path
            d="M11 13L16 8L21 13"
            stroke="url(#pilotAccent)"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M16 9V23"
            stroke="url(#algoGrad)"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <path
            d="M12 19L16 23L20 19"
            stroke="#ffffff"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="opacity-80"
          />
        </svg>
      </div>

      {showText && (
        <span className={`font-extrabold tracking-tight ${textSizes[size] || textSizes.default} flex items-center`}>
          <span className="text-[#eff2f6] dark:text-[#eff2f6] light:text-[#0f172a]">Algo</span>
          <span className="text-[#FFA116] ml-0.5">Pilot</span>
        </span>
      )}
    </div>
  );
}
