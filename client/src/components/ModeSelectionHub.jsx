import React, { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { ServerUrl } from '../App';
import { setUserData } from '../redux/userSlice';
import AlgoPilotLogo from './AlgoPilotLogo';
import {
  BsCodeSlash, BsRobot, BsArrowRight, BsBoxArrowRight,
  BsX, BsLightningFill, BsCheckCircleFill, BsStars,
  BsCollectionPlayFill
} from 'react-icons/bs';

const POPULAR_TOPICS = [
  { name: 'Arrays', icon: '📦', desc: 'Contiguous memory & two pointers' },
  { name: 'Strings', icon: '🔤', desc: 'Substrings, anagrams & hashing' },
  { name: 'Linked Lists', icon: '🔗', desc: 'Pointers, cycles & reversal' },
  { name: 'Binary Search', icon: '🔍', desc: 'Logarithmic search & bounds' },
  { name: 'Trees', icon: '🌳', desc: 'Traversals & binary search trees' },
  { name: 'Dynamic Programming', icon: '⚡', desc: 'Memoization & recurrence' },
  { name: 'Stacks & Queues', icon: '🥞', desc: 'LIFO & monotonic stacks' },
  { name: 'Graphs', icon: '🕸️', desc: 'BFS, DFS & connectivity' },
];

export default function ModeSelectionHub() {
  const { userData } = useSelector((state) => state.user);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const userName = userData?.name || userData?.username || 'Learner';

  // Modal State
  const [showDsaModal, setShowDsaModal] = useState(false);
  const [level, setLevel] = useState('Beginner');
  const [selectedTopics, setSelectedTopics] = useState(['Arrays']);
  const [customTopic, setCustomTopic] = useState('');
  const [loading, setLoading] = useState(false);

  const toggleTopic = (topicName) => {
    setSelectedTopics((prev) => {
      if (prev.includes(topicName)) {
        if (prev.length === 1) return prev; // Keep at least one selected
        return prev.filter((t) => t !== topicName);
      } else {
        return [...prev, topicName];
      }
    });
  };

  const handleLogout = async () => {
    try {
      await axios.get(`${ServerUrl}/api/auth/logout`, { withCredentials: true });
      dispatch(setUserData(null));
      navigate('/auth');
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  const handleStartDsaRoadmap = async (e) => {
    if (e) e.preventDefault();
    let finalTopics = [...selectedTopics];
    if (customTopic.trim()) {
      const parts = customTopic.split(',').map((s) => s.trim()).filter(Boolean);
      finalTopics = [...finalTopics, ...parts];
    }
    finalTopics = Array.from(new Set(finalTopics));
    if (finalTopics.length === 0) finalTopics = ['Arrays'];

    try {
      setLoading(true);
      await axios.post(
        `${ServerUrl}/api/roadmap/generate-ai`,
        {
          experienceLevel: level,
          focusTopics: finalTopics,
          focusTopic: finalTopics.join(','),
          timelineDays: 45,
          dailyHours: 2,
        },
        { withCredentials: true }
      );
      localStorage.setItem('appTrack', 'dsa');
      setShowDsaModal(false);
      navigate('/roadmap');
    } catch (err) {
      console.error("Roadmap generation error:", err);
      // Fallback navigate directly to roadmap
      localStorage.setItem('appTrack', 'dsa');
      navigate('/roadmap');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-[#121212] text-[#eff2f6] flex flex-col justify-between px-6 md:px-12 py-8 select-none relative overflow-hidden">
      {/* Subtle Background Glows */}
      <div className="absolute top-1/3 left-1/4 w-80 h-80 bg-[#FFA116]/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/3 right-1/4 w-80 h-80 bg-[#00b8a3]/5 rounded-full blur-3xl pointer-events-none" />

      {/* Top Header */}
      <header className="max-w-[1200px] w-full mx-auto flex items-center justify-between">
        <AlgoPilotLogo size="default" />

        <div className="flex items-center gap-3">
          <span className="text-xs text-[#8e939e] hidden sm:inline">
            Logged in as <strong className="text-white">{userName}</strong>
          </span>
          <button
            onClick={handleLogout}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1f1f1f] hover:bg-[#2a2a2a] border border-[#333333] text-xs text-[#a0a5b1] hover:text-white transition cursor-pointer"
          >
            <BsBoxArrowRight size={13} />
            <span>Sign Out</span>
          </button>
        </div>
      </header>

      {/* Main Content: Clean 2 Big Cards */}
      <main className="max-w-4xl w-full mx-auto my-auto py-12 text-center space-y-10">
        <div className="space-y-2">
          <h1 className="text-3xl md:text-5xl font-black text-white tracking-tight">
            What do you want to practice today?
          </h1>
          <p className="text-[#8e939e] text-sm md:text-base">
            Choose your focus track to get started directly.
          </p>
        </div>

        {/* The 2 Minimal, Beautiful Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8 max-w-3xl mx-auto">
          
          {/* Card 1: DSA Practice (Direct to Practice Bank) */}
          <div
            onClick={() => {
              localStorage.setItem('appTrack', 'dsa');
              navigate('/problems');
            }}
            className="group relative rounded-3xl bg-gradient-to-b from-[#221e17] to-[#181613] border-2 border-[#FFA116]/30 hover:border-[#FFA116] p-8 md:p-10 transition-all duration-300 shadow-xl hover:shadow-[#FFA116]/20 cursor-pointer flex flex-col items-center justify-between gap-6 hover:-translate-y-1"
          >
            <div className="w-20 h-20 rounded-2xl bg-[#FFA116]/15 border border-[#FFA116]/30 flex items-center justify-center text-[#FFA116] text-4xl group-hover:scale-110 transition-transform shadow-md">
              <BsCodeSlash />
            </div>

            <div className="space-y-2">
              <h2 className="text-2xl font-black text-white group-hover:text-[#FFA116] transition-colors">
                DSA Practice
              </h2>
              <p className="text-xs md:text-sm text-[#9ea3ae] max-w-xs mx-auto">
                Practice 3,200+ problems freely or follow the structured AI Roadmap.
              </p>
            </div>

            <button
              type="button"
              className="w-full py-3.5 px-6 rounded-xl bg-[#FFA116] hover:bg-[#e28a00] text-[#121212] font-extrabold text-sm shadow-md flex items-center justify-center gap-2 transition group-hover:shadow-lg cursor-pointer"
            >
              <span>Start DSA Practice</span>
              <BsArrowRight size={16} />
            </button>
          </div>

          {/* Card 2: AI Interview (Direct to Setup) */}
          <div
            onClick={() => {
              localStorage.setItem('appTrack', 'interview');
              navigate('/interview');
            }}
            className="group relative rounded-3xl bg-gradient-to-b from-[#162320] to-[#131918] border-2 border-[#00b8a3]/30 hover:border-[#00b8a3] p-8 md:p-10 transition-all duration-300 shadow-xl hover:shadow-[#00b8a3]/20 cursor-pointer flex flex-col items-center justify-between gap-6 hover:-translate-y-1"
          >
            <div className="w-20 h-20 rounded-2xl bg-[#00b8a3]/15 border border-[#00b8a3]/30 flex items-center justify-center text-[#00b8a3] text-4xl group-hover:scale-110 transition-transform shadow-md">
              <BsRobot />
            </div>

            <div className="space-y-2">
              <h2 className="text-2xl font-black text-white group-hover:text-[#00b8a3] transition-colors">
                AI Interview
              </h2>
              <p className="text-xs md:text-sm text-[#9ea3ae] max-w-xs mx-auto">
                Live spoken mock interviews with AI Avatar, feedback & analytics.
              </p>
            </div>

            <button
              type="button"
              className="w-full py-3.5 px-6 rounded-xl bg-[#00b8a3] hover:bg-[#009b89] text-[#121212] font-extrabold text-sm shadow-md flex items-center justify-center gap-2 transition group-hover:shadow-lg cursor-pointer"
            >
              <span>Start Interview</span>
              <BsArrowRight size={16} />
            </button>
          </div>

        </div>
      </main>

      {/* Clean Bottom Text */}
      <footer className="text-center text-xs text-[#555555]">
        AlgoPilot • Minimal & Focused Career Platform
      </footer>

      {/* ── DSA ONBOARDING MODAL (Level & Studied Topic) ── */}
      {showDsaModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
          <div className="relative w-full max-w-xl bg-[#1a1a1a] border border-[#333333] rounded-3xl p-6 md:p-8 shadow-2xl text-left space-y-6 max-h-[90vh] overflow-y-auto">
            {/* Close Button */}
            <button
              onClick={() => setShowDsaModal(false)}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#262626] hover:bg-[#333333] flex items-center justify-center text-[#8e939e] hover:text-white transition cursor-pointer"
            >
              <BsX size={22} />
            </button>

            {/* Modal Header */}
            <div className="space-y-1.5">
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full bg-[#FFA116]/10 border border-[#FFA116]/30 text-[#FFA116] text-[11px] font-bold uppercase tracking-wider flex items-center gap-1.5">
                  <BsStars className="animate-pulse" /> Personal Level Map
                </span>
              </div>
              <h2 className="text-2xl md:text-3xl font-black text-white tracking-tight">
                Setup Your DSA Journey
              </h2>
              <p className="text-xs md:text-sm text-[#8e939e]">
                Tell us your current level and the topics you studied. We'll generate your personalized level map!
              </p>
            </div>

            {/* Section 1: Skill Level */}
            <div className="space-y-2.5">
              <label className="text-xs font-bold text-white uppercase tracking-wider">
                1. What is your current level?
              </label>
              <div className="grid grid-cols-3 gap-2.5">
                {[
                  { id: 'Beginner', title: 'Beginner', badge: '🌱 Easy focus' },
                  { id: 'Intermediate', title: 'Intermediate', badge: '⚡ Medium focus' },
                  { id: 'Advanced', title: 'Advanced', badge: '🔥 Hard focus' },
                ].map((lvl) => {
                  const isSelected = level === lvl.id;
                  return (
                    <div
                      key={lvl.id}
                      onClick={() => setLevel(lvl.id)}
                      className={`p-3 rounded-2xl border-2 text-center cursor-pointer transition flex flex-col justify-between gap-1 ${
                        isSelected
                          ? 'bg-[#2b2216] border-[#FFA116] text-white shadow-md'
                          : 'bg-[#222222] border-[#333333] text-[#8e939e] hover:border-[#444]'
                      }`}
                    >
                      <h4 className="font-extrabold text-xs sm:text-sm text-white">{lvl.title}</h4>
                      <span className="text-[10px] text-[#FFA116] font-medium">{lvl.badge}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Section 2: Studied Topics (Multi-Select Supported) */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-white uppercase tracking-wider">
                  2. Which topics have you studied or want to conquer?
                </label>
                <span className="text-[11px] text-[#FFA116] font-bold">
                  {selectedTopics.length} Selected
                </span>
              </div>
              <p className="text-[11px] text-[#8e939e]">
                💡 Multiple options select kar sakte hain (e.g. Arrays + Strings + Linked Lists)
              </p>

              {/* Quick Multi-Select Topic Chips */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {POPULAR_TOPICS.map((t) => {
                  const isSelected = selectedTopics.includes(t.name);
                  return (
                    <button
                      key={t.name}
                      type="button"
                      onClick={() => toggleTopic(t.name)}
                      className={`py-2 px-3 rounded-xl border text-xs font-bold flex items-center justify-between gap-1.5 transition cursor-pointer text-left truncate ${
                        isSelected
                          ? 'bg-[#FFA116] text-[#121212] border-[#FFA116] shadow-md font-black'
                          : 'bg-[#222222] text-[#c0c5d0] border-[#333333] hover:border-[#555]'
                      }`}
                    >
                      <div className="flex items-center gap-1.5 truncate">
                        <span>{t.icon}</span>
                        <span className="truncate">{t.name}</span>
                      </div>
                      {isSelected && (
                        <span className="text-xs font-black">✓</span>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Custom Topic Input */}
              <div className="pt-1">
                <input
                  type="text"
                  placeholder="Or type additional topics (e.g. Recursion, Bit Manipulation)..."
                  value={customTopic}
                  onChange={(e) => setCustomTopic(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#222222] border border-[#333333] focus:border-[#FFA116] text-xs text-white placeholder-[#666] outline-none transition"
                />
              </div>

              {selectedTopics.length > 0 && (
                <div className="text-[11px] text-[#a0a5b1] flex items-center gap-1.5">
                  <span className="text-[#FFA116] font-bold">Active Tracks:</span>
                  <span className="truncate">{selectedTopics.join(', ')}</span>
                </div>
              )}
            </div>

            {/* Action Buttons */}
            <div className="pt-3 space-y-2">
              <button
                type="button"
                onClick={handleStartDsaRoadmap}
                disabled={loading}
                className="w-full py-3.5 px-6 rounded-xl bg-[#FFA116] hover:bg-[#e28a00] text-[#121212] font-black text-sm shadow-lg flex items-center justify-center gap-2 transition cursor-pointer disabled:opacity-50"
              >
                {loading ? (
                  <span>Generating Your Map...</span>
                ) : (
                  <>
                    <BsCollectionPlayFill size={16} />
                    <span>Let's Go ➔</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  setShowDsaModal(false);
                  navigate('/problems');
                }}
                className="w-full py-2 text-center text-xs text-[#8e939e] hover:text-[#FFA116] transition cursor-pointer"
              >
                Or browse all problems directly without roadmap →
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
