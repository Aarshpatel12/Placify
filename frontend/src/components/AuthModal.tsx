import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGoogleLogin } from '@react-oauth/google';
import { Modal } from './Modal';
import { Button } from './Button';
import { useStore } from '../store/useStore';
import { apiStartLinkedInOAuth } from '../services/api';
import { UserCheck, Building2, Sparkles, Mail, Lock, User as UserIcon, Link as LinkIcon } from 'lucide-react';

export const AuthModal: React.FC = () => {
  const navigate = useNavigate();
  const {
    authModalOpen,
    setAuthModalOpen,
    loginWithGoogle,
    loginWithEmail,
    registerWithEmail,
    loginDemo,
    isLoading
  } = useStore();

  const [mode, setMode] = useState<'login' | 'register'>('register');
  const [role, setRole] = useState<'student' | 'recruiter'>('student');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [collegeOrCompany, setCollegeOrCompany] = useState('');
  const [error, setError] = useState('');

  const googleLogin = useGoogleLogin({
    onSuccess: async (tokenResponse) => {
      await loginWithGoogle(tokenResponse.access_token, role);
      const { user, isNewUser } = useStore.getState();
      if (user?.role === 'recruiter') {
        navigate('/recruiter');
      } else if (isNewUser) {
        navigate('/onboarding');
      } else {
        navigate('/dashboard');
      }
    },
    onError: () => setError('Google login cancelled or misconfigured.')
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      if (mode === 'login') {
        await loginWithEmail(email, password);
        const current = useStore.getState().user;
        navigate(current?.role === 'recruiter' ? '/recruiter' : '/dashboard');
      } else {
        await registerWithEmail({
          name,
          email,
          password,
          role,
          college: role === 'student' ? collegeOrCompany : undefined,
          companyName: role === 'recruiter' ? collegeOrCompany : undefined
        });
        navigate(role === 'recruiter' ? '/recruiter' : '/onboarding');
      }
    } catch (err: any) {
      setError(err.message || 'Authentication failed');
    }
  };

  const handleDemo = async (demoRole: 'student' | 'recruiter') => {
    setError('');
    const user = await loginDemo(demoRole);
    if (user) {
      navigate(demoRole === 'recruiter' ? '/recruiter' : '/dashboard');
    } else {
      setError('Unable to reach backend for demo login.');
    }
  };

  return (
    <Modal isOpen={authModalOpen} onClose={() => setAuthModalOpen(false)} title="Sign In or Create Placify Account">
      <div className="space-y-5">
        {/* Role Switch */}
        <div className="grid grid-cols-2 gap-3 bg-dark-bg p-1.5 rounded-xl border border-dark-border">
          <button
            type="button"
            onClick={() => setRole('student')}
            className={`py-2.5 px-3 rounded-lg text-sm font-bold flex items-center justify-center gap-2 transition-all ${
              role === 'student'
                ? 'bg-neon-cyan text-dark-bg shadow-[0_0_12px_rgba(102,252,241,0.4)]'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            <UserCheck className="w-4 h-4" /> Student (Get Hired)
          </button>
          <button
            type="button"
            onClick={() => setRole('recruiter')}
            className={`py-2.5 px-3 rounded-lg text-sm font-bold flex items-center justify-center gap-2 transition-all ${
              role === 'recruiter'
                ? 'bg-neon-purple text-white shadow-[0_0_12px_rgba(179,136,255,0.4)]'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            <Building2 className="w-4 h-4" /> HR / Recruiter
          </button>
        </div>

        {/* Instant Demo Buttons */}
        <div className="bg-dark-bg/80 border border-dark-border rounded-xl p-4">
          <div className="text-xs uppercase tracking-widest text-gray-400 font-bold mb-2.5 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-neon-cyan" /> 1-Click Instant Access (No Setup Needed)
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <Button variant="outline" neonColor="cyan" type="button" onClick={() => handleDemo('student')} className="text-xs py-2">
              Demo Student (Aarsh)
            </Button>
            <Button variant="outline" neonColor="purple" type="button" onClick={() => handleDemo('recruiter')} className="text-xs py-2">
              Demo HR (Razorpay)
            </Button>
          </div>
        </div>

        <div className="flex items-center gap-3 text-xs text-gray-500 uppercase tracking-widest">
          <div className="flex-1 h-px bg-dark-border" />
          <span>or continue with</span>
          <div className="flex-1 h-px bg-dark-border" />
        </div>

        {/* Google & LinkedIn OAuth */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => googleLogin()}
            className="w-full flex items-center justify-center gap-2 bg-white text-gray-900 font-bold py-2.5 px-4 rounded-lg hover:bg-gray-100 transition-colors text-xs"
          >
            <span>Continue with Google</span>
          </button>
          <button
            type="button"
            onClick={async () => {
              try {
                await apiStartLinkedInOAuth('/profile', role);
              } catch (err: any) {
                setError(err.message || 'LinkedIn OAuth unavailable');
              }
            }}
            className="w-full flex items-center justify-center gap-2 bg-[#0A66C2] text-white font-bold py-2.5 px-4 rounded-lg hover:bg-[#004182] transition-colors text-xs"
          >
            <LinkIcon className="w-4 h-4" /> <span>Continue with LinkedIn</span>
          </button>
        </div>

        {/* Email / Password Tabs */}
        <div className="flex border-b border-dark-border text-sm font-bold">
          <button
            type="button"
            onClick={() => { setMode('register'); setError(''); }}
            className={`pb-2 px-4 border-b-2 transition-colors ${mode === 'register' ? 'border-neon-cyan text-neon-cyan' : 'border-transparent text-gray-500'}`}
          >
            Sign Up Once
          </button>
          <button
            type="button"
            onClick={() => { setMode('login'); setError(''); }}
            className={`pb-2 px-4 border-b-2 transition-colors ${mode === 'login' ? 'border-neon-cyan text-neon-cyan' : 'border-transparent text-gray-500'}`}
          >
            Email Login
          </button>
        </div>

        {error && (
          <div className="bg-red-500/10 border border-red-500/40 text-red-400 text-xs p-3 rounded-lg">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3.5">
          {mode === 'register' && (
            <>
              <div className="relative">
                <UserIcon className="w-4 h-4 text-gray-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  placeholder={role === 'recruiter' ? 'Your Full Name' : 'Student Full Name'}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-dark-bg border border-dark-border rounded-lg py-2.5 pl-10 pr-4 text-sm text-white focus:outline-none focus:border-neon-cyan"
                />
              </div>
              <div className="relative">
                <Building2 className="w-4 h-4 text-gray-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder={role === 'recruiter' ? 'Company Name (e.g. Razorpay, CRED)' : 'College / University (e.g. NIT Trichy)'}
                  value={collegeOrCompany}
                  onChange={(e) => setCollegeOrCompany(e.target.value)}
                  className="w-full bg-dark-bg border border-dark-border rounded-lg py-2.5 pl-10 pr-4 text-sm text-white focus:outline-none focus:border-neon-cyan"
                />
              </div>
            </>
          )}

          <div className="relative">
            <Mail className="w-4 h-4 text-gray-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="email"
              required
              placeholder="Email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-dark-bg border border-dark-border rounded-lg py-2.5 pl-10 pr-4 text-sm text-white focus:outline-none focus:border-neon-cyan"
            />
          </div>

          <div className="relative">
            <Lock className="w-4 h-4 text-gray-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="password"
              required
              minLength={6}
              placeholder="Password (min 6 characters)"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-dark-bg border border-dark-border rounded-lg py-2.5 pl-10 pr-4 text-sm text-white focus:outline-none focus:border-neon-cyan"
            />
          </div>

          <Button type="submit" variant="primary" disabled={isLoading} className="w-full py-2.5">
            {isLoading ? 'Processing...' : mode === 'register' ? 'Create Account & Continue' : 'Sign In'}
          </Button>
        </form>
      </div>
    </Modal>
  );
};
