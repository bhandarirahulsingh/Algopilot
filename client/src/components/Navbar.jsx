import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, useLocation } from 'react-router-dom';
import axios from 'axios';
import { ServerUrl } from '../App';
import { setUserData } from '../redux/userSlice';
import { useTheme } from '../utils/ThemeContext';
import AlgoPilotLogo from './AlgoPilotLogo';
import AuthModel from './AuthModel';
import {
  BsFire, BsCoin, BsShieldLock, BsBoxArrowRight,
  BsSunFill, BsMoonStarsFill, BsBuilding, BsGridFill,
  BsSearch, BsBellFill, BsCheckCircleFill, BsPersonCircle,
  BsRobot, BsCodeSlash, BsArrowRight
} from 'react-icons/bs';

export default function Navbar() {
  const { userData } = useSelector((state) => state.user);
  const { theme, toggleTheme } = useTheme();
  const [showUserPopup, setShowUserPopup] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showAuth, setShowAuth] = useState(false);
  const [authMode, setAuthMode] = useState('signup');
  const [searchQuery, setSearchQuery] = useState('');

  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();

  const handleLogout = async () => {
    try {
      await axios.get(`${ServerUrl}/api/auth/logout`, { withCredentials: true });
      dispatch(setUserData(null));
      setShowUserPopup(false);
      navigate("/");
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/problems?search=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery('');
    }
  };

  const savedTrack = localStorage.getItem('appTrack');
  const isInterviewRoute = ['/interview', '/ai-interview', '/history', '/report', '/pricing'].some((p) => location.pathname.startsWith(p));
  const isDsaRoute = ['/problems', '/practice', '/roadmap', '/companies', '/dashboard'].some((p) => location.pathname.startsWith(p));

  // Determine active track: route takes priority, fallback to savedTrack, default to 'dsa'
  const isInterviewMode = isInterviewRoute || (!isDsaRoute && savedTrack === 'interview');
  const isDsaMode = !isInterviewMode;

  const handleLogoClick = () => {
    if (userData) {
      if (isDsaMode) navigate('/problems');
      else navigate('/interview');
    } else {
      navigate('/');
    }
  };

  const getNavLinks = () => {
    if (isDsaMode) {
      return [
        { name: 'Explore', path: '/explore' },
        { name: 'Practice', path: '/problems' },
        { name: 'Roadmap', path: '/roadmap' },
      ];
    }

    if (isInterviewMode) {
      return [
        { name: 'AI Mock Interview', path: '/interview' },
        { name: 'Past Reports', path: '/history' },
        { name: 'Company Prep', path: '/ai-interview' },
      ];
    }

    // Default public/guest links
    return [
      { name: 'Explore', path: '/' },
      { name: 'Practice', path: '/problems' },
      { name: 'Roadmap', path: '/roadmap' },
    ];
  };

  const navLinks = getNavLinks();

  const isDark = theme === 'dark';

  return (
    <header className="bg-[#262626] dark:bg-[#262626] border-b border-[#383838] dark:border-[#383838] sticky top-0 z-40 text-[#eff2f6] text-sm select-none transition-colors">
      <div className="max-w-[1400px] mx-auto px-4 h-13 flex items-center justify-between">
        {/* Left: Brand & Navigation Menu */}
        <div className="flex items-center gap-7 h-full">
          <div onClick={handleLogoClick} className="cursor-pointer" title="AlgoPilot Home">
            <AlgoPilotLogo size="default" />
          </div>

          {/* Links */}
          <nav className="hidden md:flex items-center h-full">
            {navLinks.map((link) => {
              if (link.authRequired && !userData) return null;
              const isActive = location.pathname === link.path || (link.path === '/problems' && location.pathname === '/practice');
              return (
                <button
                  key={link.name}
                  onClick={() => {
                    if (link.track) {
                      localStorage.setItem('appTrack', link.track);
                    }
                    if (!userData && link.path !== '/') {
                      navigate(`/auth?redirect=${encodeURIComponent(link.path)}`);
                      return;
                    }
                    navigate(link.path);
                  }}
                  className={`h-full px-3.5 flex items-center border-b-2 text-[13px] font-medium transition cursor-pointer ${
                    isActive
                      ? 'border-[#FFA116] text-white font-semibold'
                      : 'border-transparent text-[#9ea3ae] hover:text-white'
                  }`}
                >
                  {link.name}
                </button>
              );
            })}

            {userData?.role === 'admin' && (
              <button
                onClick={() => navigate('/admin')}
                className={`h-full px-3.5 flex items-center gap-1.5 border-b-2 text-[13px] font-semibold transition cursor-pointer ${
                  location.pathname === '/admin'
                    ? 'border-[#FFA116] text-[#FFA116]'
                    : 'border-transparent text-[#FFA116] hover:text-[#ffb84d]'
                }`}
              >
                <BsShieldLock size={13} /> Admin
              </button>
            )}
          </nav>
        </div>

        {/* Right: Search, Theme Toggle, Notifications, Streak, Coin, Premium, Profile / Login */}
        <div className="flex items-center gap-2.5">
          {/* Search bar */}
          <form onSubmit={handleSearchSubmit} className="hidden lg:flex items-center relative">
            <BsSearch className="absolute left-2.5 text-[#808080] pointer-events-none" size={11} />
            <input
              type="text"
              placeholder="Search..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-[#1e1e1e] border border-[#3e3e3e] focus:border-[#FFA116] rounded-lg pl-7 pr-2.5 py-1 text-xs text-white placeholder-[#71717a] w-32 focus:w-44 transition-all outline-none"
            />
          </form>



          {/* Mode Switcher Button (DSA Practice <-> AI Interview Prep) */}
          {isDsaMode ? (
            <button
              onClick={() => {
                localStorage.setItem('appTrack', 'interview');
                navigate('/interview');
              }}
              className="px-3 py-1.5 rounded-lg bg-gradient-to-r from-purple-600/25 to-indigo-600/25 hover:from-purple-600/40 hover:to-indigo-600/40 border border-purple-500/50 text-purple-200 hover:text-white text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shadow-sm group"
              title="Start AI Mock Interview"
            >
              <BsRobot className="text-purple-400 group-hover:scale-110 transition-transform" size={14} />
              <span>AI Interview</span>
              <BsArrowRight size={11} className="opacity-70 group-hover:translate-x-0.5 transition-transform" />
            </button>
          ) : (
            <button
              onClick={() => {
                localStorage.setItem('appTrack', 'dsa');
                navigate('/problems');
              }}
              className="px-3 py-1.5 rounded-lg bg-gradient-to-r from-[#FFA116]/25 to-amber-500/25 hover:from-[#FFA116]/40 hover:to-amber-500/40 border border-[#FFA116]/60 text-[#FFA116] hover:text-white text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shadow-sm group"
              title="Switch to DSA Coding Practice"
            >
              <BsCodeSlash className="text-[#FFA116] group-hover:scale-110 transition-transform" size={14} />
              <span>DSA Practice</span>
              <BsArrowRight size={11} className="opacity-70 group-hover:translate-x-0.5 transition-transform" />
            </button>
          )}

          {/* Theme Toggle (Light / Dark) */}
          <button
            onClick={toggleTheme}
            title={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
            className="w-8 h-8 rounded-lg bg-[#333333] hover:bg-[#3d3d3d] text-[#eff2f6] flex items-center justify-center transition cursor-pointer"
            aria-label="Toggle Theme"
          >
            {isDark ? (
              <BsSunFill size={14} className="text-[#FFA116] transition-transform hover:rotate-45" />
            ) : (
              <BsMoonStarsFill size={14} className="text-[#38bdf8] transition-transform hover:-rotate-12" />
            )}
          </button>

          {userData ? (
            <>
              {/* Notification Bell with Dropdown */}
              <div className="relative">
                <button
                  onClick={() => setShowNotifications(!showNotifications)}
                  title="Notifications"
                  className="w-8 h-8 rounded-lg bg-[#333333] hover:bg-[#3d3d3d] text-[#c4c4c4] hover:text-white flex items-center justify-center transition cursor-pointer relative"
                >
                  <BsBellFill size={13} />
                  <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#FFA116]" />
                </button>

                {showNotifications && (
                  <div
                    onClick={(e) => e.stopPropagation()}
                    className="absolute right-0 mt-2 w-72 bg-[#262626] border border-[#3e3e3e] shadow-2xl rounded-xl p-3 z-50 text-xs animate-in fade-in zoom-in-95 duration-100"
                  >
                    <div className="flex items-center justify-between pb-2 border-b border-[#383838] mb-2 font-bold text-white">
                      <span>Notifications</span>
                      <span
                        onClick={() => setShowNotifications(false)}
                        className="text-[10px] text-[#FFA116] cursor-pointer hover:underline"
                      >
                        Dismiss
                      </span>
                    </div>
                    <div className="space-y-2">
                      <div className="p-2 rounded-lg bg-[#1f1f1f] border border-[#333333] flex items-start gap-2">
                        <span className="text-[#FFA116] mt-0.5">🔥</span>
                        <div>
                          <p className="font-semibold text-white text-[11px]">Daily Streak Active</p>
                          <p className="text-[10px] text-[#888888]">You have a {userData.streak || 1}-day streak! Keep practicing.</p>
                        </div>
                      </div>
                      <div className="p-2 rounded-lg bg-[#1f1f1f] border border-[#333333] flex items-start gap-2">
                        <span className="text-[#00b8a3] mt-0.5">🏆</span>
                        <div>
                          <p className="font-semibold text-white text-[11px]">Weekly Contest #18</p>
                          <p className="text-[10px] text-[#888888]">Registration is live for this Sunday at 8:00 AM IST.</p>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Mode-Specific Stats */}
              {!isDsaMode && (
                <>
                  {/* Credits / Coins for Interview Mode */}
                  <div
                    title="Available AI Interview Credits"
                    onClick={() => navigate('/pricing')}
                    className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#333333] hover:bg-[#3d3d3d] text-[#eff2f6] text-xs font-semibold cursor-pointer transition"
                  >
                    <BsCoin className="text-[#FFC01E]" size={13} />
                    <span>{userData.credits ?? 1000}</span>
                  </div>

                  {/* Premium Button */}
                  <button
                    onClick={() => navigate('/pricing')}
                    className="hidden sm:inline-flex items-center px-2.5 py-1 rounded-md bg-[#00b8a3]/15 hover:bg-[#00b8a3]/25 border border-[#00b8a3]/40 text-[#00b8a3] text-xs font-bold transition cursor-pointer shadow-sm"
                  >
                    Get Credits
                  </button>
                </>
              )}

              {/* User Avatar Dropdown */}
              <div className="relative ml-1">
                <button
                  onClick={() => setShowUserPopup(!showUserPopup)}
                  className="w-8 h-8 rounded-full bg-[#3e3e3e] hover:ring-2 hover:ring-[#FFA116] text-[#eff2f6] font-bold text-xs flex items-center justify-center transition cursor-pointer"
                >
                  {userData.name?.slice(0, 1)?.toUpperCase() || 'U'}
                </button>

                {showUserPopup && (
                  <div
                    onClick={(e) => e.stopPropagation()}
                    className="absolute right-0 mt-2 w-56 bg-[#262626] border border-[#3e3e3e] shadow-2xl rounded-xl p-2 z-50 text-xs animate-in fade-in zoom-in-95 duration-100"
                  >
                    <div className="px-3 py-2 border-b border-[#383838] mb-1">
                      <p className="font-bold text-white truncate">{userData.name}</p>
                      <p className="text-[11px] text-[#9ea3ae] truncate">{userData.email}</p>
                      <span className={`inline-block mt-1 px-1.5 py-0.5 rounded text-[10px] font-bold ${isDsaMode ? 'bg-[#FFA116]/20 text-[#FFA116]' : 'bg-[#00b8a3]/20 text-[#00b8a3]'}`}>
                        {isDsaMode ? '📦 DSA Track' : '🎙️ AI Interview Track'}
                      </span>
                    </div>

                    {/* Quick Mode Switcher in Profile Menu */}
                    <button
                      onClick={() => {
                        setShowUserPopup(false);
                        if (isDsaMode) {
                          localStorage.setItem('appTrack', 'interview');
                          navigate('/interview');
                        } else {
                          localStorage.setItem('appTrack', 'dsa');
                          navigate('/problems');
                        }
                      }}
                      className="w-full text-left px-3 py-2 rounded-lg bg-[#1e1e1e] hover:bg-[#333333] border border-[#3e3e3e] text-xs font-bold transition cursor-pointer flex items-center justify-between mb-2 shadow-inner"
                    >
                      <span className="flex items-center gap-2">
                        {isDsaMode ? <BsRobot className="text-purple-400" size={14} /> : <BsCodeSlash className="text-[#FFA116]" size={14} />}
                        <span className={isDsaMode ? "text-purple-300" : "text-[#FFA116]"}>
                          {isDsaMode ? "Go to AI Mock Interview" : "Go to DSA Practice"}
                        </span>
                      </span>
                      <BsArrowRight size={12} className="opacity-70" />
                    </button>

                    {isDsaMode ? (
                      <>
                        <button
                          onClick={() => { setShowUserPopup(false); navigate("/explore"); }}
                          className="w-full text-left px-3 py-2 rounded-lg text-[#eff2f6] hover:bg-[#333333] transition cursor-pointer"
                        >
                          Explore
                        </button>
                        <button
                          onClick={() => { setShowUserPopup(false); navigate("/problems"); }}
                          className="w-full text-left px-3 py-2 rounded-lg text-[#eff2f6] hover:bg-[#333333] transition cursor-pointer"
                        >
                          Practice (3,200+ Problems)
                        </button>
                        <button
                          onClick={() => { setShowUserPopup(false); navigate("/roadmap"); }}
                          className="w-full text-left px-3 py-2 rounded-lg text-[#FFA116] hover:bg-[#333333] transition cursor-pointer font-semibold"
                        >
                          ✨ AI Roadmap
                        </button>
                        <button
                          onClick={() => { setShowUserPopup(false); navigate("/dashboard"); }}
                          className="w-full text-left px-3 py-2 rounded-lg text-[#eff2f6] hover:bg-[#333333] transition cursor-pointer flex items-center gap-2 font-medium"
                        >
                          <BsPersonCircle size={14} className="text-[#FFA116]" />
                          My Profile
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          onClick={() => { setShowUserPopup(false); navigate("/history"); }}
                          className="w-full text-left px-3 py-2 rounded-lg text-[#eff2f6] hover:bg-[#333333] transition cursor-pointer flex items-center gap-2 font-medium"
                        >
                          <BsRobot size={14} className="text-[#00b8a3]" />
                          Past Interview Reports
                        </button>
                        <button
                          onClick={() => { setShowUserPopup(false); navigate("/interview"); }}
                          className="w-full text-left px-3 py-2 rounded-lg text-[#eff2f6] hover:bg-[#333333] transition cursor-pointer"
                        >
                          Start Mock Interview
                        </button>
                        <button
                          onClick={() => { setShowUserPopup(false); navigate("/pricing"); }}
                          className="w-full text-left px-3 py-2 rounded-lg text-[#eff2f6] hover:bg-[#333333] transition cursor-pointer"
                        >
                          Credits & Plans
                        </button>
                      </>
                    )}

                    {userData.role === 'admin' && (
                      <button
                        onClick={() => { setShowUserPopup(false); navigate("/admin"); }}
                        className="w-full text-left px-3 py-2 rounded-lg text-[#FFA116] hover:bg-[#333333] transition cursor-pointer font-semibold border-t border-[#383838] mt-1"
                      >
                        Admin Control Panel
                      </button>
                    )}
                    <button
                      onClick={handleLogout}
                      className="w-full text-left px-3 py-2 rounded-lg text-[#ff375f] hover:bg-[#ff375f]/10 transition cursor-pointer font-semibold flex items-center gap-1.5 mt-1 border-t border-[#383838]"
                    >
                      <BsBoxArrowRight /> Sign Out
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  setAuthMode('signin');
                  setShowAuth(true);
                }}
                className="px-3.5 py-1.5 rounded-lg bg-[#333333] hover:bg-[#3e3e3e] text-[#eff2f6] text-xs font-semibold transition cursor-pointer"
              >
                Sign In
              </button>
              <button
                onClick={() => {
                  setAuthMode('signup');
                  setShowAuth(true);
                }}
                className="px-3.5 py-1.5 rounded-lg bg-[#FFA116] hover:bg-[#e28a00] text-[#1a1a1a] text-xs font-bold transition cursor-pointer"
              >
                Register
              </button>
            </div>
          )}
        </div>
      </div>

      {showAuth && (
        <AuthModel
          initialMode={authMode}
          onClose={() => setShowAuth(false)}
        />
      )}
    </header>
  );
}
