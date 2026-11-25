import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Terminal, Shield, Database, Cpu, Server, Code, FileCode2,
  ChevronRight, Calendar, Star, CheckCircle2, PlayCircle, HelpCircle, 
  ChevronDown, Search, ChevronUp
} from 'lucide-react';
import placify250Data from '../data/placify250.json';

export function Placify250() {
  const [expandedCategories, setExpandedCategories] = useState<string[]>(['Array & Hashing']);
  const [problems, setProblems] = useState(placify250Data.map(p => ({ ...p, starred: false })));
  const [searchQuery, setSearchQuery] = useState('');

  const orderedCategories = [
    'Array & Hashing', 'Two Pointers', 'Stack', 'Binary Search', 'Sliding Window',
    'Linked List', 'Trees', 'Tries', 'Backtracking', 'Heap / Priority Queue',
    'Graphs', '1-D DP', 'Intervals', 'Greedy', 'Advanced Graphs', '2-D DP',
    'Bit Manipulation', 'Math & Geometry'
  ];
  
  // Get unique categories from data, sort by the defined order, append any unknown at the end
  const dataCategories = [...new Set(problems.map(p => p.category))];
  const categories = dataCategories.sort((a, b) => {
    const indexA = orderedCategories.indexOf(a);
    const indexB = orderedCategories.indexOf(b);
    if (indexA === -1 && indexB === -1) return a.localeCompare(b);
    if (indexA === -1) return 1;
    if (indexB === -1) return -1;
    return indexA - indexB;
  });
  
  // Stats calculation
  const totalSolved = problems.filter(p => p.status === 'solved').length;
  const easyTotal = problems.filter(p => p.difficulty === 'Easy').length;
  const easySolved = problems.filter(p => p.difficulty === 'Easy' && p.status === 'solved').length;
  const medTotal = problems.filter(p => p.difficulty === 'Medium').length;
  const medSolved = problems.filter(p => p.difficulty === 'Medium' && p.status === 'solved').length;
  const hardTotal = problems.filter(p => p.difficulty === 'Hard').length;
  const hardSolved = problems.filter(p => p.difficulty === 'Hard' && p.status === 'solved').length;
  
  const toggleCategory = (cat: string) => {
    setExpandedCategories(prev => 
      prev.includes(cat) ? prev.filter(c => c !== cat) : [...prev, cat]
    );
  };

  const toggleProblemStatus = (id: number) => {
    setProblems(prev => prev.map(p => 
      p.id === id ? { ...p, status: p.status === 'solved' ? 'unsolved' : 'solved' } : p
    ));
  };

  const toggleProblemStar = (id: number) => {
    setProblems(prev => prev.map(p => 
      p.id === id ? { ...p, starred: !p.starred } : p
    ));
  };

  return (
    <div className="flex h-full w-full bg-[#1a1a1a] text-gray-300">
      
      {/* LEFT SIDEBAR */}
      <div className="w-64 flex-shrink-0 border-r border-[#2d2d2d] bg-[#1f1f1f] flex flex-col">
        <div className="p-4 border-b border-[#2d2d2d] flex items-center justify-between">
          <span className="font-bold text-white uppercase tracking-wider text-sm">Menu</span>
        </div>
        
        <div className="overflow-y-auto flex-1 p-2 space-y-1">
          <div className="bg-[#2d2d2d] text-white rounded-md px-3 py-2 text-sm font-medium flex items-center justify-between cursor-pointer">
            <div className="flex items-center gap-2">
              <FileCode2 className="w-4 h-4" /> Coding Interviews
            </div>
            <ChevronDown className="w-4 h-4" />
          </div>
          <div className="pl-8 space-y-1 py-1">
            <div className="text-[#66FCF1] text-sm py-1 cursor-pointer">Problems</div>
            <div className="text-gray-400 hover:text-white text-sm py-1 cursor-pointer">Company Tagged</div>
            <div className="text-gray-400 hover:text-white text-sm py-1 cursor-pointer">Cheatsheets</div>
            <div className="text-gray-400 hover:text-white text-sm py-1 cursor-pointer">Quizzes</div>
          </div>
          
          <div className="text-gray-400 hover:bg-[#2d2d2d] hover:text-white rounded-md px-3 py-2 text-sm font-medium flex items-center justify-between cursor-pointer transition-colors mt-2">
            <div className="flex items-center gap-2">
              <Code className="w-4 h-4" /> AI Coding <span className="bg-[#F59E0B]/20 text-[#F59E0B] text-[10px] px-1.5 rounded ml-2">BETA</span>
            </div>
          </div>
          
          <div className="text-gray-400 hover:bg-[#2d2d2d] hover:text-white rounded-md px-3 py-2 text-sm font-medium flex items-center gap-2 cursor-pointer transition-colors">
            <Server className="w-4 h-4" /> System Design
          </div>
          <div className="text-gray-400 hover:bg-[#2d2d2d] hover:text-white rounded-md px-3 py-2 text-sm font-medium flex items-center justify-between cursor-pointer transition-colors">
            <div className="flex items-center gap-2"><Cpu className="w-4 h-4" /> Machine Learning</div>
            <ChevronRight className="w-4 h-4" />
          </div>
          <div className="text-gray-400 hover:bg-[#2d2d2d] hover:text-white rounded-md px-3 py-2 text-sm font-medium flex items-center gap-2 cursor-pointer transition-colors">
            <Terminal className="w-4 h-4" /> Low Level Design
          </div>
          <div className="text-gray-400 hover:bg-[#2d2d2d] hover:text-white rounded-md px-3 py-2 text-sm font-medium flex items-center gap-2 cursor-pointer transition-colors">
            <Database className="w-4 h-4" /> Databases
          </div>
        </div>
      </div>

      {/* MAIN CONTENT */}
      <div className="flex-1 overflow-y-auto p-8 flex flex-col xl:flex-row gap-8">
        
        {/* Left Column (Cards, Progress, Categories) */}
        <div className="flex-1 max-w-4xl space-y-8">
          
          {/* Top Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-[#2d2d2d] rounded-xl p-4 flex items-center gap-4 cursor-pointer hover:bg-[#333] transition-colors shadow-lg">
              <div className="w-16 h-16 bg-[#8B5CF6] rounded-xl flex items-center justify-center shadow-[0_0_15px_rgba(139,92,246,0.3)] shrink-0">
                <Database className="w-8 h-8 text-white" />
              </div>
              <span className="text-white font-bold text-sm leading-tight">Algorithms & Data Structures for Beginners</span>
            </div>
            <div className="bg-[#2d2d2d] rounded-xl p-4 flex items-center gap-4 cursor-pointer hover:bg-[#333] transition-colors shadow-lg">
              <div className="w-16 h-16 bg-[#EF4444] rounded-xl flex items-center justify-center shadow-[0_0_15px_rgba(239,68,68,0.3)] shrink-0">
                <Shield className="w-8 h-8 text-white" />
              </div>
              <span className="text-white font-bold text-sm leading-tight">Advanced Algorithms</span>
            </div>
            <div className="bg-[#2d2d2d] rounded-xl p-4 flex items-center gap-4 cursor-pointer hover:bg-[#333] transition-colors shadow-lg">
              <div className="w-16 h-16 bg-[#F59E0B] rounded-xl flex items-center justify-center shadow-[0_0_15px_rgba(245,158,11,0.3)] shrink-0">
                <Code className="w-8 h-8 text-white" />
              </div>
              <span className="text-white font-bold text-sm leading-tight">Python for Coding Interviews</span>
            </div>
          </div>

          {/* Progress Section */}
          <div className="bg-[#212121] border border-[#333] rounded-xl p-6 shadow-xl relative overflow-hidden">
            <div className="absolute top-4 right-4 flex items-center gap-2 bg-[#2d2d2d] px-3 py-1.5 rounded-lg border border-[#444] cursor-pointer text-sm">
              <span className="text-xl">🦄</span> Placify 250 <ChevronDown className="w-4 h-4 ml-2" />
            </div>
            
            <div className="flex gap-8 items-center mt-8">
              <div className="flex-1">
                <p className="text-gray-300 text-sm leading-relaxed mb-4">
                  <HelpCircle className="w-4 h-4 inline-block mr-1 text-gray-400" />
                  The Placify 250 is the Placify 150 plus 100 more problems. It's the most beginner friendly list, intended for people completely new to algorithms.
                </p>
                
                <div className="flex gap-8 mt-6">
                  <div className="flex items-center gap-3">
                    <span className="text-[#10B981] font-mono text-sm">Easy</span>
                    <span className="text-white font-mono text-sm">{easySolved}/{easyTotal}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-[#F59E0B] font-mono text-sm">Med</span>
                    <span className="text-white font-mono text-sm">{medSolved}/{medTotal}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-[#EF4444] font-mono text-sm">Hard</span>
                    <span className="text-white font-mono text-sm">{hardSolved}/{hardTotal}</span>
                  </div>
                </div>
              </div>
              
              <div className="w-40 h-40 relative flex-shrink-0">
                <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                  <circle cx="50" cy="50" r="42" fill="none" stroke="#333" strokeWidth="8" />
                  <circle cx="50" cy="50" r="42" fill="none" stroke="#F59E0B" strokeWidth="8" strokeDasharray="264" strokeDashoffset={264 - (264 * totalSolved) / 250} strokeLinecap="round" />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-3xl font-black text-white">{totalSolved}<span className="text-lg text-gray-500 font-normal">/250</span></span>
                  <span className="text-xs text-gray-400 uppercase tracking-widest mt-1">Solved</span>
                </div>
              </div>
            </div>
          </div>

          {/* Topics List / Search */}
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <Search className="w-4 h-4 text-gray-500" />
              <input 
                type="text" 
                placeholder="Search problems..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-[#2d2d2d] border border-[#444] rounded px-3 py-1.5 text-sm text-white focus:outline-none w-64" 
              />
            </div>
          </div>
          
          {/* Problem Accordions */}
          <div className="space-y-3 mt-6">
            {categories.map(cat => {
              let catProblems = problems.filter(p => p.category === cat);
              if (searchQuery) {
                catProblems = catProblems.filter(p => p.title.toLowerCase().includes(searchQuery.toLowerCase()));
              }
              if (catProblems.length === 0) return null; // hide category if no problems match search

              const catTotal = problems.filter(p => p.category === cat).length;
              const catSolved = problems.filter(p => p.category === cat && p.status === 'solved').length;
              const progressPercentage = catTotal > 0 ? (catSolved / catTotal) * 100 : 0;
              const isExpanded = expandedCategories.includes(cat);

              return (
                <div key={cat} className="bg-[#212121] border border-[#333] rounded-xl overflow-hidden shadow-lg">
                  
                  {/* Accordion Header */}
                  <div 
                    onClick={() => toggleCategory(cat)}
                    className="bg-[#2d2d2d] px-6 py-4 flex items-center justify-between border-b border-[#444] cursor-pointer hover:bg-[#333] transition-colors"
                  >
                    <div className="flex items-center gap-4">
                      {isExpanded ? <ChevronDown className="w-5 h-5 text-gray-400" /> : <ChevronRight className="w-5 h-5 text-gray-400" />}
                      <h3 className="text-white font-bold text-lg">{cat}</h3>
                    </div>
                    
                    <div className="flex items-center gap-6">
                      <span className="text-white font-mono text-sm font-bold">
                        {catSolved} <span className="text-gray-500">/ {catTotal}</span>
                      </span>
                      <div className="w-48 bg-[#1a1a1a] rounded-full h-2 overflow-hidden">
                        <div className="bg-[#10B981] h-full" style={{ width: `${progressPercentage}%` }} />
                      </div>
                    </div>
                  </div>
                  
                  {/* Accordion Body (Table) */}
                  {isExpanded && (
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="text-xs text-gray-500 uppercase tracking-wider border-b border-[#333]">
                          <th className="px-6 py-3 font-medium w-16 text-center">Status</th>
                          <th className="px-4 py-3 font-medium w-16 text-center">Star</th>
                          <th className="px-4 py-3 font-medium">Problem</th>
                          <th className="px-4 py-3 font-medium w-32">Difficulty</th>
                          <th className="px-6 py-3 font-medium w-24 text-center">Solution</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#333]">
                        {catProblems.map((prob) => {
                          const leetcodeUrl = `https://leetcode.com/problems/${prob.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}/`;
                          return (
                            <tr key={prob.id} className="hover:bg-[#2d2d2d] transition-colors group">
                              <td className="px-6 py-4 text-center cursor-pointer" onClick={() => toggleProblemStatus(prob.id)}>
                                {prob.status === 'solved' ? (
                                  <CheckCircle2 className="w-5 h-5 text-[#10B981] mx-auto" />
                                ) : (
                                  <div className="w-5 h-5 rounded border-2 border-[#555] mx-auto group-hover:border-gray-400 transition-colors" />
                                )}
                              </td>
                              <td className="px-4 py-4 text-center cursor-pointer" onClick={() => toggleProblemStar(prob.id)}>
                                <Star className={`w-5 h-5 mx-auto transition-colors ${prob.starred ? 'text-yellow-400 fill-yellow-400' : 'text-gray-600 hover:text-yellow-500'}`} />
                              </td>
                              <td className="px-4 py-4 font-medium text-white transition-colors">
                                <a href={leetcodeUrl} target="_blank" rel="noreferrer" className="hover:text-[#66FCF1] transition-colors flex items-center gap-2">
                                  {prob.title}
                                </a>
                              </td>
                              <td className="px-4 py-4">
                                <span className={`text-sm font-bold ${
                                  prob.difficulty === 'Easy' ? 'text-[#10B981]' : 
                                  prob.difficulty === 'Medium' ? 'text-[#F59E0B]' : 'text-[#EF4444]'
                                }`}>
                                  {prob.difficulty}
                                </span>
                              </td>
                              <td className="px-6 py-4 text-center">
                                <a href={leetcodeUrl} target="_blank" rel="noreferrer">
                                  <PlayCircle className="w-5 h-5 text-gray-500 mx-auto hover:text-[#EF4444] cursor-pointer transition-colors" />
                                </a>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Sidebar (Calendar) */}
        <div className="w-80 flex-shrink-0 space-y-4">
          <div className="bg-[#212121] border border-[#333] rounded-xl p-5 shadow-lg">
            <div className="flex items-center justify-between mb-4">
              <ChevronRight className="w-5 h-5 text-gray-500 rotate-180 cursor-pointer" />
              <h3 className="text-white font-bold text-sm">July 2026</h3>
              <ChevronRight className="w-5 h-5 text-gray-500 cursor-pointer" />
            </div>
            
            <div className="flex items-center justify-between text-xs text-gray-400 mb-6 px-2">
              <span>Day 14</span>
              <span className="font-mono">10:33:19 left</span>
            </div>

            <div className="grid grid-cols-7 gap-1 text-center text-xs text-gray-500 mb-2 font-medium">
              <div>S</div><div>M</div><div>T</div><div>W</div><div>T</div><div>F</div><div>S</div>
            </div>
            
            <div className="grid grid-cols-7 gap-1 text-center text-sm font-mono">
              <div className="p-1.5 text-[#555]">-</div><div className="p-1.5 text-[#555]">-</div><div className="p-1.5 text-[#555]">-</div>
              {[1,2,3,4,5,6,7,8,9,10,11,12,13].map(d => (
                <div key={d} className="p-1.5 text-white relative flex items-center justify-center">
                  {d} <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-1 h-1 bg-[#EF4444] rounded-full" />
                </div>
              ))}
              <div className="p-1.5 text-white bg-[#8B5CF6] rounded-full shadow-[0_0_10px_rgba(139,92,246,0.5)] flex items-center justify-center">14</div>
              {[15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31].map(d => (
                <div key={d} className="p-1.5 text-gray-500 flex items-center justify-center">{d}</div>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-4 mt-6">
              <div className="bg-[#2d2d2d] rounded-lg p-3 text-center border border-[#444]">
                <div className="text-xs text-gray-400 mb-1">Current Streak</div>
                <div className="text-white font-bold flex items-center justify-center gap-1"><span className="text-[#F59E0B]">🔥</span> 0 days</div>
              </div>
              <div className="bg-[#2d2d2d] rounded-lg p-3 text-center border border-[#444]">
                <div className="text-xs text-gray-400 mb-1">Best Streak</div>
                <div className="text-white font-bold flex items-center justify-center gap-1"><span className="text-yellow-400">🏆</span> 0 days</div>
              </div>
            </div>
            
            <div className="mt-4 pt-4 border-t border-[#333]">
              <div className="flex items-center justify-between text-xs text-gray-400 mb-2">
                <span className="flex items-center gap-1 text-[#EF4444]">❤️ 1</span>
                <span>0/5 to next</span>
              </div>
              <div className="w-full bg-[#1a1a1a] rounded-full h-1.5">
                <div className="bg-[#EF4444] h-full" style={{ width: '0%' }} />
              </div>
              <p className="text-[10px] text-center text-gray-500 mt-3">Solve one problem a day to keep your streak</p>
            </div>
          </div>
          
          <div className="bg-[#212121] border border-[#333] rounded-xl p-5 shadow-lg">
            <h3 className="text-white font-bold mb-1 text-sm">Unranked</h3>
            <p className="text-xs text-gray-500 mb-4 flex items-center justify-between">0 solved <HelpCircle className="w-3 h-3" /></p>
            
            <div className="flex items-end gap-1 h-24 pt-4 border-b border-[#333]">
              {[10, 15, 8, 20, 30, 25, 40, 35, 45, 50, 40, 60, 55, 70].map((h, i) => (
                <div key={i} className="flex-1 bg-[#333] rounded-t-sm" style={{ height: `${h}%` }} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
