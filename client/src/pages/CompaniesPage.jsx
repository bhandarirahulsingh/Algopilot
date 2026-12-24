import React, { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import axios from 'axios';
import { ServerUrl } from '../App';
import { useNavigate } from 'react-router-dom';
import {
  BsBuilding, BsBriefcase, BsArrowRight, BsSearch,
  BsFire, BsCheckCircleFill, BsLockFill
} from 'react-icons/bs';

const COMPANIES = [
  { id: 'google', name: 'Google', icon: '🌐', focus: 'DSA, Advanced Trees, System Design', count: 45, color: 'from-[#4285F4]/20 to-transparent' },
  { id: 'amazon', name: 'Amazon', icon: '📦', focus: 'Leadership Principles, Arrays, Graphs, DP', count: 62, color: 'from-[#FF9900]/20 to-transparent' },
  { id: 'microsoft', name: 'Microsoft', icon: '🪟', focus: 'Strings, Linked Lists, OOPs, Low-Level Design', count: 50, color: 'from-[#00A4EF]/20 to-transparent' },
  { id: 'meta', name: 'Meta', icon: '♾️', focus: 'Fast Problem-Solving, BFS/DFS, Binary Search', count: 38, color: 'from-[#0668E1]/20 to-transparent' },
  { id: 'apple', name: 'Apple', icon: '🍎', focus: 'Memory Management, C++, Core Algorithms', count: 28, color: 'from-[#999999]/20 to-transparent' },
  { id: 'uber', name: 'Uber', icon: '🚗', focus: 'Graph Shortest Paths, Dynamic Programming', count: 32, color: 'from-[#ffffff]/10 to-transparent' },
  { id: 'netflix', name: 'Netflix', icon: '🎬', focus: 'Distributed Systems, Concurrency, Heaps', count: 22, color: 'from-[#E50914]/20 to-transparent' },
  { id: 'adobe', name: 'Adobe', icon: '🎨', focus: 'Data Structures, Math, Optimization', count: 30, color: 'from-[#FF0000]/20 to-transparent' },
  { id: 'flipkart', name: 'Flipkart', icon: '🛒', focus: 'Machine Coding, Multi-threading, Clean Architecture', count: 26, color: 'from-[#2874F0]/20 to-transparent' },
  { id: 'tcs', name: 'TCS', icon: '💼', focus: 'Programming Fundamentals, DBMS, OOPs, SQL', count: 35, color: 'from-[#FFA116]/10 to-transparent' },
];

export default function CompaniesPage() {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [selectedCompany, setSelectedCompany] = useState(null);
  const [companyQuestions, setCompanyQuestions] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (selectedCompany) {
      fetchCompanyQuestions(selectedCompany.id);
    }
  }, [selectedCompany]);

  const fetchCompanyQuestions = async (companyId) => {
    try {
      setLoading(true);
      const res = await axios.get(`${ServerUrl}/api/questions?company=${companyId}`);
      let qList = res.data?.questions || [];
      if (qList.length === 0) {
        // Fallback realistic questions for this company
        qList = [
          { id: 1, title: 'Two Sum', difficulty: 'Easy', topic: 'arrays', acceptance: '51.8%' },
          { id: 2, title: 'Longest Substring Without Repeating Characters', difficulty: 'Medium', topic: 'strings', acceptance: '34.8%' },
          { id: 3, title: 'Median of Two Sorted Arrays', difficulty: 'Hard', topic: 'binary-search', acceptance: '38.2%' },
          { id: 4, title: 'Trapping Rain Water', difficulty: 'Hard', topic: 'arrays', acceptance: '60.2%' },
          { id: 5, title: 'Word Search II', difficulty: 'Hard', topic: 'recursion-backtracking', acceptance: '36.5%' },
        ];
      }
      setCompanyQuestions(qList);
    } catch (err) {
      console.error('Error fetching company questions:', err);
    } finally {
      setLoading(false);
    }
  };

  const filteredCompanies = COMPANIES.filter((c) =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    c.focus.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-[#1a1a1a] text-[#eff2f6] flex flex-col font-sans select-none transition-colors">
      <Navbar />

      <main className="flex-1 max-w-[1300px] w-full mx-auto px-4 md:px-8 py-8 space-y-8">
        {/* Header */}
        <div className="border-b border-[#383838] pb-6 space-y-2">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#FFA116]/10 border border-[#FFA116]/30 text-[#FFA116] text-[11px] font-bold uppercase tracking-wider">
            <BsBriefcase /> Company-Specific Preparation
          </div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight">
            Target Top Tech Companies
          </h1>
          <p className="text-[#9ea3ae] text-xs md:text-sm max-w-2xl leading-relaxed">
            Practice questions asked in technical interviews at Google, Amazon, Microsoft, Meta, and more. Filtered and categorized for high-yield preparation.
          </p>
        </div>

        {/* Search */}
        <div className="max-w-md relative">
          <BsSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#808080]" size={14} />
          <input
            type="text"
            placeholder="Search company or interview focus..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-[#262626] border border-[#3e3e3e] focus:border-[#FFA116] focus:outline-none rounded-lg pl-9 pr-4 py-2 text-xs text-white placeholder-[#808080] transition"
          />
        </div>

        {/* Company Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filteredCompanies.map((comp) => {
            const isSelected = selectedCompany?.id === comp.id;
            return (
              <div
                key={comp.id}
                onClick={() => setSelectedCompany(comp)}
                className={`p-5 rounded-xl border transition-all cursor-pointer relative flex flex-col justify-between group ${
                  isSelected
                    ? 'bg-[#2a261f] border-[#FFA116] shadow-lg'
                    : 'bg-[#262626] border-[#383838] hover:border-[#4e4e4e] hover:shadow-md'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-3xl">{comp.icon}</span>
                    <span className="text-[11px] font-mono text-[#FFA116] bg-[#FFA116]/10 px-2 py-0.5 rounded-full">
                      {comp.count}+ Questions
                    </span>
                  </div>

                  <h3 className="text-base font-bold text-white group-hover:text-[#FFA116] transition">
                    {comp.name}
                  </h3>
                  <p className="text-xs text-[#9ea3ae] mt-1.5 line-clamp-2 leading-relaxed">
                    {comp.focus}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-[#333333] flex items-center justify-between text-xs">
                  <span className="text-[#808080]">Explore Set</span>
                  <span className="text-[#FFA116] font-semibold flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                    View <BsArrowRight size={13} />
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Selected Company Questions Drawer/Section */}
        {selectedCompany && (
          <div className="bg-[#262626] border border-[#383838] rounded-xl p-6 shadow-xl space-y-4 animate-in fade-in duration-150">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-[#383838] pb-4">
              <div>
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <span>{selectedCompany.icon}</span>
                  {selectedCompany.name} Technical Interview Questions
                </h3>
                <p className="text-xs text-[#9ea3ae] mt-0.5">
                  Frequently encountered in on-site rounds and online assessments.
                </p>
              </div>

              <button
                onClick={() => navigate(`/ai-interview?company=${selectedCompany.id}`)}
                className="px-4 py-2 bg-[#FFA116] hover:bg-[#e28a00] text-[#1a1a1a] text-xs font-bold rounded-lg transition flex items-center gap-1.5 cursor-pointer shadow"
              >
                Launch {selectedCompany.name} AI Mock Interview <BsArrowRight size={13} />
              </button>
            </div>

            {loading ? (
              <div className="py-8 text-center text-xs text-[#808080] animate-pulse">
                Loading questions for {selectedCompany.name}...
              </div>
            ) : companyQuestions.length > 0 ? (
              <div className="divide-y divide-[#333333]">
                {companyQuestions.map((q, idx) => (
                  <div
                    key={q.id || idx}
                    onClick={() => navigate(`/practice?q=${q.id || q._id}`)}
                    className="py-3 px-2 flex items-center justify-between gap-4 hover:bg-[#2e2e2e] rounded-lg transition cursor-pointer text-xs"
                  >
                    <div className="flex items-center gap-3">
                      <span className="font-mono text-[#7d828a]">{idx + 1}.</span>
                      <span className="font-semibold text-white hover:text-[#FFA116] transition">
                        {q.title}
                      </span>
                      <span className="text-[11px] text-[#808080] capitalize">
                        ({q.topic ? q.topic.replace(/-/g, ' ') : 'General'})
                      </span>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                        q.difficulty === 'Easy'
                          ? 'text-[#10b981] bg-[#10b981]/10'
                          : q.difficulty === 'Medium'
                          ? 'text-[#f59e0b] bg-[#f59e0b]/10'
                          : 'text-[#ef4444] bg-[#ef4444]/10'
                      }`}>
                        {q.difficulty}
                      </span>
                      <button className="px-3 py-1 bg-[#333333] hover:bg-[#FFA116] hover:text-[#1a1a1a] text-white rounded text-xs font-medium transition cursor-pointer">
                        Solve
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-[#808080] text-center py-6">
                No specific questions found for this company. Check back soon!
              </p>
            )}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
