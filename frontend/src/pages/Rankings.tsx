import React, { useEffect, useState } from 'react';
import { fetchLeaderboard } from '../services/mockApi';
import type { LeaderboardEntry } from '../types';
import { BarChart2, GraduationCap, Hammer, Swords, Trophy, Globe, MapPin, User, Banknote } from 'lucide-react';
import { motion } from 'framer-motion';

export default function Rankings() {
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [region, setRegion] = useState<"Global" | "India">("Global");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    setIsLoading(true);
    fetchLeaderboard(region).then(data => {
      setLeaderboard(data);
      setIsLoading(false);
    });
  }, [region]);

  return (
    <div className="flex-1 w-full bg-dark-bg p-4 sm:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-10 gap-6">
          <div>
            <h1 className="text-4xl font-black text-white uppercase tracking-tight flex items-center gap-3 mb-2">
              <BarChart2 className="w-10 h-10 text-neon-cyan" /> Power Rankings
            </h1>
            <p className="text-gray-400">Total XP calculated from Learning, Building, and Competing.</p>
          </div>
          
          <div className="flex bg-dark-surface p-1.5 rounded-lg border border-dark-border shadow-lg">
            <button 
              onClick={() => setRegion("Global")}
              className={`flex items-center gap-2 px-6 py-2 text-sm font-bold uppercase rounded-md transition-all ${region === "Global" ? "bg-neon-purple text-white shadow-[0_0_15px_rgba(186,85,211,0.4)]" : "text-gray-500 hover:text-gray-300"}`}
            >
              <Globe className="w-4 h-4" /> Global
            </button>
            <button 
              onClick={() => setRegion("India")}
              className={`flex items-center gap-2 px-6 py-2 text-sm font-bold uppercase rounded-md transition-all ${region === "India" ? "bg-neon-cyan text-dark-bg shadow-[0_0_15px_#66FCF1]" : "text-gray-500 hover:text-gray-300"}`}
            >
              <MapPin className="w-4 h-4" /> India
            </button>
          </div>
        </div>

        {/* Legend */}
        <div className="flex flex-wrap gap-6 mb-6 px-4 py-3 bg-dark-surface border border-dark-border rounded-xl">
          <div className="flex items-center gap-2 text-xs font-bold uppercase text-gray-300 tracking-wider">
            <span className="w-3 h-3 rounded-sm bg-[#66FCF1] shadow-[0_0_5px_#66FCF1]"></span> Learning (Academy)
          </div>
          <div className="flex items-center gap-2 text-xs font-bold uppercase text-gray-300 tracking-wider">
            <span className="w-3 h-3 rounded-sm bg-[#BA55D3] shadow-[0_0_5px_#BA55D3]"></span> Building (Forge)
          </div>
          <div className="flex items-center gap-2 text-xs font-bold uppercase text-gray-300 tracking-wider">
            <span className="w-3 h-3 rounded-sm bg-[#FF4500] shadow-[0_0_5px_#FF4500]"></span> Competing (Arena)
          </div>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-20 text-neon-cyan animate-pulse font-mono tracking-widest uppercase">Computing Rankings...</div>
        ) : (
          <div className="space-y-4">
            {leaderboard.map((entry, index) => {
              const learningPct = (entry.learningScore / entry.score) * 100;
              const buildingPct = (entry.buildingScore / entry.score) * 100;
              const competingPct = (entry.competingScore / entry.score) * 100;

              return (
                <motion.div 
                  key={entry.userId}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="bg-dark-surface border border-dark-border rounded-2xl p-6 flex flex-col md:flex-row items-center gap-6 shadow-lg hover:border-gray-600 transition-colors relative overflow-hidden group"
                >
                  {entry.rank === 1 && <div className="absolute top-0 left-0 w-2 h-full bg-gradient-to-b from-neon-cyan to-neon-purple" />}
                  
                  {/* Player Info */}
                  <div className="flex items-center gap-6 w-full md:w-1/3 shrink-0 pl-4 md:pl-0">
                    <div className="w-12 text-center shrink-0">
                      <span className={`text-3xl font-black ${entry.rank === 1 ? 'text-transparent bg-clip-text bg-gradient-to-r from-neon-cyan to-neon-purple' : 'text-gray-500'}`}>#{entry.rank}</span>
                    </div>
                    <div className="w-12 h-12 rounded-full bg-dark-bg border border-dark-border flex items-center justify-center shrink-0">
                      <User className="w-5 h-5 text-gray-400" />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-white group-hover:text-neon-cyan transition-colors">{entry.username}</h3>
                      <div className="flex flex-wrap items-center gap-3 mt-1.5">
                        <div className="flex items-center gap-1.5 text-sm text-gray-500 font-mono">
                          <Trophy className="w-3 h-3 text-neon-purple" /> {entry.score.toLocaleString()} XP
                        </div>
                        {entry.expectedPackage && (
                          <div className="flex items-center gap-1.5 text-xs text-[#00FF00] font-mono bg-[#00FF00]/10 px-2 py-0.5 rounded-sm border border-[#00FF00]/30 shadow-[0_0_5px_rgba(0,255,0,0.2)] tracking-wider font-bold">
                            <Banknote className="w-3 h-3" /> {entry.expectedPackage}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Score Breakdown Bars */}
                  <div className="flex-1 w-full space-y-3">
                    {/* Learning Bar */}
                    <div className="flex items-center gap-4">
                      <div className="w-24 shrink-0 flex items-center gap-2 text-xs font-bold text-gray-400 uppercase tracking-wider">
                        <GraduationCap className="w-4 h-4 text-neon-cyan" /> {entry.learningScore.toLocaleString()}
                      </div>
                      <div className="flex-1 h-2 bg-dark-bg rounded-full overflow-hidden relative">
                        <motion.div 
                          initial={{ width: 0 }} 
                          animate={{ width: `${learningPct}%` }}
                          transition={{ duration: 1, delay: 0.2 + (index * 0.1) }}
                          className="h-full bg-neon-cyan shadow-[0_0_10px_#66FCF1]" 
                        />
                      </div>
                    </div>
                    
                    {/* Building Bar */}
                    <div className="flex items-center gap-4">
                      <div className="w-24 shrink-0 flex items-center gap-2 text-xs font-bold text-gray-400 uppercase tracking-wider">
                        <Hammer className="w-4 h-4 text-neon-purple" /> {entry.buildingScore.toLocaleString()}
                      </div>
                      <div className="flex-1 h-2 bg-dark-bg rounded-full overflow-hidden relative">
                        <motion.div 
                          initial={{ width: 0 }} 
                          animate={{ width: `${buildingPct}%` }}
                          transition={{ duration: 1, delay: 0.3 + (index * 0.1) }}
                          className="h-full bg-neon-purple shadow-[0_0_10px_#BA55D3]" 
                        />
                      </div>
                    </div>

                    {/* Competing Bar */}
                    <div className="flex items-center gap-4">
                      <div className="w-24 shrink-0 flex items-center gap-2 text-xs font-bold text-gray-400 uppercase tracking-wider">
                        <Swords className="w-4 h-4 text-[#FF4500]" /> {entry.competingScore.toLocaleString()}
                      </div>
                      <div className="flex-1 h-2 bg-dark-bg rounded-full overflow-hidden relative">
                        <motion.div 
                          initial={{ width: 0 }} 
                          animate={{ width: `${competingPct}%` }}
                          transition={{ duration: 1, delay: 0.4 + (index * 0.1) }}
                          className="h-full bg-[#FF4500] shadow-[0_0_10px_#FF4500]" 
                        />
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
