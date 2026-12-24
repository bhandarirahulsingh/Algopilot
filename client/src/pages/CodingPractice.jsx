import React, { useState, useEffect, useRef } from 'react';
import Editor from '@monaco-editor/react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import axios from 'axios';
import { ServerUrl } from '../App';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useTheme } from '../utils/ThemeContext';
import soundEffects from '../utils/soundEffects';
import {
  BsPlayFill, BsCheckCircleFill, BsLockFill, BsUnlockFill,
  BsClockFill, BsChevronRight, BsTerminal, BsArrowRepeat,
  BsLightbulbFill, BsBookFill, BsArrowRight, BsCodeSlash,
  BsFileEarmarkText, BsArrowCounterclockwise, BsFolderCheck,
  BsCheck2Circle, BsXCircleFill, BsExclamationTriangleFill,
  BsLightningChargeFill, BsCheckSquare
} from 'react-icons/bs';

const LANG_META = {
  javascript: { name: 'JavaScript', monaco: 'javascript' },
  python:     { name: 'Python3',    monaco: 'python'     },
  java:       { name: 'Java',       monaco: 'java'       },
  cpp:        { name: 'C++',        monaco: 'cpp'        },
};

// AlgoPilot Difficulty Pill
function DiffBadge({ diff }) {
  const styles = {
    Beginner: 'text-[#10b981] bg-[#10b981]/10 border border-[#10b981]/20',
    Easy:     'text-[#10b981] bg-[#10b981]/10 border border-[#10b981]/20',
    Medium:   'text-[#f59e0b] bg-[#f59e0b]/10 border border-[#f59e0b]/20',
    Hard:     'text-[#ef4444] bg-[#ef4444]/10 border border-[#ef4444]/20',
  };
  return (
    <span className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full ${styles[diff] || styles.Easy}`}>
      {diff}
    </span>
  );
}

export default function CodingPractice() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { theme } = useTheme();
  const qParam = searchParams.get('q');

  const [questions, setQuestions] = useState([]);
  const [currentQ, setCurrentQ] = useState(null);
  const [isLocked, setIsLocked] = useState(false);
  const [lockedMsg, setLockedMsg] = useState('');
  const [loadingQ, setLoadingQ] = useState(true);

  const [selectedLang, setSelectedLang] = useState('javascript');
  const [code, setCode] = useState('');
  const [activeTab, setActiveTab] = useState('description'); // 'description' | 'hints' | 'solution' | 'submissions'
  const [consoleTab, setConsoleTab] = useState('testcase'); // 'testcase' | 'result'
  const [selectedCaseIdx, setSelectedCaseIdx] = useState(0);

  const [isRunning, setIsRunning] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [results, setResults] = useState(null);
  const [compileError, setCompileError] = useState(null);
  const [rawOutput, setRawOutput] = useState('');
  const [acceptedBanner, setAcceptedBanner] = useState(null);
  const [submissionsHistory, setSubmissionsHistory] = useState([]);
  const [copyBlockNotice, setCopyBlockNotice] = useState('');

  const editorRef = useRef(null);
  const monacoRef = useRef(null);

  const handleEditorDidMount = (editor, monaco) => {
    editorRef.current = editor;
    monacoRef.current = monaco;
  };

  const handleCopyAttempt = (e) => {
    e.preventDefault();
    soundEffects?.playLockedClick?.();
    setCopyBlockNotice('⚠️ Copying problem text, constraints, or examples is disabled for assessment integrity.');
    setTimeout(() => {
      setCopyBlockNotice('');
    }, 4000);
  };

  useEffect(() => {
    fetchQuestions();
  }, []);

  useEffect(() => {
    if (qParam) {
      loadSpecificQuestion(qParam);
    } else if (questions.length > 0 && !currentQ) {
      loadSpecificQuestion(questions[0]._id || questions[0].id);
    }
  }, [qParam, questions]);

  useEffect(() => {
    if (currentQ && !isLocked) {
      const snippet = currentQ.snippets?.[selectedLang] || '';
      const savedKey = `code_${currentQ.id || currentQ._id}_${selectedLang}`;
      const saved = localStorage.getItem(savedKey);

      // If saved code was from the old version that had the complete solution pre-filled, clear it
      if (saved && (
        saved.includes('const map = new Map();') ||
        saved.includes('return n % 2 === 0 ? "Even" : "Odd"') ||
        saved.includes('minPrice = Infinity') ||
        saved.includes('(n * (n + 1)) / 2') ||
        saved.includes('return Math.max(...nums);')
      )) {
        localStorage.removeItem(savedKey);
        setCode(snippet);
      } else if (saved) {
        setCode(saved);
      } else {
        setCode(snippet);
      }
    }
  }, [currentQ, selectedLang, isLocked]);

  const fetchQuestions = async () => {
    try {
      setLoadingQ(true);
      const res = await axios.get(`${ServerUrl}/api/questions`, { withCredentials: true });
      const qs = res.data.questions || [];
      setQuestions(qs);
    } catch (err) {
      console.error("Failed to fetch questions:", err);
    } finally {
      setLoadingQ(false);
    }
  };

  const loadSpecificQuestion = async (qId) => {
    try {
      setIsLocked(false);
      setLockedMsg('');
      setResults(null);
      setRawOutput('');
      setAcceptedBanner(null);
      setSelectedCaseIdx(0);

      const res = await axios.get(`${ServerUrl}/api/questions/${qId}`, { withCredentials: true });
      setCurrentQ(res.data);
      loadSubmissions(qId);
    } catch (err) {
      if (err.response?.status === 403 && err.response?.data?.locked) {
        setIsLocked(true);
        setLockedMsg(err.response.data.message || 'Complete the previous question to unlock this question.');
      } else {
        console.error("Error loading question:", err);
      }
    }
  };

  const loadSubmissions = async (qId) => {
    try {
      const res = await axios.get(`${ServerUrl}/api/questions/${qId}/submissions`, { withCredentials: true });
      setSubmissionsHistory(res.data.submissions || []);
    } catch {}
  };

  const handleCodeChange = (newVal) => {
    setCode(newVal);
    if (compileError) {
      setCompileError(null);
      if (monacoRef.current && editorRef.current) {
        const model = editorRef.current.getModel();
        if (model) monacoRef.current.editor.setModelMarkers(model, 'compiler', []);
      }
    }
    if (currentQ) {
      localStorage.setItem(`code_${currentQ.id || currentQ._id}_${selectedLang}`, newVal);
    }
  };

  const handleResetCode = () => {
    if (currentQ) {
      const snippet = currentQ.snippets?.[selectedLang] || '';
      setCode(snippet);
      setCompileError(null);
      if (monacoRef.current && editorRef.current) {
        const model = editorRef.current.getModel();
        if (model) monacoRef.current.editor.setModelMarkers(model, 'compiler', []);
      }
      localStorage.removeItem(`code_${currentQ.id || currentQ._id}_${selectedLang}`);
    }
  };

  // Run Code (sample test cases)
  const handleRun = async () => {
    if (isRunning || isSubmitting || !currentQ || isLocked) return;
    setIsRunning(true);
    setResults(null);
    setCompileError(null);
    if (monacoRef.current && editorRef.current) {
      const model = editorRef.current.getModel();
      if (model) monacoRef.current.editor.setModelMarkers(model, 'compiler', []);
    }
    setRawOutput('Executing sample test cases in sandbox...');
    setConsoleTab('result');

    try {
      const res = await axios.post(`${ServerUrl}/api/questions/run`, {
        language: selectedLang,
        code,
        questionId: currentQ.id || currentQ._id,
      });

      const { output, error, errorType, errorLine } = res.data;
      if (error || errorType) {
        let errTitle = errorType || 'Compile Error';
        let errMsg = output || 'Error occurred';
        let errL = errorLine;
        if (!errL) {
          const match = errMsg.match(/Line\s+(\d+)/i) || errMsg.match(/line\s+(\d+)/i);
          if (match) errL = parseInt(match[1], 10);
        }
        setCompileError({ title: errTitle, message: errMsg, line: errL });
        setRawOutput('');
        if (monacoRef.current && editorRef.current && errL) {
          const model = editorRef.current.getModel();
          if (model) {
            monacoRef.current.editor.setModelMarkers(model, 'compiler', [
              {
                startLineNumber: errL,
                startColumn: 1,
                endLineNumber: errL,
                endColumn: model.getLineMaxColumn(errL) || 100,
                message: errMsg.split('\n')[0] || 'Compile Error',
                severity: monacoRef.current.MarkerSeverity.Error,
              },
            ]);
            editorRef.current.revealLineInCenter(errL);
          }
        }
        return;
      }

      try {
        const lastLine = output.trim().split('\n').pop();
        const parsed = JSON.parse(lastLine);
        if (parsed.isTestResult) {
          const list = parsed.results;
          const passedCount = list.filter((r) => r.passed).length;
          setResults({ type: 'run', list, passedCount, total: list.length });
          setRawOutput('');
          return;
        }
      } catch {}

      if (output?.includes('error:') || output?.includes('Error') || output?.includes('Exception')) {
        let errL = null;
        const match = output.match(/Line\s+(\d+)/i) || output.match(/line\s+(\d+)/i);
        if (match) errL = parseInt(match[1], 10);
        setCompileError({ title: 'Compile Error', message: output, line: errL });
        if (monacoRef.current && editorRef.current && errL) {
          const model = editorRef.current.getModel();
          if (model) {
            monacoRef.current.editor.setModelMarkers(model, 'compiler', [
              {
                startLineNumber: errL,
                startColumn: 1,
                endLineNumber: errL,
                endColumn: model.getLineMaxColumn(errL) || 100,
                message: output.split('\n')[0] || 'Compile Error',
                severity: monacoRef.current.MarkerSeverity.Error,
              },
            ]);
            editorRef.current.revealLineInCenter(errL);
          }
        }
        return;
      }

      setRawOutput(output || 'No output.');
    } catch (err) {
      setCompileError({ title: 'Runtime Error', message: err.message, line: null });
      setRawOutput('');
    } finally {
      setIsRunning(false);
    }
  };

  // Submit Code (strict backend verification against all test cases + sequential unlock)
  const handleSubmit = async () => {
    if (isRunning || isSubmitting || !currentQ || isLocked) return;
    setIsSubmitting(true);
    setResults(null);
    setCompileError(null);
    if (monacoRef.current && editorRef.current) {
      const model = editorRef.current.getModel();
      if (model) monacoRef.current.editor.setModelMarkers(model, 'compiler', []);
    }
    setAcceptedBanner(null);
    setRawOutput('Evaluating solution against hidden unit tests...');
    setConsoleTab('result');

    try {
      const res = await axios.post(
        `${ServerUrl}/api/questions/submit`,
        {
          language: selectedLang,
          code,
          questionId: currentQ.id || currentQ._id,
        },
        { withCredentials: true }
      );

      const data = res.data;
      if (data.status === 'Accepted') {
        soundEffects.playProblemAccepted();
        setAcceptedBanner({
          message: data.message,
          nextQuestion: data.nextUnlockedQuestion,
        });
        setResults({
          type: 'submit',
          status: 'Accepted',
          list: data.results || [],
          passedCount: data.passedCount,
          total: data.totalCount,
          runtimeMs: data.runtimeMs,
        });
        setRawOutput('');
        loadSubmissions(currentQ.id || currentQ._id);
      } else if (data.error || data.status?.includes('Error')) {
        let errTitle = data.errorType || data.status || 'Compile Error';
        let errMsg = data.output || data.message || 'Compile Error';
        let errL = data.errorLine;
        if (!errL) {
          const match = errMsg.match(/Line\s+(\d+)/i) || errMsg.match(/line\s+(\d+)/i);
          if (match) errL = parseInt(match[1], 10);
        }
        setCompileError({ title: errTitle, message: errMsg, line: errL });
        setRawOutput('');
        if (monacoRef.current && editorRef.current && errL) {
          const model = editorRef.current.getModel();
          if (model) {
            monacoRef.current.editor.setModelMarkers(model, 'compiler', [
              {
                startLineNumber: errL,
                startColumn: 1,
                endLineNumber: errL,
                endColumn: model.getLineMaxColumn(errL) || 100,
                message: errMsg.split('\n')[0] || 'Compile Error',
                severity: monacoRef.current.MarkerSeverity.Error,
              },
            ]);
            editorRef.current.revealLineInCenter(errL);
          }
        }
      } else {
        setResults({
          type: 'submit',
          status: data.status || 'Wrong Answer',
          list: data.results || [],
          passedCount: data.passedCount || 0,
          total: data.totalCount || 0,
          runtimeMs: data.runtimeMs,
        });
        setRawOutput(data.output || data.message || 'Wrong Answer');
      }
    } catch (err) {
      if (err.response?.status === 403 && err.response?.data?.locked) {
        setIsLocked(true);
        setLockedMsg(err.response.data.message);
      } else {
        setCompileError({ title: 'Submission Error', message: err.response?.data?.message || err.message, line: null });
        setRawOutput('');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#1a1a1a] text-[#eff2f6] flex flex-col font-sans transition-colors">
      <Navbar />

      {/* Sub-header: Quick problem switcher & Roadmap link */}
      <div className="bg-[#262626] border-b border-[#383838] px-4 py-2 flex items-center justify-between gap-4 text-xs">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/roadmap')}
            className="flex items-center gap-1.5 text-[#9ea3ae] hover:text-white transition font-medium cursor-pointer"
          >
            <BsFolderCheck className="text-[#FFA116]" /> Roadmap Overview
          </button>
          <span className="text-[#4a4a4a]">|</span>
          <select
            value={currentQ?.id || currentQ?._id || ''}
            onChange={(e) => loadSpecificQuestion(e.target.value)}
            className="bg-[#1e1e1e] border border-[#3e3e3e] rounded-lg px-2.5 py-1 text-xs text-[#eff2f6] focus:outline-none focus:border-[#FFA116] max-w-sm cursor-pointer"
          >
            {questions.map((q, idx) => (
              <option key={q._id || q.id} value={q._id || q.id}>
                {idx + 1}. {q.title} ({q.difficulty})
              </option>
            ))}
          </select>
        </div>

        {currentQ && <DiffBadge diff={currentQ.difficulty} />}
      </div>

      {/* Accepted Celebration Banner with Next Question Unlock Action */}
      {acceptedBanner && (
        <div className="bg-[#10b981]/15 border-b border-[#10b981]/30 px-6 py-3 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs animate-in fade-in duration-200">
          <div className="flex items-center gap-2.5 text-[#10b981] font-bold">
            <BsCheck2Circle size={18} />
            <span>Accepted! All test cases passed. The next challenge in your roadmap is unlocked! 🎉</span>
          </div>
          {acceptedBanner.nextQuestion && (
            <button
              onClick={() => loadSpecificQuestion(acceptedBanner.nextQuestion.id)}
              className="px-4 py-1.5 bg-[#10b981] hover:bg-[#059669] text-[#1a1a1a] font-extrabold rounded-lg flex items-center gap-2 transition cursor-pointer shadow"
            >
              Next Question: {acceptedBanner.nextQuestion.title} <BsArrowRight size={14} />
            </button>
          )}
        </div>
      )}

      {/* ── LOCKED QUESTION NOTIFICATION ── */}
      {isLocked ? (
        <div className="flex-1 flex items-center justify-center p-8 bg-[#1a1a1a]">
          <div className="max-w-md w-full bg-[#262626] border border-[#383838] rounded-2xl p-8 text-center space-y-4 shadow-2xl">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-[#FFA116]/10 border border-[#FFA116]/20 text-[#FFA116] flex items-center justify-center text-2xl">
              <BsLockFill />
            </div>
            <h2 className="text-xl font-bold text-white">Challenge Locked</h2>
            <p className="text-sm text-[#f59e0b] font-medium">
              {lockedMsg || "Complete the previous question to unlock this question."}
            </p>
            <p className="text-xs text-[#9ea3ae] leading-relaxed">
              Under AlgoPilot's strict sequential unlock system, every preceding question must achieve an Accepted submission before subsequent questions become accessible.
            </p>
            <button
              onClick={() => navigate('/roadmap')}
              className="w-full py-2.5 bg-[#FFA116] hover:bg-[#e28a00] text-[#1a1a1a] font-bold rounded-lg text-sm transition cursor-pointer shadow"
            >
              Go to Roadmap & Solve Active Problem
            </button>
          </div>
        </div>
      ) : (
        /* ── SPLIT WORKSPACE ── */
        <div className="flex-1 flex flex-col lg:flex-row p-2 gap-2 overflow-hidden" style={{ height: 'calc(100vh - 90px)' }}>
          {/* ── LEFT PANE: DESCRIPTION & TABS ── */}
          <div className="w-full lg:w-1/2 bg-[#262626] border border-[#383838] rounded-xl flex flex-col overflow-hidden shadow-sm">
            {/* Top Tabs */}
            <div className="flex items-center border-b border-[#383838] px-2 bg-[#222222] text-xs">
              {[
                { id: 'description', label: 'Description', icon: <BsFileEarmarkText /> },
                { id: 'hints', label: 'Hints', icon: <BsLightbulbFill /> },
                { id: 'solution', label: 'Editorial', icon: <BsBookFill /> },
                { id: 'submissions', label: `Submissions (${submissionsHistory.length})`, icon: <BsTerminal /> },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-3.5 py-2.5 flex items-center gap-1.5 font-medium transition border-b-2 cursor-pointer ${
                    activeTab === tab.id
                      ? 'border-[#FFA116] text-white font-semibold'
                      : 'border-transparent text-[#9ea3ae] hover:text-[#eff2f6]'
                  }`}
                >
                  {tab.icon} {tab.label}
                </button>
              ))}
            </div>

            {/* Tab Body with Anti-Copy protection */}
            <div
              onCopy={handleCopyAttempt}
              onContextMenu={(e) => {
                e.preventDefault();
                setCopyBlockNotice('⚠️ Right-click context menu is disabled on problem statements.');
                setTimeout(() => setCopyBlockNotice(''), 4000);
              }}
              onDragStart={(e) => e.preventDefault()}
              style={{ userSelect: 'none', WebkitUserSelect: 'none' }}
              className="flex-1 p-5 overflow-y-auto space-y-5 text-sm leading-relaxed relative"
            >
              {copyBlockNotice && (
                <div className="sticky top-0 z-20 mb-3 p-3 rounded-xl bg-[#2a1717] border border-[#ef4444]/40 text-[#ef4444] text-xs font-semibold flex items-center gap-2 shadow-lg animate-in fade-in">
                  <span>🛡️</span>
                  <span>{copyBlockNotice}</span>
                </div>
              )}
              {activeTab === 'description' && (
                <>
                  <div className="space-y-2">
                    <h1 className="text-xl font-bold text-white tracking-tight">
                      {currentQ?.title}
                    </h1>
                    <div className="flex items-center gap-3">
                      {currentQ && <DiffBadge diff={currentQ.difficulty} />}
                      <span className="text-xs text-[#9ea3ae] capitalize">
                        Topic: <strong className="text-[#eff2f6]">{currentQ?.topic?.replace(/-/g, ' ')}</strong>
                      </span>
                    </div>
                  </div>

                  {/* Problem Description */}
                  <div className="text-[#eff2f6] text-sm whitespace-pre-wrap leading-relaxed">
                    {currentQ?.description}
                  </div>

                  {/* Constraints Box */}
                  {currentQ?.constraints && (
                    <div className="space-y-2 pt-2">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-[#9ea3ae]">Constraints:</h4>
                      <pre className="p-3 rounded-lg bg-[#1e1e1e] border border-[#383838] text-xs text-[#eff2f6] font-mono leading-relaxed">
                        {currentQ.constraints}
                      </pre>
                    </div>
                  )}

                  {/* Sample Test Case Previews */}
                  {currentQ?.testCases && currentQ.testCases.length > 0 && (
                    <div className="space-y-3 pt-2">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-[#9ea3ae]">Examples:</h4>
                      {currentQ.testCases.map((tc, idx) => (
                        <div key={idx} className="p-3 rounded-lg bg-[#1e1e1e] border border-[#383838] space-y-1 font-mono text-xs">
                          <span className="font-bold text-[#FFA116] block">Example {idx + 1}:</span>
                          <div><span className="text-[#9ea3ae]">Input: </span><span className="text-[#eff2f6]">{tc.input}</span></div>
                          <div><span className="text-[#9ea3ae]">Output: </span><span className="text-[#10b981] font-bold">{tc.expectedOutput}</span></div>
                        </div>
                      ))}
                    </div>
                  )}
                </>
              )}

              {activeTab === 'hints' && (
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-[#FFA116] font-bold text-sm">
                    <BsLightbulbFill /> Problem Hints
                  </div>
                  <div className="p-4 rounded-lg bg-[#1e1e1e] border border-[#383838] text-xs text-[#eff2f6] leading-relaxed">
                    {currentQ?.hints || "Analyze the input range and identify whether a hash set, two pointers, or prefix summation optimizes the time complexity."}
                  </div>
                </div>
              )}

              {activeTab === 'solution' && (
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-[#10b981] font-bold text-sm">
                    <BsBookFill /> Official Editorial & Approach
                  </div>
                  <div className="p-4 rounded-lg bg-[#1e1e1e] border border-[#383838] text-xs text-[#eff2f6] whitespace-pre-wrap leading-relaxed">
                    {currentQ?.solution_explanation || "Optimal solution requires O(n) linear scan or logarithmic binary search depending on sorted constraints."}
                  </div>
                </div>
              )}

              {activeTab === 'submissions' && (
                <div className="space-y-3">
                  <h4 className="font-bold text-sm text-white">Submission History</h4>
                  {submissionsHistory.length > 0 ? (
                    submissionsHistory.map((sub) => (
                      <div
                        key={sub.id}
                        className="p-3 rounded-lg bg-[#1e1e1e] border border-[#383838] flex items-center justify-between text-xs"
                      >
                        <div>
                          <span className={`font-bold ${sub.status === 'Accepted' ? 'text-[#10b981]' : 'text-[#ef4444]'}`}>
                            {sub.status === 'Accepted' ? 'Accepted' : sub.status}
                          </span>
                          <span className="text-[#9ea3ae] block text-[11px] mt-0.5">
                            {sub.language} • {new Date(sub.created_at).toLocaleString()}
                          </span>
                        </div>
                        <div className="text-right font-mono">
                          <span className="text-white">{sub.passed_count}/{sub.total_count} Passed</span>
                          {sub.runtime_ms > 0 && <span className="text-[#9ea3ae] block text-[11px]">{sub.runtime_ms} ms</span>}
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="text-xs text-[#9ea3ae]">No submissions recorded yet for this problem.</p>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* ── RIGHT PANE: CODE EDITOR & CONSOLE DRAWER ── */}
          <div className="w-full lg:w-1/2 bg-[#262626] border border-[#383838] rounded-xl flex flex-col overflow-hidden shadow-sm">
            {/* Editor Header: Language selector & Actions */}
            <div className="bg-[#222222] border-b border-[#383838] px-3 py-2 flex items-center justify-between text-xs">
              <div className="flex items-center gap-2">
                <select
                  value={selectedLang}
                  onChange={(e) => setSelectedLang(e.target.value)}
                  className="bg-[#1e1e1e] border border-[#3e3e3e] rounded-lg px-2.5 py-1 text-xs text-[#eff2f6] font-medium focus:outline-none focus:border-[#FFA116] cursor-pointer"
                >
                  <option value="javascript">JavaScript (Node.js)</option>
                  <option value="python">Python3</option>
                  <option value="java">Java</option>
                  <option value="cpp">C++ (GCC 17)</option>
                </select>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={handleResetCode}
                  title="Reset to default starter code template"
                  className="p-1.5 rounded-lg hover:bg-[#333333] text-[#9ea3ae] hover:text-white transition cursor-pointer"
                >
                  <BsArrowCounterclockwise size={13} />
                </button>
              </div>
            </div>

            {/* Monaco Code Editor */}
            <div className="flex-1 min-h-[300px]">
              <Editor
                height="100%"
                language={LANG_META[selectedLang]?.monaco || 'javascript'}
                theme={theme === 'dark' ? 'vs-dark' : 'light'}
                value={code}
                onChange={handleCodeChange}
                onMount={handleEditorDidMount}
                options={{
                  fontSize: 13,
                  fontFamily: "'JetBrains Mono', monospace",
                  minimap: { enabled: false },
                  scrollBeyondLastLine: false,
                  automaticLayout: true,
                  lineNumbers: 'on',
                  glyphMargin: true,
                  renderLineHighlight: 'all',
                  cursorBlinking: 'smooth',
                }}
              />
            </div>

            {/* Bottom Console Drawer */}
            <div className="h-64 border-t border-[#383838] bg-[#222222] flex flex-col">
              {/* Console Tabs */}
              <div className="bg-[#262626] border-b border-[#383838] px-3 flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setConsoleTab('testcase')}
                    className={`py-2 px-3 font-semibold border-b-2 transition cursor-pointer flex items-center gap-1.5 ${
                      consoleTab === 'testcase'
                        ? 'border-[#FFA116] text-white'
                        : 'border-transparent text-[#9ea3ae] hover:text-white'
                    }`}
                  >
                    <BsCheckSquare className={consoleTab === 'testcase' ? 'text-emerald-500' : 'text-[#9ea3ae]'} size={12} />
                    <span>Testcase</span>
                  </button>
                  <button
                    onClick={() => setConsoleTab('result')}
                    className={`py-2 px-3 font-semibold border-b-2 transition cursor-pointer flex items-center gap-1.5 ${
                      consoleTab === 'result'
                        ? 'border-[#FFA116] text-white'
                        : 'border-transparent text-[#9ea3ae] hover:text-white'
                    }`}
                  >
                    <span className={`font-mono font-bold ${consoleTab === 'result' ? 'text-[#FFA116]' : 'text-[#9ea3ae]'}`}>&gt;_</span>
                    <span>Test Result</span>
                  </button>
                </div>

                {/* Run & Submit Action Buttons */}
                <div className="flex items-center gap-2 py-1.5">
                  <button
                    onClick={handleRun}
                    disabled={isRunning || isSubmitting}
                    className="px-3.5 py-1.5 bg-[#333333] hover:bg-[#404040] text-[#eff2f6] text-xs font-semibold rounded-lg transition flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                  >
                    {isRunning ? <BsArrowRepeat className="animate-spin" /> : <BsPlayFill size={15} />} Run
                  </button>
                  <button
                    onClick={handleSubmit}
                    disabled={isRunning || isSubmitting}
                    className="px-4 py-1.5 bg-[#FFA116] hover:bg-[#e28a00] text-[#1a1a1a] text-xs font-bold rounded-lg transition flex items-center gap-1.5 cursor-pointer disabled:opacity-50 shadow"
                  >
                    {isSubmitting ? <BsArrowRepeat className="animate-spin" /> : <BsCheckCircleFill size={13} />} Submit
                  </button>
                </div>
              </div>

              {/* Console Body */}
              <div className="p-4 flex-1 overflow-y-auto font-mono text-xs">
                {consoleTab === 'testcase' && (
                  <div className="space-y-3">
                    {/* Case Tabs */}
                    <div className="flex gap-2 mb-3">
                      {currentQ?.testCases?.map((_, idx) => (
                        <button
                          key={idx}
                          onClick={() => setSelectedCaseIdx(idx)}
                          className={`px-3 py-1 rounded-lg text-xs transition cursor-pointer ${
                            selectedCaseIdx === idx
                              ? 'bg-[#383838] text-white font-bold'
                              : 'bg-[#2a2a2a] text-[#9ea3ae] hover:bg-[#333333]'
                          }`}
                        >
                          Case {idx + 1}
                        </button>
                      ))}
                    </div>

                    {currentQ?.testCases?.[selectedCaseIdx] && (
                      <div className="space-y-2">
                        <div>
                          <span className="text-[#9ea3ae] block mb-1">Input parameter:</span>
                          <div className="p-2.5 rounded-lg bg-[#1a1a1a] border border-[#333333] text-[#eff2f6]">
                            {currentQ.testCases[selectedCaseIdx].input}
                          </div>
                        </div>
                        <div>
                          <span className="text-[#9ea3ae] block mb-1">Expected Output:</span>
                          <div className="p-2.5 rounded-lg bg-[#1a1a1a] border border-[#333333] text-[#10b981] font-bold">
                            {currentQ.testCases[selectedCaseIdx].expectedOutput}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {consoleTab === 'result' && (
                  <div className="space-y-3">
                    {compileError && (
                      <div className="space-y-3">
                        <h3 className="text-xl font-bold text-[#ef4444] tracking-tight">
                          {compileError.title || 'Compile Error'}
                        </h3>
                        <div className="bg-[#2a1717] border border-[#ef4444]/25 rounded-lg p-4 font-mono text-xs text-[#fca5a5] whitespace-pre-wrap leading-relaxed shadow-inner">
                          {compileError.message}
                        </div>
                      </div>
                    )}

                    {!compileError && rawOutput && !results && (
                      <pre className="text-[#eff2f6] whitespace-pre-wrap">{rawOutput}</pre>
                    )}

                    {!compileError && results && (
                      <div className="space-y-3">
                        <div className="flex items-center gap-3">
                          <span className={`text-base font-bold ${
                            results.passedCount === results.total ? 'text-[#10b981]' : 'text-[#ef4444]'
                          }`}>
                            {results.passedCount === results.total ? 'Accepted' : (results.status || 'Wrong Answer')}
                          </span>
                          <span className="text-xs text-[#9ea3ae]">
                            {results.passedCount}/{results.total} test cases passed
                          </span>
                          {results.runtimeMs !== undefined && (
                            <span className="text-xs text-[#9ea3ae]">Runtime: {results.runtimeMs} ms</span>
                          )}
                        </div>

                        {results.list.map((r, i) => (
                          <div
                            key={i}
                            className={`p-2.5 rounded-lg border ${
                              r.passed
                                ? 'bg-[#10b981]/10 border-[#10b981]/30 text-[#10b981]'
                                : 'bg-[#ef4444]/10 border-[#ef4444]/30 text-[#ef4444]'
                            }`}
                          >
                            <span className="font-bold block mb-1">
                              Case {r.index + 1} {r.isHidden ? '(Hidden Testcase)' : ''}: {r.passed ? 'PASSED ✓' : 'FAILED ✗'}
                            </span>
                            {!r.isHidden && (
                              <div className="space-y-0.5 text-[11px] text-[#eff2f6]">
                                <div><span className="text-[#9ea3ae]">Input: </span>{r.input || currentQ?.testCases?.[r.index]?.input || '(empty)'}</div>
                                <div><span className="text-[#9ea3ae]">Output: </span><span className={r.passed ? 'text-[#10b981]' : 'text-[#ef4444]'}>{r.actual || r.error || '(no output)'}</span></div>
                                <div><span className="text-[#9ea3ae]">Expected: </span><span className="text-[#10b981]">{r.expected || currentQ?.testCases?.[r.index]?.expectedOutput || '(empty)'}</span></div>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}
