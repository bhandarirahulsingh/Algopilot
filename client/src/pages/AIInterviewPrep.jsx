import React, { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import axios from 'axios';
import { ServerUrl } from '../App';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  BsRobot, BsPlayFill, BsBuildings, BsBriefcase, BsCheckCircleFill,
  BsStarFill, BsArrowRight, BsChatSquareTextFill,
  BsShieldCheck, BsJournalCheck, BsLightningFill
} from 'react-icons/bs';

const COMPANIES = [
  { id: 'google', name: 'Google', icon: '🌐', focus: 'DSA, Advanced Algorithms, System Design' },
  { id: 'amazon', name: 'Amazon', icon: '📦', focus: 'Leadership Principles, DSA, Scalability' },
  { id: 'microsoft', name: 'Microsoft', icon: '🪟', focus: 'DSA, OOPs, Low-Level & High-Level Design' },
  { id: 'meta', name: 'Meta', icon: '♾️', focus: 'Fast DSA Problem-Solving, Frontend & Systems' },
  { id: 'adobe', name: 'Adobe', icon: '🎨', focus: 'Data Structures, Core Computer Science' },
  { id: 'flipkart', name: 'Flipkart', icon: '🛒', focus: 'Machine Coding, DSA, Backend Systems' },
  { id: 'infosys', name: 'Infosys', icon: '🏢', focus: 'Core CS, DBMS, OOPs, Problem Solving' },
  { id: 'tcs', name: 'TCS', icon: '💼', focus: 'Aptitude, Programming Basics, DBMS, OS' },
  { id: 'wipro', name: 'Wipro', icon: '🌐', focus: 'Technical Fundamentals, Java/C++, Coding' },
  { id: 'accenture', name: 'Accenture', icon: '🚀', focus: 'Critical Thinking, Coding, Full-Stack' },
];

const ROLES = [
  'Software Development Engineer',
  'Frontend Developer',
  'Backend Developer',
  'Full Stack Developer',
  'Data Analyst',
];

const CATEGORIES = [
  { id: 'DSA Interview', name: '1. DSA Interview', icon: '🔢', desc: 'Algorithms, Data Structures, Complexity Analysis' },
  { id: 'Technical Interview', name: '2. Technical Interview', icon: '💻', desc: 'Frameworks, Language Internals, Project Architecture' },
  { id: 'HR Interview', name: '3. HR Interview', icon: '🤝', desc: 'Behavioral, Conflict Resolution, Company Values' },
  { id: 'OOPs Interview', name: '4. OOPs Interview', icon: '📦', desc: 'Encapsulation, Polymorphism, Inheritance, SOLID' },
  { id: 'DBMS Interview', name: '5. DBMS Interview', icon: '🗄️', desc: 'SQL, Normalization, ACID, Indexing, Transactions' },
  { id: 'Operating Systems Interview', name: '6. Operating Systems', icon: '⚙️', desc: 'Processes, Threads, Memory Management, Deadlocks' },
  { id: 'Computer Networks Interview', name: '7. Computer Networks', icon: '🌐', desc: 'TCP/IP, OSI Layers, DNS, HTTP/HTTPS, WebSockets' },
  { id: 'System Design Interview', name: '8. System Design', icon: '📐', desc: 'Distributed Systems, Caching, Load Balancing, CDN' },
];

