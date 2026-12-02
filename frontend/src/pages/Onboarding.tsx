import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../store/useStore';
import { apiAnalyzeResume } from '../services/api';
import { Button } from '../components/Button';
import {
  User,
  Terminal,
  Link,
  Code,
  GraduationCap,
  Wrench,
  ChevronRight,
  ChevronLeft,
  Check,
  FileUp,
  Loader2,
  MapPin
} from 'lucide-react';

export default function Onboarding() {
  const navigate = useNavigate();
  const { user, completeOnboarding } = useStore();
  const pdfInputRef = useRef<HTMLInputElement>(null);

  const [step, setStep] = useState(1);
  const [isParsingPdf, setIsParsingPdf] = useState(false);
  const [pdfNotice, setPdfNotice] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    links: {
      github: user?.links?.github || '',
      linkedin: user?.links?.linkedin || '',
      leetcode: user?.links?.leetcode || '',
      codeforces: user?.links?.codeforces || ''
    },
    education: {
      degree: user?.education?.[0]?.degree || 'B.Tech / B.E.',
      institution: user?.college || user?.education?.[0]?.institution || '',
      passingYear: user?.graduationYear || '2027'
    },
    location: user?.location || 'Bengaluru',
    expectedPackage: user?.expectedPackage || '12 - 18 LPA',
    openToWork: true,
    autoApplyEnabled: true,
    keySkills: user?.keySkills || ([] as string[])
  });

  const [skillInput, setSkillInput] = useState('');

  const handlePdfAutoFill = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsParsingPdf(true);
    setPdfNotice('');
    try {
      const { analysis } = await apiAnalyzeResume(file, true);
      setFormData((prev) => ({
        ...prev,
        links: {
          github: prev.links.github || analysis.extractedLinks.github || '',
          linkedin: prev.links.linkedin || analysis.extractedLinks.linkedin || '',
          leetcode: prev.links.leetcode || analysis.extractedLinks.leetcode || '',
          codeforces: prev.links.codeforces
        },
        education: {
          ...prev.education,
          institution: prev.education.institution || analysis.extractedEducation?.[0]?.institution || '',
          passingYear: analysis.extractedEducation?.[0]?.passingYear || prev.education.passingYear
        },
        keySkills: [...new Set([...prev.keySkills, ...analysis.extractedSkills])]
      }));
      setPdfNotice(
        `Parsed ${file.name} (${analysis.isLinkedInPdf ? 'LinkedIn PDF detected!' : `ATS ${analysis.atsScore}%`}) — auto-extracted ${analysis.extractedSkills.length} skills.`
      );
    } catch (err: any) {
      setPdfNotice(err.message || 'Could not parse file.');
    } finally {
      setIsParsingPdf(false);
    }
  };

  const handleNext = async () => {
    if (step < 3) {
      setStep(step + 1);
      return;
    }

    setIsSubmitting(true);
    try {
      await completeOnboarding(
        {
          links: formData.links,
          college: formData.education.institution || 'Independent',
          graduationYear: formData.education.passingYear || '2027',
          location: formData.location || 'Bengaluru',
          country: 'India',
          expectedPackage: formData.expectedPackage,
          openToWork: formData.openToWork,
          autoApplyEnabled: formData.autoApplyEnabled,
          education: [
            {
              degree: formData.education.degree || 'B.Tech / B.E.',
              institution: formData.education.institution || 'Independent',
              passingYear: formData.education.passingYear || '2027',
              score: 'Pursuing'
            }
          ],
          keySkills: formData.keySkills.length ? formData.keySkills : ['React', 'TypeScript', 'Node.js']
        },
        true
      );
      navigate('/profile');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAddSkill = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && skillInput.trim() !== '') {
      e.preventDefault();
      if (!formData.keySkills.includes(skillInput.trim())) {
        setFormData({ ...formData, keySkills: [...formData.keySkills, skillInput.trim()] });
      }
      setSkillInput('');
    }
  };

  return (
    <div className="flex-1 max-w-3xl mx-auto px-4 sm:px-6 py-16 w-full relative min-h-screen flex flex-col justify-center">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-neon-cyan/5 blur-[120px] rounded-full pointer-events-none" />

      <div className="relative z-10 text-center mb-10">
        <h1 className="text-4xl font-black text-white mb-2 uppercase tracking-tight">Sign Up Once</h1>
        <p className="text-gray-400">Connect your developer profiles once. We’ll auto-fetch your stats & rank you across India.</p>

        <div className="flex items-center justify-center gap-4 mt-8">
          {[1, 2, 3].map((i) => (
            <div key={i} className="flex items-center">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ${
                  step >= i
                    ? 'bg-neon-cyan text-black shadow-[0_0_10px_#66FCF1]'
                    : 'bg-dark-surface text-gray-500 border border-dark-border'
                }`}
              >
                {step > i ? <Check className="w-4 h-4" /> : i}
              </div>
              {i < 3 && <div className={`w-12 h-1 ${step > i ? 'bg-neon-cyan' : 'bg-dark-border'}`} />}
            </div>
          ))}
        </div>
      </div>

      <div className="bg-dark-surface border border-dark-border rounded-2xl p-8 relative z-10 shadow-2xl overflow-hidden min-h-[420px]">
        <AnimatePresence mode="wait">
          {step === 1 && (
            <motion.div
              key="step1"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-5"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                  <User className="text-neon-cyan" /> Connect Developer Profiles
                </h2>
                <div>
                  <input type="file" ref={pdfInputRef} onChange={handlePdfAutoFill} accept=".pdf,.doc,.docx,.txt" className="hidden" />
                  <Button variant="outline" neonColor="purple" type="button" onClick={() => pdfInputRef.current?.click()} className="text-xs py-2 px-3 gap-1.5">
                    {isParsingPdf ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileUp className="w-4 h-4" />}
                    Auto-Fill from Resume / LinkedIn PDF
                  </Button>
                </div>
              </div>

              {pdfNotice && (
                <div className="text-xs font-mono text-neon-cyan bg-neon-cyan/10 border border-neon-cyan/30 rounded-lg p-3">
                  {pdfNotice}
                </div>
              )}

              <div className="space-y-4">
                <div className="relative">
                  <Terminal className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 w-5 h-5" />
                  <input
                    type="text"
                    placeholder="GitHub URL or username (e.g. https://github.com/Aarshpatel12)"
                    value={formData.links.github}
                    onChange={(e) => setFormData({ ...formData, links: { ...formData.links, github: e.target.value } })}
                    className="w-full bg-dark-bg border border-dark-border rounded-lg py-3 pl-10 pr-4 text-white focus:outline-none focus:border-neon-cyan"
                  />
                </div>
                <div className="relative">
                  <Code className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 w-5 h-5" />
                  <input
                    type="text"
                    placeholder="LeetCode URL or username (e.g. https://leetcode.com/u/username)"
                    value={formData.links.leetcode}
                    onChange={(e) => setFormData({ ...formData, links: { ...formData.links, leetcode: e.target.value } })}
                    className="w-full bg-dark-bg border border-dark-border rounded-lg py-3 pl-10 pr-4 text-white focus:outline-none focus:border-neon-cyan"
                  />
                </div>
                <div className="relative">
                  <Code className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 w-5 h-5" />
                  <input
                    type="text"
                    placeholder="Codeforces handle or URL (optional)"
                    value={formData.links.codeforces}
                    onChange={(e) => setFormData({ ...formData, links: { ...formData.links, codeforces: e.target.value } })}
                    className="w-full bg-dark-bg border border-dark-border rounded-lg py-3 pl-10 pr-4 text-white focus:outline-none focus:border-neon-cyan"
                  />
                </div>
                <div className="relative">
                  <Link className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 w-5 h-5" />
                  <input
                    type="text"
                    placeholder="LinkedIn Profile URL"
                    value={formData.links.linkedin}
                    onChange={(e) => setFormData({ ...formData, links: { ...formData.links, linkedin: e.target.value } })}
                    className="w-full bg-dark-bg border border-dark-border rounded-lg py-3 pl-10 pr-4 text-white focus:outline-none focus:border-neon-cyan"
                  />
                </div>
              </div>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div
              key="step2"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-5"
            >
              <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                <GraduationCap className="text-neon-cyan" /> Campus, City & Hiring Preferences
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input
                  type="text"
                  placeholder="College / University Name"
                  value={formData.education.institution}
                  onChange={(e) => setFormData({ ...formData, education: { ...formData.education, institution: e.target.value } })}
                  className="sm:col-span-2 w-full bg-dark-bg border border-dark-border rounded-lg py-3 px-4 text-white focus:outline-none focus:border-neon-cyan"
                />
                <input
                  type="text"
                  placeholder="Degree (e.g., B.Tech CSE)"
                  value={formData.education.degree}
                  onChange={(e) => setFormData({ ...formData, education: { ...formData.education, degree: e.target.value } })}
                  className="w-full bg-dark-bg border border-dark-border rounded-lg py-3 px-4 text-white focus:outline-none focus:border-neon-cyan"
                />
                <input
                  type="text"
                  placeholder="Graduation Year (e.g., 2027)"
                  value={formData.education.passingYear}
                  onChange={(e) => setFormData({ ...formData, education: { ...formData.education, passingYear: e.target.value } })}
                  className="w-full bg-dark-bg border border-dark-border rounded-lg py-3 px-4 text-white focus:outline-none focus:border-neon-cyan"
                />
                <div className="relative">
                  <MapPin className="w-4 h-4 text-gray-500 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Current City in India (e.g., Bengaluru)"
                    value={formData.location}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                    className="w-full bg-dark-bg border border-dark-border rounded-lg py-3 pl-9 pr-4 text-white focus:outline-none focus:border-neon-cyan"
                  />
                </div>
                <input
                  type="text"
                  placeholder="Expected Package (e.g., 12 - 18 LPA)"
                  value={formData.expectedPackage}
                  onChange={(e) => setFormData({ ...formData, expectedPackage: e.target.value })}
                  className="w-full bg-dark-bg border border-dark-border rounded-lg py-3 px-4 text-white focus:outline-none focus:border-neon-cyan"
                />
              </div>

              <div className="space-y-3 pt-2">
                <label className="flex items-center gap-3 text-sm text-gray-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.openToWork}
                    onChange={(e) => setFormData({ ...formData, openToWork: e.target.checked })}
                    className="accent-neon-cyan w-4 h-4"
                  />
                  Show me as Open-to-Work on the India Ranklist for HRs
                </label>
                <label className="flex items-center gap-3 text-sm text-gray-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.autoApplyEnabled}
                    onChange={(e) => setFormData({ ...formData, autoApplyEnabled: e.target.checked })}
                    className="accent-neon-cyan w-4 h-4"
                  />
                  Enable 1-Click Auto-Match for eligible tech jobs
                </label>
              </div>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div
              key="step3"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-6"
            >
              <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                <Wrench className="text-neon-cyan" /> The Arsenal (Skills)
              </h2>
              <p className="text-gray-400 text-sm">
                Add skills or keep the ones extracted from your resume. We will also pull top languages directly from your GitHub repositories!
              </p>

              <input
                type="text"
                placeholder="e.g. React, Node.js, Python... (press Enter)"
                value={skillInput}
                onChange={(e) => setSkillInput(e.target.value)}
                onKeyDown={handleAddSkill}
                className="w-full bg-dark-bg border border-dark-border rounded-lg py-3 px-4 text-white focus:outline-none focus:border-neon-cyan"
              />

              <div className="flex flex-wrap gap-2">
                {formData.keySkills.map((skill, idx) => (
                  <span
                    key={idx}
                    className="px-3 py-1 bg-neon-cyan/10 border border-neon-cyan/30 text-neon-cyan rounded-md text-sm font-mono flex items-center gap-2"
                  >
                    {skill}
                    <button
                      type="button"
                      onClick={() => setFormData({ ...formData, keySkills: formData.keySkills.filter((_, i) => i !== idx) })}
                      className="hover:text-white"
                    >
                      &times;
                    </button>
                  </span>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="mt-10 flex justify-between items-center">
          {step > 1 ? (
            <Button variant="outline" neonColor="purple" onClick={() => setStep(step - 1)} className="px-6">
              <ChevronLeft className="w-4 h-4 mr-1" /> Back
            </Button>
          ) : (
            <div />
          )}
          <Button variant="primary" disabled={isSubmitting} onClick={handleNext} className="px-8 shadow-[0_0_15px_rgba(102,252,241,0.3)]">
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" /> Syncing Live Stats...
              </>
            ) : step === 3 ? (
              'Sync Profiles & Enter India Ranklist'
            ) : (
              'Next Step'
            )}
            {!isSubmitting && <ChevronRight className="w-4 h-4 ml-2" />}
          </Button>
        </div>
      </div>
    </div>
  );
}
