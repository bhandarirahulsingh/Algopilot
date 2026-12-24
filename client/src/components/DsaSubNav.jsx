import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  BsCompassFill, BsCodeSlash, BsTrophyFill, BsStars,
  BsLightningFill, BsCheckCircleFill
} from 'react-icons/bs';

export default function DsaSubNav({ activeTabOverride, onContestClick }) {
  const navigate = useNavigate();
  const location = useLocation();

  const isProblems = location.pathname === '/problems' || location.pathname === '/practice';
  const isRoadmap = location.pathname === '/roadmap';
  const isExplore = location.pathname === '/explore' || location.pathname === '/companies';

  return (
    <div className="bg-[#222222] border-b border-[#333333] sticky top-13 z-30 select-none shadow-sm">
      <div className="max-w-[1400px] mx-auto px-4 flex items-center justify-between h-11">
        {/* Navigation Tabs */}
        <div className="flex items-center gap-1 sm:gap-2 h-full overflow-x-auto no-scrollbar">
          {/* 1. Explore */}
          <button
            onClick={() => navigate('/explore')}
            className={`h-full px-3 sm:px-4 flex items-center gap-2 text-xs font-semibold border-b-2 transition cursor-pointer whitespace-nowrap ${
              isExplore
                ? 'border-[#FFA116] text-white'
                : 'border-transparent text-[#9ea3ae] hover:text-[#eff2f6]'
            }`}
          >
            <BsCompassFill className={isExplore ? 'text-[#FFA116]' : 'text-[#7d828a]'} />
            <span>Explore</span>
          </button>

          {/* 2. Practice */}
          <button
            onClick={() => navigate('/problems')}
            className={`h-full px-3 sm:px-4 flex items-center gap-2 text-xs font-semibold border-b-2 transition cursor-pointer whitespace-nowrap ${
              isProblems
                ? 'border-[#FFA116] text-white'
                : 'border-transparent text-[#9ea3ae] hover:text-[#eff2f6]'
            }`}
          >
            <BsCodeSlash className={isProblems ? 'text-[#FFA116]' : 'text-[#7d828a]'} />
            <span>Practice</span>
          </button>

          {/* 3. Contest */}
          <button
            onClick={() => {
              if (onContestClick) onContestClick();
              else navigate('/problems');
            }}
            className="h-full px-3 sm:px-4 flex items-center gap-2 text-xs font-semibold border-b-2 border-transparent text-[#9ea3ae] hover:text-[#eff2f6] transition cursor-pointer whitespace-nowrap"
          >
            <BsTrophyFill className="text-[#f59e0b]" />
            <span>Contest</span>
            <span className="hidden sm:inline-block px-1.5 py-0.2 rounded bg-[#f59e0b]/15 text-[#f59e0b] text-[10px] font-bold">
              Weekly
            </span>
          </button>

          {/* 4. Roadmap */}
          <button
            onClick={() => navigate('/roadmap')}
            className={`h-full px-3.5 sm:px-5 flex items-center gap-2 text-xs font-bold border-b-2 transition cursor-pointer whitespace-nowrap ${
              isRoadmap
                ? 'border-[#FFA116] text-[#FFA116] bg-[#FFA116]/5'
                : 'border-transparent text-[#eff2f6] hover:text-[#FFA116]'
            }`}
          >
            <BsStars className="text-[#FFA116]" />
            <span className="bg-gradient-to-r from-[#FFA116] to-[#ffc01e] bg-clip-text text-transparent">
              Roadmap
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
