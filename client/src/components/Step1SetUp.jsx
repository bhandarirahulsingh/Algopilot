import React from 'react'
import { motion } from "motion/react"
import {
    FaUserTie,
    FaBriefcase,
    FaFileUpload,
    FaMicrophoneAlt,
    FaChartLine,
    FaCheckCircle,
    FaLaptopCode,
} from "react-icons/fa";
import { useState } from 'react';
import axios from "axios"
import { ServerUrl } from '../App';
import { useDispatch, useSelector } from 'react-redux';
import { setUserData } from '../redux/userSlice';
import { useNavigate } from 'react-router-dom';

function Step1SetUp({ onStart }) {
    const { userData } = useSelector((state) => state.user)
    const dispatch = useDispatch()
    const [role, setRole] = useState("");
    const [customRole, setCustomRole] = useState("");
    const [experience, setExperience] = useState("");
    const [mode, setMode] = useState("Technical");
    const [resumeFile, setResumeFile] = useState(null);
    const [loading, setLoading] = useState(false);
    const [projects, setProjects] = useState([]);
    const [skills, setSkills] = useState([]);
    const [workExperience, setWorkExperience] = useState([]);
    const [resumeText, setResumeText] = useState("");
    const [analysisDone, setAnalysisDone] = useState(false);
    const [analyzing, setAnalyzing] = useState(false);
    const [uploadError, setUploadError] = useState("");
    const [showCreditPopup, setShowCreditPopup] = useState(false);
    const navigate = useNavigate();

    const handleUploadResume = async () => {
        if (!resumeFile || analyzing) return;
        setAnalyzing(true)

        const formdata = new FormData()
        formdata.append("resume", resumeFile)

        try {
            const result = await axios.post(ServerUrl + "/api/interview/resume", formdata, { withCredentials: true })

            setRole(result.data.role || "");
            setExperience(result.data.experience || "");
            setProjects(result.data.projects || []);
            setSkills(result.data.skills || []);
            setWorkExperience(result.data.workExperience || []);
            setResumeText(result.data.resumeText || "");
            setAnalysisDone(true);
            setAnalyzing(false);

        } catch (error) {
            console.error(error)
            setUploadError(error.response?.data?.message || "Failed to analyze resume. Please try again.");
            setAnalyzing(false);
        }
    }

    const handleStart = async () => {
        setLoading(true)
        const finalRole = role === "Other" ? customRole : role;
        try {
            const result = await axios.post(ServerUrl + "/api/interview/generate-questions", { role: finalRole, experience, mode, resumeText, projects, skills }, { withCredentials: true })
            if (userData) {
                dispatch(setUserData({ ...userData, credits: result.data.creditsLeft }))
            }
            setLoading(false)
            onStart(result.data)

        } catch (error) {
            console.error(error)
            setLoading(false)
            if (error.response?.data?.message?.includes("Not enough credits")) {
                setShowCreditPopup(true);
            }
        }
    }

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
            className='min-h-[calc(100vh-3.25rem)] flex items-center justify-center bg-[#141414] py-8 px-4'>

            <div className='w-full max-w-5xl bg-[#1c1c1c] rounded-2xl shadow-2xl border border-[#333333] grid md:grid-cols-2 overflow-hidden'>

                {/* Left Panel: Info & Features */}
                <motion.div
                    initial={{ x: -40, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    transition={{ duration: 0.5 }}
                    className='relative bg-gradient-to-b from-[#222222] to-[#1a1a1a] p-8 md:p-10 flex flex-col justify-between border-b md:border-b-0 md:border-r border-[#333333]'>

                    <div>
                        <div className="inline-block px-2.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-xs font-bold uppercase tracking-wider mb-3">
                            AI Simulation
                        </div>

                        <h2 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight mb-3">
                            Start Your AI Interview
                        </h2>

                        <p className="text-sm text-gray-400 leading-relaxed mb-8">
                            Practice real-world interview scenarios powered by conversational AI. Improve technical communication, system analysis, and interview confidence.
                        </p>

                        <div className='space-y-3.5'>
                            {[
                                {
                                    icon: <FaUserTie className="text-emerald-400 text-base" />,
                                    text: "Choose Role & Experience",
                                    desc: "Customized technical questions by seniority",
                                },
                                {
                                    icon: <FaMicrophoneAlt className="text-emerald-400 text-base" />,
                                    text: "Smart Voice Interview",
                                    desc: "Conversational audio with AI Avatar follow-ups",
                                },
                                {
                                    icon: <FaChartLine className="text-emerald-400 text-base" />,
                                    text: "Performance Analytics",
                                    desc: "Real-time communication & technical scorecards",
                                },
                            ].map((item, index) => (
                                <motion.div
                                    key={index}
                                    whileHover={{ x: 4 }}
                                    className='flex items-start space-x-3.5 bg-[#262626] border border-[#383838] p-3.5 rounded-xl transition'>
                                    <div className="mt-0.5 w-7 h-7 rounded-lg bg-emerald-500/10 flex items-center justify-center shrink-0">
                                        {item.icon}
                                    </div>
                                    <div>
                                        <h4 className='text-sm font-semibold text-white'>{item.text}</h4>
                                        <p className='text-xs text-gray-400 mt-0.5'>{item.desc}</p>
                                    </div>
                                </motion.div>
                            ))}
                        </div>
                    </div>

                    <div className="mt-8 pt-4 border-t border-[#2e2e2e] text-xs text-gray-500">
                        AlgoPilot • AI-Powered Career Platform
                    </div>
                </motion.div>

                {/* Right Panel: Form Inputs */}
                <motion.div
                    initial={{ x: 40, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    transition={{ duration: 0.5 }}
                    className="p-8 md:p-10 bg-[#1c1c1c] flex flex-col justify-between">

                    <div>
                        <div className="flex items-center justify-between mb-6">
                            <div>
                                <h2 className='text-2xl md:text-3xl font-extrabold text-white tracking-tight'>
                                    Interview SetUp
                                </h2>
                                <p className='text-xs text-gray-400 mt-1'>
                                    Fill in your target role or upload resume to customize questions.
                                </p>
                            </div>
                        </div>

                        <div className='space-y-4'>
                            {/* Role Select */}
                            <div className='relative'>
                                <FaUserTie className='absolute top-3.5 left-3.5 text-gray-400 text-sm pointer-events-none' />
                                <select
                                    className='w-full pl-10 pr-4 py-2.5 border border-[#383838] rounded-xl focus:border-emerald-500 outline-none transition appearance-none bg-[#242424] text-sm font-medium text-white cursor-pointer'
                                    onChange={(e) => setRole(e.target.value)}
                                    value={role}
                                >
                                    <option value="" disabled>Select Job Role</option>
                                    <option value="Frontend Developer">Frontend Developer</option>
                                    <option value="Backend Developer">Backend Developer</option>
                                    <option value="Full Stack Developer">Full Stack Developer</option>
                                    <option value="Software Engineer">Software Engineer</option>
                                    <option value="Data Scientist">Data Scientist</option>
                                    <option value="Machine Learning Engineer">Machine Learning Engineer</option>
                                    <option value="DevOps Engineer">DevOps Engineer</option>
                                    <option value="Product Manager">Product Manager</option>
                                    <option value="UI/UX Designer">UI/UX Designer</option>
                                    <option value="QA Engineer">QA Engineer</option>
                                    <option value="Other">Other</option>
                                    {role && ![
                                        "Frontend Developer", "Backend Developer", "Full Stack Developer", "Software Engineer",
                                        "Data Scientist", "Machine Learning Engineer", "DevOps Engineer", "Product Manager",
                                        "UI/UX Designer", "QA Engineer", "Other"
                                    ].includes(role) && (
                                        <option value={role}>{role}</option>
                                    )}
                                </select>
                            </div>

                            {/* Custom Role Input */}
                            {role === "Other" && (
                                <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} className='relative'>
                                    <FaUserTie className='absolute top-3.5 left-3.5 text-gray-400 text-sm pointer-events-none' />
                                    <input
                                        type='text'
                                        placeholder='Type your custom role'
                                        className='w-full pl-10 pr-4 py-2.5 border border-[#383838] rounded-xl focus:border-emerald-500 outline-none transition bg-[#242424] text-sm font-medium text-white placeholder-gray-500'
                                        onChange={(e) => setCustomRole(e.target.value)}
                                        value={customRole}
                                        autoFocus
                                    />
                                </motion.div>
                            )}

                            {/* Experience Select */}
                            <div className='relative'>
                                <FaBriefcase className='absolute top-3.5 left-3.5 text-gray-400 text-sm pointer-events-none' />
                                <select
                                    className='w-full pl-10 pr-4 py-2.5 border border-[#383838] rounded-xl focus:border-emerald-500 outline-none transition appearance-none bg-[#242424] text-sm font-medium text-white cursor-pointer'
                                    onChange={(e) => setExperience(e.target.value)}
                                    value={experience}
                                >
                                    <option value="" disabled>Select Experience</option>
                                    <option value="0">0 Years (Fresher / College Graduate)</option>
                                    <option value="1">1 Year</option>
                                    <option value="2">2 Years</option>
                                    <option value="3">3 Years</option>
                                    <option value="4">4 Years</option>
                                    <option value="5">5+ Years (Senior)</option>
                                    {experience && !["0", "1", "2", "3", "4", "5"].includes(experience) && (
                                        <option value={experience}>{experience}</option>
                                    )}
                                </select>
                            </div>

                            {/* Mode Select */}
                            <select
                                value={mode}
                                onChange={(e) => setMode(e.target.value)}
                                className='w-full py-2.5 px-3.5 border border-[#383838] rounded-xl focus:border-emerald-500 outline-none transition bg-[#242424] text-sm font-medium text-white cursor-pointer'>
                                <option value="Technical">Technical Interview</option>
                                <option value="HR">HR & Behavioral Interview</option>
                            </select>

                            {/* Resume Upload Box */}
                            {!analysisDone && (
                                <motion.div
                                    whileHover={{ scale: 1.01 }}
                                    onClick={() => document.getElementById("resumeUpload").click()}
                                    className='border-2 border-dashed border-[#383838] rounded-xl p-5 text-center cursor-pointer hover:border-emerald-500/70 hover:bg-emerald-950/10 transition'>

                                    <FaFileUpload className='text-2xl mx-auto text-emerald-400 mb-2' />

                                    <input
                                        type="file"
                                        accept="application/pdf,.doc,.docx,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                                        id="resumeUpload"
                                        className='hidden'
                                        onChange={(e) => {
                                            const file = e.target.files[0];
                                            const allowedTypes = [
                                                'application/pdf',
                                                'application/msword',
                                                'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
                                            ];
                                            if (file && !allowedTypes.includes(file.type) && !file.name.endsWith('.docx') && !file.name.endsWith('.doc')) {
                                                setUploadError('Only PDF or Word documents are allowed.');
                                                e.target.value = '';
                                                return;
                                            }
                                            setUploadError('');
                                            setResumeFile(file);
                                        }}
                                    />

                                    <p className='text-sm text-gray-300 font-medium'>
                                        {resumeFile ? resumeFile.name : "Click to upload resume (Optional)"}
                                    </p>
                                    <p className='text-[11px] text-gray-500 mt-0.5'>
                                        PDF or Word documents up to 5MB
                                    </p>

                                    {resumeFile && (
                                        <button
                                            type="button"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                handleUploadResume()
                                            }}
                                            className='mt-3 bg-[#333333] hover:bg-[#3d3d3d] text-white px-4 py-1.5 rounded-lg text-xs font-semibold transition border border-[#444] cursor-pointer'>
                                            {analyzing ? "Analyzing Resume..." : "Extract Profile from Resume"}
                                        </button>
                                    )}
                                </motion.div>
                            )}

                            {uploadError && (
                                <p className="text-red-400 text-xs font-medium">{uploadError}</p>
                            )}

                            {/* Resume Analysis Result Card */}
                            {analysisDone && (
                                <motion.div
                                    initial={{ opacity: 0, scale: 0.98 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    className='bg-[#242424] border border-[#383838] rounded-xl p-4 space-y-3'>
                                    <div className="flex items-center space-x-2 border-b border-[#333] pb-2">
                                        <FaCheckCircle className="text-emerald-400 text-base" />
                                        <h3 className='text-sm font-bold text-white'>
                                            Resume Parsed Successfully
                                        </h3>
                                    </div>

                                    {skills.length > 0 && (
                                        <div>
                                            <p className='text-xs font-semibold text-gray-400 mb-1.5'>Detected Skills</p>
                                            <div className='flex flex-wrap gap-1.5'>
                                                {skills.slice(0, 8).map((s, i) => (
                                                    <span key={i} className='bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 px-2.5 py-0.5 rounded-full text-xs font-medium'>
                                                        {s}
                                                    </span>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </motion.div>
                            )}
                        </div>
                    </div>

                    {/* Start Button */}
                    <div className="mt-6 pt-4 border-t border-[#2e2e2e]">
                        <button
                            type="button"
                            onClick={handleStart}
                            disabled={!role || (role === "Other" && !customRole.trim()) || !experience || loading}
                            className='w-full disabled:bg-gray-700 disabled:text-gray-400 disabled:cursor-not-allowed bg-emerald-600 hover:bg-emerald-500 text-white py-3 rounded-xl text-sm md:text-base font-bold transition duration-200 shadow-md flex items-center justify-center gap-2 cursor-pointer'
                        >
                            {loading ? "Preparing Interview..." : "Start Interview"}
                        </button>
                    </div>

                </motion.div>
            </div>

            {/* Credit Popup */}
            {showCreditPopup && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm px-4">
                    <div className="bg-[#1e1e1e] border border-[#383838] rounded-2xl p-6 max-w-sm w-full text-center shadow-2xl relative">
                        <button
                            onClick={() => setShowCreditPopup(false)}
                            className="absolute top-4 right-4 text-gray-400 hover:text-white cursor-pointer"
                        >
                            ✕
                        </button>
                        <h3 className="text-xl font-bold text-white mb-2">Out of Credits</h3>
                        <p className="text-xs text-gray-400 mb-5">You need credits to start an AI mock interview. Purchase more credits to continue practicing.</p>
                        <div className="flex gap-3">
                            <button
                                onClick={() => setShowCreditPopup(false)}
                                className="flex-1 px-4 py-2 rounded-xl border border-[#444] text-xs font-semibold text-white hover:bg-[#282828] transition cursor-pointer"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={() => navigate('/pricing')}
                                className="flex-1 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition cursor-pointer"
                            >
                                Buy Credits
                            </button>
                        </div>
                    </div>
                </div>
            )}

        </motion.div>
    )
}

export default Step1SetUp
