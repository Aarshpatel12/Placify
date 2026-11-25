import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { fetchArenaProblems, fetchBossFight, fetchLeaderboard } from '../services/mockApi';
import type { ArenaProblem, ArenaBossFight, LeaderboardEntry } from '../types';
import { Play, Trophy, Code2, Hammer, Swords, CheckCircle, Shield } from 'lucide-react';
import { Button } from '../components/Button';
import { motion, AnimatePresence } from 'framer-motion';

const ProblemCard = React.memo(({ problem }: { problem: ArenaProblem }) => {
  let difficultyColor = 'text-green-400';
  if (problem.difficulty === 'Medium') difficultyColor = 'text-yellow-400';
  if (problem.difficulty === 'Hard') difficultyColor = 'text-red-400';

  return (
    <motion.div 
      variants={{
        hidden: { opacity: 0, x: -20 },
        visible: { opacity: 1, x: 0, transition: { duration: 0.4 } }
      }}
      whileHover={{ scale: 1.01 }}
      className="bg-dark-surface border border-dark-border rounded-xl p-5 hover:border-neon-cyan/50 transition-colors flex justify-between items-center group shadow-lg"
    >
      <div>
        <h3 className="text-lg font-bold text-white mb-1 group-hover:text-neon-cyan transition-colors">{problem.title}</h3>
        <div className="flex items-center gap-4 text-sm">
          <span className={`${difficultyColor} font-medium`}>{problem.difficulty}</span>
          <span className="text-gray-400">Success Rate: {problem.successRate}%</span>
          <span className="text-neon-cyan font-mono font-bold">+{problem.points} XP</span>
        </div>
      </div>
      <Button variant="outline" neonColor="cyan" className="rounded-full w-12 h-12 p-0 flex items-center justify-center">
        <Play className="w-5 h-5 ml-1" />
      </Button>
    </motion.div>
  );
});

