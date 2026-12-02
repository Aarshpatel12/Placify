import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useStore } from '../store/useStore';
import { apiAnalyzeResume } from '../services/api';
import type { ATSAnalysis } from '../types';
import { Button } from '../components/Button';
import { FileText, Check, AlertCircle, Loader2, FileSearch, Sparkles } from 'lucide-react';

export default function ATS() {
  const { user, setUser, setAuthModalOpen } = useStore();
  const resumeInputRef = useRef<HTMLInputElement>(null);

  const [autoFillEnabled, setAutoFillEnabled] = useState(true);
  const [isScanning, setIsScanning] = useState(false);
  const [error, setError] = useState('');
  const [analysis, setAnalysis] = useState<ATSAnalysis | null>(null);
  const [uploadedName, setUploadedName] = useState('');

  const handleResumeUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsScanning(true);
    setError('');
    setAnalysis(null);
    setUploadedName(file.name);

    try {
      const res = await apiAnalyzeResume(file, autoFillEnabled);
      setAnalysis(res.analysis);
      if (res.user) {
        setUser(res.user);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to parse document.');
    } finally {
      setIsScanning(false);
    }
  };

  return (
    <div className="flex-1 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 w-full">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-10 text-center">
        <div className="w-16 h-16 rounded-2xl bg-neon-cyan/10 border border-neon-cyan flex items-center justify-center mx-auto mb-4 shadow-[0_0_20px_rgba(102,252,241,0.2)]">
          <FileSearch className="w-8 h-8 text-neon-cyan" />
        </div>
        <h1 className="text-3xl md:text-4xl font-black text-white uppercase tracking-tight mb-3">
          ATS & LinkedIn PDF Parser
        </h1>
        <p className="text-gray-400 max-w-2xl mx-auto">
          Upload your Resume or LinkedIn <strong>"Save to PDF"</strong> export. Our parser extracts real keywords, links, and section metrics to compute your ATS score and auto-fill your Placify profile.
        </p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="bg-dark-surface border border-dark-border rounded-2xl p-6 shadow-lg relative overflow-hidden"
      >
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-neon-purple to-neon-cyan opacity-50" />

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <label className="flex items-center gap-2 text-sm text-gray-300 cursor-pointer">
            <input
              type="checkbox"
              checked={autoFillEnabled}
              onChange={(e) => setAutoFillEnabled(e.target.checked)}
              className="accent-neon-cyan w-4 h-4"
            />
            <Sparkles className="w-4 h-4 text-neon-cyan" />
            Auto-fill my Placify skills, links & education from this PDF
          </label>
          {!user && (
            <Button variant="outline" neonColor="cyan" onClick={() => setAuthModalOpen(true)} className="text-xs py-1.5 px-3">
              Sign in to Save Score to Ranklist
            </Button>
          )}
        </div>

        <input type="file" ref={resumeInputRef} onChange={handleResumeUpload} accept=".pdf,.doc,.docx,.txt" className="hidden" />

        <div
          onClick={() => resumeInputRef.current?.click()}
          className="flex flex-col items-center justify-center bg-dark-bg border-2 border-dashed border-gray-600 rounded-xl p-10 hover:border-neon-cyan transition-colors cursor-pointer group"
        >
          <div className="w-16 h-16 rounded-full bg-neon-cyan/5 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
            <FileText className="w-8 h-8 text-neon-cyan opacity-80 group-hover:opacity-100" />
          </div>
          <h3 className="text-white text-lg font-bold group-hover:text-neon-cyan transition-colors mb-2">
            {uploadedName || user?.resumeUrl ? 'Upload New Resume / LinkedIn PDF' : 'Click to Upload Resume / LinkedIn PDF'}
          </h3>
          <p className="text-gray-500 text-sm mb-4">Supported formats: PDF, DOC, DOCX, TXT up to 5MB</p>

          {(uploadedName || user?.resumeUrl) && !isScanning && (
            <div className="px-4 py-2 bg-dark-surface border border-dark-border rounded-md text-neon-cyan text-sm flex items-center gap-2 mt-2">
              <Check className="w-4 h-4" /> Latest file: {uploadedName || user?.resumeUrl}
            </div>
          )}
        </div>

        {error && (
          <div className="mt-4 bg-red-500/10 border border-red-500/40 text-red-400 p-4 rounded-xl text-sm">
            {error}
          </div>
        )}

        <AnimatePresence mode="wait">
          {isScanning && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="mt-6 bg-dark-bg p-8 rounded-xl border border-neon-cyan/50 flex flex-col items-center justify-center space-y-5 overflow-hidden"
            >
              <Loader2 className="w-10 h-10 text-neon-cyan animate-spin" />
              <p className="text-neon-cyan font-mono animate-pulse text-lg">Parsing Document & Extracting Skills...</p>
            </motion.div>
          )}

          {!isScanning && analysis && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="mt-6 bg-dark-bg p-8 rounded-xl border border-dark-border shadow-2xl overflow-hidden space-y-6"
            >
              <div className="flex flex-col md:flex-row gap-10 items-center md:items-start">
                <div className="flex-shrink-0 flex flex-col items-center justify-center">
                  <div className="relative w-40 h-40 flex items-center justify-center">
                    <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                      <circle cx="50" cy="50" r="45" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="8" />
                      <motion.circle
                        cx="50"
                        cy="50"
                        r="45"
                        fill="none"
                        stroke={analysis.atsScore > 75 ? '#66FCF1' : analysis.atsScore > 60 ? '#F59E0B' : '#EF4444'}
                        strokeWidth="8"
                        strokeDasharray="283"
                        initial={{ strokeDashoffset: 283 }}
                        animate={{ strokeDashoffset: 283 - (283 * analysis.atsScore) / 100 }}
                        transition={{ duration: 1.2, ease: 'easeOut' }}
                        strokeLinecap="round"
                      />
                    </svg>
                    <div className="absolute flex flex-col items-center justify-center">
                      <span className="text-4xl font-black text-white">{analysis.atsScore}%</span>
                    </div>
                  </div>
                  <p className="text-sm font-bold uppercase tracking-widest mt-4 text-gray-400">
                    {analysis.isLinkedInPdf ? 'LinkedIn PDF Verified' : 'ATS Match Rate'}
                  </p>
                  <p className="text-xs text-gray-500 font-mono mt-1">{analysis.wordCount} words parsed</p>
                </div>

                <div className="flex-1 space-y-5 w-full">
                  <div className="bg-dark-surface/50 p-5 rounded-xl border border-dark-border">
                    <h4 className="text-base font-bold text-neon-cyan flex items-center gap-2 mb-3 uppercase tracking-wider">
                      <Check className="w-5 h-5" /> Strengths Detected
                    </h4>
                    <ul className="space-y-2.5">
                      {analysis.strengths.map((str, idx) => (
                        <li key={idx} className="text-gray-200 text-sm flex items-start gap-2.5">
                          <span className="text-neon-cyan mt-0.5">•</span> {str}
                        </li>
                      ))}
                    </ul>
                  </div>

                  {analysis.weaknesses.length > 0 && (
                    <div className="bg-dark-surface/50 p-5 rounded-xl border border-dark-border">
                      <h4 className="text-base font-bold text-red-400 flex items-center gap-2 mb-3 uppercase tracking-wider">
                        <AlertCircle className="w-5 h-5" /> Improvements Recommended
                      </h4>
                      <ul className="space-y-2.5">
                        {analysis.weaknesses.map((wk, idx) => (
                          <li key={idx} className="text-gray-300 text-sm flex items-start gap-2.5">
                            <span className="text-red-400 mt-0.5">•</span> {wk}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {analysis.extractedSkills.length > 0 && (
                    <div className="bg-dark-surface/50 p-5 rounded-xl border border-dark-border">
                      <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">
                        Extracted Technical Skills ({analysis.extractedSkills.length})
                      </h4>
                      <div className="flex flex-wrap gap-2">
                        {analysis.extractedSkills.map((sk) => (
                          <span key={sk} className="px-2.5 py-1 text-xs font-mono bg-dark-bg border border-neon-cyan/30 text-neon-cyan rounded">
                            {sk}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
