import React, { useState } from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import {
  BsCodeSlash, BsLockFill, BsCheckCircleFill,
  BsLightningFill, BsArrowRight,
  BsGraphUp, BsBookHalf, BsCollectionPlayFill
} from 'react-icons/bs';
import AuthModel from '../components/AuthModel';

export default function ExplorePage() {
  const { userData } = useSelector((state) => state.user);
  const [showAuth, setShowAuth] = useState(false);
  const navigate = useNavigate();

  const handleAction = (path) => {
    if (!userData) {
      setShowAuth(true);
      return;
    }
    navigate(path);
  };

  const studyPlans = [
    {
      title: 'DSA Sequential Roadmap',
      desc: '21 Sequential Topics from Arrays to DP & Bit Manipulation.',
      tag: 'Core Roadmap',
      color: 'border-l-4 border-l-[#FFA116]',
      count: '21 Topics',
      difficulty: 'Beginner to Hard',
      path: '/roadmap',
    },
    {
      title: 'Top Interview 150',
      desc: 'Must-do questions for Google, Amazon, Microsoft & Meta.',
      tag: 'FAANG Prep',
      color: 'border-l-4 border-l-[#00b8a3]',
      count: '150 Problems',
      difficulty: 'Easy & Medium',
      path: '/problems',
    },
    {
      title: 'LeetCode 3,200+ Problem Bank',
      desc: 'Complete collection of DSA questions categorized by topics.',
      tag: 'Full Archive',
      color: 'border-l-4 border-l-[#ffc01e]',
      count: '3,259 Problems',
      difficulty: 'All Levels',
      path: '/problems',
    },
    {
      title: 'Dynamic Programming & Graphs',
      desc: 'Master recursion, memoization, BFS, DFS, and shortest paths.',
      tag: 'Advanced',
      color: 'border-l-4 border-l-[#ff375f]',
      count: '40 Problems',
      difficulty: 'Medium & Hard',
      path: '/problems',
    },
  ];

  return (
    <div className="min-h-screen bg-[#1a1a1a] text-[#eff2f6] flex flex-col font-sans select-none">
      <Navbar />

      {/* ── 1. HERO SECTION ── */}
      <section className="max-w-[1300px] w-full mx-auto px-6 py-16 md:py-24 flex flex-col lg:flex-row items-center gap-12 justify-between">
        <div className="flex-1 space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#282828] border border-[#3e3e3e] text-[#FFA116] text-xs font-semibold">
            <BsLightningFill />
            <span>A Structured & Intelligent Way to Learn</span>
          </div>

          <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight text-white leading-tight">
            Level up your coding skills. <br />
            <span className="text-[#FFA116]">Master DSA & Algorithms.</span>
          </h1>

          <p className="text-[#9ea3ae] text-base md:text-lg max-w-xl leading-relaxed">
            AlgoPilot is the dedicated platform for structured DSA preparation with sequential problem unlocking, 3,250+ practice problems, and comprehensive algorithmic learning.
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            <button
              onClick={() => handleAction('/problems')}
              className="px-6 py-3 bg-[#FFA116] hover:bg-[#e28a00] text-[#1a1a1a] font-bold text-sm rounded-lg shadow-lg flex items-center gap-2 transition cursor-pointer"
            >
              <BsCodeSlash size={16} />
              <span>Explore Practice Bank</span>
              <BsArrowRight size={16} />
            </button>

            <button
              onClick={() => handleAction('/roadmap')}
              className="px-6 py-3 bg-[#262626] hover:bg-[#333333] border border-[#383838] text-white font-semibold text-sm rounded-lg transition cursor-pointer flex items-center gap-2"
            >
              <BsBookHalf size={15} />
              <span>AI Roadmap</span>
            </button>
          </div>

          {/* Quick stats counter */}
          <div className="pt-6 grid grid-cols-3 gap-6 border-t border-[#2e2e2e]">
            <div>
              <p className="text-2xl font-bold text-white">3,259</p>
              <p className="text-xs text-[#7d828a] mt-0.5">Coding Problems</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-[#00b8a3]">21</p>
              <p className="text-xs text-[#7d828a] mt-0.5">DSA Topics</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-[#FFA116]">100% Free</p>
              <p className="text-xs text-[#7d828a] mt-0.5">Practice & Roadmaps</p>
            </div>
          </div>
        </div>

        {/* Hero LeetCode Code Card Mockup */}
        <div className="w-full lg:w-[480px] bg-[#282828] border border-[#3e3e3e] rounded-xl p-5 shadow-2xl space-y-4">
          <div className="flex items-center justify-between border-b border-[#3e3e3e] pb-3 text-xs">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-[#ff5f56]" />
              <span className="w-3 h-3 rounded-full bg-[#ffbd2e]" />
              <span className="w-3 h-3 rounded-full bg-[#27c93f]" />
              <span className="ml-2 font-mono text-[#9ea3ae]">1. Two Sum</span>
            </div>
            <span className="text-[11px] font-medium px-2 py-0.5 rounded-full text-[#00b8a3] bg-[#00b8a3]/10">
              Easy
            </span>
          </div>

          <div className="font-mono text-xs text-[#abb2bf] space-y-1">
            <p className="text-[#e5c07b]">function <span className="text-[#61afef]">twoSum</span>(nums, target) &#123;</p>
            <p className="pl-4 text-[#abb2bf]"><span className="text-[#c678dd]">const</span> map = <span className="text-[#c678dd]">new</span> Map();</p>
            <p className="pl-4 text-[#abb2bf]"><span className="text-[#c678dd]">for</span> (<span className="text-[#c678dd]">let</span> i = 0; i &lt; nums.length; i++) &#123;</p>
            <p className="pl-8 text-[#abb2bf]"><span className="text-[#c678dd]">const</span> complement = target - nums[i];</p>
            <p className="pl-8 text-[#abb2bf]"><span className="text-[#c678dd]">if</span> (map.has(complement)) &#123;</p>
            <p className="pl-12 text-[#98c379]"><span className="text-[#c678dd]">return</span> [map.get(complement), i];</p>
            <p className="pl-8 text-[#abb2bf]">&#125;</p>
            <p className="pl-8 text-[#abb2bf]">map.set(nums[i], i);</p>
            <p className="pl-4 text-[#abb2bf]">&#125;</p>
            <p className="text-[#abb2bf]">&#125;</p>
          </div>

          <div className="bg-[#1a1a1a] rounded-lg p-3 border border-[#383838] flex items-center justify-between text-xs">
            <div className="flex items-center gap-2 text-[#00b8a3]">
              <BsCheckCircleFill size={14} />
              <span className="font-semibold">Accepted</span>
              <span className="text-[#7d828a] text-[11px]">Runtime: 54 ms (Beats 92.4%)</span>
            </div>
            <span className="text-[#FFA116] font-mono text-[11px]">Memory: 43.8 MB</span>
          </div>

          <div className="flex items-center justify-between pt-1 text-xs text-[#9ea3ae]">
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded bg-[#333] text-[11px]">JavaScript</span>
              <span className="px-2 py-0.5 rounded bg-[#333] text-[11px]">Python3</span>
              <span className="px-2 py-0.5 rounded bg-[#333] text-[11px]">Java</span>
              <span className="px-2 py-0.5 rounded bg-[#333] text-[11px]">C++</span>
            </div>
            <button
              onClick={() => handleAction('/practice?q=1')}
              className="text-[#FFA116] hover:underline font-medium text-xs flex items-center gap-1 cursor-pointer"
            >
              Solve Problem <BsArrowRight />
            </button>
          </div>
        </div>
      </section>

      {/* ── 2. FEATURED STUDY PLANS ── */}
      <section className="bg-[#202020] border-y border-[#2e2e2e] py-16 px-6">
        <div className="max-w-[1300px] w-full mx-auto space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold text-white tracking-tight">Featured Study Plans</h2>
              <p className="text-[#9ea3ae] text-sm mt-1">
                Curated problem sets and roadmaps engineered for thorough algorithmic mastery.
              </p>
            </div>
            <button
              onClick={() => handleAction('/roadmap')}
              className="text-[#FFA116] hover:text-[#ffb84d] text-sm font-semibold flex items-center gap-1.5 transition cursor-pointer self-start md:self-auto"
            >
              View Full Roadmap <BsArrowRight />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {studyPlans.map((plan, idx) => (
              <div
                key={idx}
                onClick={() => handleAction(plan.path)}
                className={`bg-[#282828] border border-[#383838] hover:border-[#FFA116] transition-all p-5 rounded-xl cursor-pointer flex flex-col justify-between group shadow-sm ${plan.color}`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold text-[#FFA116] uppercase tracking-wider">
                      {plan.tag}
                    </span>
                    <span className="text-[11px] text-[#7d828a]">{plan.difficulty}</span>
                  </div>
                  <h3 className="text-base font-bold text-white group-hover:text-[#FFA116] transition">
                    {plan.title}
                  </h3>
                  <p className="text-xs text-[#9ea3ae] leading-relaxed">
                    {plan.desc}
                  </p>
                </div>

                <div className="pt-4 mt-4 border-t border-[#333] flex items-center justify-between text-xs text-[#c0c4cc]">
                  <span className="font-medium">{plan.count}</span>
                  <span className="text-[#FFA116] font-semibold group-hover:translate-x-1 transition-transform flex items-center gap-1">
                    Start <BsArrowRight size={12} />
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── 3. CORE MODULES ── */}
      <section className="max-w-[1300px] w-full mx-auto px-6 py-16 md:py-20 space-y-12">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <h2 className="text-3xl font-extrabold text-white">Why Learn with AlgoPilot?</h2>
          <p className="text-sm text-[#9ea3ae]">
            Everything you need to master problem-solving fundamentals and build real coding intuition.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Card 1 */}
          <div className="bg-[#282828] border border-[#3e3e3e] rounded-xl p-6 space-y-4 hover:border-[#FFA116] transition">
            <div className="w-10 h-10 rounded-lg bg-[#FFA116]/10 text-[#FFA116] flex items-center justify-center">
              <BsLockFill size={20} />
            </div>
            <h3 className="text-lg font-bold text-white">Sequential Unlock System</h3>
            <p className="text-xs text-[#9ea3ae] leading-relaxed">
              Step-by-step roadmap with 30s ML level customization. Progress through topics with proven prerequisites from Arrays to Advanced Graphs.
            </p>
          </div>

          {/* Card 2 */}
          <div className="bg-[#282828] border border-[#3e3e3e] rounded-xl p-6 space-y-4 hover:border-[#00b8a3] transition">
            <div className="w-10 h-10 rounded-lg bg-[#00b8a3]/10 text-[#00b8a3] flex items-center justify-center">
              <BsCodeSlash size={20} />
            </div>
            <h3 className="text-lg font-bold text-white">3,250+ Problem Bank</h3>
            <p className="text-xs text-[#9ea3ae] leading-relaxed">
              Solve any question freely with in-browser multi-language execution (JavaScript, Python, Java, C++), unit test evaluation, and instant feedback.
            </p>
          </div>

          {/* Card 3 */}
          <div className="bg-[#282828] border border-[#3e3e3e] rounded-xl p-6 space-y-4 hover:border-[#ffc01e] transition">
            <div className="w-10 h-10 rounded-lg bg-[#ffc01e]/10 text-[#ffc01e] flex items-center justify-center">
              <BsGraphUp size={20} />
            </div>
            <h3 className="text-lg font-bold text-white">Submission Tracking & Streaks</h3>
            <p className="text-xs text-[#9ea3ae] leading-relaxed">
              Track your daily problem solving habits, solved problem history, and execution benchmarks with zero token limits.
            </p>
          </div>
        </div>

        {/* Bottom CTA Banner */}
        <div className="bg-gradient-to-r from-[#282828] via-[#222222] to-[#282828] border border-[#3e3e3e] rounded-2xl p-8 md:p-12 text-center space-y-5">
          <h3 className="text-2xl md:text-3xl font-extrabold text-white">
            Ready to master Data Structures & Algorithms?
          </h3>
          <p className="text-sm text-[#9ea3ae] max-w-xl mx-auto">
            Browse through 3,250+ problems or embark on the personal level-based AI roadmap.
          </p>
          <div className="pt-2">
            <button
              onClick={() => handleAction('/problems')}
              className="px-8 py-3.5 bg-[#FFA116] hover:bg-[#e28a00] text-[#1a1a1a] font-bold text-sm rounded-lg shadow-xl inline-flex items-center gap-2 transition cursor-pointer"
            >
              Start Practicing Free <BsArrowRight size={16} />
            </button>
          </div>
        </div>
      </section>

      <Footer />

      {/* Auth Modal if triggered */}
      {showAuth && <AuthModel initialMode="signup" onClose={() => setShowAuth(false)} />}
    </div>
  );
}