export default function Arena() {
  const [searchParams] = useSearchParams();
  const bossId = searchParams.get('bossId');
  
  const [problems, setProblems] = useState<ArenaProblem[]>([]);
  const [bossFight, setBossFight] = useState<ArenaBossFight | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [code, setCode] = useState('');
  
  // Leaderboard states
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [region, setRegion] = useState<"Global" | "India">("Global");
  
  // Combat states
  const [isAttacking, setIsAttacking] = useState(false);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (bossId) {
      fetchBossFight(bossId).then(boss => {
        setBossFight(boss);
        setCode(boss.initialCode);
        setIsLoading(false);
      });
    } else {
      Promise.all([
        fetchArenaProblems(),
        fetchLeaderboard(region)
      ]).then(([problemsData, leaderboardData]) => {
        setProblems(problemsData);
        setLeaderboard(leaderboardData);
        setIsLoading(false);
      });
    }
  }, [bossId, region]);

  const handleAttack = () => {
    setIsAttacking(true);
    setTimeout(() => {
      setIsAttacking(false);
      setSuccess(true);
    }, 1500);
  };

  if (isLoading) return <div className="flex-1 flex items-center justify-center text-neon-cyan animate-pulse font-mono tracking-widest uppercase">Initializing Arena...</div>;

  if (bossId && bossFight) {
    return (
      <div className="flex-1 flex flex-col md:flex-row w-full relative overflow-hidden bg-dark-bg z-10">
        {/* Success Overlay */}
        <AnimatePresence>
          {success && (
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }}
              className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-black/90 backdrop-blur-md px-4 text-center"
            >
              <motion.div 
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: "spring", damping: 12, delay: 0.2 }}
                className="w-32 h-32 rounded-full bg-[#00FF00]/20 border-4 border-[#00FF00] flex items-center justify-center mb-8 shadow-[0_0_100px_#00FF00]"
              >
                <CheckCircle className="w-16 h-16 text-[#00FF00] drop-shadow-[0_0_10px_#00FF00]" />
              </motion.div>
              
              <motion.h1 
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.5 }}
                className="text-5xl font-black text-white uppercase tracking-tighter mb-4"
              >
                Boss Defeated
              </motion.h1>

              <motion.div 
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 1 }}
                className="text-4xl font-mono text-neon-cyan font-black mb-12 flex items-center gap-4 drop-shadow-[0_0_15px_#66FCF1]"
              >
                <span>+</span>
                <motion.span
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 1.5 }}
                >
                  {bossFight.xpReward} XP
                </motion.span>
              </motion.div>

              {bossFight.badgeReward && (
                <motion.div 
                  initial={{ scale: 0.5, opacity: 0, y: 50 }}
                  animate={{ scale: 1, opacity: 1, y: 0 }}
                  transition={{ type: "spring", delay: 1.5, damping: 10 }}
                  className="bg-dark-surface border border-neon-purple p-6 rounded-2xl flex items-center gap-6 shadow-[0_0_50px_rgba(186,85,211,0.3)]"
                >
                  <Shield className="w-12 h-12 text-neon-purple drop-shadow-[0_0_10px_#BA55D3]" />
                  <div className="text-left">
                    <p className="text-neon-purple font-bold uppercase tracking-widest text-sm mb-1">Badge Unlocked</p>
                    <p className="text-white text-2xl font-black uppercase tracking-tight">{bossFight.badgeReward.title}</p>
                  </div>
                </motion.div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Left Panel: The Boss */}
        <div className="w-full md:w-1/3 border-b md:border-b-0 md:border-r border-dark-border bg-dark-surface p-8 flex flex-col relative shrink-0">
          <div className="absolute top-0 right-0 w-64 h-64 bg-red-500/5 blur-[100px] rounded-full pointer-events-none" />
          
          <div className="flex items-center gap-4 mb-8 relative z-10">
            <div className="w-14 h-14 rounded-lg bg-red-500/10 border border-red-500/50 flex items-center justify-center shrink-0 shadow-[0_0_20px_rgba(239,68,68,0.2)]">
              <Swords className="w-7 h-7 text-red-500" />
            </div>
            <div>
              <h2 className="text-2xl font-black text-white uppercase tracking-tight">{bossFight.title}</h2>
              <p className="text-red-500 font-bold text-sm tracking-widest uppercase">Target Detected</p>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto pr-4 space-y-6 relative z-10">
            <div>
              <h3 className="text-gray-400 font-bold uppercase text-xs tracking-wider mb-2">Mission Briefing</h3>
              <p className="text-gray-300 leading-relaxed">{bossFight.description}</p>
            </div>

            <div>
              <h3 className="text-gray-400 font-bold uppercase text-xs tracking-wider mb-3">Success Constraints</h3>
              <ul className="space-y-3">
                {bossFight.constraints.map((c, i) => (
                  <li key={i} className="flex items-start gap-3 text-sm text-gray-300 bg-dark-bg p-3 rounded-md border border-dark-border">
                    <span className="w-1.5 h-1.5 rounded-full bg-neon-cyan mt-1.5 shrink-0 shadow-[0_0_5px_#66FCF1]"></span>
                    {c}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="mt-8 pt-6 border-t border-dark-border grid grid-cols-2 gap-4 relative z-10">
            <div className="bg-dark-bg p-4 rounded-lg border border-dark-border flex flex-col justify-center">
              <span className="block text-[10px] text-gray-500 uppercase font-bold mb-1">Time Remaining</span>
              <span className="text-2xl font-mono text-white font-black">{bossFight.timeLimit}:00</span>
            </div>
            <div className="bg-neon-cyan/5 p-4 rounded-lg border border-neon-cyan/30 shadow-[0_0_15px_rgba(102,252,241,0.1)] flex flex-col justify-center">
              <span className="block text-[10px] text-neon-cyan uppercase font-bold mb-1">Bounty Reward</span>
              <span className="text-2xl font-mono text-neon-cyan font-black">+{bossFight.xpReward}</span>
            </div>
          </div>
        </div>

        {/* Right Panel: The Weapon */}
        <div className="flex-1 flex flex-col bg-[#0d1117] relative h-[500px] md:h-auto">
           <div className="flex items-center justify-between px-6 py-3 border-b border-dark-border bg-dark-bg shrink-0">
             <div className="flex gap-4">
               <span className="text-sm font-mono text-neon-cyan border-b-2 border-neon-cyan pb-1 px-2">index.ts</span>
               <span className="text-sm font-mono text-gray-600 px-2">utils.ts</span>
             </div>
             <span className="text-xs font-mono text-gray-500 uppercase tracking-widest bg-dark-surface px-3 py-1 rounded-sm border border-dark-border">{bossFight.language}</span>
           </div>

           <div className="flex-1 relative overflow-hidden">
             {/* Line numbers mock */}
             <div className="absolute left-0 top-0 bottom-0 w-12 bg-dark-bg border-r border-dark-border text-right pr-3 pt-6 font-mono text-sm text-gray-600 select-none">
               {Array.from({ length: 20 }).map((_, i) => <div key={i} className="leading-relaxed">{i + 1}</div>)}
             </div>
             <textarea 
               value={code}
               onChange={(e) => setCode(e.target.value)}
               className="absolute inset-0 w-full h-full bg-transparent text-gray-300 font-mono text-sm pt-6 pl-16 pr-6 pb-6 resize-none focus:outline-none focus:ring-0 leading-relaxed"
               spellCheck="false"
               style={{ tabSize: 2 }}
             />
           </div>

           <div className="p-4 md:p-6 border-t border-dark-border bg-dark-surface flex flex-col sm:flex-row justify-end gap-4 shrink-0 relative z-20">
             <Button variant="outline" className="px-8 text-gray-400 border-gray-700 hover:text-white">Run Tests</Button>
             
             <Button 
                onClick={handleAttack} 
                disabled={isAttacking || success}
                className={`px-12 py-4 relative overflow-hidden transition-all ${isAttacking ? 'bg-neon-cyan text-dark-bg' : ''}`}
                neonColor="cyan"
             >
                {isAttacking ? (
                  <span className="relative z-10 font-black tracking-widest uppercase flex items-center gap-2">
                    <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1 }} className="w-5 h-5 border-2 border-dark-bg border-t-transparent rounded-full" />
                    Executing...
                  </span>
                ) : (
                  <span className="relative z-10 font-black tracking-widest uppercase text-lg flex items-center gap-2">
                    <Swords className="w-5 h-5" /> Execute Attack
                  </span>
                )}
             </Button>
           </div>
        </div>
      </div>
    );
  }

  // Fallback to normal Arena view
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full flex-1 flex flex-col relative">
      <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-neon-cyan/5 blur-[120px] rounded-full pointer-events-none" />

      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col md:flex-row items-start md:items-center justify-between mb-12 gap-6 relative z-10"
      >
        <div>
          <h1 className="text-4xl font-black text-white mb-2 tracking-tight uppercase flex items-center gap-3">
            <Trophy className="w-8 h-8 text-neon-cyan" /> The Arena & Forge
          </h1>
          <p className="text-gray-400">Compete in algorithmic battles or forge your best projects.</p>
        </div>
        <div className="flex flex-col sm:flex-row gap-4 w-full md:w-auto">
          <Button variant="outline" className="w-full md:w-auto gap-2 text-gray-300">
            <Hammer className="w-4 h-4" /> Enter The Forge
          </Button>
          <Button neonColor="cyan" className="w-full md:w-auto">Join Match</Button>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 relative z-10">
        <div className="lg:col-span-2 flex flex-col gap-4">
          <h2 className="text-xl font-bold text-white uppercase tracking-wider mb-2 flex items-center gap-2">
            <Code2 className="w-5 h-5 text-neon-cyan" /> Active Bounties
          </h2>
          <motion.div 
            initial="hidden"
            animate="visible"
            variants={{
              hidden: { opacity: 0 },
              visible: { opacity: 1, transition: { staggerChildren: 0.1 } }
            }}
            className="flex flex-col gap-4"
          >
            {problems.map(problem => (
              <ProblemCard key={problem.id} problem={problem} />
            ))}
          </motion.div>
        </div>

        <div>
           <div className="flex items-center justify-between mb-6">
             <h2 className="text-xl font-bold text-white uppercase tracking-wider flex items-center gap-2">
               <Trophy className="w-5 h-5 text-neon-purple" /> Top Gladiators
             </h2>
             <div className="flex bg-dark-bg p-1 rounded-md border border-dark-border">
               <button 
                 onClick={() => setRegion("Global")}
                 className={`px-3 py-1 text-xs font-bold uppercase rounded-sm transition-colors ${region === "Global" ? "bg-neon-purple text-white shadow-[0_0_10px_rgba(186,85,211,0.5)]" : "text-gray-500 hover:text-gray-300"}`}
               >Global</button>
               <button 
                 onClick={() => setRegion("India")}
                 className={`px-3 py-1 text-xs font-bold uppercase rounded-sm transition-colors ${region === "India" ? "bg-neon-cyan text-dark-bg shadow-[0_0_10px_#66FCF1]" : "text-gray-500 hover:text-gray-300"}`}
               >India</button>
             </div>
           </div>

           <div className="bg-dark-surface border border-dark-border rounded-xl p-4 flex flex-col gap-4 shadow-lg">
              {leaderboard.map((entry, index) => {
                let rankColor = "text-gray-500";
                if (entry.rank === 1) rankColor = region === "Global" ? "text-neon-purple" : "text-neon-cyan";
                else if (entry.rank === 2) rankColor = "text-gray-400";
                else if (entry.rank === 3) rankColor = "text-yellow-700";

                return (
                  <div key={entry.userId} className={`flex items-center justify-between ${index !== leaderboard.length - 1 ? 'border-b border-dark-border pb-3' : ''}`}>
                    <div className="flex items-center gap-3">
                      <span className={`${rankColor} font-bold text-xl w-4 text-center`}>{entry.rank}</span>
                      <div className={`w-8 h-8 rounded-full bg-dark-bg border ${entry.rank === 1 ? (region === "Global" ? 'border-neon-purple' : 'border-neon-cyan') : 'border-gray-600'} flex items-center justify-center text-[10px] text-gray-500`}>Img</div>
                      <span className="text-white font-medium">{entry.username}</span>
                    </div>
                    <span className="text-neon-cyan font-mono font-bold">{entry.score.toLocaleString()} XP</span>
                  </div>
                );
              })}
           </div>
        </div>
      </div>
    </div>
  );
}
