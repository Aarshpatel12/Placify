import React, { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { useStore } from '../store/useStore';
import { Button } from '../components/Button';
import { Modal } from '../components/Modal';
import { 
  MapPin, User, Calendar, Phone, Mail, CheckCircle2, 
  Briefcase, GraduationCap, Code, Award, FileText,
  Terminal, Link, ExternalLink, Pencil, Plus, Trash2
} from 'lucide-react';
import type { User as UserType, Education, Experience } from '../types';

export default function Profile() {
  const user = useStore(state => state.user);
  const updateProfile = useStore(state => state.updateProfile);

  const [editingSection, setEditingSection] = useState<'identity' | 'links' | 'skills' | 'education' | 'experience' | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const resumeInputRef = useRef<HTMLInputElement>(null);

  // Local state for forms
  const [identityData, setIdentityData] = useState({ name: '', title: '', location: '', gender: '', dob: '', phone: '', avatarUrl: '' });
  const [linksData, setLinksData] = useState({ github: '', linkedin: '', leetcode: '' });
  const [skillsData, setSkillsData] = useState<string[]>([]);
  const [skillInput, setSkillInput] = useState('');
  const [educationData, setEducationData] = useState<Education[]>([]);
  const [experienceData, setExperienceData] = useState<Experience[]>([]);

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center text-neon-cyan animate-pulse">
        Loading Character Profile...
      </div>
    );
  }

  const handleEditClick = (section: any) => {
    if (section === 'identity') {
      setIdentityData({
        name: user.name || '', title: user.title || '', location: user.location || '',
        gender: user.gender || '', dob: user.dob || '', phone: user.phone || '',
        avatarUrl: user.avatarUrl || ''
      });
    } else if (section === 'links') {
      setLinksData({
        github: user.links?.github || '', linkedin: user.links?.linkedin || '', leetcode: user.links?.leetcode || ''
      });
    } else if (section === 'skills') {
      setSkillsData([...(user.keySkills || [])]);
      setSkillInput('');
    } else if (section === 'education') {
      setEducationData([...(user.education || [])]);
    } else if (section === 'experience') {
      setExperienceData([...(user.experiences || [])]);
    }
    setEditingSection(section);
  };

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        updateProfile({ avatarUrl: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleResumeUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      updateProfile({ resumeUrl: file.name });
    }
  };

  const handleSave = () => {
    if (editingSection === 'identity') updateProfile({ ...identityData });
    else if (editingSection === 'links') updateProfile({ links: linksData });
    else if (editingSection === 'skills') updateProfile({ keySkills: skillsData });
    else if (editingSection === 'education') updateProfile({ education: educationData });
    else if (editingSection === 'experience') updateProfile({ experiences: experienceData });
    
    setEditingSection(null);
  };

  const Section = ({ title, icon: Icon, children, onAdd, onEdit }: any) => (
    <div className="bg-dark-surface border border-dark-border rounded-2xl p-6 shadow-lg mb-6 group relative overflow-hidden">
      <div className="absolute top-0 left-0 w-1 h-full bg-neon-purple opacity-0 group-hover:opacity-100 transition-opacity" />
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold text-white flex items-center gap-2">
          <Icon className="text-neon-cyan w-5 h-5" /> {title}
        </h2>
        <div className="flex gap-3">
          {onAdd && (
            <button onClick={onAdd} className="text-neon-cyan text-sm font-bold uppercase tracking-wider hover:text-white transition-colors flex items-center gap-1">
              <Plus className="w-4 h-4" /> Add
            </button>
          )}
          {onEdit && (
            <button onClick={onEdit} className="text-gray-400 hover:text-neon-cyan transition-colors">
              <Pencil className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
      {children}
    </div>
  );

  return (
    <div className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full flex flex-col lg:flex-row gap-8">
      
      {/* LEFT COLUMN: IDENTITY & LINKS */}
      <div className="w-full lg:w-1/3 shrink-0 space-y-6">
        
        {/* Main Identity Card */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          className="bg-dark-surface border border-dark-border rounded-2xl p-6 shadow-[0_0_20px_rgba(102,252,241,0.05)] relative overflow-hidden group"
        >
          <div className="absolute top-0 left-0 w-full h-24 bg-gradient-to-br from-neon-purple/20 to-neon-cyan/20 opacity-50" />
          
          <button 
            onClick={() => handleEditClick('identity')}
            className="absolute top-4 right-4 z-20 text-gray-400 hover:text-neon-cyan opacity-0 group-hover:opacity-100 transition-opacity bg-dark-bg/50 p-2 rounded-full"
          >
            <Pencil className="w-4 h-4" />
          </button>

          <div className="relative z-10 flex flex-col items-center text-center">
            <div className="relative mb-4 group/avatar cursor-pointer" onClick={() => fileInputRef.current?.click()}>
              <input type="file" ref={fileInputRef} onChange={handleAvatarUpload} accept="image/*" className="hidden" />
              <div className="w-28 h-28 rounded-full border-4 border-dark-surface shadow-2xl bg-dark-bg overflow-hidden relative">
                <img src={user.avatarUrl} alt="Avatar" className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-black/60 flex items-center justify-center opacity-0 group-hover/avatar:opacity-100 transition-opacity">
                  <Pencil className="w-6 h-6 text-white" />
                </div>
              </div>
              <div className="absolute bottom-0 right-0 bg-neon-cyan text-black p-1 rounded-full border-2 border-dark-surface z-10">
                <CheckCircle2 className="w-4 h-4" />
              </div>
            </div>
            
            <h1 className="text-2xl font-black text-white uppercase tracking-tight mb-1">{user.name}</h1>
            <p className="text-neon-cyan font-mono text-sm mb-4">Level {Math.floor(user.publicSkillScore / 1000)} • {user.title || 'Novice Developer'}</p>
            
            <div className="w-full space-y-3 text-sm text-gray-400 mt-4 pt-4 border-t border-dark-border text-left">
              {user.location && <div className="flex items-center gap-3"><MapPin className="w-4 h-4 text-gray-500" /> {user.location}</div>}
              {user.gender && <div className="flex items-center gap-3"><User className="w-4 h-4 text-gray-500" /> {user.gender}</div>}
              {user.dob && <div className="flex items-center gap-3"><Calendar className="w-4 h-4 text-gray-500" /> {user.dob}</div>}
              {user.phone && <div className="flex items-center gap-3"><Phone className="w-4 h-4 text-gray-500" /> {user.phone}</div>}
              {user.email && (
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3"><Mail className="w-4 h-4 text-gray-500" /> {user.email}</div>
                  <span className="text-neon-cyan text-xs font-bold uppercase tracking-widest flex items-center gap-1"><CheckCircle2 className="w-3 h-3" /> Verified</span>
                </div>
              )}
            </div>
          </div>
        </motion.div>

        {/* Social Links */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <Section title="Social Artifacts" icon={ExternalLink} onEdit={() => handleEditClick('links')}>
            <div className="space-y-4">
              {user.links?.github && (
                <a href={user.links.github} target="_blank" rel="noreferrer" className="flex items-center justify-between p-3 rounded-xl bg-dark-bg border border-dark-border hover:border-gray-500 transition-colors group">
                  <div className="flex items-center gap-3 text-gray-300 group-hover:text-white"><Terminal className="w-5 h-5" /> GitHub Profile</div>
                  <ExternalLink className="w-4 h-4 text-gray-600 group-hover:text-neon-cyan" />
                </a>
              )}
              {user.links?.linkedin && (
                <a href={user.links.linkedin} target="_blank" rel="noreferrer" className="flex items-center justify-between p-3 rounded-xl bg-dark-bg border border-dark-border hover:border-gray-500 transition-colors group">
                  <div className="flex items-center gap-3 text-gray-300 group-hover:text-white"><Link className="w-5 h-5" /> LinkedIn Profile</div>
                  <ExternalLink className="w-4 h-4 text-gray-600 group-hover:text-neon-cyan" />
                </a>
              )}
              {user.links?.leetcode && (
                <a href={user.links.leetcode} target="_blank" rel="noreferrer" className="flex items-center justify-between p-3 rounded-xl bg-dark-bg border border-dark-border hover:border-gray-500 transition-colors group">
                  <div className="flex items-center gap-3 text-gray-300 group-hover:text-white"><Code className="w-5 h-5" /> LeetCode Profile</div>
                  <ExternalLink className="w-4 h-4 text-gray-600 group-hover:text-neon-cyan" />
                </a>
              )}
              {(!user.links?.github && !user.links?.linkedin && !user.links?.leetcode) && (
                <p className="text-gray-500 text-sm">No social links added.</p>
              )}
            </div>
          </Section>
        </motion.div>

      </div>

      {/* RIGHT COLUMN: CORE PROFILE SECTIONS */}
      <div className="flex-1 space-y-6">
        
        {/* Education Section */}
        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 }}>
          <Section title="The Academy (Education)" icon={GraduationCap} onEdit={() => handleEditClick('education')}>
            <div className="space-y-6">
              {user.education?.map((edu, idx) => (
                <div key={idx} className="relative pl-6 border-l-2 border-dark-border pb-6 last:pb-0 group">
                  <div className="absolute w-3 h-3 bg-neon-cyan rounded-full -left-[7px] top-1 shadow-[0_0_10px_#66FCF1] opacity-50 group-hover:opacity-100 transition-opacity" />
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="text-lg font-bold text-white mb-1">{edu.degree}</h3>
                      <p className="text-gray-400 text-sm mb-2">{edu.institution}</p>
                      <p className="text-gray-500 text-xs font-mono uppercase tracking-widest">Graduating {edu.passingYear} • Score: {edu.score}</p>
                    </div>
                  </div>
                </div>
              ))}
              {(!user.education || user.education.length === 0) && <p className="text-gray-500 text-sm">No education history added.</p>}
            </div>
          </Section>
        </motion.div>

        {/* Skills Section */}
        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }}>
          <Section title="Key Skills" icon={Code} onEdit={() => handleEditClick('skills')}>
            <div className="flex flex-wrap gap-3">
              {user.keySkills?.map((skill, idx) => (
                <span key={idx} className="px-4 py-2 bg-dark-bg border border-dark-border text-gray-300 rounded-lg text-sm font-mono hover:border-neon-cyan hover:text-neon-cyan transition-colors cursor-default">
                  {skill}
                </span>
              ))}
              {(!user.keySkills || user.keySkills.length === 0) && <p className="text-gray-500 text-sm">No skills added.</p>}
            </div>
          </Section>
        </motion.div>

        {/* Experience Section */}
        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 }}>
          <Section title="Proof of Work (Experience)" icon={Briefcase} onEdit={() => handleEditClick('experience')}>
            <div className="space-y-6">
              {user.experiences?.map((exp, idx) => (
                <div key={idx} className="flex gap-4 group">
                  <div className="w-12 h-12 rounded-xl bg-dark-bg border border-dark-border flex flex-col items-center justify-center shrink-0 group-hover:border-neon-purple transition-colors">
                    {exp.type === "Internship" ? <Briefcase className="w-5 h-5 text-neon-purple" /> : <Code className="w-5 h-5 text-neon-cyan" />}
                  </div>
                  <div className="flex-1 flex justify-between items-start">
                    <div>
                      <h3 className="text-lg font-bold text-white mb-1">{exp.title}</h3>
                      <p className="text-gray-400 text-sm mb-2">{exp.company}</p>
                      <p className="text-gray-500 text-xs font-mono uppercase tracking-widest">{exp.duration}</p>
                    </div>
                  </div>
                </div>
              ))}
              {(!user.experiences || user.experiences.length === 0) && <p className="text-gray-500 text-sm">No experience added.</p>}
            </div>
          </Section>
        </motion.div>

        {/* Resume Section */}
        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.4 }}>
          <Section title="Resume Inventory" icon={FileText}>
            <input type="file" ref={resumeInputRef} onChange={handleResumeUpload} accept=".pdf,.doc,.docx" className="hidden" />
            <div className="flex flex-col md:flex-row items-center justify-between bg-dark-bg border border-dashed border-gray-600 rounded-xl p-6 hover:border-neon-cyan transition-colors group">
              <div className="flex items-center gap-4 mb-4 md:mb-0">
                <div className="w-12 h-12 rounded-full bg-neon-cyan/10 flex items-center justify-center">
                  <FileText className="w-6 h-6 text-neon-cyan" />
                </div>
                <div>
                  <h3 className="text-white font-bold group-hover:text-neon-cyan transition-colors">{user.resumeUrl || "No Resume Uploaded"}</h3>
                  <p className="text-gray-500 text-xs">Supported formats: pdf, doc, docx up to 2MB</p>
                </div>
              </div>
              <Button variant="outline" neonColor="cyan" onClick={() => resumeInputRef.current?.click()}>
                Update Resume
              </Button>
            </div>
          </Section>
        </motion.div>

      </div>

      {/* MODALS */}
      <Modal isOpen={editingSection === 'identity'} onClose={() => setEditingSection(null)} title="Edit Character Identity">
        <div className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div><label className="text-xs font-semibold text-neon-cyan uppercase tracking-wider mb-2 block">Full Name</label><input type="text" value={identityData.name} onChange={e => setIdentityData({...identityData, name: e.target.value})} className="w-full bg-dark-bg border border-dark-border/50 rounded-lg py-3 px-4 text-white focus:outline-none focus:ring-2 focus:ring-neon-cyan/50 focus:border-neon-cyan transition-all shadow-inner" /></div>
            <div><label className="text-xs font-semibold text-neon-cyan uppercase tracking-wider mb-2 block">Title / Role</label><input type="text" value={identityData.title} onChange={e => setIdentityData({...identityData, title: e.target.value})} className="w-full bg-dark-bg border border-dark-border/50 rounded-lg py-3 px-4 text-white focus:outline-none focus:ring-2 focus:ring-neon-cyan/50 focus:border-neon-cyan transition-all shadow-inner" /></div>
            <div><label className="text-xs font-semibold text-neon-cyan uppercase tracking-wider mb-2 block">Location</label><input type="text" value={identityData.location} onChange={e => setIdentityData({...identityData, location: e.target.value})} className="w-full bg-dark-bg border border-dark-border/50 rounded-lg py-3 px-4 text-white focus:outline-none focus:ring-2 focus:ring-neon-cyan/50 focus:border-neon-cyan transition-all shadow-inner" /></div>
            <div><label className="text-xs font-semibold text-neon-cyan uppercase tracking-wider mb-2 block">Gender</label><input type="text" value={identityData.gender} onChange={e => setIdentityData({...identityData, gender: e.target.value})} className="w-full bg-dark-bg border border-dark-border/50 rounded-lg py-3 px-4 text-white focus:outline-none focus:ring-2 focus:ring-neon-cyan/50 focus:border-neon-cyan transition-all shadow-inner" /></div>
            <div><label className="text-xs font-semibold text-neon-cyan uppercase tracking-wider mb-2 block">Date of Birth</label><input type="text" value={identityData.dob} onChange={e => setIdentityData({...identityData, dob: e.target.value})} className="w-full bg-dark-bg border border-dark-border/50 rounded-lg py-3 px-4 text-white focus:outline-none focus:ring-2 focus:ring-neon-cyan/50 focus:border-neon-cyan transition-all shadow-inner" /></div>
            <div><label className="text-xs font-semibold text-neon-cyan uppercase tracking-wider mb-2 block">Phone Number</label><input type="text" value={identityData.phone} onChange={e => setIdentityData({...identityData, phone: e.target.value})} className="w-full bg-dark-bg border border-dark-border/50 rounded-lg py-3 px-4 text-white focus:outline-none focus:ring-2 focus:ring-neon-cyan/50 focus:border-neon-cyan transition-all shadow-inner" /></div>
          </div>
          <div className="pt-4 border-t border-dark-border mt-2">
            <Button variant="primary" onClick={handleSave} className="w-full shadow-[0_0_15px_rgba(102,252,241,0.3)] py-3">Save Identity Updates</Button>
          </div>
        </div>
      </Modal>

      <Modal isOpen={editingSection === 'links'} onClose={() => setEditingSection(null)} title="Edit Social Artifacts">
        <div className="space-y-5">
          <div><label className="text-xs font-semibold text-neon-cyan uppercase tracking-wider mb-2 block">GitHub Profile URL</label><input type="text" value={linksData.github} onChange={e => setLinksData({...linksData, github: e.target.value})} className="w-full bg-dark-bg border border-dark-border/50 rounded-lg py-3 px-4 text-white focus:outline-none focus:ring-2 focus:ring-neon-cyan/50 focus:border-neon-cyan transition-all shadow-inner" /></div>
          <div><label className="text-xs font-semibold text-neon-cyan uppercase tracking-wider mb-2 block">LinkedIn Profile URL</label><input type="text" value={linksData.linkedin} onChange={e => setLinksData({...linksData, linkedin: e.target.value})} className="w-full bg-dark-bg border border-dark-border/50 rounded-lg py-3 px-4 text-white focus:outline-none focus:ring-2 focus:ring-neon-cyan/50 focus:border-neon-cyan transition-all shadow-inner" /></div>
          <div><label className="text-xs font-semibold text-neon-cyan uppercase tracking-wider mb-2 block">LeetCode Profile URL</label><input type="text" value={linksData.leetcode} onChange={e => setLinksData({...linksData, leetcode: e.target.value})} className="w-full bg-dark-bg border border-dark-border/50 rounded-lg py-3 px-4 text-white focus:outline-none focus:ring-2 focus:ring-neon-cyan/50 focus:border-neon-cyan transition-all shadow-inner" /></div>
          <div className="pt-4 border-t border-dark-border mt-2">
            <Button variant="primary" onClick={handleSave} className="w-full shadow-[0_0_15px_rgba(102,252,241,0.3)] py-3">Update Artifacts</Button>
          </div>
        </div>
      </Modal>

      <Modal isOpen={editingSection === 'skills'} onClose={() => setEditingSection(null)} title="Edit Key Skills">
        <div className="space-y-5">
          <div>
            <label className="text-xs font-semibold text-neon-cyan uppercase tracking-wider mb-2 block">Add New Skill</label>
            <input 
              type="text" placeholder="Type a skill and press Enter" 
              value={skillInput} onChange={e => setSkillInput(e.target.value)}
              onKeyDown={e => {
                if (e.key === 'Enter' && skillInput.trim()) {
                  setSkillsData([...skillsData, skillInput.trim()]);
                  setSkillInput('');
                }
              }}
              className="w-full bg-dark-bg border border-dark-border/50 rounded-lg py-3 px-4 text-white focus:outline-none focus:ring-2 focus:ring-neon-cyan/50 focus:border-neon-cyan transition-all shadow-inner" 
            />
          </div>
          <div className="flex flex-wrap gap-2 mt-4 bg-dark-bg/50 p-4 rounded-xl border border-dark-border/30 min-h-[100px]">
            {skillsData.length === 0 && <p className="text-gray-500 text-sm italic w-full text-center mt-2">No skills added yet.</p>}
            {skillsData.map((skill, idx) => (
              <span key={idx} className="px-3 py-1.5 bg-neon-cyan/10 border border-neon-cyan/30 text-neon-cyan rounded-md text-sm font-mono flex items-center gap-2 hover:bg-neon-cyan/20 transition-colors">
                {skill}
                <button onClick={() => setSkillsData(skillsData.filter((_, i) => i !== idx))} className="hover:text-white transition-colors"><X className="w-3 h-3" /></button>
              </span>
            ))}
          </div>
          <div className="pt-4 border-t border-dark-border mt-2">
            <Button variant="primary" onClick={handleSave} className="w-full shadow-[0_0_15px_rgba(102,252,241,0.3)] py-3">Save Arsenal</Button>
          </div>
        </div>
      </Modal>

      <Modal isOpen={editingSection === 'education'} onClose={() => setEditingSection(null)} title="Edit Education">
        <div className="space-y-6">
          {educationData.map((edu, idx) => (
            <div key={idx} className="bg-dark-bg/60 p-5 rounded-xl border border-dark-border relative group hover:border-neon-cyan/30 transition-colors">
              <button onClick={() => setEducationData(educationData.filter((_, i) => i !== idx))} className="absolute top-3 right-3 text-gray-500 hover:text-red-400 bg-dark-surface p-1.5 rounded-lg border border-dark-border hover:border-red-500/50 transition-all opacity-0 group-hover:opacity-100"><Trash2 className="w-4 h-4" /></button>
              <div className="space-y-4 pr-6">
                <div><label className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1 block">Degree / Grade</label><input type="text" value={edu.degree} onChange={e => {const n = [...educationData]; n[idx].degree = e.target.value; setEducationData(n);}} className="w-full bg-dark-surface border border-dark-border/80 rounded-lg py-2.5 px-3 text-white focus:outline-none focus:ring-1 focus:ring-neon-cyan focus:border-neon-cyan transition-all" /></div>
                <div><label className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1 block">Institution</label><input type="text" value={edu.institution} onChange={e => {const n = [...educationData]; n[idx].institution = e.target.value; setEducationData(n);}} className="w-full bg-dark-surface border border-dark-border/80 rounded-lg py-2.5 px-3 text-white focus:outline-none focus:ring-1 focus:ring-neon-cyan focus:border-neon-cyan transition-all" /></div>
                <div className="flex gap-4">
                  <div className="flex-1"><label className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1 block">Passing Year</label><input type="text" value={edu.passingYear} onChange={e => {const n = [...educationData]; n[idx].passingYear = e.target.value; setEducationData(n);}} className="w-full bg-dark-surface border border-dark-border/80 rounded-lg py-2.5 px-3 text-white focus:outline-none focus:ring-1 focus:ring-neon-cyan focus:border-neon-cyan transition-all" /></div>
                  <div className="flex-1"><label className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1 block">Score / CGPA</label><input type="text" value={edu.score} onChange={e => {const n = [...educationData]; n[idx].score = e.target.value; setEducationData(n);}} className="w-full bg-dark-surface border border-dark-border/80 rounded-lg py-2.5 px-3 text-white focus:outline-none focus:ring-1 focus:ring-neon-cyan focus:border-neon-cyan transition-all" /></div>
                </div>
              </div>
            </div>
          ))}
          <Button variant="outline" neonColor="cyan" onClick={() => setEducationData([...educationData, { degree: '', institution: '', passingYear: '', score: '' }])} className="w-full border-dashed py-4 bg-dark-bg/30 hover:bg-neon-cyan/5">
            <Plus className="w-5 h-5 mr-2" /> Add Educational Record
          </Button>
          <div className="pt-4 border-t border-dark-border mt-2">
            <Button variant="primary" onClick={handleSave} className="w-full shadow-[0_0_15px_rgba(102,252,241,0.3)] py-3">Save Education</Button>
          </div>
        </div>
      </Modal>

      <Modal isOpen={editingSection === 'experience'} onClose={() => setEditingSection(null)} title="Edit Proof of Work">
        <div className="space-y-6">
          {experienceData.map((exp, idx) => (
            <div key={idx} className="bg-dark-bg/60 p-5 rounded-xl border border-dark-border relative group hover:border-neon-purple/30 transition-colors">
              <button onClick={() => setExperienceData(experienceData.filter((_, i) => i !== idx))} className="absolute top-3 right-3 text-gray-500 hover:text-red-400 bg-dark-surface p-1.5 rounded-lg border border-dark-border hover:border-red-500/50 transition-all opacity-0 group-hover:opacity-100"><Trash2 className="w-4 h-4" /></button>
              <div className="space-y-4 pr-6">
                <div><label className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1 block">Role Title</label><input type="text" value={exp.title} onChange={e => {const n = [...experienceData]; n[idx].title = e.target.value; setExperienceData(n);}} className="w-full bg-dark-surface border border-dark-border/80 rounded-lg py-2.5 px-3 text-white focus:outline-none focus:ring-1 focus:ring-neon-purple focus:border-neon-purple transition-all" /></div>
                <div><label className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1 block">Company / Project Name</label><input type="text" value={exp.company} onChange={e => {const n = [...experienceData]; n[idx].company = e.target.value; setExperienceData(n);}} className="w-full bg-dark-surface border border-dark-border/80 rounded-lg py-2.5 px-3 text-white focus:outline-none focus:ring-1 focus:ring-neon-purple focus:border-neon-purple transition-all" /></div>
                <div className="flex gap-4">
                  <div className="flex-1"><label className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1 block">Duration</label><input type="text" value={exp.duration} onChange={e => {const n = [...experienceData]; n[idx].duration = e.target.value; setExperienceData(n);}} className="w-full bg-dark-surface border border-dark-border/80 rounded-lg py-2.5 px-3 text-white focus:outline-none focus:ring-1 focus:ring-neon-purple focus:border-neon-purple transition-all" /></div>
                  <div className="flex-1"><label className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1 block">Type</label><select value={exp.type} onChange={e => {const n = [...experienceData]; n[idx].type = e.target.value as any; setExperienceData(n);}} className="w-full bg-dark-surface border border-dark-border/80 rounded-lg py-2.5 px-3 text-white focus:outline-none focus:ring-1 focus:ring-neon-purple focus:border-neon-purple transition-all"><option>Internship</option><option>Project</option></select></div>
                </div>
              </div>
            </div>
          ))}
          <Button variant="outline" neonColor="purple" onClick={() => setExperienceData([...experienceData, { title: '', company: '', duration: '', type: 'Project' }])} className="w-full border-dashed py-4 bg-dark-bg/30 hover:bg-neon-purple/5">
            <Plus className="w-5 h-5 mr-2" /> Add Experience Record
          </Button>
          <div className="pt-4 border-t border-dark-border mt-2">
            <Button variant="primary" onClick={handleSave} className="w-full shadow-[0_0_15px_rgba(102,252,241,0.3)] py-3">Save Proof of Work</Button>
          </div>
        </div>
      </Modal>

    </div>
  );
}
