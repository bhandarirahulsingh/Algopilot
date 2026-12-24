import React, { useState, useEffect, useMemo } from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import axios from 'axios';
import { ServerUrl } from '../App';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
  BsSearch, BsCheckCircleFill, BsCircle, BsClockHistory,
  BsFilter, BsCodeSlash, BsChevronLeft, BsChevronRight,
  BsStars, BsArrowRight
} from 'react-icons/bs';

const TOPICS = [
  'All Topics',
  'arrays',
  'strings',
  'linked-list',
  'stacks-queues',
  'binary-search',
  'trees',
  'graphs',
  'dynamic-programming',
  'recursion-backtracking',
  'sorting-searching',
];

export default function ProblemsList() {
  const { userData } = useSelector((state) => state.user);
  const navigate = useNavigate();

  const [questions, setQuestions] = useState([]);
  const [solvedIds, setSolvedIds] = useState(new Set());
  const [loading, setLoading] = useState(true);

  // Filters & Search
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDifficulty, setSelectedDifficulty] = useState('All');
  const [selectedTopic, setSelectedTopic] = useState('All Topics');
  const [selectedStatus, setSelectedStatus] = useState('All');

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 12;

  useEffect(() => {
    fetchQuestions();
  }, []);

  const fetchQuestions = async () => {
    try {
      setLoading(true);
      const [qRes, roadmapRes] = await Promise.allSettled([
        axios.get(`${ServerUrl}/api/questions`),
        axios.get(`${ServerUrl}/api/roadmap/my-roadmap`, { withCredentials: true }),
      ]);

      let qList = [];
      if (qRes.status === 'fulfilled' && qRes.value.data?.questions) {
        qList = qRes.value.data.questions;
      }

      // Collect solved question IDs
      const solved = new Set();
      if (roadmapRes.status === 'fulfilled' && roadmapRes.value.data?.roadmap) {
        roadmapRes.value.data.roadmap.forEach((item) => {
          if (item.status === 'completed') {
            solved.add(String(item.question_id || item.question?._id || item.question?.id));
          }
        });
      }
      setSolvedIds(solved);

      // Fallback mock data if API is empty or failed
      if (qList.length === 0) {
        qList = [
          { id: 1, title: 'Two Sum', difficulty: 'Easy', topic: 'arrays', acceptance: '51.8%' },
          { id: 2, title: 'Valid Palindrome', difficulty: 'Easy', topic: 'strings', acceptance: '47.2%' },
          { id: 3, title: 'Reverse Linked List', difficulty: 'Easy', topic: 'linked-list', acceptance: '74.5%' },
          { id: 4, title: 'Best Time to Buy and Sell Stock', difficulty: 'Easy', topic: 'arrays', acceptance: '54.1%' },
          { id: 5, title: 'Valid Parentheses', difficulty: 'Easy', topic: 'stacks-queues', acceptance: '41.3%' },
          { id: 6, title: 'Binary Search', difficulty: 'Easy', topic: 'binary-search', acceptance: '56.9%' },
          { id: 7, title: 'Container With Most Water', difficulty: 'Medium', topic: 'arrays', acceptance: '54.7%' },
          { id: 8, title: 'Longest Substring Without Repeating Characters', difficulty: 'Medium', topic: 'strings', acceptance: '34.8%' },
          { id: 9, title: '3Sum', difficulty: 'Medium', topic: 'arrays', acceptance: '33.9%' },
          { id: 10, title: 'Merge Two Sorted Lists', difficulty: 'Easy', topic: 'linked-list', acceptance: '63.2%' },
          { id: 11, title: 'Climbing Stairs', difficulty: 'Easy', topic: 'dynamic-programming', acceptance: '52.6%' },
          { id: 12, title: 'Coin Change', difficulty: 'Medium', topic: 'dynamic-programming', acceptance: '43.1%' },
          { id: 13, title: 'Number of Islands', difficulty: 'Medium', topic: 'graphs', acceptance: '58.4%' },
          { id: 14, title: 'Trapping Rain Water', difficulty: 'Hard', topic: 'arrays', acceptance: '60.2%' },
          { id: 15, title: 'Merge k Sorted Lists', difficulty: 'Hard', topic: 'linked-list', acceptance: '51.3%' },
        ];
      }

      setQuestions(qList);
    } catch (err) {
      console.error('Error fetching problem bank:', err);
    } finally {
      setLoading(false);
    }
  };

  // Filtered & Searched Questions
  const filteredQuestions = useMemo(() => {
    return questions.filter((q) => {
      const qId = String(q.id || q._id);
      const isSolved = solvedIds.has(qId);

      // Search match
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const matchTitle = q.title?.toLowerCase().includes(query);
        const matchTopic = q.topic?.toLowerCase().includes(query);
        if (!matchTitle && !matchTopic) return false;
      }

      // Difficulty match
      if (selectedDifficulty !== 'All' && q.difficulty !== selectedDifficulty) {
        return false;
      }

      // Topic match
      if (selectedTopic !== 'All Topics' && q.topic?.toLowerCase() !== selectedTopic.toLowerCase()) {
        return false;
      }

      // Status match
      if (selectedStatus === 'Solved' && !isSolved) return false;
      if (selectedStatus === 'Todo' && isSolved) return false;

      return true;
    });
  }, [questions, searchQuery, selectedDifficulty, selectedTopic, selectedStatus, solvedIds]);

  // Paginated Questions
  const paginatedQuestions = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredQuestions.slice(start, start + pageSize);
  }, [filteredQuestions, currentPage]);

  const totalPages = Math.ceil(filteredQuestions.length / pageSize) || 1;

  const getDiffBadge = (diff) => {
    if (diff === 'Beginner' || diff === 'Easy') {
      return <span className="text-[12px] font-medium text-[#10b981] bg-[#10b981]/10 px-2.5 py-0.5 rounded-full">Easy</span>;
    }
    if (diff === 'Medium') {
      return <span className="text-[12px] font-medium text-[#f59e0b] bg-[#f59e0b]/10 px-2.5 py-0.5 rounded-full">Medium</span>;
    }
    return <span className="text-[12px] font-medium text-[#ef4444] bg-[#ef4444]/10 px-2.5 py-0.5 rounded-full">Hard</span>;
  };

  return (
    <div className="min-h-screen bg-[#1a1a1a] text-[#eff2f6] flex flex-col font-sans select-none transition-colors">
      <Navbar />

      <main className="flex-1 max-w-[1300px] w-full mx-auto px-4 md:px-8 py-8 space-y-6">
        {/* Header */}
        <div className="border-b border-[#383838] pb-5">
          <h1 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight">
            Problems
          </h1>
          <p className="text-[#9ea3ae] text-xs md:text-sm mt-1">
            Browse questions across Data Structures & Algorithms, filtered by difficulty, topics, and completion status.
          </p>
        </div>

        {/* Search & Filter Toolbar */}
        <div className="bg-[#262626] border border-[#383838] rounded-xl p-4 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 shadow-sm">
          {/* Search Box */}
          <div className="relative flex-1">
            <BsSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#808080]" size={14} />
            <input
              type="text"
              placeholder="Search problems by title or topic..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full bg-[#1e1e1e] border border-[#3e3e3e] focus:border-[#FFA116] focus:outline-none rounded-lg pl-9 pr-4 py-2 text-xs text-white placeholder-[#808080] transition"
            />
          </div>

          {/* Filters Row */}
          <div className="flex items-center gap-2.5 flex-wrap">
            {/* Difficulty Filter */}
            <select
              value={selectedDifficulty}
              onChange={(e) => {
                setSelectedDifficulty(e.target.value);
                setCurrentPage(1);
              }}
              className="bg-[#1e1e1e] border border-[#3e3e3e] text-xs text-[#eff2f6] rounded-lg px-3 py-2 focus:border-[#FFA116] focus:outline-none cursor-pointer"
            >
              <option value="All">All Difficulties</option>
              <option value="Easy">Easy</option>
              <option value="Medium">Medium</option>
              <option value="Hard">Hard</option>
            </select>

            {/* Topic Filter */}
            <select
              value={selectedTopic}
              onChange={(e) => {
                setSelectedTopic(e.target.value);
                setCurrentPage(1);
              }}
              className="bg-[#1e1e1e] border border-[#3e3e3e] text-xs text-[#eff2f6] rounded-lg px-3 py-2 focus:border-[#FFA116] focus:outline-none cursor-pointer capitalize"
            >
              {TOPICS.map((topic) => (
                <option key={topic} value={topic}>
                  {topic.replace(/-/g, ' ')}
                </option>
              ))}
            </select>

            {/* Status Filter */}
            <select
              value={selectedStatus}
              onChange={(e) => {
                setSelectedStatus(e.target.value);
                setCurrentPage(1);
              }}
              className="bg-[#1e1e1e] border border-[#3e3e3e] text-xs text-[#eff2f6] rounded-lg px-3 py-2 focus:border-[#FFA116] focus:outline-none cursor-pointer"
            >
              <option value="All">All Status</option>
              <option value="Solved">Solved</option>
              <option value="Todo">Todo</option>
            </select>
          </div>
        </div>

        {/* Problems Table */}
        <div className="bg-[#262626] border border-[#383838] rounded-xl overflow-hidden shadow-sm">
          {loading ? (
            /* Loading Skeletons */
            <div className="p-6 space-y-4">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className="flex items-center justify-between gap-4 animate-pulse">
                  <div className="flex items-center gap-4 flex-1">
                    <div className="w-5 h-5 rounded-full bg-[#333333]" />
                    <div className="h-4 bg-[#333333] rounded w-1/3" />
                  </div>
                  <div className="w-16 h-5 rounded bg-[#333333]" />
                  <div className="w-16 h-5 rounded bg-[#333333]" />
                </div>
              ))}
            </div>
          ) : paginatedQuestions.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-[#383838] bg-[#202020] text-[#9ea3ae] uppercase text-[11px] font-semibold">
                    <th className="py-3 px-5 w-12 text-center">Status</th>
                    <th className="py-3 px-5">Title</th>
                    <th className="py-3 px-5 w-28">Difficulty</th>
                    <th className="py-3 px-5 w-28">Acceptance</th>
                    <th className="py-3 px-5 w-36">Topic</th>
                    <th className="py-3 px-5 w-24 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#333333]">
                  {paginatedQuestions.map((q, idx) => {
                    const qId = String(q.id || q._id);
                    const isSolved = solvedIds.has(qId);
                    const serial = (currentPage - 1) * pageSize + idx + 1;

                    return (
                      <tr
                        key={qId}
                        onClick={() => navigate(`/practice?q=${qId}`)}
                        className="hover:bg-[#2e2e2e] transition cursor-pointer group"
                      >
                        {/* Status */}
                        <td className="py-3.5 px-5 text-center">
                          {isSolved ? (
                            <BsCheckCircleFill className="text-[#10b981] inline" size={15} title="Solved" />
                          ) : (
                            <BsCircle className="text-[#555555] inline" size={14} title="Todo" />
                          )}
                        </td>

                        {/* Title */}
                        <td className="py-3.5 px-5 font-medium text-white group-hover:text-[#FFA116] transition">
                          <span className="font-mono text-[#7d828a] mr-2">{serial}.</span>
                          {q.title}
                        </td>

                        {/* Difficulty */}
                        <td className="py-3.5 px-5">
                          {getDiffBadge(q.difficulty)}
                        </td>

                        {/* Acceptance */}
                        <td className="py-3.5 px-5 text-[#9ea3ae] font-mono">
                          {q.acceptance || '53.4%'}
                        </td>

                        {/* Topic Tag */}
                        <td className="py-3.5 px-5">
                          <span className="px-2 py-0.5 rounded bg-[#333333] text-[#c0c4cc] text-[11px] capitalize">
                            {q.topic ? q.topic.replace(/-/g, ' ') : 'General'}
                          </span>
                        </td>

                        {/* Action */}
                        <td className="py-3.5 px-5 text-right">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              navigate(`/practice?q=${qId}`);
                            }}
                            className="px-3 py-1 rounded bg-[#333333] group-hover:bg-[#FFA116] group-hover:text-[#1a1a1a] text-white text-xs font-semibold transition cursor-pointer"
                          >
                            Solve
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            /* Empty State */
            <div className="py-14 text-center space-y-2">
              <p className="text-sm font-semibold text-white">No problems found</p>
              <p className="text-xs text-[#808080]">Try adjusting your search query or filters.</p>
              <button
                onClick={() => {
                  setSearchQuery('');
                  setSelectedDifficulty('All');
                  setSelectedTopic('All Topics');
                  setSelectedStatus('All');
                }}
                className="mt-2 text-xs text-[#FFA116] hover:underline cursor-pointer"
              >
                Reset all filters
              </button>
            </div>
          )}

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="px-5 py-3 border-t border-[#383838] bg-[#222222] flex items-center justify-between text-xs text-[#9ea3ae]">
              <span>
                Showing {(currentPage - 1) * pageSize + 1} - {Math.min(currentPage * pageSize, filteredQuestions.length)} of {filteredQuestions.length} problems
              </span>

              <div className="flex items-center gap-1.5">
                <button
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  className="p-1.5 rounded bg-[#333333] hover:bg-[#3d3d3d] disabled:opacity-40 transition cursor-pointer"
                >
                  <BsChevronLeft size={13} />
                </button>
                <span className="px-2 font-mono text-white">
                  {currentPage} / {totalPages}
                </span>
                <button
                  disabled={currentPage === totalPages}
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  className="p-1.5 rounded bg-[#333333] hover:bg-[#3d3d3d] disabled:opacity-40 transition cursor-pointer"
                >
                  <BsChevronRight size={13} />
                </button>
              </div>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
