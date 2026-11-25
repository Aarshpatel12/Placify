import React, { useEffect } from 'react';
import { useStore } from '../store/useStore';
import { Shield, Target, Award, Star, Zap, FileText } from 'lucide-react';
import { motion } from 'framer-motion';
import { Button } from '../components/Button';

// Utility for Icon mapping
import * as LucideIcons from 'lucide-react';
const getIcon = (iconName: string) => {
  const Icon = (LucideIcons as any)[iconName];
  return Icon || Shield;
};

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.15 }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5 } }
};

export default function Dashboard() {
  const { user, isLoading, loadUser } = useStore();

  useEffect(() => {
    if (!user) {
      loadUser();
    }
  }, [user, loadUser]);

  if (isLoading || !user) {
    return <div className="flex-1 flex items-center justify-center text-neon-cyan animate-pulse">Loading Profile...</div>;
  }

  // RPG Math (Mock)
  const level = Math.floor(user.publicSkillScore / 100) + 1;
  const currentXP = user.publicSkillScore % 100;
  const xpToNextLevel = 100;
  const xpPercent = (currentXP / xpToNextLevel) * 100;

  return (
    <motion.div 
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full flex-1 flex flex-col gap-6"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4 mt-4">
        <div>
          <h1 className="text-4xl font-black text-white uppercase tracking-tight">Command Center</h1>
          <p className="text-gray-400">Manage your loadout, track stats, and claim quests.</p>
        </div>
        <Button variant="outline" neonColor="cyan" className="gap-2">
          <FileText className="w-4 h-4" /> ATS Resume Builder
        </Button>
      </div>

      {/* Character Profile Box */}
      <motion.div variants={itemVariants} className="bg-dark-surface rounded-2xl p-8 border border-dark-border flex flex-col md:flex-row items-center gap-8 relative overflow-hidden shadow-[0_0_40px_rgba(0,0,0,0.5)]">
        <div className="absolute top-0 right-0 w-64 h-64 bg-neon-cyan/5 blur-[80px] rounded-full pointer-events-none" />
        
        <div className="relative">
          <motion.img 
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.6, type: "spring" }}
            src={user.avatarUrl} alt="Avatar" className="w-32 h-32 rounded-lg border-2 border-neon-cyan p-1 bg-dark-bg object-cover" 
          />
          <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 bg-neon-cyan text-dark-bg font-black px-4 py-1 rounded-sm text-sm shadow-[0_0_10px_#66FCF1]">
            LVL {level}
          </div>
        </div>

        <div className="flex-1 text-center md:text-left w-full">
          <h2 className="text-3xl font-bold text-white flex items-center justify-center md:justify-start gap-3">
            {user.name}
            {user.isVerified && (
              <span className="bg-neon-cyan/10 text-neon-cyan text-xs px-3 py-1 rounded-sm border border-neon-cyan/30 flex items-center gap-1 shadow-sm uppercase tracking-widest">
                <Star className="w-3 h-3" /> {user.title}
              </span>
            )}
          </h2>
          <p className="text-gray-400 mt-1 mb-4">@{user.username} • Class: Full-Stack Engineer</p>

          <div className="w-full bg-dark-bg rounded-sm h-3 border border-dark-border overflow-hidden relative">
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: `${xpPercent}%` }}
              transition={{ duration: 1.5, ease: "easeOut", delay: 0.5 }}
              className="bg-neon-cyan h-full shadow-[0_0_10px_#66FCF1] absolute top-0 left-0"
            />
          </div>
          <p className="text-right text-xs text-neon-cyan mt-1 font-mono">{currentXP} / {xpToNextLevel} XP to Level {level + 1}</p>
        </div>

        <div className="flex gap-4 w-full md:w-auto justify-center">
          <motion.div whileHover={{ y: -5 }} className="text-center bg-dark-bg px-6 py-4 rounded-lg border border-dark-border min-w-[120px]">
            <p className="text-xs text-gray-400 uppercase tracking-widest mb-1">Rank</p>
            <p className="text-3xl font-black text-neon-purple glow-text-purple">#{user.globalRank}</p>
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
            {user.unlockedBadges?.map((badge, index) => {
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
                  <span className="text-[10px] text-center text-gray-300 group-hover:text-white transition-colors font-bold uppercase">{badge.title}</span>
                </motion.div>
              );
            })}
            
            {/* Render Empty Slots to fill a 4-slot grid if needed */}
            {Array.from({ length: Math.max(0, 4 - (user.unlockedBadges?.length || 0)) }).map((_, i) => (
              <div key={`empty-${i}`} className="aspect-square bg-dark-bg/50 border border-dark-border/50 rounded-lg flex items-center justify-center border-dashed">
                <span className="text-[10px] text-gray-600 font-bold uppercase">Locked</span>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Daily Quests */}
        <motion.div variants={itemVariants} className="bg-dark-surface rounded-2xl p-6 border border-dark-border lg:col-span-2 shadow-lg">
          <div className="flex items-center gap-2 mb-6">
            <Target className="w-5 h-5 text-neon-cyan" />
            <h2 className="text-xl font-bold text-white uppercase tracking-tight">Active Quests</h2>
          </div>
          <div className="space-y-4">
            {/* Quest 1 */}
            <div className="p-4 bg-dark-bg rounded-lg border border-dark-border flex flex-col sm:flex-row items-start sm:items-center justify-between group hover:border-neon-cyan/50 transition-colors gap-4">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-full bg-neon-cyan/10 border border-neon-cyan/50 flex items-center justify-center shrink-0">
                  <Zap className="w-5 h-5 text-neon-cyan" />
                </div>
                <div>
                  <h3 className="text-white font-bold mb-1">Daily Challenge: Array Reversal</h3>
                  <p className="text-sm text-gray-400">Solve today's Arena algorithm under 15 minutes.</p>
                </div>
              </div>
              <div className="sm:text-right shrink-0">
                <div className="text-neon-cyan font-bold">+50 XP</div>
                <Button className="mt-2 text-xs py-1.5 px-4 h-auto">Start Quest</Button>
              </div>
            </div>
            {/* Quest 2 */}
            <div className="p-4 bg-dark-bg rounded-lg border border-dark-border flex flex-col sm:flex-row items-start sm:items-center justify-between opacity-50 gap-4">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-full bg-dark-surface border border-gray-600 flex items-center justify-center shrink-0">
                  <FileText className="w-5 h-5 text-gray-400" />
                </div>
                <div>
                  <h3 className="text-white font-bold mb-1">Upload First Project</h3>
                  <p className="text-sm text-gray-400">Showcase a project in The Forge.</p>
                </div>
              </div>
              <div className="sm:text-right shrink-0">
                <div className="text-neon-purple font-bold">+200 XP</div>
                <span className="text-xs text-neon-purple inline-block mt-3 uppercase font-bold tracking-widest">Completed</span>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}
