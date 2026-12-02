import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Terminal,
  User,
  GraduationCap,
  Swords,
  Castle,
  Menu,
  X,
  BarChart2,
  Briefcase,
  UserCircle,
  LogIn,
  UserPlus,
  LogOut,
  FileSearch,
  Building2
} from 'lucide-react';
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useStore } from '../store/useStore';
import { Button } from './Button';
import { CustomCursor } from './CustomCursor';
import { AuthModal } from './AuthModal';

const navItems = [
  { path: '/', label: 'Home', icon: Terminal },
  { path: '/dashboard', label: 'Dashboard', icon: User },
  { path: '/academy', label: 'Academy', icon: GraduationCap },
  { path: '/arena', label: 'Arena', icon: Swords },
  { path: '/rankings', label: 'Ranklist', icon: BarChart2 },
  { path: '/jobs', label: 'Jobs', icon: Briefcase },
  { path: '/recruiter', label: 'HR Portal', icon: Building2 },
  { path: '/ats', label: 'ATS', icon: FileSearch },
  { path: '/guildhall', label: 'Guildhall', icon: Castle },
  { path: '/profile', label: 'Profile', icon: UserCircle, requireAuth: true }
];

export const Layout = React.memo(({ children }: { children: React.ReactNode }) => {
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const navigate = useNavigate();

  const user = useStore((state) => state.user);
  const logout = useStore((state) => state.logout);
  const setAuthModalOpen = useStore((state) => state.setAuthModalOpen);

  return (
    <div className="min-h-screen flex flex-col bg-dark-bg text-gray-200">
      <CustomCursor />
      <AuthModal />

      <nav className="relative bg-dark-bg/80 backdrop-blur-md sticky top-0 z-50">
        <motion.div
          className="absolute bottom-0 left-0 h-[1px] bg-gradient-to-r from-transparent via-neon-cyan to-transparent w-full"
          animate={{ backgroundPosition: ['200% 0', '-200% 0'] }}
          transition={{ repeat: Infinity, duration: 8, ease: 'linear' }}
          style={{ backgroundSize: '200% 100%' }}
        />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <Link to="/" className="flex items-center gap-2 group">
                <motion.div
                  whileHover={{ rotate: 180, scale: 1.1 }}
                  transition={{ duration: 0.3 }}
                  className="w-8 h-8 rounded-lg bg-neon-cyan/10 border border-neon-cyan flex items-center justify-center shadow-neon-cyan"
                >
                  <Terminal className="w-5 h-5 text-neon-cyan" />
                </motion.div>
                <span className="text-xl font-bold tracking-wider glow-text-cyan">Placify</span>
              </Link>
            </div>

            <div className="hidden lg:flex items-center space-x-1 ml-4 overflow-x-auto scrollbar-hide">
              {navItems
                .filter((item) => !item.requireAuth || user)
                .map((item) => {
                  const Icon = item.icon;
                  const isActive = location.pathname === item.path;
                  return (
                    <Link
                      key={item.path}
                      to={item.path}
                      className={`relative flex items-center gap-1.5 px-3 py-2 rounded-md text-xs font-medium whitespace-nowrap transition-colors ${
                        isActive ? 'text-neon-cyan' : 'text-gray-400 hover:text-white'
                      }`}
                    >
                      {isActive && (
                        <motion.div
                          layoutId="navbar-active"
                          className="absolute inset-0 bg-neon-cyan/10 border border-neon-cyan/30 rounded-md shadow-[0_0_10px_rgba(102,252,241,0.2)]"
                          transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                        />
                      )}
                      <Icon className="w-3.5 h-3.5 relative z-10" />
                      <span className="relative z-10">{item.label}</span>
                    </Link>
                  );
                })}
            </div>

            <div className="hidden lg:flex items-center space-x-3 ml-3 pl-3 border-l border-dark-border shrink-0">
              {!user ? (
                <>
                  <button
                    onClick={() => setAuthModalOpen(true)}
                    className="text-sm font-medium text-gray-400 hover:text-white transition-colors flex items-center gap-1.5"
                  >
                    <LogIn className="w-4 h-4" /> Login
                  </button>
                  <Button
                    variant="primary"
                    onClick={() => setAuthModalOpen(true)}
                    className="text-xs py-1.5 px-3.5 shadow-[0_0_10px_rgba(102,252,241,0.2)]"
                  >
                    <UserPlus className="w-3.5 h-3.5 mr-1.5" /> Sign Up
                  </Button>
                </>
              ) : (
                <div className="relative">
                  <button
                    onClick={() => setIsProfileMenuOpen(!isProfileMenuOpen)}
                    className="flex items-center gap-2.5 focus:outline-none relative"
                  >
                    <span className={`text-[10px] font-mono uppercase px-2 py-0.5 rounded border ${user.role === 'recruiter' ? 'text-neon-purple border-neon-purple/40 bg-neon-purple/10' : 'text-neon-cyan border-neon-cyan/40 bg-neon-cyan/10'}`}>
                      {user.role === 'recruiter' ? 'HR' : 'Student'}
                    </span>
                    <div className="w-8 h-8 rounded-full border border-neon-cyan overflow-hidden shadow-[0_0_10px_rgba(102,252,241,0.3)] bg-dark-surface hover:shadow-[0_0_15px_rgba(102,252,241,0.6)] transition-shadow">
                      <img src={user.avatarUrl} alt="Avatar" className="w-full h-full object-cover" />
                    </div>
                  </button>
                  <AnimatePresence>
                    {isProfileMenuOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: 10, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 10, scale: 0.95 }}
                        transition={{ duration: 0.15 }}
                        className="absolute right-0 mt-3 w-52 bg-dark-surface border border-dark-border rounded-md shadow-2xl py-1 z-50 origin-top-right"
                      >
                        <div className="px-4 py-2 border-b border-dark-border text-xs">
                          <div className="text-white font-bold truncate">{user.name}</div>
                          <div className="text-gray-500 truncate">{user.email}</div>
                        </div>
                        <button
                          onClick={() => {
                            setIsProfileMenuOpen(false);
                            navigate(user.role === 'recruiter' ? '/recruiter' : '/profile');
                          }}
                          className="w-full text-left px-4 py-2 text-sm text-gray-300 hover:bg-dark-bg hover:text-neon-cyan flex items-center gap-2 transition-colors"
                        >
                          <UserCircle className="w-4 h-4" /> {user.role === 'recruiter' ? 'HR Portal' : 'My Profile'}
                        </button>
                        <button
                          onClick={() => {
                            setIsProfileMenuOpen(false);
                            setAuthModalOpen(true);
                          }}
                          className="w-full text-left px-4 py-2 text-sm text-gray-300 hover:bg-dark-bg hover:text-neon-purple flex items-center gap-2 transition-colors"
                        >
                          <Building2 className="w-4 h-4" /> Switch Account
                        </button>
                        <button
                          onClick={() => {
                            logout();
                            setIsProfileMenuOpen(false);
                            navigate('/');
                          }}
                          className="w-full text-left px-4 py-2 text-sm text-gray-300 hover:bg-dark-bg hover:text-red-400 flex items-center gap-2 transition-colors"
                        >
                          <LogOut className="w-4 h-4" /> Logout
                        </button>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              )}
            </div>

            <div className="flex lg:hidden items-center">
              <button onClick={() => setIsOpen(!isOpen)} className="text-gray-400 hover:text-white relative z-10">
                {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>
        </div>

        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="lg:hidden border-t border-dark-border bg-dark-surface overflow-hidden"
            >
              <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
                {navItems
                  .filter((item) => !item.requireAuth || user)
                  .map((item) => {
                    const Icon = item.icon;
                    const isActive = location.pathname === item.path;
                    return (
                      <Link
                        key={item.path}
                        to={item.path}
                        onClick={() => setIsOpen(false)}
                        className={`flex items-center gap-2 px-3 py-2 rounded-md text-base font-medium transition-colors ${
                          isActive ? 'text-neon-cyan bg-dark-bg' : 'text-gray-400 hover:text-white hover:bg-dark-bg'
                        }`}
                      >
                        <Icon className="w-5 h-5" />
                        {item.label}
                      </Link>
                    );
                  })}
                {!user ? (
                  <button
                    onClick={() => {
                      setIsOpen(false);
                      setAuthModalOpen(true);
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2 rounded-md text-base font-medium text-neon-cyan hover:bg-dark-bg transition-colors mt-2 border-t border-dark-border pt-3"
                  >
                    <LogIn className="w-5 h-5" /> Sign In / Sign Up
                  </button>
                ) : (
                  <button
                    onClick={() => {
                      logout();
                      setIsOpen(false);
                      navigate('/');
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2 rounded-md text-base font-medium text-red-400 hover:text-red-300 hover:bg-dark-bg transition-colors mt-2 border-t border-dark-border pt-3"
                  >
                    <LogOut className="w-5 h-5" /> Logout
                  </button>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>

      <main className="flex-1 flex flex-col">{children}</main>
    </div>
  );
});
