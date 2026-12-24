import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import AlgoPilotLogo from './AlgoPilotLogo';

export default function Footer() {
  const navigate = useNavigate();
  const location = useLocation();

  const savedTrack = localStorage.getItem('appTrack');
  const isInterviewRoute = ['/interview', '/ai-interview', '/history', '/report', '/pricing'].some((p) => location.pathname.startsWith(p));
  const isDsaRoute = ['/problems', '/practice', '/roadmap', '/companies', '/dashboard'].some((p) => location.pathname.startsWith(p));
  const isInterviewMode = isInterviewRoute || (!isDsaRoute && savedTrack === 'interview');

  return (
    <footer className="bg-[#262626] border-t border-[#383838] py-8 px-4 text-[#8a8a8a] text-xs transition-colors select-none">
      <div className="max-w-[1400px] mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <AlgoPilotLogo size="small" showText={true} />
          <span className="text-[#555] mx-1">|</span>
          <span>{isInterviewMode ? 'AI Technical Mock Interview Platform' : 'Structured Gamified DSA Practice Platform'}</span>
        </div>

        <div className="flex items-center gap-6">
          {isInterviewMode ? (
            <>
              <span onClick={() => navigate('/interview')} className="hover:text-white transition cursor-pointer">AI Mock Interview</span>
              <span onClick={() => navigate('/history')} className="hover:text-white transition cursor-pointer">Past Reports</span>
              <span onClick={() => navigate('/pricing')} className="hover:text-white transition cursor-pointer">Pricing & Credits</span>
            </>
          ) : (
            <>
              <span onClick={() => navigate('/roadmap')} className="hover:text-white transition cursor-pointer">DSA Roadmap</span>
              <span onClick={() => navigate('/problems')} className="hover:text-white transition cursor-pointer">Problems Bank</span>
              <span onClick={() => navigate('/companies')} className="hover:text-white transition cursor-pointer">Companies</span>
            </>
          )}
          <span className="hover:text-white transition cursor-pointer">Terms of Service</span>
          <span className="hover:text-white transition cursor-pointer">Privacy Policy</span>
        </div>
      </div>
    </footer>
  );
}
