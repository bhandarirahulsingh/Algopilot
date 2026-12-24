import React, { useState, useEffect, useMemo } from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import axios from 'axios';
import { ServerUrl } from '../App';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { setUserData } from '../redux/userSlice';
import {
  BsCheckCircleFill, BsFire, BsCodeSlash, BsRobot, BsPlayFill,
  BsArrowRight, BsCoin, BsAwardFill, BsClockHistory, BsChevronRight,
  BsGeoAltFill, BsShareFill, BsPencilSquare, BsGithub, BsLinkedin,
  BsTwitterX, BsGlobe, BsEyeFill, BsChatDotsFill, BsCheck2Square,
  BsStarFill, BsInfoCircle, BsX, BsCalendar3, BsLockFill,
  BsJournalCode, BsShieldLockFill, BsLayersFill
} from 'react-icons/bs';

export default function Dashboard() {
  const { userData } = useSelector((state) => state.user);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [stats, setStats] = useState(null);
  const [roadmapData, setRoadmapData] = useState(null);
  const [recentInterviews, setRecentInterviews] = useState([]);
  const [loading, setLoading] = useState(true);

  // Profile Edit Modal State
  const [showEditModal, setShowEditModal] = useState(false);
  const [editName, setEditName] = useState('');
  const [editBio, setEditBio] = useState('');
  const [editLocation, setEditLocation] = useState('India');
  const [editTargetRole, setEditTargetRole] = useState('Software Development Engineer');
  const [profileSavedMsg, setProfileSavedMsg] = useState(false);

  // Bottom Tabs: 'recent_ac' | 'roadmap' | 'solutions' | 'interviews'
  const [activeTab, setActiveTab] = useState('recent_ac');

  // Heatmap hover state
  const [hoveredDay, setHoveredDay] = useState(null);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  useEffect(() => {
    if (userData) {
      setEditName(userData.name || '');
      setEditBio(userData.bio || 'Passionate software engineer practicing structured DSA on AlgoPilot.');
      setEditLocation(userData.location || 'India');
      setEditTargetRole(userData.target_role || 'Software Development Engineer');
    }
  }, [userData]);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [statsRes, roadmapRes, ivRes] = await Promise.allSettled([
        axios.get(`${ServerUrl}/api/user/dashboard-stats`, { withCredentials: true }),
        axios.get(`${ServerUrl}/api/roadmap/my-roadmap`, { withCredentials: true }),
        axios.get(`${ServerUrl}/api/interview/my-interviews`, { withCredentials: true }),
      ]);

      if (statsRes.status === 'fulfilled') setStats(statsRes.value.data);
      if (roadmapRes.status === 'fulfilled') setRoadmapData(roadmapRes.value.data);
      if (ivRes.status === 'fulfilled') {
        const list = ivRes.value.data?.interviews || ivRes.value.data || [];
        setRecentInterviews(Array.isArray(list) ? list : []);
      }
    } catch (err) {
      console.error("Dashboard data load error:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    try {
      await axios.put(`${ServerUrl}/api/user/update-profile`, {
        name: editName,
        target_role: editTargetRole,
        preparation_goal: editBio,
      }, { withCredentials: true });

      if (userData) {
        dispatch(setUserData({
          ...userData,
          name: editName,
          target_role: editTargetRole,
          bio: editBio,
          location: editLocation,
        }));
      }
      setProfileSavedMsg(true);
      setTimeout(() => {
        setProfileSavedMsg(false);
        setShowEditModal(false);
      }, 1000);
    } catch (err) {
      console.error("Error updating profile:", err);
    }
  };

  // ── REAL NUMBERS FROM BACKEND ──
  const totalSolved = stats?.totalSolved ?? 0;
  const totalQuestions = stats?.totalAllQuestions || stats?.totalQuestions || 50;
  const easySolved = stats?.easySolved ?? 0;
  const medSolved = stats?.mediumSolved ?? 0;
  const hardSolved = stats?.hardSolved ?? 0;

  const totalEasy = stats?.totalEasy ?? 18;
  const totalMedium = stats?.totalMedium ?? 22;
  const totalHard = stats?.totalHard ?? 10;

  const easyPercent = totalEasy > 0 ? (easySolved / totalEasy) * 100 : 0;
  const medPercent = totalMedium > 0 ? (medSolved / totalMedium) * 100 : 0;
  const hardPercent = totalHard > 0 ? (hardSolved / totalHard) * 100 : 0;

  const currentStreak = userData?.streak || stats?.user?.streak || 0;
  const totalSubmissionsCount = stats?.totalSubmissionsCount ?? 0;
  const activeDaysCount = stats?.activeDaysCount ?? 0;

  // Real Submissions List
  const userSubmissions = stats?.submissions || [];
  const recentlySolved = stats?.recentlySolved || [];

  // Heatmap generation: exactly 52 weeks x 7 rows
  const heatmapData = useMemo(() => {
    const days = [];
    const today = new Date();
    const totalDays = 52 * 7;
    const startDate = new Date(today);
    startDate.setDate(today.getDate() - totalDays + 1);

    const activityMap = stats?.activityMap || {};

    for (let i = 0; i < totalDays; i++) {
      const d = new Date(startDate);
      d.setDate(startDate.getDate() + i);
      const dateKey = d.toISOString().split('T')[0];
      const count = activityMap[dateKey] || 0;

      days.push({
        date: dateKey,
        dateFormatted: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
        count,
        dayOfWeek: d.getDay(),
      });
    }
    return days;
  }, [stats]);

  // Languages map
  const languagesMap = stats?.languagesMap || {};
  const hasLanguages = Object.keys(languagesMap).length > 0;

  const username = userData?.name
    ? userData.name.toLowerCase().replace(/[^a-z0-9]/g, '')
    : 'singh1219';

  return (
    <div className="min-h-screen bg-[#1a1a1a] text-[#eff2f6] flex flex-col font-sans select-none transition-colors">
      <Navbar />

      <main className="flex-1 max-w-[1300px] w-full mx-auto px-4 md:px-6 py-6">
        {/* ── 2-COLUMN LEETCODE PROFILE LAYOUT (Exact match to uploaded image) ── */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* ══════════════════════════════════════════════════
              LEFT SIDEBAR: USER INFO & COMMUNITY STATS (4 cols / ~32%)
              ══════════════════════════════════════════════════ */}
          <div className="lg:col-span-4 space-y-4">
            {/* ── 1. USER PROFILE CARD ── */}
            <div className="bg-[#262626] border border-[#333333] rounded-2xl p-5 shadow-sm text-left">
              {/* Avatar + Name Row */}
              <div className="flex items-start gap-3.5">
                {/* Silhouette square avatar like LeetCode screenshot */}
                <div className="w-16 h-16 rounded-2xl bg-[#3a3a3a] border border-[#444444] flex items-center justify-center text-white shrink-0 shadow-inner">
                  <svg className="w-9 h-9 fill-[#cccccc]" viewBox="0 0 24 24">
                    <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
                  </svg>
                </div>

                <div className="flex-1 min-w-0">
                  <h1 className="text-base font-bold text-white truncate leading-tight">
                    {userData?.name || username}
                  </h1>
                  <p className="text-xs text-[#8a8a8a] truncate mt-0.5">
                    {username}
                  </p>
                  <p className="text-xs text-[#8a8a8a] mt-1">
                    Rank <span className="text-[#a1a1aa] font-medium">{totalSolved > 0 ? `#${Math.max(1, 100000 - totalSolved * 1500)}` : '~5,000,000'}</span>
                  </p>
                </div>
              </div>

              {/* Followers & Following */}
              <div className="flex items-center gap-3 text-xs text-[#8a8a8a] mt-3.5 pt-3 border-t border-[#333333]">
                <span><strong className="text-white">0</strong> Following</span>
                <span>•</span>
                <span><strong className="text-white">0</strong> Followers</span>
              </div>

              {/* Edit Profile & Share Button (Exact dark green style from screenshot) */}
              <div className="flex items-center gap-2 mt-3.5">
                <button
                  onClick={() => setShowEditModal(true)}
                  className="flex-1 py-1.5 px-3 rounded-lg bg-[#1e382b] hover:bg-[#254636] border border-[#2cbb5d]/40 text-[#2cbb5d] font-semibold text-xs transition cursor-pointer flex items-center justify-center gap-1.5"
                >
                  Edit Profile
                </button>
                <button
                  onClick={() => {
                    navigator.clipboard?.writeText?.(window.location.href);
                    alert('Profile link copied to clipboard!');
                  }}
                  title="Share profile"
                  className="p-2 rounded-lg bg-[#333333] hover:bg-[#3d3d3d] border border-[#444444] text-[#a1a1aa] hover:text-white transition cursor-pointer"
                >
                  <BsShareFill size={12} />
                </button>
              </div>
            </div>

            {/* ── 2. COMMUNITY STATS (Exact match to screenshot) ── */}
            <div className="bg-[#262626] border border-[#333333] rounded-2xl p-5 shadow-sm text-left">
              <h3 className="text-xs font-bold text-white mb-3.5">
                Community Stats
              </h3>

              <div className="space-y-3 text-xs">
                {/* Views */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5 text-[#38bdf8]">
                    <BsEyeFill size={14} />
                    <span className="text-white font-normal">Views</span>
                  </div>
                  <div className="text-right">
                    <span className="font-bold text-white">0</span>
                    <span className="text-[10px] text-[#71717a] ml-1.5">Last week <strong className="text-[#71717a]">0</strong></span>
                  </div>
                </div>

                {/* Solution */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5 text-[#00b8a3]">
                    <BsCheck2Square size={14} />
                    <span className="text-white font-normal">Solution</span>
                  </div>
                  <div className="text-right">
                    <span className="font-bold text-white">{totalSolved}</span>
                    <span className="text-[10px] text-[#71717a] ml-1.5">Last week <strong className="text-[#71717a]">0</strong></span>
                  </div>
                </div>

                {/* Discuss */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5 text-[#22c55e]">
                    <BsChatDotsFill size={14} />
                    <span className="text-white font-normal">Discuss</span>
                  </div>
                  <div className="text-right">
                    <span className="font-bold text-white">0</span>
                    <span className="text-[10px] text-[#71717a] ml-1.5">Last week <strong className="text-[#71717a]">0</strong></span>
                  </div>
                </div>

                {/* Reputation */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5 text-[#FFA116]">
                    <BsStarFill size={14} />
                    <span className="text-white font-normal">Reputation</span>
                  </div>
                  <div className="text-right">
                    <span className="font-bold text-white">{totalSolved * 10}</span>
                    <span className="text-[10px] text-[#71717a] ml-1.5">Last week <strong className="text-[#71717a]">0</strong></span>
                  </div>
                </div>
              </div>
            </div>

            {/* ── 3. LANGUAGES CARD ── */}
            <div className="bg-[#262626] border border-[#333333] rounded-2xl p-5 shadow-sm text-left">
              <h3 className="text-xs font-bold text-white mb-2">
                Languages
              </h3>
              {hasLanguages ? (
                <div className="space-y-2 mt-2">
                  {Object.entries(languagesMap).map(([lang, count]) => (
                    <div key={lang} className="flex justify-between text-xs">
                      <span className="text-white font-medium">{lang}</span>
                      <span className="text-[#8a8a8a]">{count} problems</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-[#71717a] text-center py-2">
                  Not enough data
                </p>
              )}
            </div>
          </div>

          {/* ══════════════════════════════════════════════════
              RIGHT MAIN AREA (8 cols / ~68%)
              ══════════════════════════════════════════════════ */}
          <div className="lg:col-span-8 space-y-4">
            {/* ── ROW 1: SOLVED PROBLEMS & BADGES (Exact side-by-side cards from screenshot) ── */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
              {/* CARD 1: SOLVED PROBLEMS (7 cols) */}
              <div className="md:col-span-7 bg-[#262626] border border-[#333333] rounded-2xl p-5 shadow-sm text-left">
                <div className="flex items-center justify-between gap-4">
                  {/* Gauge Arc Ring showing 0/total Solved */}
                  <div className="relative w-36 h-36 shrink-0 flex items-center justify-center">
                    <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                      {/* Background arc */}
                      <circle
                        cx="50" cy="50" r="40"
                        stroke="#383838"
                        strokeWidth="5"
                        fill="none"
                        strokeDasharray="251.2"
                        strokeDashoffset="62.8" // semi-circle gauge style like screenshot
                        strokeLinecap="round"
                      />
                      {/* Dynamic solved overlay if any */}
                      {totalSolved > 0 && (
                        <circle
                          cx="50" cy="50" r="40"
                          stroke="#00b8a3"
                          strokeWidth="5"
                          fill="none"
                          strokeDasharray="251.2"
                          strokeDashoffset={251.2 - (188.4 * Math.min(1, totalSolved / Math.max(totalQuestions, 1)))}
                          strokeLinecap="round"
                        />
                      )}
                    </svg>

                    <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                      <div className="flex items-baseline">
                        <span className="text-2xl font-black text-white leading-none">
                          {totalSolved}
                        </span>
                        <span className="text-xs text-[#71717a] font-normal ml-0.5">
                          /{totalQuestions}
                        </span>
                      </div>
                      <span className="text-[11px] text-[#00b8a3] font-semibold mt-1">
                        Solved
                      </span>
                      <span className="text-[9px] text-[#71717a] mt-0.5">
                        0 Attempting
                      </span>
                    </div>
                  </div>

                  {/* Right: Easy / Med / Hard Stacked Blocks */}
                  <div className="flex-1 space-y-2">
                    {/* Easy */}
                    <div className="bg-[#1f1f1f] px-3 py-2 rounded-xl border border-[#333333] flex items-center justify-between text-xs">
                      <span className="text-[#00b8a3] font-semibold text-xs">Easy</span>
                      <span className="text-white font-medium text-xs">
                        {easySolved}/{totalEasy}
                      </span>
                    </div>

                    {/* Med */}
                    <div className="bg-[#1f1f1f] px-3 py-2 rounded-xl border border-[#333333] flex items-center justify-between text-xs">
                      <span className="text-[#ffc01e] font-semibold text-xs">Med.</span>
                      <span className="text-white font-medium text-xs">
                        {medSolved}/{totalMedium}
                      </span>
                    </div>

                    {/* Hard */}
                    <div className="bg-[#1f1f1f] px-3 py-2 rounded-xl border border-[#333333] flex items-center justify-between text-xs">
                      <span className="text-[#ff375f] font-semibold text-xs">Hard</span>
                      <span className="text-white font-medium text-xs">
                        {hardSolved}/{totalHard}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* CARD 2: BADGES (5 cols - exact match to screenshot) */}
              <div className="md:col-span-5 bg-[#262626] border border-[#333333] rounded-2xl p-5 shadow-sm text-left flex flex-col justify-between relative overflow-hidden">
                {/* Background faint badge watermark */}
                <div className="absolute right-3 top-3 w-20 h-20 opacity-15 pointer-events-none text-white">
                  <svg viewBox="0 0 100 100" className="w-full h-full fill-current">
                    <polygon points="50,5 95,28 95,72 50,95 5,72 5,28" stroke="currentColor" strokeWidth="2" fill="none" />
                  </svg>
                </div>

                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-[#8a8a8a]">Badges</span>
                  </div>
                  <p className="text-3xl font-black text-white mt-1">
                    0
                  </p>
                </div>

                <div className="pt-4 border-t border-[#333333] z-10">
                  <p className="text-[10px] text-[#71717a]">
                    Locked Badge
                  </p>
                  <p className="text-xs font-semibold text-white mt-0.5 truncate">
                    AlgoPilot Coding Challenge
                  </p>
                </div>
              </div>
            </div>

            {/* ── ROW 2: 365-DAY SUBMISSIONS HEATMAP (Exact match to screenshot) ── */}
            <div className="bg-[#262626] border border-[#333333] rounded-2xl p-5 shadow-sm text-left">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
                <div className="flex items-center gap-1.5 text-xs text-white font-medium">
                  <span>{totalSubmissionsCount} submissions in the past one year</span>
                  <BsInfoCircle size={12} className="text-[#71717a]" />
                </div>

                <div className="flex items-center gap-3 text-xs text-[#8a8a8a]">
                  <span>Total active days: <strong className="text-white">{activeDaysCount}</strong></span>
                  <span>•</span>
                  <span>Max streak: <strong className="text-white">{currentStreak}</strong></span>
                </div>
              </div>

              {/* Heatmap Grid */}
              <div className="overflow-x-auto pb-1">
                <div className="min-w-[650px]">
                  {/* Grid of 52 cols x 7 rows */}
                  <div className="grid grid-flow-col grid-rows-7 gap-1">
                    {heatmapData.map((d, index) => {
                      let bg = '#2b2b2b';
                      if (d.count === 1) bg = '#0e4429';
                      else if (d.count === 2) bg = '#006d32';
                      else if (d.count >= 3 && d.count <= 4) bg = '#26a641';
                      else if (d.count > 4) bg = '#39d353';

                      return (
                        <div
                          key={index}
                          onMouseEnter={() => setHoveredDay(d)}
                          onMouseLeave={() => setHoveredDay(null)}
                          className="w-3 h-3 rounded-[2px] transition-transform hover:scale-125 cursor-pointer"
                          style={{ backgroundColor: bg }}
                        />
                      );
                    })}
                  </div>

                  {/* Month labels at bottom (Exact order from screenshot: Nov Dec Jan Feb Mar Apr May Jun Jul Aug Sep Oct) */}
                  <div className="flex justify-between text-[10px] text-[#71717a] mt-2 px-1">
                    <span>Nov</span>
                    <span>Dec</span>
                    <span>Jan</span>
                    <span>Feb</span>
                    <span>Mar</span>
                    <span>Apr</span>
                    <span>May</span>
                    <span>Jun</span>
                    <span>Jul</span>
                    <span>Aug</span>
                    <span>Sep</span>
                    <span>Oct</span>
                  </div>

                  {hoveredDay && (
                    <div className="mt-2 text-[11px] text-[#a1a1aa] text-center border-t border-[#333333] pt-1">
                      <strong className="text-white">{hoveredDay.count}</strong> submissions on {hoveredDay.dateFormatted}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* ── ROW 3: RECENT AC / LIST / SOLUTIONS / DISCUSS (Exact navigation bar from screenshot) ── */}
            <div className="bg-[#262626] border border-[#333333] rounded-2xl p-5 shadow-sm text-left">
              {/* Tab Navigation Row */}
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#333333]">
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setActiveTab('recent_ac')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer flex items-center gap-1.5 ${
                      activeTab === 'recent_ac'
                        ? 'bg-[#3a3a3a] text-white shadow'
                        : 'text-[#8a8a8a] hover:text-white'
                    }`}
                  >
                    <BsCheckCircleFill size={11} className={activeTab === 'recent_ac' ? 'text-[#00b8a3]' : ''} />
                    Recent AC
                  </button>

                  <button
                    onClick={() => setActiveTab('roadmap')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer flex items-center gap-1.5 ${
                      activeTab === 'roadmap'
                        ? 'bg-[#3a3a3a] text-white shadow'
                        : 'text-[#8a8a8a] hover:text-white'
                    }`}
                  >
                    <BsJournalCode size={12} />
                    List
                  </button>

                  <button
                    onClick={() => setActiveTab('discuss')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer flex items-center gap-1.5 ${
                      activeTab === 'discuss'
                        ? 'bg-[#3a3a3a] text-white shadow'
                        : 'text-[#8a8a8a] hover:text-white'
                    }`}
                  >
                    <BsChatDotsFill size={11} />
                    Discuss
                  </button>
                </div>

                <button
                  onClick={() => navigate('/problems')}
                  className="text-xs text-[#8a8a8a] hover:text-white flex items-center gap-1 transition"
                >
                  View all submissions <BsChevronRight size={10} />
                </button>
              </div>

              {/* Tab 1 Content: Recent AC */}
              {activeTab === 'recent_ac' && (
                <div className="pt-3">
                  {recentlySolved.length === 0 ? (
                    <div className="text-center py-8 text-xs text-[#71717a]">
                      <p>No recent accepted submissions.</p>
                      <button
                        onClick={() => navigate('/practice')}
                        className="mt-2 text-[#00b8a3] font-semibold hover:underline inline-flex items-center gap-1"
                      >
                        Start solving questions on AlgoPilot <BsArrowRight size={12} />
                      </button>
                    </div>
                  ) : (
                    <div className="divide-y divide-[#303030]">
                      {recentlySolved.map((item) => (
                        <div
                          key={item.id}
                          onClick={() => navigate(`/practice?id=${item.id}`)}
                          className="py-2.5 flex items-center justify-between hover:bg-[#202020] px-2 rounded-lg transition cursor-pointer"
                        >
                          <div className="flex items-center gap-3">
                            <span className="text-[#00b8a3] font-bold text-xs">
                              Accepted
                            </span>
                            <span className="text-xs font-semibold text-white hover:text-[#FFA116] transition">
                              {item.title}
                            </span>
                          </div>
                          <span className="text-[11px] text-[#71717a]">
                            {item.solvedAt ? new Date(item.solvedAt).toLocaleDateString() : 'Recently'}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Tab 2 Content: Roadmap Question List */}
              {activeTab === 'roadmap' && (
                <div className="pt-3">
                  <div className="p-3 rounded-xl bg-[#1e1e1e] border border-[#333333] flex items-center justify-between">
                    <div>
                      <p className="text-xs font-bold text-white">Dedicated Roadmap Track</p>
                      <p className="text-[11px] text-[#8a8a8a]">
                        Current Topic: <strong className="text-[#FFA116] capitalize">{stats?.currentTopic || 'Arrays'}</strong>
                      </p>
                    </div>
                    <button
                      onClick={() => navigate('/roadmap')}
                      className="px-3 py-1.5 rounded-lg bg-[#FFA116] hover:bg-[#e28a00] text-black font-bold text-xs transition"
                    >
                      Go to Roadmap
                    </button>
                  </div>
                </div>
              )}

              {/* Tab 3 Content: Discuss */}
              {activeTab === 'discuss' && (
                <div className="text-center py-8 text-xs text-[#71717a]">
                  <p>No forum discussions participated in yet.</p>
                  <button
                    onClick={() => navigate('/problems')}
                    className="mt-2 text-[#FFA116] font-semibold hover:underline inline-flex items-center gap-1"
                  >
                    Explore Problems Bank <BsArrowRight size={12} />
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      {/* ════════ EDIT PROFILE MODAL ════════ */}
      {showEditModal && (
        <div
          onClick={() => setShowEditModal(false)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-150"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-[#262626] border border-[#3e3e3e] rounded-2xl p-6 shadow-2xl relative text-left"
          >
            <button
              onClick={() => setShowEditModal(false)}
              className="absolute top-4 right-4 text-[#888888] hover:text-white transition cursor-pointer"
            >
              <BsX size={20} />
            </button>

            <h3 className="text-base font-bold text-white mb-1">Edit Profile</h3>
            <p className="text-xs text-[#888888] mb-4">Update your profile information</p>

            {profileSavedMsg && (
              <div className="mb-3 p-2 rounded-lg bg-[#00b8a3]/20 border border-[#00b8a3]/40 text-[#00b8a3] text-xs text-center font-bold">
                Profile updated successfully!
              </div>
            )}

            <form onSubmit={handleSaveProfile} className="space-y-3.5 text-xs">
              <div>
                <label className="block text-[#a1a1aa] mb-1">Display Name</label>
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  required
                  className="w-full bg-[#1e1e1e] border border-[#3e3e3e] focus:border-[#FFA116] rounded-xl px-3 py-2 text-white outline-none"
                />
              </div>

              <div>
                <label className="block text-[#a1a1aa] mb-1">Goal / Bio</label>
                <textarea
                  rows={2}
                  value={editBio}
                  onChange={(e) => setEditBio(e.target.value)}
                  className="w-full bg-[#1e1e1e] border border-[#3e3e3e] focus:border-[#FFA116] rounded-xl px-3 py-2 text-white outline-none resize-none"
                />
              </div>

              <div>
                <label className="block text-[#a1a1aa] mb-1">Location</label>
                <input
                  type="text"
                  value={editLocation}
                  onChange={(e) => setEditLocation(e.target.value)}
                  className="w-full bg-[#1e1e1e] border border-[#3e3e3e] focus:border-[#FFA116] rounded-xl px-3 py-2 text-white outline-none"
                />
              </div>

              <div>
                <label className="block text-[#a1a1aa] mb-1">Target Role</label>
                <input
                  type="text"
                  value={editTargetRole}
                  onChange={(e) => setEditTargetRole(e.target.value)}
                  className="w-full bg-[#1e1e1e] border border-[#3e3e3e] focus:border-[#FFA116] rounded-xl px-3 py-2 text-white outline-none"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowEditModal(false)}
                  className="px-3 py-2 rounded-lg bg-[#333333] hover:bg-[#3d3d3d] text-white font-medium cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-[#2cbb5d] hover:bg-[#259b4d] text-black font-bold cursor-pointer shadow"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}