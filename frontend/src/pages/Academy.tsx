import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Terminal, Database, Server, Cpu, Shield, X, Swords } from 'lucide-react';
import { Button } from '../components/Button';
import { fetchSkillNodes, fetchBossFight } from '../services/mockApi';
import type { SkillNode, ArenaBossFight } from '../types';
import { useNavigate } from 'react-router-dom';
import { Placify250 } from './Placify250';

const IconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  Terminal, Database, Server, Cpu, Shield
};

export default function Academy() {
  const [nodes, setNodes] = useState<SkillNode[]>([]);
  const [selectedNode, setSelectedNode] = useState<SkillNode | null>(null);
  const [bossDetails, setBossDetails] = useState<ArenaBossFight | null>(null);
  const [activeMode, setActiveMode] = useState<'placify250' | 'rpg'>('placify250');
  const navigate = useNavigate();

  useEffect(() => {
    fetchSkillNodes().then(setNodes);
  }, []);

  const handleNodeClick = async (node: SkillNode) => {
    if (node.status === 'active' && node.arenaFightId) {
      setSelectedNode(node);
      const boss = await fetchBossFight(node.arenaFightId);
      setBossDetails(boss);
    }
  };

  const handleEnterArena = () => {
    if (bossDetails) {
      navigate(`/arena?bossId=${bossDetails.id}`);
    }
  };

  return (
    <div className="flex-1 w-full flex flex-col relative overflow-hidden bg-dark-bg p-0">
      
      {/* Top Navigation Tabs */}
      <div className="bg-[#1f1f1f] border-b border-[#2d2d2d] px-8 pt-4 flex gap-6 shrink-0 relative z-10">
        <button 
          onClick={() => setActiveMode('placify250')}
          className={`pb-3 font-bold text-sm tracking-wider uppercase transition-colors relative ${activeMode === 'placify250' ? 'text-neon-cyan' : 'text-gray-500 hover:text-white'}`}
        >
          Placify 250
          {activeMode === 'placify250' && <motion.div layoutId="academytab" className="absolute bottom-0 left-0 right-0 h-0.5 bg-neon-cyan shadow-[0_0_10px_#66FCF1]" />}
        </button>
        <button 
          onClick={() => setActiveMode('rpg')}
          className={`pb-3 font-bold text-sm tracking-wider uppercase transition-colors relative ${activeMode === 'rpg' ? 'text-[#00FF00]' : 'text-gray-500 hover:text-white'}`}
        >
          Skill Tree Map
          {activeMode === 'rpg' && <motion.div layoutId="academytab" className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#00FF00] shadow-[0_0_10px_#00FF00]" />}
        </button>
      </div>

      {activeMode === 'placify250' ? (
        <Placify250 />
      ) : (
        <div className="flex-1 w-full flex flex-col relative overflow-hidden p-8">
          {/* Grid Background */}
          <div className="absolute inset-0 bg-[linear-gradient(rgba(102,252,241,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(102,252,241,0.05)_1px,transparent_1px)] bg-[size:40px_40px] pointer-events-none" />
          
          <div className="max-w-7xl mx-auto w-full relative z-10 text-center mb-8 mt-4">
            <h1 className="text-4xl font-black text-white mb-2 tracking-tight uppercase">Backend Engineering</h1>
            <p className="text-gray-400">Unlock skills, defeat bosses, and prove your worth.</p>
          </div>

          <div className="flex-1 max-w-5xl mx-auto w-full relative bg-dark-surface/50 border border-dark-border rounded-3xl overflow-hidden shadow-[0_0_50px_rgba(0,0,0,0.5)] backdrop-blur-sm min-h-[500px]">
        
        {/* SVG Lines connecting nodes dynamically */}
        <svg className="absolute inset-0 w-full h-full pointer-events-none">
          {nodes.map(node => {
            return node.unlocks.map(targetId => {
              const targetNode = nodes.find(n => n.id === targetId);
              if (!targetNode) return null;
              
              const isUnlockedLine = node.status === 'completed';
              
              return (
                <motion.path 
                  key={`${node.id}-${targetId}`}
                  initial={{ pathLength: 0 }} 
                  animate={{ pathLength: 1 }} 
                  transition={{ duration: 1.5, ease: "easeInOut" }}
                  d={`M ${node.x}% ${node.y}% L ${targetNode.x}% ${targetNode.y}%`} 
                  stroke={isUnlockedLine ? "#00FF00" : "#333"} 
                  strokeWidth="4" 
                  strokeDasharray={isUnlockedLine ? "0" : "8 8"}
                  fill="none" 
                  className={isUnlockedLine ? "opacity-80 drop-shadow-[0_0_10px_rgba(0,255,0,0.8)]" : ""} 
                />
              )
            })
          })}
        </svg>

        {/* Skill Nodes */}
        {nodes.map((node, i) => {
          const Icon = IconMap[node.icon] || Terminal;
          const isLocked = node.status === 'locked';
          const isCompleted = node.status === 'completed';
          const isActive = node.status === 'active';

          let borderColor = 'border-dark-border';
          let bgColor = 'bg-dark-surface';
          let textColor = 'text-gray-500';

          if (isCompleted) {
            borderColor = 'border-[#00FF00]';
            bgColor = 'bg-[#00FF00]/10';
            textColor = 'text-[#00FF00] drop-shadow-[0_0_5px_#00FF00]';
          } else if (isActive) {
            borderColor = 'border-neon-cyan shadow-[0_0_15px_#66FCF1]';
            bgColor = 'bg-neon-cyan/20';
            textColor = 'text-white';
          }

          return (
            <motion.div 
              key={node.id}
              initial={{ opacity: 0, scale: 0 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.2, type: "spring" }}
              onClick={() => handleNodeClick(node)}
              className={`absolute flex flex-col items-center gap-2 ${isActive ? 'cursor-pointer' : 'cursor-default'} group`}
              style={{ left: `${node.x}%`, top: `${node.y}%`, transform: 'translate(-50%, -50%)' }}
            >
              {isActive && (
                <motion.div 
                  className="absolute inset-0 rounded-full border border-neon-cyan bg-neon-cyan/20 z-0"
                  animate={{ scale: [1, 1.5], opacity: [0.8, 0] }}
                  transition={{ repeat: Infinity, duration: 1.5 }}
                />
              )}
              
              <div className={`relative z-10 w-16 h-16 rounded-full border-2 flex items-center justify-center transition-all duration-300 ${borderColor} ${bgColor} ${!isLocked ? 'group-hover:scale-110' : 'opacity-50'}`}>
                <Icon className={`w-8 h-8 ${textColor}`} />
              </div>
              <span className={`relative z-10 text-xs font-bold uppercase tracking-wider ${textColor}`}>{node.title}</span>
            </motion.div>
          );
        })}
      </div>

      {/* Boss Fight Modal */}
      <AnimatePresence>
        {selectedNode && (
          <motion.div 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }} 
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-dark-bg/80 backdrop-blur-md z-50 flex items-center justify-center p-4"
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="bg-dark-surface/90 border border-neon-cyan shadow-[0_0_50px_rgba(102,252,241,0.2)] rounded-2xl p-8 max-w-lg w-full relative"
            >
              <button 
                onClick={() => { setSelectedNode(null); setBossDetails(null); }}
                className="absolute top-4 right-4 text-gray-400 hover:text-white transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
              
              <div className="flex items-center gap-4 mb-6">
                <div className="w-16 h-16 rounded-full bg-neon-cyan/20 border border-neon-cyan flex items-center justify-center">
                  <Swords className="w-8 h-8 text-neon-cyan drop-shadow-[0_0_5px_#66FCF1]" />
                </div>
                <div>
                  <h2 className="text-2xl font-black text-white uppercase tracking-tight">Boss Fight</h2>
                  <p className="text-neon-cyan font-bold">{selectedNode.title} Challenge</p>
                </div>
              </div>

              {!bossDetails ? (
                <div className="text-gray-400 animate-pulse my-8 text-center font-mono">LOADING ENEMY DATA...</div>
              ) : (
                <div className="space-y-6">
                  <div className="bg-dark-bg p-4 rounded-lg border border-dark-border">
                    <h3 className="text-white font-bold mb-2 text-lg">{bossDetails.title}</h3>
                    <p className="text-sm text-gray-400 leading-relaxed">{bossDetails.description}</p>
                  </div>
                  
                  <div className="flex justify-between items-center bg-neon-cyan/5 p-4 rounded-lg border border-neon-cyan/20">
                    <div>
                      <span className="block text-xs text-gray-400 uppercase font-bold">XP Bounty</span>
                      <span className="text-xl font-mono text-neon-cyan font-black">+{bossDetails.xpReward} XP</span>
                    </div>
                    <div>
                      <span className="block text-xs text-gray-400 uppercase font-bold text-right">Time Limit</span>
                      <span className="text-xl font-mono text-white font-black text-right">{bossDetails.timeLimit}:00</span>
                    </div>
                  </div>

                  <Button 
                    onClick={handleEnterArena}
                    className="w-full text-lg py-6 group relative overflow-hidden" 
                    neonColor="cyan"
                  >
                    <span className="relative z-10 font-black tracking-widest uppercase">Enter Arena</span>
                    <motion.div 
                      className="absolute inset-0 bg-white/20"
                      initial={{ x: "-100%" }}
                      whileHover={{ x: "100%" }}
                      transition={{ duration: 0.5 }}
                    />
                  </Button>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
      )}
    </div>
  );
}
