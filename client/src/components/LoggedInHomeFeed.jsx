import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { ServerUrl } from '../App';
import {
  BsFire, BsCoin, BsTrophyFill, BsChatDotsFill, BsRobot,
  BsPlayFill, BsArrowRight, BsCheckCircleFill, BsLockFill,
  BsSearch, BsBookmarkFill, BsHeartFill, BsHeart, BsShareFill,
  BsChatSquareText, BsClock, BsChevronRight, BsX, BsCalendarEvent,
  BsCodeSlash, BsLightningFill, BsStars
} from 'react-icons/bs';

export default function LoggedInHomeFeed() {
  const { userData } = useSelector((state) => state.user);
  const navigate = useNavigate();

  const [stats, setStats] = useState(null);
  const [roadmapData, setRoadmapData] = useState(null);
  const [loadingStats, setLoadingStats] = useState(true);

  // Filter tab for feed
  const [activeTab, setActiveTab] = useState('All');

  // Interactive Modals
  const [selectedPost, setSelectedPost] = useState(null);
  const [showContestModal, setShowContestModal] = useState(false);
  const [showDiscussModal, setShowDiscussModal] = useState(false);
  const [contestRegistered, setContestRegistered] = useState(false);
  const [discussText, setDiscussText] = useState('');
  const [shareCopied, setShareCopied] = useState(false);

  // Likes tracking
  const [likedPosts, setLikedPosts] = useState({});

  useEffect(() => {
    fetchUserData();
  }, []);

  const fetchUserData = async () => {
    try {
      setLoadingStats(true);
      const [statsRes, roadmapRes] = await Promise.allSettled([
        axios.get(`${ServerUrl}/api/user/dashboard-stats`, { withCredentials: true }),
        axios.get(`${ServerUrl}/api/roadmap/my-roadmap`, { withCredentials: true }),
      ]);
      if (statsRes.status === 'fulfilled') setStats(statsRes.value.data);
      if (roadmapRes.status === 'fulfilled') setRoadmapData(roadmapRes.value.data);
    } catch (err) {
      console.error('Error fetching user stats:', err);
    } finally {
      setLoadingStats(false);
    }
  };

  const handleLike = (postId, e) => {
    e.stopPropagation();
    setLikedPosts((prev) => ({
      ...prev,
      [postId]: !prev[postId],
    }));
  };

  const handleShare = (post, e) => {
    e.stopPropagation();
    navigator.clipboard?.writeText?.(window.location.origin + '/problems');
    setShareCopied(true);
    setTimeout(() => setShareCopied(false), 2000);
  };

  // Feed posts dataset (Original, high-value content tailored for AlgoPilot)
  const posts = [
    {
      id: 'post-1',
      author: 'AlgoPilot Team',
      badge: 'Official',
      time: '6 hours ago',
      category: 'AI Interview Tips',
      title: 'How to Crack the 45-Minute Live Technical Interview with AlgoPilot AI',
      snippet: 'Most candidates fail not because of syntax, but because they jump into code without communicating trade-offs. Here is our 4-step framework for real-time problem exploration and complexity analysis...',
      content: `In modern technical interviews at Google, Meta, and Amazon, interviewers evaluate three distinct dimensions:
1. Problem Exploration & Clarification: Asking edge cases before writing code (empty arrays, negative numbers, overflow limits).
2. Systematic Complexity Analysis: Stating Time and Space Big-O tradeoffs before picking an approach.
3. Clean Modular Implementation: Breaking logic into readable helper functions with meaningful variable names.

With AlgoPilot's AI Mock Interview module, you can practice these exact conversational patterns with real-time audio evaluation and immediate scorecards.`,
      tags: ['AIInterview', 'Google', 'Meta', 'InterviewPrep'],
      likes: 142,
      comments: 29,
      views: '2.4k',
    },
    {
      id: 'post-2',
      author: 'AlgoPilot Editorial',
      badge: 'Editorial',
      time: '1 day ago',
      category: 'Editorials',
      title: 'The Ultimate Dynamic Programming Guide: 5 Universal Patterns You Must Know',
      snippet: 'Stop memorizing individual DP solutions. 80% of DP problems belong to 5 recurring patterns: 0/1 Knapsack, Unbounded Knapsack, Longest Common Subsequence, Matrix Chain, and State Machines...',
      content: `Mastering DP is all about recognizing state transitions. Here are the 5 patterns:
1. 0/1 Knapsack: Choose or skip an element once (Subset Sum, Partition Equal Subset).
2. Unbounded Knapsack: Choose an element multiple times (Coin Change, Rod Cutting).
3. Longest Common Subsequence (LCS): Comparing two strings with 2D grid transitions (Edit Distance, Shortest Common Supersequence).
4. Matrix Chain & Interval DP: Evaluating sub-intervals [i...j] (Burst Balloons, Matrix Multiplication).
5. State Machine DP: Transitioning between distinct states like Buy / Sell / Cooldown (Best Time to Buy and Sell Stock with Cooldown).

Practice these sequentially in AlgoPilot's Dynamic Programming Roadmap track!`,
      tags: ['Algorithms', 'DynamicProgramming', 'BigO'],
      likes: 318,
      comments: 54,
      views: '5.1k',
    },
    {
      id: 'post-3',
      author: 'AlgoPilot Contests',
      badge: 'Contest News',
      time: '2 days ago',
      category: 'Contest News',
      title: 'Weekly Contest #17: Official Solutions and Complexity Walkthrough Released',
      snippet: 'Congratulations to our top 200 solvers! The official editorials for Problem 3 (Subarray Sum Closest to K) and Problem 4 (Tree Diameter with Node Weights) are now live...',
      content: `Weekly Contest #17 brought challenging edge cases:
- Problem 1 (Easy): String frequency counting with hash map.
- Problem 2 (Medium): Two pointers on sorted intervals.
- Problem 3 (Medium-Hard): Prefix sums combined with std::multiset for O(N log N) closest distance lookup.
- Problem 4 (Hard): Double DFS / Dynamic Programming on Trees to calculate weighted tree diameter.

Join Weekly Contest #18 this Sunday to test your speed under real-time constraints and earn 500 AlgoCoins!`,
      tags: ['Contest', 'Leaderboard', 'Editorial'],
      likes: 89,
      comments: 18,
      views: '1.8k',
    },
    {
      id: 'post-4',
      author: 'AlgoPilot Staff',
      badge: 'Company Prep',
      time: '4 days ago',
      category: 'Company Prep',
      title: '2026 FAANG Curated Question Tracks: Netflix, Uber & Adobe Questions Added',
      snippet: 'We have updated our Company Prep section with 150+ newly tagged interview questions directly sourced from recent 2025-2026 candidate phone screens and on-sites...',
      content: `Company rounds differ significantly by culture:
- Google: Heavy focus on clean Graph BFS/DFS, Topological Sort, and Trie implementations.
- Amazon: Heavy focus on Sliding Window, Priority Queues / Heaps, and Tree traversals.
- Meta: Speed is king! 2 medium problems expected within 40 minutes with zero bugs.
- Netflix & Uber: Concurrency, Rate Limiting, and Hash-Map LRU Cache designs.

Check out the Companies tab on the navbar to practice problems filterable by company!`,
      tags: ['Companies', 'Google', 'Amazon', 'Meta'],
      likes: 210,
      comments: 41,
      views: '3.9k',
    },
    {
      id: 'post-5',
      author: 'AlgoPilot Community',
      badge: 'Success Story',
      time: '6 days ago',
      category: 'Editorials',
      title: 'How Sequential Problem Unlocking Helped Me Crack Amazon SDE-1 in 3 Months',
      snippet: 'Before AlgoPilot, I kept jumping between random LeetCode problems and skipping the hard ones. The strict sequential unlocking forced me to master edge cases before moving forward...',
      content: `Here is the preparation strategy that worked for me:
1. Stick to the sequential path: No skipping forward until you pass hidden testcases.
2. Code in Judge0 sandbox without looking at solution hints for at least 25 minutes.
3. Once Accepted, re-read your solution to see if memory can be reduced from O(N) to O(1).
4. Do 1 AI Mock Interview every weekend to get comfortable speaking your thoughts out loud under a timer.

Good luck to everyone preparing — consistency beats cramming every single time!`,
      tags: ['SuccessStory', 'Amazon', 'Roadmap', 'Motivation'],
      likes: 472,
      comments: 83,
      views: '8.4k',
    },
  ];

  const filteredPosts = activeTab === 'All'
    ? posts
    : posts.filter((p) => p.category === activeTab);

  const activeQuestion = stats?.activeQuestion || roadmapData?.activeItem?.question;
  const currentTopic = stats?.currentTopic || roadmapData?.activeItem?.topic || 'Arrays';
  const solvedCount = stats?.totalSolved ?? 0;
  const totalCount = stats?.totalQuestions ?? 21;

  return (
    <div className="min-h-screen bg-[#1a1a1a] text-[#eff2f6] flex flex-col font-sans select-none pb-16">
      {/* ── TOP NOTIFICATION TOAST (If share copied) ── */}
      {shareCopied && (
        <div className="fixed top-16 right-6 z-50 bg-[#00b8a3] text-black text-xs font-bold px-4 py-2 rounded-lg shadow-xl animate-in fade-in duration-150">
          Link copied to clipboard!
        </div>
      )}

      <div className="max-w-[1300px] w-full mx-auto px-4 md:px-6 pt-6">
        {/* ── 0. DUAL-OPTION PREPARATION HUB: DSA vs AI INTERVIEW ── */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-3.5">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#FFA116] flex items-center gap-1.5">
                <BsStars className="animate-pulse" /> Choose Your Preparation Mode
              </span>
              <h2 className="text-xl md:text-2xl font-black text-white mt-0.5">
                What would you like to master today?
              </h2>
            </div>
            <div className="hidden sm:flex items-center gap-2 text-xs text-[#8e939e] bg-[#222] px-3 py-1.5 rounded-full border border-[#333]">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
              <span>All Modules Live</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Option 1: DSA Practice & Problem Solving */}
            <div
              onClick={() => navigate('/problems')}
              className="group p-6 rounded-2xl bg-gradient-to-br from-[#26241e] via-[#222222] to-[#1c1c1c] border border-[#FFA116]/40 hover:border-[#FFA116] transition-all duration-300 shadow-xl hover:shadow-[#FFA116]/10 cursor-pointer relative overflow-hidden flex flex-col justify-between"
            >
              <div className="absolute right-0 top-0 w-32 h-32 bg-[#FFA116]/5 rounded-full blur-2xl group-hover:bg-[#FFA116]/10 transition pointer-events-none"></div>
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="w-12 h-12 rounded-xl bg-[#FFA116]/15 border border-[#FFA116]/30 flex items-center justify-center text-[#FFA116] text-2xl group-hover:scale-105 transition shadow">
                    <BsCodeSlash />
                  </div>
                  <span className="px-3 py-1 rounded-full bg-[#FFA116]/15 border border-[#FFA116]/30 text-[#FFA116] text-xs font-bold uppercase tracking-wider flex items-center gap-1.5">
                    <BsStars /> LeetCode-Style Hub
                  </span>
                </div>
                <h3 className="text-xl font-bold text-white group-hover:text-[#FFA116] transition flex items-center gap-2">
                  DSA & Problem Solving
                  <BsArrowRight className="opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition duration-200" size={18} />
                </h3>
                <p className="text-xs text-[#9ea3ae] mt-2 leading-relaxed">
                  Explore 50+ curated DSA problems, practice in-browser with live test cases, compete in weekly contests, or generate an AI-tailored study roadmap.
                </p>

                {/* Feature Pills */}
                <div className="flex flex-wrap gap-2 mt-4">
                  <span className="px-2.5 py-1 rounded-md bg-[#1a1a1a] border border-[#383838] text-[11px] text-[#eff2f6] font-medium">
                    Explore Curated Sets
                  </span>
                  <span className="px-2.5 py-1 rounded-md bg-[#1a1a1a] border border-[#383838] text-[11px] text-[#eff2f6] font-medium">
                    LeetCode Problems List
                  </span>
                  <span className="px-2.5 py-1 rounded-md bg-[#FFA116]/20 border border-[#FFA116]/40 text-[11px] text-[#FFA116] font-bold flex items-center gap-1">
                    <BsStars size={12} /> AI Roadmap
                  </span>
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-[#333333] flex items-center justify-between text-xs">
                <span className="text-[#888888] font-mono">21 Topics • 50+ Questions</span>
                <span className="font-bold text-[#FFA116] flex items-center gap-1 group-hover:underline">
                  Enter DSA Portal <BsArrowRight size={13} />
                </span>
              </div>
            </div>

            {/* Option 2: AI Mock Interview Preparation */}
            <div
              onClick={() => navigate('/ai-interview')}
              className="group p-6 rounded-2xl bg-gradient-to-br from-[#1a232b] via-[#202020] to-[#1c1c1c] border border-[#00b8a3]/40 hover:border-[#00b8a3] transition-all duration-300 shadow-xl hover:shadow-[#00b8a3]/10 cursor-pointer relative overflow-hidden flex flex-col justify-between"
            >
              <div className="absolute right-0 top-0 w-32 h-32 bg-[#00b8a3]/5 rounded-full blur-2xl group-hover:bg-[#00b8a3]/10 transition pointer-events-none"></div>
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="w-12 h-12 rounded-xl bg-[#00b8a3]/15 border border-[#00b8a3]/30 flex items-center justify-center text-[#00b8a3] text-2xl group-hover:scale-105 transition shadow">
                    <BsRobot />
                  </div>
                  <span className="px-3 py-1 rounded-full bg-[#00b8a3]/15 border border-[#00b8a3]/30 text-[#00b8a3] text-xs font-bold uppercase tracking-wider flex items-center gap-1.5">
                    <BsLightningFill /> Live AI Simulation
                  </span>
                </div>
                <h3 className="text-xl font-bold text-white group-hover:text-[#00b8a3] transition flex items-center gap-2">
                  AI Mock Interview Preparation
                  <BsArrowRight className="opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition duration-200" size={18} />
                </h3>
                <p className="text-xs text-[#9ea3ae] mt-2 leading-relaxed">
                  Practice interactive technical rounds with a live AI avatar. Evaluates verbal communication, code complexity analysis, and camera face tracking.
                </p>

                {/* Feature Pills */}
                <div className="flex flex-wrap gap-2 mt-4">
                  <span className="px-2.5 py-1 rounded-md bg-[#1a1a1a] border border-[#383838] text-[11px] text-[#eff2f6] font-medium">
                    Real-time Voice AI
                  </span>
                  <span className="px-2.5 py-1 rounded-md bg-[#1a1a1a] border border-[#383838] text-[11px] text-[#eff2f6] font-medium">
                    Company Question Banks
                  </span>
                  <span className="px-2.5 py-1 rounded-md bg-[#00b8a3]/20 border border-[#00b8a3]/40 text-[11px] text-[#00b8a3] font-bold">
                    Instant Scorecard & Report
                  </span>
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-[#333333] flex items-center justify-between text-xs">
                <span className="text-[#888888] font-mono">10+ Top Tech Companies</span>
                <span className="font-bold text-[#00b8a3] flex items-center gap-1 group-hover:underline">
                  Start AI Interview <BsArrowRight size={13} />
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* ── 1. HERO CONTEST & EVENT ALERT BANNER (LeetCode top alert style) ── */}
        <div className="mb-6 p-4 rounded-xl bg-gradient-to-r from-[#282828] via-[#222222] to-[#282828] border border-[#383838] flex flex-col sm:flex-row items-center justify-between gap-4 shadow-lg">
          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-[#FFA116]/15 border border-[#FFA116]/30 flex items-center justify-center text-[#FFA116] shrink-0">
              <BsTrophyFill size={20} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#FFA116] px-2 py-0.5 rounded bg-[#FFA116]/10 border border-[#FFA116]/20">
                  in 2 days
                </span>
                <span className="text-xs text-[#9ea3ae]">Live Timed Contest</span>
              </div>
              <h2 className="text-sm md:text-base font-bold text-white mt-0.5">
                AlgoPilot Weekly Contest #18: Solve 4 problems in 90 mins & win 500 AlgoCoins
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0 w-full sm:w-auto">
            <button
              onClick={() => setShowContestModal(true)}
              className="w-full sm:w-auto px-4 py-2 rounded-lg bg-[#FFA116] hover:bg-[#e28a00] text-[#1a1a1a] font-bold text-xs transition cursor-pointer shadow flex items-center justify-center gap-1.5"
            >
              <BsCalendarEvent size={12} />
              {contestRegistered ? 'Registered (View Details)' : 'Register for Contest'}
            </button>
          </div>
        </div>

        {/* ── 2. PERSONALIZED SMART "CONTINUE LEARNING" SPOTLIGHT ── */}
        <div className="mb-8 p-4 md:p-5 rounded-2xl bg-[#222222] border border-[#333333] shadow-md flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-start md:items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-[#1e1e1e] border border-[#383838] flex items-center justify-center text-[#00b8a3] shadow-inner shrink-0">
              <BsCodeSlash size={22} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-[#888888] uppercase tracking-wider">
                  Active Roadmap Track
                </span>
                <span className="text-xs font-bold text-[#FFA116] capitalize">
                  {currentTopic}
                </span>
              </div>
              <h3 className="text-base font-extrabold text-white mt-0.5 flex items-center gap-2">
                {activeQuestion?.title || activeQuestion || 'Find the Largest Element in an Array'}
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#00b8a3]/15 text-[#00b8a3] border border-[#00b8a3]/30">
                  {activeQuestion?.difficulty || 'Easy'}
                </span>
              </h3>
              <p className="text-xs text-[#9ea3ae] mt-1">
                Progress: <strong className="text-white">{solvedCount}</strong> / {totalCount} Solved
                ({Math.round((solvedCount / Math.max(totalCount, 1)) * 100)}% complete)
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 w-full md:w-auto">
            <button
              onClick={() => navigate('/practice')}
              className="flex-1 md:flex-none px-5 py-2.5 bg-[#00b8a3] hover:bg-[#009e8c] text-black font-bold text-xs rounded-xl shadow transition cursor-pointer flex items-center justify-center gap-2"
            >
              <BsPlayFill size={16} /> Continue Solving
            </button>
            <button
              onClick={() => navigate('/roadmap')}
              className="px-4 py-2.5 bg-[#2a2a2a] hover:bg-[#333333] border border-[#3e3e3e] text-white font-medium text-xs rounded-xl transition cursor-pointer"
            >
              View Full Roadmap
            </button>
          </div>
        </div>

        {/* ── 3. MAIN 2-COLUMN LAYOUT (LeetCode Inspired Original Feed) ── */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* ════════ LEFT COLUMN: FEED & POSTS (68% / 8 cols) ════════ */}
          <div className="lg:col-span-8 space-y-6">
            {/* Category Filter Tabs */}
            <div className="flex items-center gap-2 border-b border-[#303030] pb-3 overflow-x-auto text-xs font-medium">
              {['All', 'Editorials', 'AI Interview Tips', 'Contest News', 'Company Prep'].map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`px-3 py-1.5 rounded-full whitespace-nowrap transition cursor-pointer ${
                    activeTab === tab
                      ? 'bg-[#FFA116] text-[#1a1a1a] font-bold shadow'
                      : 'text-[#9ea3ae] hover:text-white hover:bg-[#282828]'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>

            {/* Posts List */}
            <div className="space-y-4">
              {filteredPosts.map((post) => {
                const isLiked = likedPosts[post.id];
                const likeCount = isLiked ? post.likes + 1 : post.likes;

                return (
                  <article
                    key={post.id}
                    onClick={() => setSelectedPost(post)}
                    className="p-5 rounded-2xl bg-[#242424] hover:bg-[#282828] border border-[#333333] hover:border-[#444444] transition-all cursor-pointer shadow-sm group"
                  >
                    {/* Header: Author + Time */}
                    <div className="flex items-center justify-between mb-2.5">
                      <div className="flex items-center gap-2.5">
                        <div className="w-7 h-7 rounded-lg bg-[#1e1e1e] border border-[#3a3a3a] flex items-center justify-center text-[#FFA116]">
                          <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current">
                            <path d="M13.483 0a1.374 1.374 0 0 0-.961.438L7.116 6.226l-3.854 4.126a5.266 5.266 0 0 0-1.209 2.104 5.35 5.35 0 0 0-.125.513 5.527 5.527 0 0 0 .062 2.362 5.83 5.83 0 0 0 .349 1.017 5.938 5.938 0 0 0 1.271 1.818l4.277 4.193.039.038c2.248 2.165 5.852 2.133 8.063-.074l2.396-2.392c.54-.54.54-1.414.003-1.955a1.378 1.378 0 0 0-1.951-.003l-2.396 2.392a3.021 3.021 0 0 1-4.205.038l-.02-.019-4.276-4.193c-.652-.64-.972-1.469-.948-2.263a2.68 2.68 0 0 1 .066-.523 2.545 2.545 0 0 1 .619-1.164L9.13 8.114c1.058-1.134 3.204-1.27 4.43-.278l3.501 2.831c.593.48 1.461.387 1.94-.207a1.384 1.384 0 0 0-.207-1.943l-3.5-2.831c-.8-.647-1.766-1.045-2.774-1.202l2.015-2.158A1.384 1.384 0 0 0 13.483 0zm-2.866 12.815a1.38 1.38 0 0 0-1.38 1.382 1.38 1.38 0 0 0 1.38 1.382H20.79a1.38 1.38 0 0 0 1.38-1.382 1.38 1.38 0 0 0-1.38-1.382z" />
                          </svg>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-semibold text-white">
                            {post.author}
                          </span>
                          <span className="text-[10px] px-1.5 py-0.2 rounded bg-[#333333] text-[#FFA116] font-medium">
                            {post.badge}
                          </span>
                          <span className="text-[11px] text-[#71767b]">
                            • {post.time}
                          </span>
                        </div>
                      </div>

                      <span className="text-[11px] text-[#808080]">
                        {post.views} views
                      </span>
                    </div>

                    {/* Post Title */}
                    <h3 className="text-base font-bold text-white group-hover:text-[#FFA116] transition-colors leading-snug">
                      {post.title}
                    </h3>

                    {/* Snippet */}
                    <p className="text-xs text-[#a1a1aa] mt-2 line-clamp-2 leading-relaxed">
                      {post.snippet}
                    </p>

                    {/* Tags */}
                    <div className="flex flex-wrap items-center gap-1.5 mt-3">
                      {post.tags.map((tag) => (
                        <span
                          key={tag}
                          className="text-[11px] px-2 py-0.5 rounded-md bg-[#1f1f1f] text-[#888888] border border-[#333333]"
                        >
                          #{tag}
                        </span>
                      ))}
                    </div>

                    {/* Footer Actions: Likes, Comments, Share */}
                    <div className="flex items-center justify-between pt-3.5 mt-3.5 border-t border-[#303030]/60 text-xs text-[#9ea3ae]">
                      <div className="flex items-center gap-4">
                        <button
                          onClick={(e) => handleLike(post.id, e)}
                          className={`flex items-center gap-1.5 transition ${
                            isLiked ? 'text-[#ff375f]' : 'hover:text-white'
                          }`}
                        >
                          {isLiked ? <BsHeartFill size={13} /> : <BsHeart size={13} />}
                          <span>{likeCount}</span>
                        </button>

                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedPost(post);
                          }}
                          className="flex items-center gap-1.5 hover:text-white transition"
                        >
                          <BsChatSquareText size={13} />
                          <span>{post.comments}</span>
                        </button>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={(e) => handleShare(post, e)}
                          title="Share post"
                          className="p-1.5 rounded-md hover:bg-[#333333] hover:text-white transition"
                        >
                          <BsShareFill size={12} />
                        </button>
                        <span className="text-[#FFA116] text-xs font-semibold group-hover:translate-x-0.5 transition-transform inline-flex items-center gap-1">
                          Read More <BsChevronRight size={11} />
                        </span>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>

          {/* ════════ RIGHT COLUMN: LEETCODE INSPIRED ORIGINAL ACTION CARDS (32% / 4 cols) ════════ */}
          <div className="lg:col-span-4 space-y-5">
            {/* ── CARD 1: CRASH COURSE / DSA ROADMAP (Featured Gradient Banner) ── */}
            <div className="rounded-2xl p-6 bg-gradient-to-br from-[#4f46e5] via-[#3730a3] to-[#1e1b4b] text-white shadow-xl relative overflow-hidden group border border-[#6366f1]/30">
              <div className="absolute -right-6 -bottom-6 w-32 h-32 rounded-full bg-white/10 blur-xl pointer-events-none group-hover:scale-125 transition-transform" />
              <div className="relative z-10">
                <span className="text-[10px] font-extrabold uppercase tracking-widest text-[#a5b4fc] px-2 py-0.5 rounded-full bg-white/10 inline-block mb-3">
                  Core Track
                </span>
                <h3 className="text-xl font-black leading-snug">
                  AlgoPilot's DSA Crash Course
                </h3>
                <p className="text-xs text-[#c7d2fe] mt-1.5 leading-relaxed">
                  Data Structures and Algorithms • 21 Structured sequential topics with strict unlock enforcement.
                </p>
                <button
                  onClick={() => navigate('/roadmap')}
                  className="mt-4 px-4 py-2 bg-white text-[#1e1b4b] hover:bg-gray-100 font-extrabold text-xs rounded-xl shadow transition cursor-pointer flex items-center gap-1.5"
                >
                  Start Learning <BsArrowRight size={13} />
                </button>
              </div>
            </div>

            {/* ── CARD 2: WEEKLY CONTEST CARD ── */}
            <div className="p-5 rounded-2xl bg-[#242424] border border-[#383838] shadow-md flex items-center justify-between gap-4 group hover:border-[#FFA116]/50 transition-colors">
              <div className="space-y-1.5">
                <span className="text-[10px] font-bold text-[#FFA116] uppercase tracking-wider">
                  Competition
                </span>
                <h4 className="text-base font-bold text-white">
                  AlgoPilot Contest
                </h4>
                <p className="text-xs text-[#9ea3ae] leading-relaxed">
                  Participate, climb the leaderboard, and win AlgoCoins.
                </p>
                <div className="pt-2">
                  <button
                    onClick={() => setShowContestModal(true)}
                    className="px-3.5 py-1.5 bg-[#333333] hover:bg-[#3d3d3d] text-white font-semibold text-xs rounded-lg transition cursor-pointer"
                  >
                    Join Contest
                  </button>
                </div>
              </div>

              {/* Glowing Golden Trophy */}
              <div className="w-16 h-16 rounded-2xl bg-[#FFA116]/10 border border-[#FFA116]/20 flex items-center justify-center text-[#FFA116] shrink-0 group-hover:scale-105 transition-transform">
                <BsTrophyFill size={32} />
              </div>
            </div>

            {/* ── CARD 3: AI SMART MOCK INTERVIEW ── */}
            <div className="p-5 rounded-2xl bg-[#242424] border border-[#383838] shadow-md flex items-center justify-between gap-4 group hover:border-[#00b8a3]/50 transition-colors">
              <div className="space-y-1.5">
                <span className="text-[10px] font-bold text-[#00b8a3] uppercase tracking-wider">
                  Live Simulation
                </span>
                <h4 className="text-base font-bold text-white">
                  AI Mock Interview
                </h4>
                <p className="text-xs text-[#9ea3ae] leading-relaxed">
                  Real-time conversational voice interview with AI evaluation.
                </p>
                <div className="pt-2">
                  <button
                    onClick={() => navigate('/ai-interview')}
                    className="px-3.5 py-1.5 bg-[#00b8a3] hover:bg-[#009e8c] text-black font-bold text-xs rounded-lg transition cursor-pointer shadow flex items-center gap-1.5"
                  >
                    <BsRobot size={13} /> Launch Interview
                  </button>
                </div>
              </div>

              {/* Robot Icon */}
              <div className="w-16 h-16 rounded-2xl bg-[#00b8a3]/10 border border-[#00b8a3]/20 flex items-center justify-center text-[#00b8a3] shrink-0 group-hover:scale-105 transition-transform">
                <BsRobot size={32} />
              </div>
            </div>

            {/* ── CARD 4: DISCUSS NOW ── */}
            <div className="p-5 rounded-2xl bg-[#242424] border border-[#383838] shadow-md flex items-center justify-between gap-4 group hover:border-[#22c55e]/50 transition-colors">
              <div className="space-y-1.5">
                <span className="text-[10px] font-bold text-[#22c55e] uppercase tracking-wider">
                  Community
                </span>
                <h4 className="text-base font-bold text-white">
                  Discuss Now
                </h4>
                <p className="text-xs text-[#9ea3ae] leading-relaxed">
                  Share interview questions and get optimal solutions.
                </p>
                <div className="pt-2">
                  <button
                    onClick={() => setShowDiscussModal(true)}
                    className="px-3.5 py-1.5 bg-[#333333] hover:bg-[#3d3d3d] text-white font-semibold text-xs rounded-lg transition cursor-pointer"
                  >
                    Let's Discuss
                  </button>
                </div>
              </div>

              {/* Chat Bubble Icon */}
              <div className="w-16 h-16 rounded-2xl bg-[#22c55e]/10 border border-[#22c55e]/20 flex items-center justify-center text-[#22c55e] shrink-0 group-hover:scale-105 transition-transform">
                <BsChatDotsFill size={30} />
              </div>
            </div>

            {/* ── CARD 5: SHOP WITH ALGOCOINS ── */}
            <div className="p-5 rounded-2xl bg-[#242424] border border-[#383838] shadow-md flex items-center justify-between gap-4 group hover:border-[#ffc01e]/50 transition-colors">
              <div className="space-y-1.5">
                <span className="text-[10px] font-bold text-[#ffc01e] uppercase tracking-wider">
                  Rewards Store
                </span>
                <h4 className="text-base font-bold text-white">
                  Shop with AlgoCoins
                </h4>
                <p className="text-xs text-[#9ea3ae] leading-relaxed">
                  Redeem streak coins for Pro passes and interview credits.
                </p>
                <div className="pt-2">
                  <button
                    onClick={() => navigate('/pricing')}
                    className="px-3.5 py-1.5 bg-[#333333] hover:bg-[#3d3d3d] text-[#ffc01e] font-semibold text-xs rounded-lg transition cursor-pointer"
                  >
                    View Store
                  </button>
                </div>
              </div>

              {/* Coin Graphic */}
              <div className="w-16 h-16 rounded-2xl bg-[#ffc01e]/10 border border-[#ffc01e]/20 flex items-center justify-center text-[#ffc01e] shrink-0 group-hover:scale-105 transition-transform">
                <BsCoin size={32} />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ════════ MODAL 1: CONTEST DETAILS & REGISTRATION ════════ */}
      {showContestModal && (
        <div
          onClick={() => setShowContestModal(false)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-150"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-[#262626] border border-[#3e3e3e] rounded-2xl p-6 shadow-2xl relative text-left"
          >
            <button
              onClick={() => setShowContestModal(false)}
              className="absolute top-4 right-4 text-[#888888] hover:text-white transition cursor-pointer"
            >
              <BsX size={20} />
            </button>

            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-[#FFA116]/15 border border-[#FFA116]/30 flex items-center justify-center text-[#FFA116]">
                <BsTrophyFill size={20} />
              </div>
              <div>
                <h3 className="text-base font-bold text-white">Weekly Contest #18</h3>
                <p className="text-xs text-[#9ea3ae]">AlgoPilot Timed Algorithm Competition</p>
              </div>
            </div>

            <div className="space-y-3 bg-[#1e1e1e] p-4 rounded-xl border border-[#333333] text-xs text-[#c0c0c0]">
              <div className="flex justify-between">
                <span>Start Time:</span>
                <strong className="text-white">Sunday, 8:00 AM IST</strong>
              </div>
              <div className="flex justify-between">
                <span>Duration:</span>
                <strong className="text-white">90 Minutes (4 Problems)</strong>
              </div>
              <div className="flex justify-between">
                <span>Penalties:</span>
                <strong className="text-white">5 mins per Wrong Submission</strong>
              </div>
              <div className="flex justify-between">
                <span>Prize Pool:</span>
                <strong className="text-[#FFA116]">500 AlgoCoins + Pro Badge</strong>
              </div>
            </div>

            <div className="mt-6 flex items-center gap-3">
              <button
                onClick={() => {
                  setContestRegistered(true);
                  setShowContestModal(false);
                }}
                className="flex-1 py-2.5 bg-[#FFA116] hover:bg-[#e28a00] text-[#1a1a1a] font-bold text-xs rounded-xl shadow transition cursor-pointer"
              >
                {contestRegistered ? 'Registered! Good Luck!' : 'Confirm Registration'}
              </button>
              <button
                onClick={() => setShowContestModal(false)}
                className="px-4 py-2.5 bg-[#333333] hover:bg-[#3d3d3d] text-white text-xs font-semibold rounded-xl transition cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ════════ MODAL 2: ARTICLE READER MODAL ════════ */}
      {selectedPost && (
        <div
          onClick={() => setSelectedPost(null)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-150"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl bg-[#262626] border border-[#3e3e3e] rounded-2xl p-6 md:p-8 shadow-2xl relative max-h-[85vh] overflow-y-auto"
          >
            <button
              onClick={() => setSelectedPost(null)}
              className="absolute top-5 right-5 text-[#888888] hover:text-white transition cursor-pointer"
            >
              <BsX size={22} />
            </button>

            <div className="flex items-center gap-2 mb-2">
              <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-[#FFA116]/15 text-[#FFA116]">
                {selectedPost.category}
              </span>
              <span className="text-xs text-[#888888]">• {selectedPost.time}</span>
            </div>

            <h2 className="text-xl md:text-2xl font-black text-white leading-tight mb-4">
              {selectedPost.title}
            </h2>

            <div className="flex items-center gap-3 pb-4 mb-6 border-b border-[#383838]">
              <div className="w-8 h-8 rounded-full bg-[#1e1e1e] border border-[#383838] flex items-center justify-center text-[#FFA116] font-bold text-xs">
                AP
              </div>
              <div>
                <p className="text-xs font-bold text-white">{selectedPost.author}</p>
                <p className="text-[11px] text-[#888888]">{selectedPost.badge} Contributor</p>
              </div>
            </div>

            <div className="text-sm text-[#d4d4d8] leading-relaxed whitespace-pre-line space-y-4 font-sans">
              {selectedPost.content}
            </div>

            <div className="mt-8 pt-4 border-t border-[#383838] flex items-center justify-between">
              <div className="flex items-center gap-2">
                {selectedPost.tags.map((t) => (
                  <span key={t} className="text-xs px-2 py-0.5 rounded bg-[#1e1e1e] text-[#a1a1aa]">
                    #{t}
                  </span>
                ))}
              </div>
              <button
                onClick={() => setSelectedPost(null)}
                className="px-4 py-2 rounded-lg bg-[#333333] hover:bg-[#3d3d3d] text-white text-xs font-semibold cursor-pointer transition"
              >
                Close Article
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ════════ MODAL 3: DISCUSS NOW MODAL ════════ */}
      {showDiscussModal && (
        <div
          onClick={() => setShowDiscussModal(false)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-150"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg bg-[#262626] border border-[#3e3e3e] rounded-2xl p-6 shadow-2xl relative text-left"
          >
            <button
              onClick={() => setShowDiscussModal(false)}
              className="absolute top-4 right-4 text-[#888888] hover:text-white transition cursor-pointer"
            >
              <BsX size={20} />
            </button>

            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-[#22c55e]/15 border border-[#22c55e]/30 flex items-center justify-center text-[#22c55e]">
                <BsChatDotsFill size={20} />
              </div>
              <div>
                <h3 className="text-base font-bold text-white">Community & Discussions</h3>
                <p className="text-xs text-[#9ea3ae]">Ask questions, share interview experiences & get feedback</p>
              </div>
            </div>

            <textarea
              rows={4}
              value={discussText}
              onChange={(e) => setDiscussText(e.target.value)}
              placeholder="What question or topic would you like to discuss with the community? (e.g. Meta L5 system design question, optimizing Two Sum memory...)"
              className="w-full bg-[#1e1e1e] border border-[#3e3e3e] focus:border-[#FFA116] rounded-xl p-3 text-xs text-white placeholder-[#71717a] outline-none transition resize-none"
            />

            <div className="mt-4 flex items-center justify-between">
              <span className="text-[11px] text-[#888888]">
                Markdown and Big-O notation supported
              </span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setShowDiscussModal(false)}
                  className="px-3.5 py-1.5 bg-[#333333] hover:bg-[#3d3d3d] text-white text-xs font-semibold rounded-lg transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  disabled={!discussText.trim()}
                  onClick={() => {
                    alert('Post shared to AlgoPilot Community!');
                    setDiscussText('');
                    setShowDiscussModal(false);
                  }}
                  className="px-4 py-1.5 bg-[#22c55e] hover:bg-[#16a34a] text-black font-bold text-xs rounded-lg transition cursor-pointer disabled:opacity-40"
                >
                  Post to Community
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}