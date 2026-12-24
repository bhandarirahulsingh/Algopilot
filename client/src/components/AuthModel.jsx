import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { FaTimes, FaGoogle } from 'react-icons/fa';
import { BsArrowLeft, BsCheckCircleFill } from 'react-icons/bs';
import { signInWithPopup } from 'firebase/auth';
import { auth, provider } from '../utils/firebase';
import axios from 'axios';
import { ServerUrl } from '../App';
import { setUserData } from '../redux/userSlice';

export default function AuthModel({ onClose, initialMode = 'signin' }) {
  const { userData } = useSelector((state) => state.user);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [mode, setMode] = useState(initialMode); // 'signin' | 'signup' | 'forgot'
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [resetToken, setResetToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [forgotStep, setForgotStep] = useState(1); // 1: request token, 2: set new password
  const [signupStep, setSignupStep] = useState(1); // 1: enter details, 2: 2-step OTP verification
  const [registerOtp, setRegisterOtp] = useState('');
  const [resendCooldown, setResendCooldown] = useState(0);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setMode(initialMode);
    setSignupStep(1);
    setRegisterOtp('');
  }, [initialMode]);

  // Countdown timer for OTP resend
  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = setInterval(() => {
      setResendCooldown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [resendCooldown]);

  useEffect(() => {
    if (userData && onClose) {
      onClose();
    }
  }, [userData, onClose]);

  // Prevent background scrolling while modal is open
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  // 2-Step Registration - Step 1: Send OTP
  const handleSendRegisterOtp = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!username.trim() || !email.trim() || !password) {
      setErrorMsg('All fields are required.');
      return;
    }
    if (password !== confirmPassword) {
      setErrorMsg('Passwords do not match.');
      return;
    }
    if (password.length < 6) {
      setErrorMsg('Password must be at least 6 characters.');
      return;
    }

    try {
      setLoading(true);
      const res = await axios.post(
        `${ServerUrl}/api/auth/send-register-otp`,
        { username: username.trim(), email: email.trim(), password },
        { withCredentials: true }
      );
      setSuccessMsg(res.data.message || `6-digit verification code sent to ${email}`);
      setSignupStep(2);
      setRegisterOtp('');
      setResendCooldown(60);
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Failed to send verification code. Try again.');
    } finally {
      setLoading(false);
    }
  };

  // 2-Step Registration - Resend OTP
  const handleResendRegisterOtp = async () => {
    if (resendCooldown > 0) return;
    setErrorMsg('');
    setSuccessMsg('');

    try {
      setLoading(true);
      const res = await axios.post(
        `${ServerUrl}/api/auth/resend-register-otp`,
        { email: email.trim() },
        { withCredentials: true }
      );
      setSuccessMsg(res.data.message || 'New verification code sent!');
      setResendCooldown(60);
      setRegisterOtp('');
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Failed to resend code.');
    } finally {
      setLoading(false);
    }
  };

  // 2-Step Registration - Step 2: Verify OTP and Complete Registration
  const handleVerifyRegisterOtp = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!registerOtp.trim() || registerOtp.trim().length !== 6) {
      setErrorMsg('Please enter the 6-digit verification code.');
      return;
    }

    try {
      setLoading(true);
      const res = await axios.post(
        `${ServerUrl}/api/auth/verify-register-otp`,
        { email: email.trim(), otp: registerOtp.trim() },
        { withCredentials: true }
      );
      dispatch(setUserData(res.data.user || res.data));
      if (onClose) onClose();
      navigate('/');
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Verification failed. Please check the code.');
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!email.trim() || !password) {
      setErrorMsg('Username/email and password are required.');
      return;
    }

    try {
      setLoading(true);
      const res = await axios.post(
        `${ServerUrl}/api/auth/login`,
        { email: email.trim(), password },
        { withCredentials: true }
      );
      dispatch(setUserData(res.data.user || res.data));
      if (onClose) onClose();
      navigate('/');
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Invalid username/email or password.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleAuth = async () => {
    try {
      setErrorMsg('');
      const response = await signInWithPopup(auth, provider);
      const user = response.user;
      const name = user.displayName;
      const userEmail = user.email;
      const result = await axios.post(
        `${ServerUrl}/api/auth/google`,
        { name, email: userEmail },
        { withCredentials: true }
      );
      dispatch(setUserData(result.data.user || result.data));
      if (onClose) onClose();
      navigate('/');
    } catch (error) {
      console.error('Google auth error:', error);
      if (error?.code === 'auth/popup-closed-by-user') {
        return; // User intentionally closed popup, no error needed
      }
      if (error?.code === 'auth/popup-blocked') {
        setErrorMsg('Popup was blocked by your browser. Please allow popups or use email/password below.');
        return;
      }
      if (error?.code === 'auth/unauthorized-domain') {
        setErrorMsg('Google Sign-In is not enabled for this domain in Firebase. Please sign in with email/password below.');
        return;
      }
      if (error?.response?.data?.message) {
        setErrorMsg(error.response.data.message);
        return;
      }
      setErrorMsg(error?.message || 'Google Sign-in failed. Please sign up with email and password below.');
    }
  };

  const handleForgotPassword = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!email.trim()) {
      setErrorMsg('Please enter your email.');
      return;
    }

    try {
      setLoading(true);
      const res = await axios.post(`${ServerUrl}/api/auth/forgot-password`, { email: email.trim() });
      setSuccessMsg(res.data.message || 'Reset token generated!');
      if (res.data.resetToken) {
        setResetToken(res.data.resetToken);
      }
      setForgotStep(2);
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Failed to process forgot password request.');
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!resetToken.trim() || !newPassword) {
      setErrorMsg('Reset token and new password are required.');
      return;
    }
    if (newPassword.length < 6) {
      setErrorMsg('Password must be at least 6 characters.');
      return;
    }

    try {
      setLoading(true);
      const res = await axios.post(`${ServerUrl}/api/auth/reset-password`, {
        email: email.trim(),
        resetToken: resetToken.trim(),
        newPassword,
      });
      setSuccessMsg(res.data.message || 'Password reset successfully! Please sign in.');
      setTimeout(() => {
        setMode('signin');
        setForgotStep(1);
      }, 1500);
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Password reset failed.');
    } finally {
      setLoading(false);
    }
  };

  return createPortal(
    <div
      onClick={onClose}
      className="fixed inset-0 z-[999999] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        width: '100vw',
        height: '100vh',
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-[380px] bg-[#262626] border border-[#383838] rounded-[24px] px-8 py-9 text-[#eff2f6] shadow-2xl animate-in fade-in zoom-in-95 duration-150"
      >
        {/* Close Button at top-right */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 text-[#888888] hover:text-white transition cursor-pointer"
          aria-label="Close"
        >
          <FaTimes size={16} />
        </button>

        {/* ── ALGOPILOT LOGO & TITLE ── */}
        <div className="flex flex-col items-center justify-center mb-6">
          <div className="w-12 h-12 rounded-2xl bg-[#1e1e1e] border border-[#3e3e3e] flex items-center justify-center mb-2 shadow-inner">
            <svg viewBox="0 0 24 24" className="w-7 h-7 fill-[#FFA116]">
              <path d="M13.483 0a1.374 1.374 0 0 0-.961.438L7.116 6.226l-3.854 4.126a5.266 5.266 0 0 0-1.209 2.104 5.35 5.35 0 0 0-.125.513 5.527 5.527 0 0 0 .062 2.362 5.83 5.83 0 0 0 .349 1.017 5.938 5.938 0 0 0 1.271 1.818l4.277 4.193.039.038c2.248 2.165 5.852 2.133 8.063-.074l2.396-2.392c.54-.54.54-1.414.003-1.955a1.378 1.378 0 0 0-1.951-.003l-2.396 2.392a3.021 3.021 0 0 1-4.205.038l-.02-.019-4.276-4.193c-.652-.64-.972-1.469-.948-2.263a2.68 2.68 0 0 1 .066-.523 2.545 2.545 0 0 1 .619-1.164L9.13 8.114c1.058-1.134 3.204-1.27 4.43-.278l3.501 2.831c.593.48 1.461.387 1.94-.207a1.384 1.384 0 0 0-.207-1.943l-3.5-2.831c-.8-.647-1.766-1.045-2.774-1.202l2.015-2.158A1.384 1.384 0 0 0 13.483 0zm-2.866 12.815a1.38 1.38 0 0 0-1.38 1.382 1.38 1.38 0 0 0 1.38 1.382H20.79a1.38 1.38 0 0 0 1.38-1.382 1.38 1.38 0 0 0-1.38-1.382z" />
            </svg>
          </div>
          <h2 className="text-2xl font-black tracking-tight text-white flex items-center">
            Algo<span className="text-[#FFA116] ml-0.5">Pilot</span>
          </h2>
        </div>

        {/* Alerts */}
        {errorMsg && (
          <div className="mb-4 p-2.5 rounded-lg bg-[#ff375f]/15 border border-[#ff375f]/30 text-[#ff375f] text-xs text-center font-medium">
            <p>{errorMsg}</p>
            {errorMsg.toLowerCase().includes('google') && (
              <button
                type="button"
                onClick={handleGoogleAuth}
                className="mt-2.5 w-full py-2 px-3 rounded-lg bg-white hover:bg-gray-100 text-[#1a1a1a] font-bold text-xs flex items-center justify-center gap-2 shadow transition cursor-pointer"
              >
                <FaGoogle className="text-[#EA4335]" size={14} />
                Continue with Google
              </button>
            )}
          </div>
        )}
        {successMsg && (
          <div className="mb-4 p-2.5 rounded-lg bg-[#00b8a3]/15 border border-[#00b8a3]/30 text-[#00b8a3] text-xs text-center font-medium">
            {successMsg}
          </div>
        )}

        {/* ── 1. SIGN IN VIEW (Exact match to uploaded screenshot) ── */}
        {mode === 'signin' && (
          <form onSubmit={handleLogin} className="space-y-3.5">
            {/* Input 1: Username or E-mail */}
            <div>
              <input
                type="text"
                placeholder="Username or E-mail"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (errorMsg) setErrorMsg('');
                }}
                required
                className="w-full bg-[#333333]/70 border border-[#444444] focus:border-[#FFA116] focus:outline-none rounded-lg px-4 py-3 text-sm text-white placeholder-[#808080] transition"
              />
            </div>

            {/* Input 2: Password */}
            <div>
              <input
                type="password"
                placeholder="Password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (errorMsg) setErrorMsg('');
                }}
                required
                className="w-full bg-[#333333]/70 border border-[#444444] focus:border-[#FFA116] focus:outline-none rounded-lg px-4 py-3 text-sm text-white placeholder-[#808080] transition"
              />
            </div>

            {/* White Sign In Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-white hover:bg-gray-100 text-[#1a1a1a] font-semibold py-2.5 rounded-lg text-sm transition cursor-pointer shadow disabled:opacity-50 mt-1"
            >
              {loading ? 'Signing In...' : 'Sign In'}
            </button>

            {/* Terms notice */}
            <p className="text-[11px] text-[#8a8a8a] text-center pt-1 leading-normal">
              By continuing, you agree to <span className="text-[#3b82f6] hover:underline cursor-pointer">Terms</span> & <span className="text-[#3b82f6] hover:underline cursor-pointer">Privacy Policy</span>.
            </p>

            {/* Forgot Password? & Sign Up row */}
            <div className="flex items-center justify-between text-xs text-[#eff2f6] font-medium pt-2 px-0.5">
              <button
                type="button"
                onClick={() => { setMode('forgot'); setErrorMsg(''); setSuccessMsg(''); }}
                className="text-[#9ea3ae] hover:text-white transition cursor-pointer"
              >
                Forgot Password?
              </button>
              <button
                type="button"
                onClick={() => { setMode('signup'); setErrorMsg(''); setSuccessMsg(''); }}
                className="text-white hover:underline transition cursor-pointer font-semibold"
              >
                Sign Up
              </button>
            </div>

            {/* or you can sign in with */}
            <div className="pt-4 text-center">
              <p className="text-xs text-[#8a8a8a] mb-3">or you can sign in with</p>
              <div className="flex items-center justify-center">
                {/* Google Only */}
                <button
                  type="button"
                  onClick={handleGoogleAuth}
                  title="Sign in with Google"
                  className="w-10 h-10 rounded-full bg-[#333333] hover:bg-[#404040] border border-[#444444] flex items-center justify-center transition cursor-pointer shadow hover:scale-105"
                >
                  <FaGoogle size={18} className="text-white" />
                </button>
              </div>
            </div>
          </form>
        )}

        {/* ── 2. SIGN UP VIEW (2-Step Verification) ── */}
        {mode === 'signup' && (
          <div>
            {signupStep === 1 ? (
              <form onSubmit={handleSendRegisterOtp} className="space-y-3.5">
                <div className="flex items-center justify-between pb-1">
                  <span className="text-[11px] font-bold text-[#FFA116] uppercase tracking-wider">
                    Step 1 of 2: Account Details
                  </span>
                  <span className="text-[10px] text-[#888] font-mono">1/2</span>
                </div>

                <div>
                  <input
                    type="text"
                    placeholder="Username"
                    value={username}
                    onChange={(e) => {
                      setUsername(e.target.value);
                      if (errorMsg) setErrorMsg('');
                    }}
                    required
                    className="w-full bg-[#333333]/70 border border-[#444444] focus:border-[#FFA116] focus:outline-none rounded-lg px-4 py-3 text-sm text-white placeholder-[#808080] transition"
                  />
                </div>

                <div>
                  <input
                    type="email"
                    placeholder="E-mail address"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (errorMsg) setErrorMsg('');
                    }}
                    required
                    className="w-full bg-[#333333]/70 border border-[#444444] focus:border-[#FFA116] focus:outline-none rounded-lg px-4 py-3 text-sm text-white placeholder-[#808080] transition"
                  />
                </div>

                <div>
                  <input
                    type="password"
                    placeholder="Password (min 6 characters)"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (errorMsg) setErrorMsg('');
                    }}
                    required
                    className="w-full bg-[#333333]/70 border border-[#444444] focus:border-[#FFA116] focus:outline-none rounded-lg px-4 py-3 text-sm text-white placeholder-[#808080] transition"
                  />
                </div>

                <div>
                  <input
                    type="password"
                    placeholder="Confirm password"
                    value={confirmPassword}
                    onChange={(e) => {
                      setConfirmPassword(e.target.value);
                      if (errorMsg) setErrorMsg('');
                    }}
                    required
                    className="w-full bg-[#333333]/70 border border-[#444444] focus:border-[#FFA116] focus:outline-none rounded-lg px-4 py-3 text-sm text-white placeholder-[#808080] transition"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-white hover:bg-gray-100 text-[#1a1a1a] font-bold py-2.5 rounded-lg text-sm transition cursor-pointer shadow disabled:opacity-50 mt-1 flex items-center justify-center gap-1.5"
                >
                  {loading ? 'Sending Code...' : 'Get Verification Code ➔'}
                </button>

                <p className="text-[11px] text-[#8a8a8a] text-center pt-1 leading-normal">
                  By continuing, you agree to <span className="text-[#3b82f6] hover:underline cursor-pointer">Terms</span> & <span className="text-[#3b82f6] hover:underline cursor-pointer">Privacy Policy</span>.
                </p>

                <p className="text-xs text-[#8a8a8a] text-center pt-2">
                  Have an account?{' '}
                  <button
                    type="button"
                    onClick={() => { setMode('signin'); setErrorMsg(''); setSuccessMsg(''); }}
                    className="text-white font-semibold hover:underline cursor-pointer ml-1"
                  >
                    Sign In
                  </button>
                </p>
              </form>
            ) : (
              <form onSubmit={handleVerifyRegisterOtp} className="space-y-4">
                <div className="text-center space-y-1">
                  <div className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#FFA116]/10 text-[#FFA116] border border-[#FFA116]/20 text-[10px] font-bold uppercase tracking-wider mb-1">
                    Step 2 of 2: 2-Step Verification
                  </div>
                  <h3 className="text-sm font-bold text-white">Enter 6-Digit Code</h3>
                  <p className="text-xs text-[#8a8a8a]">
                    We generated a verification code for <b className="text-white">{email}</b>
                  </p>
                </div>

                <div>
                  <input
                    type="text"
                    maxLength={6}
                    placeholder="• • • • • •"
                    value={registerOtp}
                    onChange={(e) => {
                      const val = e.target.value.replace(/\D/g, '');
                      setRegisterOtp(val);
                      if (errorMsg) setErrorMsg('');
                    }}
                    autoFocus
                    required
                    className="w-full text-center tracking-[0.4em] font-mono text-xl font-bold bg-[#333333]/70 border border-[#444444] focus:border-[#FFA116] focus:outline-none rounded-lg px-4 py-3 text-white placeholder-[#666] transition"
                  />
                  <p className="text-[11px] text-[#FFA116]/90 text-center bg-[#FFA116]/10 py-1.5 px-2 rounded-lg border border-[#FFA116]/20 mt-2">
                    💡 Agar inbox mein na dikhe, toh Gmail ka <b>Spam / Junk</b> folder check karein.
                  </p>
                </div>

                <button
                  type="submit"
                  disabled={loading || registerOtp.length !== 6}
                  className="w-full bg-[#FFA116] hover:bg-[#e28a00] text-[#121212] font-black py-2.5 rounded-lg text-sm transition cursor-pointer shadow disabled:opacity-50"
                >
                  {loading ? 'Verifying...' : 'Verify & Create Account 🚀'}
                </button>

                <div className="flex items-center justify-between text-xs pt-1 text-[#8a8a8a]">
                  <button
                    type="button"
                    onClick={() => {
                      setSignupStep(1);
                      setErrorMsg('');
                      setSuccessMsg('');
                    }}
                    className="hover:text-white transition cursor-pointer flex items-center gap-1"
                  >
                    ← Edit details
                  </button>

                  {resendCooldown > 0 ? (
                    <span className="text-[#666] font-mono text-[11px]">
                      Resend in {resendCooldown}s
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={handleResendRegisterOtp}
                      disabled={loading}
                      className="text-[#FFA116] hover:underline font-semibold cursor-pointer"
                    >
                      Resend Code
                    </button>
                  )}
                </div>
              </form>
            )}
          </div>
        )}

        {/* ── 3. FORGOT PASSWORD VIEW ── */}
        {mode === 'forgot' && (
          <div className="space-y-4">
            <div className="text-center">
              <h3 className="text-base font-bold text-white">Reset Password</h3>
              <p className="text-xs text-[#8a8a8a] mt-1">
                {forgotStep === 1
                  ? 'Enter your registered email to receive a password reset token.'
                  : 'Enter the reset token and choose a new password.'}
              </p>
            </div>

            {forgotStep === 1 ? (
              <form onSubmit={handleForgotPassword} className="space-y-3.5">
                <div>
                  <input
                    type="email"
                    placeholder="E-mail address"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="w-full bg-[#333333]/70 border border-[#444444] focus:border-[#FFA116] focus:outline-none rounded-lg px-4 py-3 text-sm text-white placeholder-[#808080] transition"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-white hover:bg-gray-100 text-[#1a1a1a] font-semibold py-2.5 rounded-lg text-sm transition cursor-pointer shadow disabled:opacity-50"
                >
                  {loading ? 'Sending Token...' : 'Generate Reset Token'}
                </button>
              </form>
            ) : (
              <form onSubmit={handleResetPassword} className="space-y-3.5">
                <div>
                  <input
                    type="text"
                    placeholder="Reset Token"
                    value={resetToken}
                    onChange={(e) => setResetToken(e.target.value)}
                    required
                    className="w-full bg-[#333333]/70 border border-[#444444] focus:border-[#FFA116] focus:outline-none rounded-lg px-4 py-3 text-sm text-white placeholder-[#808080] transition font-mono text-xs"
                  />
                </div>

                <div>
                  <input
                    type="password"
                    placeholder="New Password (min 6 chars)"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    required
                    className="w-full bg-[#333333]/70 border border-[#444444] focus:border-[#FFA116] focus:outline-none rounded-lg px-4 py-3 text-sm text-white placeholder-[#808080] transition"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-white hover:bg-gray-100 text-[#1a1a1a] font-semibold py-2.5 rounded-lg text-sm transition cursor-pointer shadow disabled:opacity-50"
                >
                  {loading ? 'Resetting...' : 'Set New Password'}
                </button>
              </form>
            )}

            <div className="text-center pt-2">
              <button
                type="button"
                onClick={() => { setMode('signin'); setErrorMsg(''); setSuccessMsg(''); }}
                className="text-xs text-[#FFA116] hover:underline flex items-center justify-center gap-1.5 mx-auto cursor-pointer"
              >
                <BsArrowLeft /> Back to Sign In
              </button>
            </div>
          </div>
        )}
      </div>
    </div>,
    document.body
  );
}
