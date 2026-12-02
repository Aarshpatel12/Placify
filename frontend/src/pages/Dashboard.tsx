import { useNavigate } from 'react-router-dom';
import { useStore } from '../store/useStore';
import { Shield, Target, Star, Zap, FileText, RefreshCw, BarChart2 } from 'lucide-react';
import { motion } from 'framer-motion';
import { Button } from '../components/Button';
import { getLevelInfo } from '../types';
import * as LucideIcons from 'lucide-react';

const getIcon = (iconName: string) => {
  const Icon = (LucideIcons as Record<string, any>)[iconName];
  return Icon || Shield;
};

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.12 }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5 } }
};

export default function Dashboard() {
  const navigate = useNavigate();
  const { user, isLoading, isSyncing, syncExternalProfiles, loginDemo, setAuthModalOpen } = useStore();

  if (isLoading) {
    return <div className="flex-1 flex items-center justify-center text-neon-cyan animate-pulse">Loading Profile...</div>;
  }

  if (!user) {
    return (
      <div className="flex-1 max-w-3xl mx-auto px-4 py-20 flex flex-col items-center justify-center text-center">
        <h1 className="text-4xl font-black text-white uppercase tracking-tight mb-3">Command Center</h1>
        <p className="text-gray-400 mb-8">Sign in once or launch the instant demo to view your verified XP, India Rank, and automated job matches.</p>
        <div className="flex flex-col sm:flex-row gap-4">
          <Button variant="primary" onClick={() => setAuthModalOpen(true)} className="px-8 py-3">
            Sign In / Create Account
          </Button>
          <Button variant="outline" neonColor="cyan" onClick={() => loginDemo('student')} className="px-8 py-3">
            Load Demo Student
          </Button>
        </div>
      </div>
    );
  }

  const { level, currentXP, xpToNextLevel, xpPercent } = getLevelInfo(user.publicSkillScore);

  return (
    <motion.div
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full flex-1 flex flex-col gap-6"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4 mt-2">
        <div>
          <h1 className="text-4xl font-black text-white uppercase tracking-tight">Command Center</h1>
          <p className="text-gray-400">Sync your developer proof-of-work, track your India Rank, and claim quests.</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Button variant="outline" neonColor="purple" disabled={isSyncing} onClick={() => syncExternalProfiles()} className="gap-2 text-xs">
            <RefreshCw className={`w-4 h-4 ${isSyncing ? 'animate-spin' : ''}`} /> {isSyncing ? 'Syncing...' : 'Sync GitHub & LeetCode'}
          </Button>
          <Button variant="outline" neonColor="cyan" onClick={() => navigate('/ats')} className="gap-2 text-xs">
            <FileText className="w-4 h-4" /> ATS Resume Parser
          </Button>
        </div>
      </div>

      {/* Character Profile Box */}
      <motion.div
        variants={itemVariants}
        className="bg-dark-surface rounded-2xl p-8 border border-dark-border flex flex-col md:flex-row items-center gap-8 relative overflow-hidden shadow-[0_0_40px_rgba(0,0,0,0.5)]"
      >
        <div className="absolute top-0 right-0 w-64 h-64 bg-neon-cyan/5 blur-[80px] rounded-full pointer-events-none" />

        <div className="relative">
          <motion.img
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.6, type: 'spring' }}
            src={user.avatarUrl}
            alt="Avatar"
            className="w-32 h-32 rounded-lg border-2 border-neon-cyan p-1 bg-dark-bg object-cover"
          />
          <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 bg-neon-cyan text-dark-bg font-black px-4 py-1 rounded-sm text-sm shadow-[0_0_10px_#66FCF1] whitespace-nowrap">
            LVL {level}
          </div>
        </div>

        <div className="flex-1 text-center md:text-left w-full">
          <h2 className="text-3xl font-bold text-white flex items-center justify-center md:justify-start gap-3 flex-wrap">
            {user.name}
            {user.isVerified && (
              <span className="bg-neon-cyan/10 text-neon-cyan text-xs px-3 py-1 rounded-sm border border-neon-cyan/30 flex items-center gap-1 shadow-sm uppercase tracking-widest">
                <Star className="w-3 h-3" /> {user.title}
              </span>
            )}
          </h2>
          <p className="text-gray-400 mt-1 mb-4">
            @{user.username} • {user.primaryDomain || 'Full-Stack'} • {user.publicSkillScore.toLocaleString()} Total XP
          </p>

          <div className="w-full bg-dark-bg rounded-sm h-3 border border-dark-border overflow-hidden relative">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${xpPercent}%` }}
              transition={{ duration: 1.2, ease: 'easeOut', delay: 0.3 }}
              className="bg-neon-cyan h-full shadow-[0_0_10px_#66FCF1] absolute top-0 left-0"
            />
          </div>
          <p className="text-right text-xs text-neon-cyan mt-1 font-mono">
            {currentXP} / {xpToNextLevel} XP to Level {level + 1}
          </p>
        </div>

        <div className="flex gap-4 w-full md:w-auto justify-center">
          <motion.div
            whileHover={{ y: -5 }}
            onClick={() => navigate('/rankings')}
            className="text-center bg-dark-bg px-6 py-4 rounded-lg border border-dark-border min-w-[125px] cursor-pointer hover:border-neon-cyan/50 transition-colors"
          >
            <p className="text-xs text-gray-400 uppercase tracking-widest mb-1">India Rank</p>
            <p className="text-3xl font-black text-neon-cyan glow-text-cyan">#{user.indiaRank || '-'}</p>
          </motion.div>
          <motion.div
            whileHover={{ y: -5 }}
            onClick={() => navigate('/rankings')}
            className="text-center bg-dark-bg px-6 py-4 rounded-lg border border-dark-border min-w-[125px] cursor-pointer hover:border-neon-purple/50 transition-colors"
          >
            <p className="text-xs text-gray-400 uppercase tracking-widest mb-1">Global Rank</p>
            <p className="text-3xl font-black text-neon-purple glow-text-purple">#{user.globalRank || '-'}</p>
          </motion.div>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Trophy Room (Equipped Badges) */}
        <motion.div variants={itemVariants} className="bg-dark-surface rounded-2xl p-6 border border-dark-border lg:col-span-1 shadow-lg flex flex-col">
          <div className="flex items-center gap-2 mb-6">
            <Shield className="w-5 h-5 text-neon-purple" />
            <h2 className="text-xl font-bold text-white uppercase tracking-tight">Trophy Room</h2>
          </div>
          <div className="grid grid-cols-2 gap-4 flex-1">
            {user.unlockedBadges?.map((badge) => {
              const BadgeIcon = getIcon(badge.icon);
              const colorClass = badge.color || 'text-neon-cyan';
              const shadowColor = badge.color === 'text-neon-purple' ? 'rgba(186,85,211,0.2)' : 'rgba(102,252,241,0.2)';
              const glowColor = badge.color === 'text-neon-purple' ? '#BA55D3' : '#66FCF1';

              return (
                <motion.div
                  key={badge.id}
                  whileHover={{ scale: 1.05, y: -5 }}
                  className="aspect-square bg-dark-bg border border-dark-border hover:border-current rounded-lg flex flex-col items-center justify-center gap-2 p-2 transition-colors group cursor-default"
                  style={{ boxShadow: `0 0 15px ${shadowColor}`, color: glowColor }}
                >
                  <BadgeIcon className={`w-8 h-8 ${colorClass}`} style={{ filter: `drop-shadow(0 0 5px ${glowColor})` }} />
                  <span className="text-[10px] text-center text-gray-300 group-hover:text-white transition-colors font-bold uppercase">
                    {badge.title}
                  </span>
                </motion.div>
              );
            })}

            {Array.from({ length: Math.max(0, 4 - (user.unlockedBadges?.length || 0)) }).map((_, i) => (
              <div key={`empty-${i}`} className="aspect-square bg-dark-bg/50 border border-dark-border/50 rounded-lg flex items-center justify-center border-dashed">
                <span className="text-[10px] text-gray-600 font-bold uppercase">Locked</span>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Active Quests */}
        <motion.div variants={itemVariants} className="bg-dark-surface rounded-2xl p-6 border border-dark-border lg:col-span-2 shadow-lg">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-2">
              <Target className="w-5 h-5 text-neon-cyan" />
              <h2 className="text-xl font-bold text-white uppercase tracking-tight">Active Quests</h2>
            </div>
            <button onClick={() => navigate('/jobs')} className="text-xs text-neon-cyan hover:underline flex items-center gap-1 font-mono">
              <BarChart2 className="w-3.5 h-3.5" /> View Matched Jobs
            </button>
          </div>
          <div className="space-y-4">
            <div className="p-4 bg-dark-bg rounded-lg border border-dark-border flex flex-col sm:flex-row items-start sm:items-center justify-between group hover:border-neon-cyan/50 transition-colors gap-4">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-full bg-neon-cyan/10 border border-neon-cyan/50 flex items-center justify-center shrink-0">
                  <Zap className="w-5 h-5 text-neon-cyan" />
                </div>
                <div>
                  <h3 className="text-white font-bold mb-1">Boss Fight: Redis Cache Invalidater</h3>
                  <p className="text-sm text-gray-400">Defeat the Arena boss to earn +500 verified Arena XP and unlock the Cache Master badge.</p>
                </div>
              </div>
              <div className="sm:text-right shrink-0">
                <div className="text-neon-cyan font-bold">+500 XP</div>
                <Button onClick={() => navigate('/arena?bossId=boss-redis')} className="mt-2 text-xs py-1.5 px-4 h-auto">
                  Start Quest
                </Button>
              </div>
            </div>

            <div className="p-4 bg-dark-bg rounded-lg border border-dark-border flex flex-col sm:flex-row items-start sm:items-center justify-between group hover:border-neon-purple/50 transition-colors gap-4">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-full bg-neon-purple/10 border border-neon-purple/50 flex items-center justify-center shrink-0">
                  <FileText className="w-5 h-5 text-neon-purple" />
                </div>
                <div>
                  <h3 className="text-white font-bold mb-1">Auto-Apply to Verified India Roles</h3>
                  <p className="text-sm text-gray-400">Skip manual job portals—1-click apply to all companies matching your rank & skills.</p>
                </div>
              </div>
              <div className="sm:text-right shrink-0">
                <Button variant="outline" neonColor="purple" onClick={() => navigate('/jobs')} className="text-xs py-1.5 px-4 h-auto">
                  Open Jobs
                </Button>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}
