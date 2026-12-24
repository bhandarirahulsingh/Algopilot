import React, { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import axios from 'axios';
import { ServerUrl } from '../App';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import {
  BsShieldLock, BsPeopleFill, BsBookFill, BsCodeSlash,
  BsPlusCircleFill, BsTrashFill, BsPencilSquare, BsArrowRight,
  BsBarChartLineFill, BsBuilding, BsCheckCircleFill
} from 'react-icons/bs';

export default function AdminPanel() {
  const { userData } = useSelector((state) => state.user);
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('overview'); // 'overview' | 'topics' | 'questions' | 'users' | 'interview-questions'
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  // Entities
  const [users, setUsers] = useState([]);
  const [topics, setTopics] = useState([]);
  const [questions, setQuestions] = useState([]);
  const [interviewQuestions, setInterviewQuestions] = useState([]);

  // Modals / forms
  const [showAddTopic, setShowAddTopic] = useState(false);
  const [topicForm, setTopicForm] = useState({ name: '', slug: '', icon: '📁', description: '', sort_order: 1 });

  const [showAddQuestion, setShowAddQuestion] = useState(false);
  const [questionForm, setQuestionForm] = useState({
    title: '',
    difficulty: 'Easy',
    topic: 'arrays',
    company: 'google',
    description: '',
    constraints: '',
    hints: '',
    sort_order: 1,
    testCases: [{ input: '', expectedOutput: '', isHidden: false }],
  });

  useEffect(() => {
    loadAdminData();
  }, [activeTab]);

  const loadAdminData = async () => {
    try {
      setLoading(true);
      const statsRes = await axios.get(`${ServerUrl}/api/admin/stats`, { withCredentials: true });
      setStats(statsRes.data);

      if (activeTab === 'users') {
        const uRes = await axios.get(`${ServerUrl}/api/admin/users`, { withCredentials: true });
        setUsers(uRes.data || []);
      } else if (activeTab === 'topics') {
        const tRes = await axios.get(`${ServerUrl}/api/roadmap/topics`);
        setTopics(tRes.data || []);
      } else if (activeTab === 'questions') {
        const qRes = await axios.get(`${ServerUrl}/api/admin/questions`, { withCredentials: true });
        setQuestions(qRes.data || []);
      } else if (activeTab === 'interview-questions') {
        const iRes = await axios.get(`${ServerUrl}/api/admin/interview-questions`, { withCredentials: true });
        setInterviewQuestions(iRes.data || []);
      }
    } catch (err) {
      console.error("Admin data error:", err);
    } finally {
      setLoading(false);
    }
  };

  // User role toggle
  const handleToggleRole = async (userId, currentRole) => {
    const newRole = currentRole === 'admin' ? 'user' : 'admin';
    try {
      await axios.put(`${ServerUrl}/api/admin/users/${userId}/role`, { role: newRole }, { withCredentials: true });
      loadAdminData();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update role');
    }
  };

  const handleDeleteUser = async (userId) => {
    if (!window.confirm("Are you sure you want to delete this user?")) return;
    try {
      await axios.delete(`${ServerUrl}/api/admin/users/${userId}`, { withCredentials: true });
      loadAdminData();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete user');
    }
  };

  // Topic Add/Delete
  const handleSaveTopic = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${ServerUrl}/api/admin/topics`, topicForm, { withCredentials: true });
      setShowAddTopic(false);
      setTopicForm({ name: '', slug: '', icon: '📁', description: '', sort_order: 1 });
      loadAdminData();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to save topic');
    }
  };

  const handleDeleteTopic = async (id) => {
    if (!window.confirm("Delete this DSA topic?")) return;
    try {
      await axios.delete(`${ServerUrl}/api/admin/topics/${id}`, { withCredentials: true });
      loadAdminData();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete topic');
    }
  };

  // Question Add/Delete
  const handleAddTestCaseRow = () => {
    setQuestionForm({
      ...questionForm,
      testCases: [...questionForm.testCases, { input: '', expectedOutput: '', isHidden: false }],
    });
  };

  const handleSaveQuestion = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${ServerUrl}/api/admin/questions`, questionForm, { withCredentials: true });
      setShowAddQuestion(false);
      loadAdminData();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to create question');
    }
  };

  const handleDeleteQuestion = async (id) => {
    if (!window.confirm("Delete this question?")) return;
    try {
      await axios.delete(`${ServerUrl}/api/admin/questions/${id}`, { withCredentials: true });
      loadAdminData();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete question');
    }
  };

  // If user is not admin
  if (userData && userData.role !== 'admin') {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans">
        <Navbar />
        <div className="flex-1 flex items-center justify-center p-8">
          <div className="max-w-md w-full bg-slate-900 border border-slate-800 rounded-3xl p-8 text-center space-y-4">
            <BsShieldLock size={48} className="text-red-400 mx-auto" />
            <h2 className="text-2xl font-bold text-white">Access Denied</h2>
            <p className="text-sm text-slate-400">
              You must have Administrator privileges to view this control panel.
            </p>
            <button
              onClick={() => navigate('/dashboard')}
              className="px-6 py-2.5 bg-emerald-500 text-slate-950 font-bold rounded-xl text-sm"
            >
              Back to Dashboard
            </button>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans">
      <Navbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 md:px-8 py-8 space-y-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-slate-800 pb-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-500/15 border border-purple-500/30 text-purple-400 text-xs font-bold uppercase tracking-wider mb-2">
              <BsShieldLock /> Administrator Control Center
            </div>
            <h1 className="text-3xl md:text-4xl font-black text-white tracking-tight">
              Platform Administration
            </h1>
            <p className="text-slate-400 text-sm mt-1">
              Curate DSA topics, control question sequence and test cases, manage user roles, and monitor system metrics.
            </p>
          </div>

          <div className="flex flex-wrap gap-2 bg-slate-900 border border-slate-800 p-1.5 rounded-2xl">
            {[
              { id: 'overview', label: 'Overview' },
              { id: 'topics', label: 'DSA Topics' },
              { id: 'questions', label: 'Coding Questions' },
              { id: 'interview-questions', label: 'Company Bank' },
              { id: 'users', label: 'Users' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-2 text-xs font-bold rounded-xl transition ${
                  activeTab === tab.id
                    ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* ── TAB 1: OVERVIEW METRICS ── */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
              <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800">
                <span className="text-xs text-slate-400 font-bold uppercase">Total Users</span>
                <div className="text-2xl font-black text-white mt-1">{stats?.totalUsers ?? 0}</div>
              </div>
              <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800">
                <span className="text-xs text-slate-400 font-bold uppercase">DSA Topics</span>
                <div className="text-2xl font-black text-emerald-400 mt-1">{stats?.totalTopics ?? 0}</div>
              </div>
              <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800">
                <span className="text-xs text-slate-400 font-bold uppercase">DSA Questions</span>
                <div className="text-2xl font-black text-blue-400 mt-1">{stats?.totalQuestions ?? 0}</div>
              </div>
              <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800">
                <span className="text-xs text-slate-400 font-bold uppercase">Submissions</span>
                <div className="text-2xl font-black text-purple-400 mt-1">{stats?.totalSubmissions ?? 0}</div>
              </div>
              <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800">
                <span className="text-xs text-slate-400 font-bold uppercase">Accepted</span>
                <div className="text-2xl font-black text-teal-400 mt-1">{stats?.acceptedSubmissions ?? 0}</div>
              </div>
              <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800">
                <span className="text-xs text-slate-400 font-bold uppercase">AI Interviews</span>
                <div className="text-2xl font-black text-yellow-400 mt-1">{stats?.totalInterviews ?? 0}</div>
              </div>
            </div>

            <div className="p-6 rounded-3xl bg-slate-900/80 border border-slate-800 space-y-3">
              <h3 className="font-bold text-lg text-white">Database Status: MySQL (Relational)</h3>
              <p className="text-sm text-slate-400 leading-relaxed">
                Platform is running on normalized MySQL database with primary keys, foreign key constraints (ON DELETE CASCADE), and indexes. All question unlocks and submissions are permanently stored.
              </p>
            </div>
          </div>
        )}

        {/* ── TAB 2: DSA TOPICS ── */}
        {activeTab === 'topics' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-bold text-white">Manage DSA Topics ({topics.length})</h3>
              <button
                onClick={() => setShowAddTopic(true)}
                className="px-4 py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-xl text-xs flex items-center gap-1.5 transition"
              >
                <BsPlusCircleFill /> Add New Topic
              </button>
            </div>

            {/* Topics Table */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-950 text-slate-400 uppercase font-bold border-b border-slate-800">
                  <tr>
                    <th className="p-4">Sort #</th>
                    <th className="p-4">Icon</th>
                    <th className="p-4">Topic Name</th>
                    <th className="p-4">Slug</th>
                    <th className="p-4">Questions</th>
                    <th className="p-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80">
                  {topics.map((t) => (
                    <tr key={t.id} className="hover:bg-slate-800/40">
                      <td className="p-4 font-mono">{t.sort_order}</td>
                      <td className="p-4 text-lg">{t.icon}</td>
                      <td className="p-4 font-bold text-slate-200">{t.name}</td>
                      <td className="p-4 font-mono text-slate-400">{t.slug}</td>
                      <td className="p-4 text-emerald-400 font-bold">{t.questionCount || 0}</td>
                      <td className="p-4 text-right">
                        <button
                          onClick={() => handleDeleteTopic(t.id)}
                          className="text-red-400 hover:text-red-300 p-1"
                        >
                          <BsTrashFill />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Modal: Add Topic */}
            {showAddTopic && (
              <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
                <div className="bg-slate-900 border border-slate-800 max-w-md w-full p-6 rounded-3xl space-y-4">
                  <h3 className="font-bold text-lg text-white">Add DSA Topic</h3>
                  <form onSubmit={handleSaveTopic} className="space-y-3">
                    <div>
                      <label className="text-xs text-slate-400 block mb-1">Name</label>
                      <input
                        type="text"
                        required
                        value={topicForm.name}
                        onChange={(e) => setTopicForm({ ...topicForm, name: e.target.value })}
                        className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white"
                      />
                    </div>
                    <div>
                      <label className="text-xs text-slate-400 block mb-1">Slug (unique)</label>
                      <input
                        type="text"
                        required
                        value={topicForm.slug}
                        onChange={(e) => setTopicForm({ ...topicForm, slug: e.target.value })}
                        className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-xs text-slate-400 block mb-1">Icon</label>
                        <input
                          type="text"
                          value={topicForm.icon}
                          onChange={(e) => setTopicForm({ ...topicForm, icon: e.target.value })}
                          className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white"
                        />
                      </div>
                      <div>
                        <label className="text-xs text-slate-400 block mb-1">Sequence Order</label>
                        <input
                          type="number"
                          value={topicForm.sort_order}
                          onChange={(e) => setTopicForm({ ...topicForm, sort_order: Number(e.target.value) })}
                          className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="text-xs text-slate-400 block mb-1">Description</label>
                      <textarea
                        value={topicForm.description}
                        onChange={(e) => setTopicForm({ ...topicForm, description: e.target.value })}
                        className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white h-20"
                      />
                    </div>
                    <div className="flex justify-end gap-2 pt-2">
                      <button
                        type="button"
                        onClick={() => setShowAddTopic(false)}
                        className="px-4 py-2 bg-slate-800 rounded-xl text-xs font-semibold"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="px-4 py-2 bg-emerald-500 text-slate-950 font-bold rounded-xl text-xs"
                      >
                        Save Topic
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ── TAB 3: CODING QUESTIONS ── */}
        {activeTab === 'questions' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-bold text-white">Coding Questions Bank ({questions.length})</h3>
              <button
                onClick={() => setShowAddQuestion(true)}
                className="px-4 py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-xl text-xs flex items-center gap-1.5 transition"
              >
                <BsPlusCircleFill /> Add Coding Question
              </button>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-950 text-slate-400 uppercase font-bold border-b border-slate-800">
                  <tr>
                    <th className="p-4">Seq #</th>
                    <th className="p-4">Title</th>
                    <th className="p-4">Topic</th>
                    <th className="p-4">Difficulty</th>
                    <th className="p-4">Test Cases</th>
                    <th className="p-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80">
                  {questions.map((q) => (
                    <tr key={q.id} className="hover:bg-slate-800/40">
                      <td className="p-4 font-mono">{q.sort_order}</td>
                      <td className="p-4 font-bold text-slate-200">{q.title}</td>
                      <td className="p-4 font-mono text-slate-400 capitalize">{q.topic}</td>
                      <td className="p-4">
                        <span className={`px-2 py-0.5 rounded font-bold uppercase ${
                          q.difficulty === 'Easy' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-yellow-500/20 text-yellow-400'
                        }`}>
                          {q.difficulty}
                        </span>
                      </td>
                      <td className="p-4 text-slate-400">{q.testCases?.length || 0} Cases</td>
                      <td className="p-4 text-right">
                        <button
                          onClick={() => handleDeleteQuestion(q.id)}
                          className="text-red-400 hover:text-red-300 p-1"
                        >
                          <BsTrashFill />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Modal: Add Question */}
            {showAddQuestion && (
              <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 overflow-y-auto">
                <div className="bg-slate-900 border border-slate-800 max-w-2xl w-full p-6 rounded-3xl space-y-4 max-h-[90vh] overflow-y-auto">
                  <h3 className="font-bold text-lg text-white">Add New Coding Question</h3>
                  <form onSubmit={handleSaveQuestion} className="space-y-3">
                    <div>
                      <label className="text-xs text-slate-400 block mb-1">Title</label>
                      <input
                        type="text"
                        required
                        value={questionForm.title}
                        onChange={(e) => setQuestionForm({ ...questionForm, title: e.target.value })}
                        className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white"
                      />
                    </div>
                    <div className="grid grid-cols-3 gap-3">
                      <div>
                        <label className="text-xs text-slate-400 block mb-1">Difficulty</label>
                        <select
                          value={questionForm.difficulty}
                          onChange={(e) => setQuestionForm({ ...questionForm, difficulty: e.target.value })}
                          className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white"
                        >
                          <option value="Beginner">Beginner</option>
                          <option value="Easy">Easy</option>
                          <option value="Medium">Medium</option>
                          <option value="Hard">Hard</option>
                        </select>
                      </div>
                      <div>
                        <label className="text-xs text-slate-400 block mb-1">Topic</label>
                        <select
                          value={questionForm.topic}
                          onChange={(e) => setQuestionForm({ ...questionForm, topic: e.target.value })}
                          className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white"
                        >
                          {topics.map((t) => (
                            <option key={t.slug} value={t.slug}>{t.name}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="text-xs text-slate-400 block mb-1">Sequence Order</label>
                        <input
                          type="number"
                          value={questionForm.sort_order}
                          onChange={(e) => setQuestionForm({ ...questionForm, sort_order: Number(e.target.value) })}
                          className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="text-xs text-slate-400 block mb-1">Description</label>
                      <textarea
                        required
                        value={questionForm.description}
                        onChange={(e) => setQuestionForm({ ...questionForm, description: e.target.value })}
                        className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white h-24"
                      />
                    </div>

                    {/* Test Cases */}
                    <div className="space-y-2 pt-2 border-t border-slate-800">
                      <div className="flex items-center justify-between">
                        <label className="text-xs font-bold text-slate-300">Test Cases</label>
                        <button
                          type="button"
                          onClick={handleAddTestCaseRow}
                          className="text-emerald-400 text-xs font-bold"
                        >
                          + Add Test Case
                        </button>
                      </div>
                      {questionForm.testCases.map((tc, idx) => (
                        <div key={idx} className="grid grid-cols-2 gap-2 bg-slate-950 p-2.5 rounded-xl border border-slate-800">
                          <div>
                            <span className="text-[10px] text-slate-500">Input (JSON array):</span>
                            <input
                              type="text"
                              value={tc.input}
                              onChange={(e) => {
                                const newTcs = [...questionForm.testCases];
                                newTcs[idx].input = e.target.value;
                                setQuestionForm({ ...questionForm, testCases: newTcs });
                              }}
                              placeholder="[4]"
                              className="w-full px-2 py-1 bg-slate-900 border border-slate-700 rounded text-xs text-white"
                            />
                          </div>
                          <div>
                            <span className="text-[10px] text-slate-500">Expected Output:</span>
                            <input
                              type="text"
                              value={tc.expectedOutput}
                              onChange={(e) => {
                                const newTcs = [...questionForm.testCases];
                                newTcs[idx].expectedOutput = e.target.value;
                                setQuestionForm({ ...questionForm, testCases: newTcs });
                              }}
                              placeholder='"Even"'
                              className="w-full px-2 py-1 bg-slate-900 border border-slate-700 rounded text-xs text-white"
                            />
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="flex justify-end gap-2 pt-4">
                      <button
                        type="button"
                        onClick={() => setShowAddQuestion(false)}
                        className="px-4 py-2 bg-slate-800 rounded-xl text-xs font-semibold"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="px-5 py-2 bg-emerald-500 text-slate-950 font-bold rounded-xl text-xs"
                      >
                        Save Question
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ── TAB 4: USERS ── */}
        {activeTab === 'users' && (
          <div className="space-y-4">
            <h3 className="text-xl font-bold text-white">Platform Users ({users.length})</h3>
            <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-950 text-slate-400 uppercase font-bold border-b border-slate-800">
                  <tr>
                    <th className="p-4">ID</th>
                    <th className="p-4">Name</th>
                    <th className="p-4">Email</th>
                    <th className="p-4">Role</th>
                    <th className="p-4">Target Role</th>
                    <th className="p-4">Streak</th>
                    <th className="p-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80">
                  {users.map((u) => (
                    <tr key={u.id} className="hover:bg-slate-800/40">
                      <td className="p-4 font-mono">{u.id}</td>
                      <td className="p-4 font-bold text-slate-200">{u.name}</td>
                      <td className="p-4 text-slate-400">{u.email}</td>
                      <td className="p-4">
                        <span className={`px-2 py-0.5 rounded font-bold uppercase ${
                          u.role === 'admin' ? 'bg-purple-500/20 text-purple-400' : 'bg-slate-800 text-slate-400'
                        }`}>
                          {u.role}
                        </span>
                      </td>
                      <td className="p-4 text-slate-400">{u.target_role || 'SDE'}</td>
                      <td className="p-4 font-bold text-emerald-400">{u.streak || 0} Days</td>
                      <td className="p-4 text-right space-x-2">
                        <button
                          onClick={() => handleToggleRole(u.id, u.role)}
                          className="text-xs text-blue-400 hover:underline"
                        >
                          Make {u.role === 'admin' ? 'User' : 'Admin'}
                        </button>
                        <button
                          onClick={() => handleDeleteUser(u.id)}
                          className="text-xs text-red-400 hover:underline"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ── TAB 5: COMPANY QUESTION BANK ── */}
        {activeTab === 'interview-questions' && (
          <div className="space-y-4">
            <h3 className="text-xl font-bold text-white">Company Interview Questions ({interviewQuestions.length})</h3>
            <div className="space-y-3">
              {interviewQuestions.map((iq) => (
                <div key={iq.id} className="p-4 rounded-xl bg-slate-900 border border-slate-800 flex justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-xs">
                      <span className="font-bold text-emerald-400 uppercase">{iq.company}</span>
                      <span>•</span>
                      <span className="text-slate-400">{iq.category}</span>
                      <span>•</span>
                      <span className="text-slate-500">{iq.difficulty}</span>
                    </div>
                    <p className="text-sm font-semibold text-white">{iq.question}</p>
                    {iq.sample_answer && (
                      <p className="text-xs text-slate-400 line-clamp-1">{iq.sample_answer}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