export default function AIInterviewPrep() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [selectedCompany, setSelectedCompany] = useState(searchParams.get('company') || 'google');
  const [selectedRole, setSelectedRole] = useState('Software Development Engineer');
  const [selectedCategory, setSelectedCategory] = useState('DSA Interview');
  const [selectedExp, setSelectedExp] = useState('0-2 Years');

  const [curatedQuestions, setCuratedQuestions] = useState([]);
  const [loadingQuestions, setLoadingQuestions] = useState(false);
  const [startingInterview, setStartingInterview] = useState(false);

  useEffect(() => {
    fetchCompanyQuestions();
  }, [selectedCompany, selectedCategory]);

  const fetchCompanyQuestions = async () => {
    try {
      setLoadingQuestions(true);
      const res = await axios.get(
        `${ServerUrl}/api/interview/company-prep?company=${selectedCompany}&category=${encodeURIComponent(selectedCategory)}`,
        { withCredentials: true }
      );
      setCuratedQuestions(res.data.questions || []);
    } catch (err) {
      console.error("Error fetching company questions:", err);
    } finally {
      setLoadingQuestions(false);
    }
  };

  const handleStartMockInterview = async () => {
    try {
      setStartingInterview(true);
      const res = await axios.post(
        `${ServerUrl}/api/interview/generate-questions`,
        {
          company: selectedCompany,
          category: selectedCategory,
          role: selectedRole,
          experience: selectedExp,
          mode: selectedCategory.includes('HR') ? 'HR' : 'Technical',
        },
        { withCredentials: true }
      );

      navigate(`/interview`);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to start interview. Check credits.');
    } finally {
      setStartingInterview(false);
    }
  };

  const currentCompanyMeta = COMPANIES.find((c) => c.id === selectedCompany) || COMPANIES[0];

  return (
    <div className="min-h-screen bg-[#1a1a1a] text-[#eff2f6] flex flex-col font-sans select-none">
      <Navbar />

      <main className="flex-1 max-w-[1300px] w-full mx-auto px-4 md:px-8 py-8 space-y-6">
        {/* Header */}
        <div className="border-b border-[#2e2e2e] pb-6 space-y-2">
          <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full bg-[#FFA116]/10 border border-[#FFA116]/30 text-[#FFA116] text-[11px] font-bold uppercase tracking-wider">
            <BsRobot /> AlgoPilot Technical Assessment Simulation
          </div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight">
            Company-Specific AI Mock Interviews
          </h1>
          <p className="text-[#9ea3ae] text-xs md:text-sm max-w-3xl leading-relaxed">
            Practice one-on-one technical mock interviews tailored to top tech companies. Simulated follow-ups, algorithmic deep-dives, and detailed evaluation rubrics.
          </p>
        </div>

        {/* ── STEP 1: COMPANY SELECTION ── */}
        <div className="space-y-3">
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <BsBuildings className="text-[#FFA116]" /> 1. Select Target Company
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
            {COMPANIES.map((c) => (
              <button
                key={c.id}
                onClick={() => setSelectedCompany(c.id)}
                className={`p-3.5 rounded-xl border text-left transition cursor-pointer flex flex-col justify-between ${
                  selectedCompany === c.id
                    ? 'bg-[#2a261f] border-[#FFA116] shadow-sm'
                    : 'bg-[#282828] border-[#383838] hover:border-[#4e4e4e]'
                }`}
              >
                <div className="text-2xl mb-1.5">{c.icon}</div>
                <div className="font-bold text-sm text-white">{c.name}</div>
                <div className="text-[11px] text-[#9ea3ae] mt-1 line-clamp-2">{c.focus}</div>
              </button>
            ))}
          </div>
        </div>

        {/* ── STEP 2: ROLE & EXPERIENCE ── */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 bg-[#282828] border border-[#3e3e3e] rounded-xl p-5 shadow-sm">
          <div className="space-y-2.5">
            <label className="block text-xs font-bold uppercase tracking-wider text-[#9ea3ae]">
              2. Target Job Role
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {ROLES.map((role) => (
                <button
                  key={role}
                  onClick={() => setSelectedRole(role)}
                  className={`px-3 py-2 rounded-lg border text-xs font-semibold text-left transition cursor-pointer ${
                    selectedRole === role
                      ? 'bg-[#FFA116]/10 border-[#FFA116] text-[#FFA116]'
                      : 'bg-[#1e1e1e] border-[#383838] text-[#9ea3ae] hover:text-[#eff2f6]'
                  }`}
                >
                  {role}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2.5">
            <label className="block text-xs font-bold uppercase tracking-wider text-[#9ea3ae]">
              Target Experience Level
            </label>
            <div className="grid grid-cols-3 gap-2">
              {['Fresher', '0-2 Years', '2-5 Years'].map((exp) => (
                <button
                  key={exp}
                  onClick={() => setSelectedExp(exp)}
                  className={`px-3 py-2 rounded-lg border text-xs font-semibold text-center transition cursor-pointer ${
                    selectedExp === exp
                      ? 'bg-[#FFA116]/10 border-[#FFA116] text-[#FFA116]'
                      : 'bg-[#1e1e1e] border-[#383838] text-[#9ea3ae] hover:text-[#eff2f6]'
                  }`}
                >
                  {exp}
                </button>
              ))}
            </div>

            <div className="p-3 rounded-lg bg-[#1e1e1e] border border-[#383838] text-xs text-[#9ea3ae] space-y-1 mt-3">
              <span className="font-semibold text-white block">Company Focus Areas:</span>
              <p>{currentCompanyMeta.name}: {currentCompanyMeta.focus}</p>
            </div>
          </div>
        </div>

        {/* ── STEP 3: INTERVIEW CATEGORY SELECTION ── */}
        <div className="space-y-3">
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <BsJournalCheck className="text-[#FFA116]" /> 3. Select Interview Category / Round
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
            {CATEGORIES.map((cat) => (
              <div
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`p-4 rounded-xl border transition-all cursor-pointer flex flex-col justify-between ${
                  selectedCategory === cat.id
                    ? 'bg-[#2a261f] border-[#FFA116] shadow-sm'
                    : 'bg-[#282828] border-[#383838] hover:border-[#4e4e4e]'
                }`}
              >
                <div>
                  <div className="text-2xl mb-1.5">{cat.icon}</div>
                  <h3 className="font-bold text-xs text-white">{cat.name}</h3>
                  <p className="text-[11px] text-[#9ea3ae] mt-1">{cat.desc}</p>
                </div>
                <div className="mt-3 pt-2 border-t border-[#333] text-[11px] font-semibold text-[#FFA116]">
                  {selectedCategory === cat.id ? '● Selected Round' : 'Select Round'}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ── START LAUNCH BANNER ── */}
        <div className="bg-[#282828] border border-[#3e3e3e] rounded-xl p-5 flex flex-col md:flex-row items-center justify-between gap-6 shadow-sm">
          <div className="space-y-1 text-center md:text-left">
            <h3 className="text-lg font-bold text-white">
              Launch {currentCompanyMeta.name} {selectedCategory} Round
            </h3>
            <p className="text-[#9ea3ae] text-xs">
              Role: <strong className="text-white">{selectedRole}</strong> ({selectedExp}) • Real-time AI Voice & Text Simulation
            </p>
          </div>

          <button
            onClick={handleStartMockInterview}
            disabled={startingInterview}
            className="px-6 py-3 bg-[#FFA116] hover:bg-[#e28a00] text-[#1a1a1a] font-bold rounded-lg text-sm shadow-md flex items-center gap-2 transition cursor-pointer disabled:opacity-50 shrink-0"
          >
            {startingInterview ? 'Initializing AI Session...' : (
              <>
                <BsPlayFill size={20} /> Start Mock Interview
              </>
            )}
          </button>
        </div>

        {/* ── CURATED QUESTION BANK FOR THIS COMPANY & CATEGORY ── */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <BsChatSquareTextFill className="text-[#FFA116]" /> Curated Interview Questions: {currentCompanyMeta.name}
            </h3>
            <span className="text-[11px] text-[#7d828a]">Frequently asked in real rounds</span>
          </div>

          {curatedQuestions.length > 0 ? (
            <div className="space-y-2.5">
              {curatedQuestions.map((q, idx) => (
                <div
                  key={idx}
                  className="bg-[#282828] border border-[#383838] rounded-xl p-4 space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold text-[#FFA116]">
                      Question {idx + 1} • {q.difficulty}
                    </span>
                    <span className="text-[10px] text-[#7d828a] uppercase font-mono">{q.company}</span>
                  </div>

                  <h4 className="text-sm font-bold text-[#eff2f6]">{q.question}</h4>

                  {q.sample_answer && (
                    <div className="p-2.5 rounded-lg bg-[#1e1e1e] border border-[#333333] text-xs text-[#9ea3ae] space-y-0.5">
                      <span className="font-semibold text-[#00b8a3] block text-[11px]">Recommended Approach:</span>
                      <p className="text-[11px]">{q.sample_answer}</p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-[#282828] border border-[#383838] rounded-xl p-6 text-center text-[#7d828a] text-xs">
              Click "Start Mock Interview" to begin your interactive adaptive round with live generated company questions!
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
