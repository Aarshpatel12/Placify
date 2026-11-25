import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useStore } from '../store/useStore';
import { Button } from '../components/Button';
import { 
  FileText, Check, AlertCircle, Loader2, FileSearch
} from 'lucide-react';

export default function ATS() {
  const user = useStore(state => state.user);
  const updateProfile = useStore(state => state.updateProfile);
  const resumeInputRef = useRef<HTMLInputElement>(null);

  const [atsState, setAtsState] = useState<{
    isScanning: boolean;
    score: number | null;
    strengths: string[];
    weaknesses: string[];
  }>({
    isScanning: false,
    score: null,
    strengths: [],
    weaknesses: []
  });

  const handleResumeUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      updateProfile({ resumeUrl: file.name });
      setAtsState({ isScanning: true, score: null, strengths: [], weaknesses: [] });
      
      // Simulate ATS Scan Engine
      setTimeout(() => {
        const mockScores = [72, 85, 68, 91, 54, 79];
        const randomScore = mockScores[Math.floor(Math.random() * mockScores.length)];
        
        const possibleStrengths = [
          "Strong action verbs detected in Experience section",
          "Education section is clearly formatted",
          "Contact information is easily parsable",
          "Good use of quantifiable metrics (%, $, etc.)",
          "Keywords match typical Software Engineering roles"
        ];
        
        const possibleWeaknesses = [
          "Missing standard sections like 'Skills' or 'Projects'",
          "Complex formatting (tables/columns) might confuse older ATS",
          "File size is slightly large, might cause timeouts",
          "Not enough occurrences of backend framework keywords",
          "Dates in Experience section have inconsistent formatting"
        ];
        
        const shuffle = (arr: any[]) => [...arr].sort(() => 0.5 - Math.random());
        
        setAtsState({
          isScanning: false,
          score: randomScore,
          strengths: shuffle(possibleStrengths).slice(0, 3),
          weaknesses: shuffle(possibleWeaknesses).slice(0, 2)
        });
      }, 2500);
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center text-neon-cyan animate-pulse">
        Loading...
      </div>
    );
  }

  return (
    <div className="flex-1 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 w-full">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-10 text-center">
        <div className="w-16 h-16 rounded-2xl bg-neon-cyan/10 border border-neon-cyan flex items-center justify-center mx-auto mb-4 shadow-[0_0_20px_rgba(102,252,241,0.2)]">
          <FileSearch className="w-8 h-8 text-neon-cyan" />
        </div>
        <h1 className="text-3xl md:text-4xl font-black text-white uppercase tracking-tight mb-3">ATS Scanner Engine</h1>
        <p className="text-gray-400 max-w-2xl mx-auto">Upload your resume to see how well it parses through modern Applicant Tracking Systems. Get instant feedback on formatting, keywords, and match rates.</p>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="bg-dark-surface border border-dark-border rounded-2xl p-6 shadow-lg relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-neon-purple to-neon-cyan opacity-50" />
        
        <input type="file" ref={resumeInputRef} onChange={handleResumeUpload} accept=".pdf,.doc,.docx" className="hidden" />
        
        <div 
          onClick={() => resumeInputRef.current?.click()}
          className="flex flex-col items-center justify-center bg-dark-bg border-2 border-dashed border-gray-600 rounded-xl p-10 hover:border-neon-cyan transition-colors cursor-pointer group"
        >
          <div className="w-16 h-16 rounded-full bg-neon-cyan/5 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
            <FileText className="w-8 h-8 text-neon-cyan opacity-80 group-hover:opacity-100" />
          </div>
          <h3 className="text-white text-lg font-bold group-hover:text-neon-cyan transition-colors mb-2">
            {user.resumeUrl ? "Upload New Resume" : "Click to Upload Resume"}
          </h3>
          <p className="text-gray-500 text-sm mb-4">Supported formats: PDF, DOC, DOCX up to 2MB</p>
          
          {user.resumeUrl && !atsState.isScanning && atsState.score === null && (
             <div className="px-4 py-2 bg-dark-surface border border-dark-border rounded-md text-neon-cyan text-sm flex items-center gap-2 mt-2">
               <Check className="w-4 h-4" /> Currently uploaded: {user.resumeUrl}
             </div>
          )}
        </div>

        {/* ATS SCANNER RESULTS */}
        <AnimatePresence mode="wait">
          {atsState.isScanning && (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="mt-6 bg-dark-bg p-8 rounded-xl border border-neon-cyan/50 flex flex-col items-center justify-center space-y-5 overflow-hidden">
              <Loader2 className="w-10 h-10 text-neon-cyan animate-spin" />
              <p className="text-neon-cyan font-mono animate-pulse text-lg">Running Deep Learning Parser...</p>
              <div className="w-full max-w-lg h-2.5 bg-dark-surface rounded-full overflow-hidden shadow-inner">
                <motion.div initial={{ width: "0%" }} animate={{ width: "100%" }} transition={{ duration: 2.5, ease: "linear" }} className="h-full bg-neon-cyan shadow-[0_0_15px_#66FCF1]" />
              </div>
            </motion.div>
          )}

          {!atsState.isScanning && atsState.score !== null && (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="mt-6 bg-dark-bg p-8 rounded-xl border border-dark-border shadow-2xl overflow-hidden">
              
              <div className="flex flex-col md:flex-row gap-10 items-center md:items-start">
                {/* Score Circle */}
                <div className="flex-shrink-0 flex flex-col items-center justify-center">
                  <div className="relative w-40 h-40 flex items-center justify-center">
                    <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                      <circle cx="50" cy="50" r="45" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="8" />
                      <motion.circle 
                        cx="50" cy="50" r="45" fill="none" stroke={atsState.score > 75 ? "#66FCF1" : atsState.score > 60 ? "#F59E0B" : "#EF4444"} strokeWidth="8" strokeDasharray="283"
                        initial={{ strokeDashoffset: 283 }}
                        animate={{ strokeDashoffset: 283 - (283 * atsState.score) / 100 }}
                        transition={{ duration: 1.5, ease: "easeOut" }}
                        strokeLinecap="round"
                      />
                    </svg>
                    <div className="absolute flex flex-col items-center justify-center">
                      <span className="text-4xl font-black text-white">{atsState.score}%</span>
                    </div>
                  </div>
                  <p className="text-sm font-bold uppercase tracking-widest mt-4 text-gray-400">Match Rate</p>
                </div>

                {/* Feedback */}
                <div className="flex-1 space-y-6 w-full">
                  <div className="bg-dark-surface/50 p-5 rounded-xl border border-dark-border">
                    <h4 className="text-base font-bold text-neon-cyan flex items-center gap-2 mb-3 uppercase tracking-wider"><Check className="w-5 h-5" /> Strengths Detected</h4>
                    <ul className="space-y-3">
                      {atsState.strengths.map((str, idx) => (
                        <li key={idx} className="text-gray-200 text-sm flex items-start gap-3"><span className="text-neon-cyan mt-0.5 shadow-neon-cyan">•</span> {str}</li>
                      ))}
                    </ul>
                  </div>
                  
                  <div className="bg-dark-surface/50 p-5 rounded-xl border border-dark-border">
                    <h4 className="text-base font-bold text-red-400 flex items-center gap-2 mb-3 uppercase tracking-wider"><AlertCircle className="w-5 h-5" /> Critical Issues</h4>
                    <ul className="space-y-3">
                      {atsState.weaknesses.map((wk, idx) => (
                        <li key={idx} className="text-gray-300 text-sm flex items-start gap-3"><span className="text-red-400 mt-0.5">•</span> {wk}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
