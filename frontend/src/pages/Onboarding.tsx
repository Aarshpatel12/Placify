import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../store/useStore';
import { Button } from '../components/Button';
import { User, Terminal, Link, Code, GraduationCap, Wrench, ChevronRight, Check } from 'lucide-react';

export default function Onboarding() {
  const navigate = useNavigate();
  const completeOnboarding = useStore(state => state.completeOnboarding);
  
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    links: { github: '', linkedin: '', leetcode: '' },
    education: { degree: '', institution: '', passingYear: '' },
    keySkills: [] as string[]
  });

  const [skillInput, setSkillInput] = useState("");

  const handleNext = () => {
    if (step < 3) setStep(step + 1);
    else {
      // Complete onboarding and redirect to profile
      completeOnboarding({
        links: formData.links,
        education: [
          {
            degree: formData.education.degree || "B.Tech",
            institution: formData.education.institution || "RGIPT",
            passingYear: formData.education.passingYear || "2027",
            score: "Pursuing"
          }
        ],
        keySkills: formData.keySkills.length ? formData.keySkills : ["React", "TypeScript"]
      });
      navigate('/profile');
    }
  };

  const handleAddSkill = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && skillInput.trim() !== "") {
      setFormData({ ...formData, keySkills: [...formData.keySkills, skillInput.trim()] });
      setSkillInput("");
    }
  };

  return (
    <div className="flex-1 max-w-3xl mx-auto px-4 sm:px-6 py-20 w-full relative min-h-screen flex flex-col justify-center">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-neon-cyan/5 blur-[120px] rounded-full pointer-events-none" />
      
      <div className="relative z-10 text-center mb-10">
        <h1 className="text-4xl font-black text-white mb-2 uppercase tracking-tight">Create Character</h1>
        <p className="text-gray-400">Initialize your Placify profile to enter the Arena.</p>
        
        {/* Step Indicator */}
        <div className="flex items-center justify-center gap-4 mt-8">
          {[1, 2, 3].map(i => (
            <div key={i} className="flex items-center">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ${step >= i ? 'bg-neon-cyan text-black shadow-[0_0_10px_#66FCF1]' : 'bg-dark-surface text-gray-500 border border-dark-border'}`}>
                {step > i ? <Check className="w-4 h-4" /> : i}
              </div>
              {i < 3 && <div className={`w-12 h-1 ${step > i ? 'bg-neon-cyan' : 'bg-dark-border'}`} />}
            </div>
          ))}
        </div>
      </div>

      <div className="bg-dark-surface border border-dark-border rounded-2xl p-8 relative z-10 shadow-2xl overflow-hidden min-h-[400px]">
        <AnimatePresence mode="wait">
          
          {step === 1 && (
            <motion.div
              key="step1"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-6"
            >
              <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-2"><User className="text-neon-cyan" /> Proof of Work Links</h2>
              <div className="space-y-4">
                <div className="relative">
                  <Terminal className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 w-5 h-5" />
                  <input type="text" placeholder="GitHub URL" value={formData.links.github} onChange={e => setFormData({...formData, links: {...formData.links, github: e.target.value}})} className="w-full bg-dark-bg border border-dark-border rounded-lg py-3 pl-10 pr-4 text-white focus:outline-none focus:border-neon-cyan transition-colors" />
                </div>
                <div className="relative">
                  <Link className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 w-5 h-5" />
                  <input type="text" placeholder="LinkedIn URL" value={formData.links.linkedin} onChange={e => setFormData({...formData, links: {...formData.links, linkedin: e.target.value}})} className="w-full bg-dark-bg border border-dark-border rounded-lg py-3 pl-10 pr-4 text-white focus:outline-none focus:border-neon-cyan transition-colors" />
                </div>
                <div className="relative">
                  <Code className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 w-5 h-5" />
                  <input type="text" placeholder="LeetCode / Codeforces URL" value={formData.links.leetcode} onChange={e => setFormData({...formData, links: {...formData.links, leetcode: e.target.value}})} className="w-full bg-dark-bg border border-dark-border rounded-lg py-3 pl-10 pr-4 text-white focus:outline-none focus:border-neon-cyan transition-colors" />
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
              className="space-y-6"
            >
              <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-2"><GraduationCap className="text-neon-cyan" /> The Academy (Education)</h2>
              <div className="space-y-4">
                <input type="text" placeholder="College / University Name" value={formData.education.institution} onChange={e => setFormData({...formData, education: {...formData.education, institution: e.target.value}})} className="w-full bg-dark-bg border border-dark-border rounded-lg py-3 px-4 text-white focus:outline-none focus:border-neon-cyan transition-colors" />
                <input type="text" placeholder="Degree (e.g., B.Tech Computer Science)" value={formData.education.degree} onChange={e => setFormData({...formData, education: {...formData.education, degree: e.target.value}})} className="w-full bg-dark-bg border border-dark-border rounded-lg py-3 px-4 text-white focus:outline-none focus:border-neon-cyan transition-colors" />
                <input type="text" placeholder="Expected Graduation Year" value={formData.education.passingYear} onChange={e => setFormData({...formData, education: {...formData.education, passingYear: e.target.value}})} className="w-full bg-dark-bg border border-dark-border rounded-lg py-3 px-4 text-white focus:outline-none focus:border-neon-cyan transition-colors" />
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
              <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-2"><Wrench className="text-neon-cyan" /> The Arsenal (Skills)</h2>
              <p className="text-gray-400 text-sm mb-4">Type a skill and press Enter to add it to your inventory.</p>
              
              <input 
                type="text" 
                placeholder="e.g. React, Node.js, Python..." 
                value={skillInput} 
                onChange={e => setSkillInput(e.target.value)}
                onKeyDown={handleAddSkill}
                className="w-full bg-dark-bg border border-dark-border rounded-lg py-3 px-4 text-white focus:outline-none focus:border-neon-cyan transition-colors mb-4" 
              />
              
              <div className="flex flex-wrap gap-2">
                {formData.keySkills.map((skill, idx) => (
                  <span key={idx} className="px-3 py-1 bg-neon-cyan/10 border border-neon-cyan/30 text-neon-cyan rounded-md text-sm font-mono flex items-center gap-2">
                    {skill}
                    <button onClick={() => setFormData({...formData, keySkills: formData.keySkills.filter((_, i) => i !== idx)})} className="hover:text-white">&times;</button>
                  </span>
                ))}
              </div>
            </motion.div>
          )}

        </AnimatePresence>

        <div className="mt-10 flex justify-end">
          <Button variant="primary" onClick={handleNext} className="px-8 shadow-[0_0_15px_rgba(102,252,241,0.3)]">
            {step === 3 ? "Complete Registration" : "Next Step"} <ChevronRight className="w-4 h-4 ml-2" />
          </Button>
        </div>
      </div>
    </div>
  );
}
