import React, { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import axios from 'axios';
import { ServerUrl } from '../App';
import { useNavigate } from 'react-router-dom';
import {
  BsCheckCircleFill, BsLockFill, BsPlayFill,
  BsArrowRight, BsStars, BsArrowRepeat,
  BsTrophyFill, BsLightningFill, BsArrowCounterclockwise,
  BsAwardFill, BsGiftFill, BsCompassFill, BsChevronRight,
  BsX, BsExclamationCircleFill, BsVolumeUpFill, BsVolumeMuteFill,
  BsCpuFill, BsListCheck, BsCheckLg
} from 'react-icons/bs';
import soundEffects from '../utils/soundEffects';

const TOPIC_PRESETS = [
  { slug: 'arrays', name: 'Arrays', icon: '📦' },
  { slug: 'strings', name: 'Strings', icon: '🔤' },
  { slug: 'linked-lists', name: 'Linked Lists', icon: '🔗' },
  { slug: 'binary-search', name: 'Binary Search', icon: '🔍' },
  { slug: 'trees', name: 'Trees', icon: '🌳' },
  { slug: 'stacks', name: 'Stacks & Queues', icon: '🥞' },
  { slug: 'dynamic-programming', name: 'Dynamic Programming', icon: '⚡' },
  { slug: 'graphs', name: 'Graphs', icon: '🕸️' },
];

export default function DSARoadmap() {
  const navigate = useNavigate();

  const [roadmapData, setRoadmapData] = useState(null);
  const [topics, setTopics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [lockedModal, setLockedModal] = useState(null);

  // Switch Topic / Change Level Modal
  const [showConfigModal, setShowConfigModal] = useState(false);
  const [modalStep, setModalStep] = useState('config'); // 'config' | 'processing' | 'preview'
  const [processProgress, setProcessProgress] = useState(0);
  const [curatedQuestions, setCuratedQuestions] = useState([]);
  const timerRef = React.useRef(null);

  const [selectedLevel, setSelectedLevel] = useState('Beginner');
  const [selectedTopics, setSelectedTopics] = useState(['Arrays']);
  const [customTopic, setCustomTopic] = useState('');
  const [soundEnabled, setSoundEnabled] = useState(soundEffects.enabled);
  const [roadmapBlockError, setRoadmapBlockError] = useState('');

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  const toggleTopic = (topicName) => {
    setSelectedTopics((prev) => {
      if (prev.includes(topicName)) {
        if (prev.length === 1) return prev; // Keep at least one
        return prev.filter((t) => t !== topicName);
      } else {
        return [...prev, topicName];
      }
    });
  };

  const toggleSound = () => {
    const next = !soundEnabled;
    soundEffects.enabled = next;
    setSoundEnabled(next);
  };

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [topicsRes, myRoadmapRes] = await Promise.all([
        axios.get(`${ServerUrl}/api/roadmap/topics`),
        axios.get(`${ServerUrl}/api/roadmap/my-roadmap`, { withCredentials: true }),
      ]);
      setTopics(topicsRes.data || []);
      setRoadmapData(myRoadmapRes.data);

      if (myRoadmapRes.data?.isFocusTopicMastered) {
        soundEffects.playMasteryFanfare();
      }

      if (!myRoadmapRes.data?.exists || myRoadmapRes.data?.roadmap?.length === 0) {
        setShowConfigModal(true);
      } else {
        setShowConfigModal(false);
      }
    } catch (err) {
      console.error("Failed to load roadmap data:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleStartProcess = async (level = selectedLevel, topicList = selectedTopics) => {
    if (hasIncompleteRoadmap) {
      soundEffects.playLockedClick();
      setRoadmapBlockError(`Active Roadmap in Progress! You must complete all remaining ${remainingCount} questions in your current roadmap before generating a new one.`);
      setShowConfigModal(false);
      return;
    }

    let finalTopics = Array.isArray(topicList) ? [...topicList] : [topicList];
    if (customTopic.trim()) {
      const parts = customTopic.split(',').map((s) => s.trim()).filter(Boolean);
      finalTopics = [...finalTopics, ...parts];
    }
    finalTopics = Array.from(new Set(finalTopics));
    if (finalTopics.length === 0) finalTopics = ['Arrays'];

    setModalStep('processing');
    setProcessProgress(0);

    try {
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

      const refreshed = await axios.get(`${ServerUrl}/api/roadmap/my-roadmap`, { withCredentials: true });
      setRoadmapData(refreshed.data);
      if (refreshed.data?.roadmap && refreshed.data.roadmap.length > 0) {
        setCuratedQuestions(refreshed.data.roadmap);
      }
    } catch (err) {
      if (timerRef.current) clearInterval(timerRef.current);
      setModalStep('config');
      setShowConfigModal(false);
      const msg = err.response?.data?.message || "Roadmap generation blocked because you have an active roadmap.";
      setRoadmapBlockError(msg);
      soundEffects.playLockedClick();
      return;
    }

    // 2. Start smooth 30-second animated processing countdown
    if (timerRef.current) clearInterval(timerRef.current);
    let secondsLeft = 30;
    timerRef.current = setInterval(() => {
      secondsLeft -= 1;
      const prog = Math.min(100, Math.round(((30 - secondsLeft) / 30) * 100));
      setProcessProgress(prog);

      if (secondsLeft <= 0) {
        clearInterval(timerRef.current);
        timerRef.current = null;
        soundEffects.playMasteryFanfare();
        setModalStep('preview');
      }
    }, 1000);
  };

  const handleStartRoadmap = () => {
    soundEffects.playNodeClick();
    setShowConfigModal(false);
    setModalStep('config');
    setCustomTopic('');
  };

  const handleNextTargetTrack = async (targetSlug) => {
    if (!targetSlug) return;
    await handleStartProcess(selectedLevel, [targetSlug]);
  };

  const handleQuestionClick = (item, levelNumber) => {
    if (item.status === 'locked') {
      soundEffects.playLockedClick();
      setLockedModal({ ...item, levelNumber });
    } else {
      soundEffects.playNodeClick();
      navigate(`/practice?q=${item.question._id || item.question.id}`);
    }
  };

  const getDiffBadge = (diff) => {
    if (diff === 'Beginner' || diff === 'Easy') {
      return <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">Easy</span>;
    }
    if (diff === 'Medium') {
      return <span className="text-[10px] font-bold text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded-full border border-amber-500/20">Medium</span>;
    }
    return <span className="text-[10px] font-bold text-rose-400 bg-rose-500/10 px-2 py-0.5 rounded-full border border-rose-500/20">Hard</span>;
  };

  const hasActiveRoadmap = roadmapData?.exists && roadmapData?.roadmap?.length > 0;
  const focusTopicSlug = roadmapData?.focusTopic || 'arrays';
  const focusTopicGroup = roadmapData?.focusTopicGroup || null;
  const isMastered = Boolean(roadmapData?.isFocusTopicMastered);
  const nextTarget = roadmapData?.nextTarget || null;

  // Filter or prioritize focus topic questions on the map
  const questionsList = roadmapData?.roadmap || [];
  const focusQuestions = questionsList.filter((q) => q.topic === focusTopicSlug);
  const mapQuestions = focusQuestions.length > 0 ? focusQuestions : questionsList;

  const currentTopicCompletedCount = mapQuestions.filter((q) => q.status === 'completed').length;
  const currentTopicTotal = mapQuestions.length;

  const isRoadmapCompleted = Boolean(
    roadmapData?.isRoadmapCompleted ||
    (roadmapData?.totalQuestions > 0 && roadmapData?.completedCount === roadmapData?.totalQuestions)
  );
  const remainingCount = roadmapData?.remainingCount ?? (roadmapData?.totalQuestions - (roadmapData?.completedCount || 0)) ?? 0;
  const hasIncompleteRoadmap = Boolean(hasActiveRoadmap && !isRoadmapCompleted && remainingCount > 0);

  // Horizontal offsets for S-curve winding trail
  const getCurveOffset = (index) => {
    const cycle = index % 8;
    const offsets = [0, 45, 80, 50, 0, -50, -80, -45];
    return offsets[cycle] || 0;
  };

  return (
    <div className="min-h-screen bg-[#121212] text-[#eff2f6] flex flex-col font-sans select-none relative overflow-x-hidden">
      <Navbar />

      {/* Background Ambience */}
      <div className="absolute top-24 left-1/2 -translate-x-1/2 w-[700px] h-[700px] bg-[#FFA116]/5 rounded-full blur-[140px] pointer-events-none" />

      <main className="flex-1 max-w-[900px] w-full mx-auto px-4 md:px-6 py-8 space-y-8 relative z-10">
        
        {/* ── TOP HEADER & ISLAND BANNER ── */}
        <div className="bg-gradient-to-r from-[#1c1813] via-[#1a1a1a] to-[#151918] border border-[#2f2b24] rounded-3xl p-6 shadow-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <span className="px-3 py-0.5 rounded-full bg-[#FFA116]/15 border border-[#FFA116]/30 text-[#FFA116] text-[11px] font-black uppercase tracking-wider flex items-center gap-1.5">
                <BsStars className="animate-pulse" /> Level Progression Map
              </span>
              <span className="text-xs text-[#8e939e]">
                • Sequential Progression
              </span>
            </div>

            <h1 className="text-2xl md:text-3xl font-black text-white flex items-center gap-2.5">
              <span className="capitalize">{roadmapData?.aiMetadata?.focusTopicName || focusTopicSlug.replace(/-/g, ' ')}</span>
            </h1>

            <p className="text-xs md:text-sm text-[#8e939e]">
              Solve Problem #1 to unlock Problem #2. Master all levels to unlock your next mission!
            </p>
          </div>

          <div className="flex items-center gap-2.5 w-full sm:w-auto">
            <button
              onClick={toggleSound}
              title={soundEnabled ? "Mute Game Sounds" : "Enable Game Sounds"}
              className="px-3.5 py-2.5 rounded-xl bg-[#222222] hover:bg-[#2c2c2c] border border-[#383838] text-xs font-bold text-[#c4c8d4] hover:text-white transition flex items-center justify-center gap-1.5 cursor-pointer shadow-sm"
            >
              {soundEnabled ? <BsVolumeUpFill className="text-[#FFA116]" size={15} /> : <BsVolumeMuteFill className="text-[#888]" size={15} />}
              <span className="hidden sm:inline">{soundEnabled ? "Sound ON" : "Muted"}</span>
            </button>

            <button
              onClick={() => {
                if (hasIncompleteRoadmap) {
                  soundEffects.playLockedClick();
                  setRoadmapBlockError(`Active Roadmap in Progress! You must complete all remaining ${remainingCount} questions in your current roadmap before generating a new one.`);
                } else {
                  setRoadmapBlockError('');
                  setShowConfigModal(true);
                }
              }}
              title={hasIncompleteRoadmap ? `Solve remaining ${remainingCount} questions to unlock` : "Change Topic / Level"}
              className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-[#222222] hover:bg-[#2c2c2c] border border-[#383838] text-xs font-bold text-[#c4c8d4] hover:text-white transition flex items-center justify-center gap-2 cursor-pointer shadow-sm"
            >
              {hasIncompleteRoadmap ? <BsLockFill className="text-[#FFA116]" size={13} /> : <BsArrowCounterclockwise size={13} />}
              <span>{hasIncompleteRoadmap ? `Active Roadmap (${remainingCount} Left)` : "Change Topic / Level"}</span>
            </button>
          </div>
        </div>

        {/* ── ROADMAP LOCK ERROR NOTIFICATION ── */}
        {roadmapBlockError && (
          <div className="p-4 rounded-2xl bg-[#2a1717] border border-[#ef4444]/40 flex items-center justify-between gap-3 text-xs text-[#fca5a5] shadow-lg">
            <div className="flex items-center gap-3">
              <BsLockFill className="text-[#ef4444] shrink-0" size={16} />
              <span>{roadmapBlockError}</span>
            </div>
            <button
              onClick={() => setRoadmapBlockError('')}
              className="px-2.5 py-1 bg-[#3a1c1c] hover:bg-[#4a2222] text-white rounded-lg text-xs font-semibold cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* ── TOPIC MASTERY CELEBRATION BANNER (When topic questions completed) ── */}
        {isMastered && (
          <div className="relative rounded-3xl bg-gradient-to-r from-[#291e0a] via-[#1f1a14] to-[#14231b] border-2 border-[#FFA116] p-6 md:p-8 shadow-2xl animate-bounce-short">
            <div className="flex flex-col md:flex-row items-center justify-between gap-6">
              <div className="flex items-center gap-5 text-center md:text-left">
                <div className="w-16 h-16 rounded-2xl bg-[#FFA116]/20 border-2 border-[#FFA116] flex items-center justify-center text-3xl shadow-lg shrink-0">
                  🏆
                </div>
                <div className="space-y-1">
                  <div className="flex items-center justify-center md:justify-start gap-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 text-[11px] font-black uppercase tracking-wider">
                      Mastery Achieved! 🎉
                    </span>
                  </div>
                  <h2 className="text-xl md:text-2xl font-black text-white">
                    Congratulations! You have mastered {focusTopicSlug.toUpperCase()}!
                  </h2>
                  <p className="text-xs md:text-sm text-[#d4d8e2] max-w-xl">
                    {nextTarget?.reason || `You have completed all levels! Now proceed to your next target: ${nextTarget?.name || 'Linked Lists'}.`}
                  </p>
                </div>
              </div>

              {nextTarget && (
                <button
                  type="button"
                  onClick={() => handleNextTargetTrack(nextTarget.slug)}
                  disabled={generating}
                  className="px-6 py-3.5 rounded-2xl bg-gradient-to-r from-[#FFA116] to-[#ffb84d] hover:brightness-110 text-[#121212] font-black text-sm shadow-xl flex items-center gap-2 transition cursor-pointer whitespace-nowrap shrink-0 hover:scale-105"
                >
                  {generating ? (
                    <>
                      <BsArrowRepeat className="animate-spin" size={16} /> Loading Roadmap...
                    </>
                  ) : (
                    <>
                      <span>Start Next: {nextTarget.name}</span>
                      <span>{nextTarget.icon || '🚀'}</span>
                      <BsChevronRight size={14} />
                    </>
                  )}
                </button>
              )}
            </div>
          </div>
        )}

        {/* ── PROGRESS TRACKER BAR ── */}
        <div className="bg-[#171717] border border-[#262626] rounded-2xl px-5 py-3.5 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#FFA116]/10 border border-[#FFA116]/20 flex items-center justify-center text-[#FFA116] font-black text-sm">
              ★
            </div>
            <div>
              <div className="text-xs font-bold text-white">
                Roadmap Progress: {currentTopicCompletedCount} / {currentTopicTotal} Levels Completed
              </div>
              <div className="text-[11px] text-[#8e939e]">
                {currentTopicTotal - currentTopicCompletedCount === 0
                  ? 'All roadmap problems solved! 🏆'
                  : `${currentTopicTotal - currentTopicCompletedCount} challenges left to achieve topic mastery`}
              </div>
            </div>
          </div>

          <div className="w-full sm:w-56 space-y-1">
            <div className="flex justify-between text-[11px] font-mono font-bold text-[#FFA116]">
              <span>{Math.round((currentTopicCompletedCount / (currentTopicTotal || 1)) * 100)}%</span>
              <span className="text-[#8e939e]">{currentTopicCompletedCount} Solved</span>
            </div>
            <div className="w-full h-2 bg-[#101010] rounded-full overflow-hidden border border-[#282828]">
              <div
                className="h-full bg-gradient-to-r from-[#FFA116] to-[#00b8a3] rounded-full transition-all duration-500"
                style={{ width: `${Math.round((currentTopicCompletedCount / (currentTopicTotal || 1)) * 100)}%` }}
              />
            </div>
          </div>
        </div>

        {/* ── INTERACTIVE WINDING LEVEL PATH ── */}
        <div className="relative py-12 flex flex-col items-center">
          
          {/* Central Winding Track Container */}
          <div className="relative w-full max-w-md flex flex-col items-center space-y-10">
            
            {mapQuestions.map((item, index) => {
              const levelNum = index + 1;
              const isUnlocked = item.status === 'unlocked';
              const isCompleted = item.status === 'completed';
              const isLocked = item.status === 'locked';

              const xOffset = getCurveOffset(index);

              return (
                <div
                  key={item.roadmapId || index}
                  className="relative flex flex-col items-center transition-all duration-300"
                  style={{
                    transform: `translateX(${xOffset}px)`,
                  }}
                >
                  {/* Active Beacon Floating Tag */}
                  {isUnlocked && (
                    <div className="absolute -top-7 px-3 py-0.5 rounded-full bg-[#FFA116] text-[#121212] font-black text-[11px] uppercase tracking-wider shadow-lg flex items-center gap-1 animate-bounce z-20 whitespace-nowrap">
                      <span>▶ PLAY LEVEL {levelNum}</span>
                    </div>
                  )}

                  {/* Circular Node Button */}
                  <div className="relative group">
                    {/* Pulsing Ripple Effect for Active Node */}
                    {isUnlocked && (
                      <span className="absolute -inset-2 rounded-full bg-[#FFA116]/30 animate-ping pointer-events-none" />
                    )}

                    <button
                      type="button"
                      onClick={() => handleQuestionClick(item, levelNum)}
                      className={`relative w-18 h-18 sm:w-20 sm:h-20 rounded-full flex flex-col items-center justify-center font-black transition-transform duration-200 cursor-pointer shadow-2xl active:scale-95 ${
                        isCompleted
                          ? 'bg-gradient-to-b from-[#10b981] to-[#047857] border-4 border-[#34d399] text-white hover:scale-105'
                          : isUnlocked
                          ? 'bg-gradient-to-b from-[#FFA116] to-[#d97706] border-4 border-[#fde047] text-[#121212] hover:scale-110 shadow-[#FFA116]/40'
                          : 'bg-[#222222] border-4 border-[#333333] text-[#666666] opacity-75 hover:border-[#444]'
                      }`}
                    >
                      {/* Status Icon */}
                      {isCompleted && (
                        <>
                          <span className="text-xl">⭐</span>
                          <span className="text-[10px] font-black uppercase tracking-wider">DONE</span>
                        </>
                      )}

                      {isUnlocked && (
                        <>
                          <BsPlayFill size={28} className="ml-1" />
                          <span className="text-[10px] font-black uppercase tracking-wider">LVL {levelNum}</span>
                        </>
                      )}

                      {isLocked && (
                        <>
                          <BsLockFill size={20} />
                          <span className="text-[10px] font-bold mt-0.5">#{levelNum}</span>
                        </>
                      )}

                      {/* Small Level Pill Badge */}
                      <span
                        className={`absolute -bottom-2 px-2 py-0.5 rounded-full text-[9px] font-black border shadow ${
                          isCompleted
                            ? 'bg-[#064e3b] text-emerald-300 border-emerald-500/40'
                            : isUnlocked
                            ? 'bg-[#451a03] text-amber-300 border-amber-500/40'
                            : 'bg-[#181818] text-[#777] border-[#333]'
                        }`}
                      >
                        {item.question.difficulty}
                      </span>
                    </button>
                  </div>

                  {/* Level Details Card Below Node */}
                  <div
                    onClick={() => handleQuestionClick(item, levelNum)}
                    className={`mt-4 px-3.5 py-1.5 rounded-xl border max-w-xs text-center transition cursor-pointer ${
                      isUnlocked
                        ? 'bg-[#261e12] border-[#FFA116]/50 text-white shadow-md'
                        : isCompleted
                        ? 'bg-[#16201a] border-emerald-500/30 text-[#e0e0e0]'
                        : 'bg-[#181818] border-[#292929] text-[#777777]'
                    }`}
                  >
                    <div className="flex items-center justify-center gap-1.5">
                      <h4 className="text-xs font-bold truncate max-w-[200px]">
                        {item.question.title}
                      </h4>
                    </div>
                  </div>

                  {/* Connecting Trail Line to Next Node */}
                  {index < mapQuestions.length - 1 && (
                    <div className="w-1 h-8 my-1 bg-gradient-to-b from-[#FFA116]/40 to-[#FFA116]/10 rounded-full" />
                  )}

                  {/* Occasional Island Milestones (Every 4 levels) */}
                  {(levelNum % 4 === 0 && index < mapQuestions.length - 1) && (
                    <div className="py-2 flex items-center gap-2 text-xs font-bold text-[#FFA116]/70">
                      <span>🎁 Milestone Chest</span>
                    </div>
                  )}
                </div>
              );
            })}

            {/* Final Boss / Mastery Crown Node */}
            <div className="pt-6 flex flex-col items-center">
              <div
                className={`w-20 h-20 rounded-3xl border-4 flex flex-col items-center justify-center text-3xl shadow-2xl transition ${
                  isMastered
                    ? 'bg-gradient-to-b from-amber-400 to-amber-600 border-yellow-200 text-white shadow-amber-500/40'
                    : 'bg-[#1c1c1c] border-[#333333] text-[#555]'
                }`}
              >
                👑
              </div>
              <span className="text-xs font-black text-white mt-2">
                {isMastered ? 'Topic Conquered! 🏆' : 'Topic Mastery Gate'}
              </span>
              <span className="text-[10px] text-[#8e939e]">
                {isMastered ? 'Ready for Next Topic' : 'Solve all levels to open gate'}
              </span>
            </div>

          </div>
        </div>

      </main>

      {/* ── LOCKED QUESTION POPUP ── */}
      {lockedModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
          <div className="w-full max-w-sm bg-[#1c1c1c] border border-[#383838] rounded-3xl p-6 shadow-2xl text-center space-y-4">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-[#FFA116]/10 border border-[#FFA116]/30 flex items-center justify-center text-[#FFA116] text-2xl">
              <BsLockFill />
            </div>

            <div className="space-y-1">
              <h3 className="text-lg font-black text-white">
                Level #{lockedModal.levelNumber} is Locked!
              </h3>
              <p className="text-xs text-[#9ea3ae]">
                "{lockedModal.question?.title}"
              </p>
            </div>

            <div className="p-3 rounded-xl bg-[#242424] border border-[#333] text-xs text-[#bbb] leading-relaxed">
              💡 Each problem unlocks sequentially. Please solve the active unlocked level first to proceed!
            </div>

            <button
              type="button"
              onClick={() => setLockedModal(null)}
              className="w-full py-2.5 rounded-xl bg-[#FFA116] hover:bg-[#e28a00] text-[#121212] font-black text-xs transition cursor-pointer"
            >
              Got it, let's solve unlocked level!
            </button>
          </div>
        </div>
      )}

      {/* ── CHANGE TOPIC & LEVEL MODAL (Multi-Step: Config -> 1-Min Processing -> Questions Preview -> Levels) ── */}
      {showConfigModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fadeIn">
          <div className={`relative w-full ${modalStep === 'preview' ? 'max-w-2xl' : 'max-w-xl'} bg-[#1a1a1a] border border-[#333333] rounded-3xl p-6 md:p-8 shadow-2xl text-left space-y-6 max-h-[92vh] overflow-y-auto transition-all duration-300`}>
            
            {/* Close */}
            {hasActiveRoadmap && modalStep !== 'processing' && (
              <button
                onClick={() => {
                  setShowConfigModal(false);
                  setModalStep('config');
                }}
                className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#262626] hover:bg-[#333333] flex items-center justify-center text-[#8e939e] hover:text-white transition cursor-pointer"
              >
                <BsX size={22} />
              </button>
            )}

            {/* STEP 1: CONFIGURATION (Select Skill & Topics) */}
            {modalStep === 'config' && (
              <>
                <div className="space-y-1.5">
                  <span className="px-2.5 py-0.5 rounded-full bg-[#FFA116]/10 border border-[#FFA116]/30 text-[#FFA116] text-[11px] font-black uppercase tracking-wider">
                    Roadmap Setup
                  </span>
                  <h2 className="text-2xl font-black text-white">
                    Configure Your DSA Path
                  </h2>
                  <p className="text-xs text-[#8e939e]">
                    Select your skill level and the topics you want to practice.
                  </p>
                </div>

                {/* Level Selector */}
                <div className="space-y-2">
                  <label className="text-xs font-bold text-white uppercase tracking-wider">
                    1. Select Skill Level
                  </label>
                  <div className="grid grid-cols-3 gap-2.5">
                    {[
                      { id: 'Beginner', title: 'Beginner', badge: '🌱 Easy' },
                      { id: 'Intermediate', title: 'Intermediate', badge: '⚡ Medium' },
                      { id: 'Advanced', title: 'Advanced', badge: '🔥 Hard' },
                    ].map((lvl) => {
                      const isSel = selectedLevel === lvl.id;
                      return (
                        <div
                          key={lvl.id}
                          onClick={() => setSelectedLevel(lvl.id)}
                          className={`p-3 rounded-2xl border-2 text-center cursor-pointer transition flex flex-col justify-between gap-1 ${
                            isSel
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

                {/* Topic Selector (Multi-Select) */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-white uppercase tracking-wider">
                      2. Which Topics Did You Study?
                    </label>
                    <span className="text-[11px] text-[#FFA116] font-bold">
                      {selectedTopics.length} Selected
                    </span>
                  </div>
                  <p className="text-[11px] text-[#8e939e]">
                    💡 Multiple options select kar sakte hain
                  </p>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {TOPIC_PRESETS.map((t) => {
                      const isSel = selectedTopics.includes(t.name);
                      return (
                        <button
                          key={t.slug}
                          type="button"
                          onClick={() => toggleTopic(t.name)}
                          className={`py-2 px-3 rounded-xl border text-xs font-bold flex items-center justify-between gap-1.5 transition cursor-pointer truncate ${
                            isSel
                              ? 'bg-[#FFA116] text-[#121212] border-[#FFA116] font-black shadow-md'
                              : 'bg-[#222222] text-[#c0c5d0] border-[#333333] hover:border-[#555]'
                          }`}
                        >
                          <div className="flex items-center gap-1.5 truncate">
                            <span>{t.icon}</span>
                            <span className="truncate">{t.name}</span>
                          </div>
                          {isSel && (
                            <span className="text-xs font-black">✓</span>
                          )}
                        </button>
                      );
                    })}
                  </div>

                  <input
                    type="text"
                    placeholder="Or type additional custom topics (e.g. Recursion)..."
                    value={customTopic}
                    onChange={(e) => setCustomTopic(e.target.value)}
                    className="w-full mt-2 px-3.5 py-2.5 rounded-xl bg-[#222222] border border-[#333333] focus:border-[#FFA116] text-xs text-white placeholder-[#666] outline-none"
                  />

                  {selectedTopics.length > 0 && (
                    <div className="text-[11px] text-[#a0a5b1] flex items-center gap-1.5 pt-1">
                      <span className="text-[#FFA116] font-bold">Active Tracks:</span>
                      <span className="truncate">{selectedTopics.join(', ')}</span>
                    </div>
                  )}
                </div>

                {/* Submit */}
                <div className="pt-2 space-y-3">
                  {hasIncompleteRoadmap && (
                    <div className="p-3.5 rounded-xl bg-[#2a1717] border border-[#ef4444]/40 flex items-start gap-2.5 text-xs text-[#fca5a5]">
                      <BsLockFill className="text-[#ef4444] shrink-0 mt-0.5" size={15} />
                      <div>
                        <strong className="text-white block font-bold mb-0.5">Current Roadmap In Progress</strong>
                        You must complete all remaining {remainingCount} questions in your active roadmap before generating a new one.
                      </div>
                    </div>
                  )}

                  <button
                    type="button"
                    disabled={hasIncompleteRoadmap}
                    onClick={() => handleStartProcess(selectedLevel, selectedTopics)}
                    className={`w-full py-3.5 rounded-xl font-black text-sm shadow-lg flex items-center justify-center gap-2 transition ${
                      hasIncompleteRoadmap
                        ? 'bg-[#333333] text-[#777777] cursor-not-allowed border border-[#444]'
                        : 'bg-[#FFA116] hover:bg-[#e28a00] text-[#121212] cursor-pointer'
                    }`}
                  >
                    {hasIncompleteRoadmap ? (
                      <>
                        <BsLockFill size={15} />
                        <span>Complete Current Roadmap First ({remainingCount} left)</span>
                      </>
                    ) : (
                      <>
                        <span>Let's Go</span>
                        <BsArrowRight size={16} />
                      </>
                    )}
                  </button>
                </div>
              </>
            )}

            {/* STEP 2: 30-SECOND AI PROCESSING & TIMED CURATION */}
            {modalStep === 'processing' && (
              <div className="space-y-6 text-center py-4">
                <div className="relative w-24 h-24 mx-auto flex items-center justify-center">
                  <div className="absolute inset-0 rounded-full bg-[#FFA116]/20 animate-ping" />
                  <div className="relative w-20 h-20 rounded-2xl bg-gradient-to-br from-[#FFA116] to-[#ff7700] text-[#121212] flex items-center justify-center text-3xl shadow-xl shadow-[#FFA116]/30">
                    <BsCpuFill className="animate-pulse" />
                  </div>
                </div>

                <div className="space-y-2">
                  <h3 className="text-2xl font-black text-white">
                    Generating Your Personalized Path
                  </h3>
                </div>

                {/* Progress Bar */}
                <div className="max-w-md mx-auto space-y-2">
                  <div className="flex items-center justify-between text-xs font-bold px-1">
                    <span className="text-[#FFA116] flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-[#FFA116] animate-ping inline-block" />
                      Loading...
                    </span>
                    <span className="text-[#8e939e] font-mono">{processProgress}%</span>
                  </div>

                  <div className="w-full h-3.5 bg-[#222222] rounded-full overflow-hidden border border-[#333333] p-0.5">
                    <div
                      className="h-full bg-gradient-to-r from-[#FFA116] via-[#ffb84d] to-[#00b8a3] rounded-full transition-all duration-1000 ease-out shadow-lg"
                      style={{ width: `${processProgress}%` }}
                    />
                  </div>
                </div>

                {/* Dynamic Step Checklist */}
                <div className="max-w-md mx-auto bg-[#141414] border border-[#2b2b2b] rounded-2xl p-4 text-left space-y-2.5 text-xs">
                  <div className={`flex items-center gap-2.5 transition ${processProgress >= 15 ? 'text-emerald-400 font-bold' : 'text-[#888]'}`}>
                    {processProgress >= 15 ? <BsCheckCircleFill className="text-emerald-400" size={14} /> : <span className="w-3.5 h-3.5 rounded-full border border-[#555] inline-block" />}
                    <span>1. Evaluating skill baseline & topic weights</span>
                  </div>
                  <div className={`flex items-center gap-2.5 transition ${processProgress >= 40 ? 'text-emerald-400 font-bold' : 'text-[#888]'}`}>
                    {processProgress >= 40 ? <BsCheckCircleFill className="text-emerald-400" size={14} /> : <span className="w-3.5 h-3.5 rounded-full border border-[#555] inline-block" />}
                    <span>2. Querying 500+ LeetCode problems & testcases</span>
                  </div>
                  <div className={`flex items-center gap-2.5 transition ${processProgress >= 65 ? 'text-emerald-400 font-bold' : 'text-[#888]'}`}>
                    {processProgress >= 65 ? <BsCheckCircleFill className="text-emerald-400" size={14} /> : <span className="w-3.5 h-3.5 rounded-full border border-[#555] inline-block" />}
                    <span>3. Balancing Easy, Medium & Hard progression ladder</span>
                  </div>
                  <div className={`flex items-center gap-2.5 transition ${processProgress >= 85 ? 'text-emerald-400 font-bold' : 'text-[#888]'}`}>
                    {processProgress >= 85 ? <BsCheckCircleFill className="text-emerald-400" size={14} /> : <span className="w-3.5 h-3.5 rounded-full border border-[#555] inline-block" />}
                    <span>4. Structuring interactive levels & challenge milestones</span>
                  </div>
                  <div className={`flex items-center gap-2.5 transition ${processProgress >= 100 ? 'text-emerald-400 font-bold' : 'text-[#888]'}`}>
                    {processProgress >= 100 ? <BsCheckCircleFill className="text-emerald-400" size={14} /> : <span className="w-3.5 h-3.5 rounded-full border border-[#555] inline-block" />}
                    <span>5. Finalizing custom roadmap curriculum</span>
                  </div>
                </div>
              </div>
            )}

            {/* STEP 3: QUESTIONS PREVIEW SCREEN (Curated list of problems before starting) */}
            {modalStep === 'preview' && (
              <div className="space-y-5 text-left py-1">
                <div className="flex items-start justify-between">
                  <div className="space-y-1">
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#00b8a3]/15 border border-[#00b8a3]/30 text-[#00b8a3] text-xs font-black uppercase tracking-wider">
                      <BsStars size={13} />
                      <span>Curriculum Ready</span>
                    </div>
                    <h2 className="text-2xl md:text-3xl font-black text-white">
                      Here are the Questions You Will Solve
                    </h2>
                    <p className="text-xs text-[#8e939e]">
                      Humne aapke liye yeh questions select kiye hain. Niche list check karein aur Start par click karein.
                    </p>
                  </div>
                </div>

                {/* Summary Stat Pills */}
                <div className="flex flex-wrap items-center gap-2 p-3 rounded-2xl bg-[#222222] border border-[#333333] text-xs">
                  <span className="font-bold text-white flex items-center gap-1.5">
                    <BsListCheck className="text-[#FFA116]" size={15} />
                    Total Questions: <strong className="text-[#FFA116]">{(curatedQuestions.length > 0 ? curatedQuestions : (roadmapData?.roadmap || [])).length}</strong>
                  </span>
                  <span className="text-[#555]">•</span>
                  <span className="text-[#ccc]">Level: <strong className="text-white">{selectedLevel}</strong></span>
                  <span className="text-[#555]">•</span>
                  <span className="text-[#ccc] truncate max-w-xs">Topics: <strong className="text-white">{selectedTopics.join(', ')}</strong></span>
                </div>

                {/* Question List */}
                <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                  {(curatedQuestions.length > 0 ? curatedQuestions : (roadmapData?.roadmap || [])).map((item, idx) => {
                    const qTitle = item.question?.title || item.title || `Problem #${idx + 1}`;
                    const qDiff = item.question?.difficulty || item.difficulty || 'Easy';
                    const qTopic = item.question?.topic || item.topic || selectedTopics[0] || 'Arrays';
                    const isFirst = idx === 0;

                    return (
                      <div
                        key={item.id || item.question?.id || idx}
                        className={`p-3 rounded-xl border flex items-center justify-between gap-3 transition ${
                          isFirst
                            ? 'bg-[#292218] border-[#FFA116]/50 shadow-sm'
                            : 'bg-[#1e1e1e] border-[#303030] hover:border-[#444]'
                        }`}
                      >
                        <div className="flex items-center gap-3 truncate">
                          <span className={`w-7 h-7 rounded-lg text-xs font-black flex items-center justify-center shrink-0 ${
                            isFirst ? 'bg-[#FFA116] text-[#121212]' : 'bg-[#2a2a2a] text-[#888]'
                          }`}>
                            #{idx + 1}
                          </span>
                          <div className="truncate">
                            <h4 className="text-xs font-bold text-white truncate">{qTitle}</h4>
                            <div className="flex items-center gap-2 mt-0.5">
                              <span className="text-[10px] text-[#8e939e] uppercase font-semibold">{qTopic}</span>
                              <span className="text-[10px]">•</span>
                              {getDiffBadge(qDiff)}
                            </div>
                          </div>
                        </div>

                        <div className="shrink-0 text-right">
                          {isFirst ? (
                            <span className="text-[11px] font-black text-emerald-400 bg-emerald-500/15 border border-emerald-500/30 px-2.5 py-1 rounded-lg inline-flex items-center gap-1">
                              🔓 Level 1 (Ready)
                            </span>
                          ) : (
                            <span className="text-[11px] font-medium text-[#777] bg-[#262626] border border-[#383838] px-2.5 py-1 rounded-lg inline-flex items-center gap-1">
                              <BsLockFill size={11} /> Level {idx + 1}
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Bottom Start Button */}
                <div className="pt-2 space-y-2">
                  <button
                    type="button"
                    onClick={handleStartRoadmap}
                    className="w-full py-4 rounded-2xl bg-gradient-to-r from-[#FFA116] to-[#ff7700] hover:from-[#ffaa2b] hover:to-[#ff881a] text-[#121212] font-black text-sm md:text-base shadow-xl hover:shadow-[#FFA116]/30 flex items-center justify-center gap-2 transition transform hover:scale-[1.01] active:scale-[0.99] cursor-pointer"
                  >
                    <span>Start Roadmap & Explore Levels</span>
                    <BsArrowRight size={18} />
                  </button>

                  <button
                    type="button"
                    onClick={() => setModalStep('config')}
                    className="w-full text-center text-xs text-[#8e939e] hover:text-white transition cursor-pointer py-1"
                  >
                    ← Change Topics or Skill Level
                  </button>
                </div>
              </div>
            )}

          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}
