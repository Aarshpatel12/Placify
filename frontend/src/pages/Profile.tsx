import React, { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link as RouterLink, useSearchParams } from 'react-router-dom';
import { useStore } from '../store/useStore';
import { apiAnalyzeResume, apiStartLinkedInOAuth } from '../services/api';
import { Button } from '../components/Button';
import { Modal } from '../components/Modal';
import { getLevelInfo } from '../types';
import {
  MapPin,
  User,
  Calendar,
  Phone,
  Mail,
  CheckCircle2,
  Briefcase,
  GraduationCap,
  Code,
  FileText,
  Terminal,
  Link,
  ExternalLink,
  Pencil,
  Plus,
  Trash2,
  X,
  RefreshCw,
  Copy,
  Share2,
  Trophy
} from 'lucide-react';
import type { Education, Experience } from '../types';

export default function Profile() {
  const { user, updateProfile, syncExternalProfiles, isSyncing, lastSyncReport, setUser, setAuthModalOpen, loadUser } = useStore();
  const [searchParams, setSearchParams] = useSearchParams();

  const [editingSection, setEditingSection] = useState<'identity' | 'links' | 'skills' | 'education' | 'experience' | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const resumeInputRef = useRef<HTMLInputElement>(null);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    const liStatus = searchParams.get('linkedin');
    if (liStatus) {
      if (liStatus === 'verified') {
        loadUser();
        setNotice('LinkedIn account verified via OAuth (+750 profile XP)! India Rank updated.');
      } else if (liStatus === 'failed' || liStatus === 'error') {
        setNotice('LinkedIn OAuth did not complete. Make sure http://localhost:5000/api/auth/linkedin/callback is added to LinkedIn Redirect URLs.');
      }
      const next = new URLSearchParams(searchParams);
      next.delete('linkedin');
      setSearchParams(next, { replace: true });
    }
  }, [searchParams, setSearchParams, loadUser]);

  const [identityData, setIdentityData] = useState({
    name: '',
    title: '',
    location: '',
    college: '',
    graduationYear: '',
    expectedPackage: '',
    openToWork: true,
    autoApplyEnabled: true,
    gender: '',
    dob: '',
    phone: '',
    avatarUrl: ''
  });
  const [linksData, setLinksData] = useState({ github: '', linkedin: '', leetcode: '', codeforces: '' });
  const [skillsData, setSkillsData] = useState<string[]>([]);
  const [skillInput, setSkillInput] = useState('');
  const [educationData, setEducationData] = useState<Education[]>([]);
  const [experienceData, setExperienceData] = useState<Experience[]>([]);

  if (!user) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
        <h2 className="text-2xl font-bold text-white mb-2">Sign in to view your Placify Profile</h2>
        <p className="text-gray-400 text-sm mb-6">Connect GitHub, LeetCode, and LinkedIn once to generate your verified India Rank.</p>
        <Button variant="primary" onClick={() => setAuthModalOpen(true)}>Sign In / Create Account</Button>
      </div>
    );
  }

  const { level } = getLevelInfo(user.publicSkillScore);
  const gh = user.externalStats?.github;
  const lc = user.externalStats?.leetcode;
  const cf = user.externalStats?.codeforces;

  const showNotice = (msg: string) => {
    setNotice(msg);
    setTimeout(() => setNotice(''), 4000);
  };

  const handleEditClick = (section: 'identity' | 'links' | 'skills' | 'education' | 'experience') => {
    if (section === 'identity') {
      setIdentityData({
        name: user.name || '',
        title: user.title || '',
        location: user.location || '',
        college: user.college || '',
        graduationYear: user.graduationYear || '',
        expectedPackage: user.expectedPackage || '',
        openToWork: user.openToWork !== false,
        autoApplyEnabled: user.autoApplyEnabled !== false,
        gender: user.gender || '',
        dob: user.dob || '',
        phone: user.phone || '',
        avatarUrl: user.avatarUrl || ''
      });
    } else if (section === 'links') {
      setLinksData({
        github: user.links?.github || '',
        linkedin: user.links?.linkedin || '',
        leetcode: user.links?.leetcode || '',
        codeforces: user.links?.codeforces || ''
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

  const handleResumeUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const res = await apiAnalyzeResume(file, true);
      if (res.user) setUser(res.user);
      showNotice(`Analyzed ${file.name} (ATS ${res.analysis.atsScore}%) and updated your profile!`);
    } catch (err: any) {
      showNotice(err.message || 'Resume upload failed');
    }
  };

  const handleSave = async () => {
    if (editingSection === 'identity') await updateProfile({ ...identityData });
    else if (editingSection === 'links') {
      await syncExternalProfiles(linksData);
      showNotice('Updated social links & synced live stats!');
    } else if (editingSection === 'skills') await updateProfile({ keySkills: skillsData });
    else if (editingSection === 'education') await updateProfile({ education: educationData });
    else if (editingSection === 'experience') await updateProfile({ experiences: experienceData });

    setEditingSection(null);
  };

  const handleSyncNow = async () => {
    const res = await syncExternalProfiles();
    if (res) {
      showNotice('Synced live GitHub, LeetCode & Codeforces stats and updated your India Rank!');
    } else {
      showNotice('Sync failed — please check your backend connection.');
    }
  };

  const copyToken = () => {
    if (user.verificationToken) {
      navigator.clipboard?.writeText(user.verificationToken);
      showNotice(`Copied verification token "${user.verificationToken}"! Paste it in your GitHub or LeetCode bio and click Sync.`);
    }
  };

  const copyShareUrl = () => {
    const url = `${window.location.origin}/u/${user.username}`;
    navigator.clipboard?.writeText(url);
    showNotice(`Copied public dossier link: ${url}`);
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
      {notice && (
        <div className="fixed bottom-6 right-6 z-50 bg-dark-surface border border-neon-cyan text-neon-cyan px-5 py-3 rounded-xl shadow-[0_0_25px_rgba(102,252,241,0.3)] font-mono text-sm max-w-md">
          {notice}
        </div>
      )}

      {/* LEFT COLUMN: IDENTITY, VERIFICATION & LINKS */}
      <div className="w-full lg:w-1/3 shrink-0 space-y-6">
        {/* Main Identity Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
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
            <p className="text-neon-cyan font-mono text-sm mb-3">
              Level {level} • {user.title || 'Verified Student'}
            </p>

            {/* India Rank & XP Pills */}
            <div className="flex items-center gap-2 mb-4">
              <span className="text-xs font-mono bg-neon-cyan/10 text-neon-cyan border border-neon-cyan/30 px-3 py-1 rounded-full font-bold">
                India #{user.indiaRank || '-'}
              </span>
              <span className="text-xs font-mono bg-neon-purple/10 text-neon-purple border border-neon-purple/30 px-3 py-1 rounded-full font-bold flex items-center gap-1">
                <Trophy className="w-3 h-3" /> {(user.publicSkillScore || 0).toLocaleString()} XP
              </span>
            </div>

            <div className="flex gap-2 w-full mb-2">
              <Button variant="outline" neonColor="cyan" onClick={copyShareUrl} className="flex-1 text-xs py-2 gap-1.5">
                <Share2 className="w-3.5 h-3.5" /> Share Public Card
              </Button>
              <RouterLink to={`/u/${user.username}`} className="flex-1">
                <Button variant="secondary" className="w-full text-xs py-2 gap-1.5">
                  <ExternalLink className="w-3.5 h-3.5" /> Preview
                </Button>
              </RouterLink>
            </div>

            <div className="w-full space-y-3 text-sm text-gray-400 mt-4 pt-4 border-t border-dark-border text-left">
              {user.college && <div className="flex items-center gap-3"><GraduationCap className="w-4 h-4 text-neon-purple shrink-0" /> {user.college} ({user.graduationYear || '2027'})</div>}
              {user.location && <div className="flex items-center gap-3"><MapPin className="w-4 h-4 text-gray-500 shrink-0" /> {user.location}</div>}
              {user.expectedPackage && <div className="flex items-center gap-3"><Briefcase className="w-4 h-4 text-green-400 shrink-0" /> Target: {user.expectedPackage}</div>}
              {user.gender && <div className="flex items-center gap-3"><User className="w-4 h-4 text-gray-500 shrink-0" /> {user.gender}</div>}
              {user.dob && <div className="flex items-center gap-3"><Calendar className="w-4 h-4 text-gray-500 shrink-0" /> {user.dob}</div>}
              {user.phone && <div className="flex items-center gap-3"><Phone className="w-4 h-4 text-gray-500 shrink-0" /> {user.phone}</div>}
              {user.email && (
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-3 truncate"><Mail className="w-4 h-4 text-gray-500 shrink-0" /> <span className="truncate">{user.email}</span></div>
                  <span className="text-neon-cyan text-xs font-bold uppercase tracking-widest flex items-center gap-1 shrink-0">
                    <CheckCircle2 className="w-3 h-3" /> Verified
                  </span>
                </div>
              )}
            </div>
          </div>
        </motion.div>

        {/* Live Sync & Ownership Verification */}
        <div className="bg-dark-surface border border-dark-border rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-bold text-white uppercase tracking-wider">Automated Profile Sync</h2>
            <Button variant="primary" neonColor="cyan" disabled={isSyncing} onClick={handleSyncNow} className="text-xs py-1.5 px-3 gap-1.5">
              <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} /> {isSyncing ? 'Syncing...' : 'Sync Now'}
            </Button>
          </div>

          <button
            type="button"
            onClick={async () => {
              try {
                await apiStartLinkedInOAuth('/profile', user.role === 'recruiter' ? 'recruiter' : 'student');
              } catch (err: any) {
                showNotice(err.message || 'LinkedIn OAuth failed');
              }
            }}
            className="w-full flex items-center justify-center gap-2 bg-[#0A66C2] hover:bg-[#004182] text-white text-xs font-bold py-2.5 px-4 rounded-xl transition-colors"
          >
            <Link className="w-4 h-4" />
            {user.verifiedAccounts?.linkedin?.verified ? 'Re-Verify LinkedIn via OAuth' : 'Verify LinkedIn via OAuth'}
          </button>

          {user.verificationToken && (
            <div className="bg-dark-bg border border-dark-border rounded-xl p-3 text-xs space-y-1.5">
              <div className="text-gray-400">Add this token to your GitHub/LeetCode bio to verify ownership:</div>
              <div className="flex items-center justify-between bg-dark-surface px-3 py-1.5 rounded border border-neon-cyan/30 font-mono text-neon-cyan">
                <span>{user.verificationToken}</span>
                <button onClick={copyToken} className="hover:text-white"><Copy className="w-3.5 h-3.5" /></button>
              </div>
            </div>
          )}

          {lastSyncReport && (
            <div className="text-xs font-mono space-y-1 bg-dark-bg p-3 rounded-lg border border-dark-border">
              <div className={lastSyncReport.github.ok ? 'text-green-400' : 'text-yellow-400'}>
                GitHub: {lastSyncReport.github.message}
              </div>
              <div className={lastSyncReport.leetcode.ok ? 'text-green-400' : 'text-yellow-400'}>
                LeetCode: {lastSyncReport.leetcode.message}
              </div>
              {lastSyncReport.codeforces.status !== 'missing' && (
                <div className={lastSyncReport.codeforces.ok ? 'text-green-400' : 'text-yellow-400'}>
                  Codeforces: {lastSyncReport.codeforces.message}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Social Links */}
        <Section title="Social Artifacts" icon={ExternalLink} onEdit={() => handleEditClick('links')}>
          <div className="space-y-3">
            {user.links?.github && (
              <a href={user.links.github} target="_blank" rel="noreferrer" className="flex items-center justify-between p-3 rounded-xl bg-dark-bg border border-dark-border hover:border-gray-500 transition-colors group">
                <div className="flex items-center gap-3 text-gray-300 group-hover:text-white">
                  <Terminal className="w-5 h-5 text-neon-cyan" /> GitHub
                  {user.verifiedAccounts?.github?.verified && <CheckCircle2 className="w-4 h-4 text-green-400" />}
                </div>
                <ExternalLink className="w-4 h-4 text-gray-600 group-hover:text-neon-cyan" />
              </a>
            )}
            {user.links?.leetcode && (
              <a href={user.links.leetcode} target="_blank" rel="noreferrer" className="flex items-center justify-between p-3 rounded-xl bg-dark-bg border border-dark-border hover:border-gray-500 transition-colors group">
                <div className="flex items-center gap-3 text-gray-300 group-hover:text-white">
                  <Code className="w-5 h-5 text-neon-purple" /> LeetCode
                  {user.verifiedAccounts?.leetcode?.verified && <CheckCircle2 className="w-4 h-4 text-green-400" />}
                </div>
                <ExternalLink className="w-4 h-4 text-gray-600 group-hover:text-neon-cyan" />
              </a>
            )}
            {user.links?.codeforces && (
              <a href={user.links.codeforces} target="_blank" rel="noreferrer" className="flex items-center justify-between p-3 rounded-xl bg-dark-bg border border-dark-border hover:border-gray-500 transition-colors group">
                <div className="flex items-center gap-3 text-gray-300 group-hover:text-white">
                  <Code className="w-5 h-5 text-yellow-400" /> Codeforces
                </div>
                <ExternalLink className="w-4 h-4 text-gray-600 group-hover:text-neon-cyan" />
              </a>
            )}
            {user.links?.linkedin && (
              <a href={user.links.linkedin} target="_blank" rel="noreferrer" className="flex items-center justify-between p-3 rounded-xl bg-dark-bg border border-dark-border hover:border-gray-500 transition-colors group">
                <div className="flex items-center gap-3 text-gray-300 group-hover:text-white">
                  <Link className="w-5 h-5 text-blue-400" /> LinkedIn
                  {user.verifiedAccounts?.linkedin?.verified && <CheckCircle2 className="w-4 h-4 text-green-400" />}
                </div>
                <ExternalLink className="w-4 h-4 text-gray-600 group-hover:text-neon-cyan" />
              </a>
            )}
            {!user.links?.github && !user.links?.linkedin && !user.links?.leetcode && (
              <p className="text-gray-500 text-sm">No social links added yet. Click edit to connect your accounts.</p>
            )}
          </div>
        </Section>
      </div>

      {/* RIGHT COLUMN: LIVE STATS & CORE PROFILE SECTIONS */}
      <div className="flex-1 space-y-6">
        {/* Live Synced Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-dark-surface border border-dark-border rounded-2xl p-5">
            <div className="text-xs font-bold uppercase text-gray-400 mb-2 flex items-center gap-1.5">
              <Terminal className="w-4 h-4 text-neon-cyan" /> GitHub Stats
            </div>
            <div className="text-2xl font-black text-white">{gh?.publicRepos || 0} Repos</div>
            <div className="text-xs text-gray-400 font-mono mt-1">
              {gh?.totalStars || 0} Stars • {gh?.followers || 0} Followers
            </div>
          </div>

          <div className="bg-dark-surface border border-dark-border rounded-2xl p-5">
            <div className="text-xs font-bold uppercase text-gray-400 mb-2 flex items-center gap-1.5">
              <Code className="w-4 h-4 text-neon-purple" /> LeetCode Solves
            </div>
            <div className="text-2xl font-black text-white">{lc?.totalSolved || 0} Solved</div>
            <div className="text-xs text-gray-400 font-mono mt-1">
              E:{lc?.easySolved || 0} M:{lc?.mediumSolved || 0} H:{lc?.hardSolved || 0}
              {cf?.rating ? ` • CF ${cf.rating}` : ''}
            </div>
          </div>

          <div className="bg-dark-surface border border-dark-border rounded-2xl p-5">
            <div className="text-xs font-bold uppercase text-gray-400 mb-2">Score Breakdown</div>
            <div className="text-xs font-mono space-y-1 text-gray-300">
              <div className="flex justify-between"><span>DSA / CP:</span> <span className="text-neon-cyan">{user.scoreBreakdown?.codingScore || 0}</span></div>
              <div className="flex justify-between"><span>Projects:</span> <span className="text-neon-purple">{user.scoreBreakdown?.projectScore || 0}</span></div>
              <div className="flex justify-between"><span>Profile & Arena:</span> <span className="text-white">{(user.scoreBreakdown?.profileScore || 0) + (user.scoreBreakdown?.arenaScore || 0)}</span></div>
            </div>
          </div>
        </div>

        {/* Education Section */}
        <Section title="The Academy (Education)" icon={GraduationCap} onEdit={() => handleEditClick('education')}>
          <div className="space-y-6">
            {user.education?.map((edu, idx) => (
              <div key={idx} className="relative pl-6 border-l-2 border-dark-border pb-6 last:pb-0 group">
                <div className="absolute w-3 h-3 bg-neon-cyan rounded-full -left-[7px] top-1 shadow-[0_0_10px_#66FCF1] opacity-50 group-hover:opacity-100 transition-opacity" />
                <div>
                  <h3 className="text-lg font-bold text-white mb-1">{edu.degree}</h3>
                  <p className="text-gray-400 text-sm mb-2">{edu.institution}</p>
                  <p className="text-gray-500 text-xs font-mono uppercase tracking-widest">
                    Graduating {edu.passingYear} • Score: {edu.score}
                  </p>
                </div>
              </div>
            ))}
            {(!user.education || user.education.length === 0) && <p className="text-gray-500 text-sm">No education history added.</p>}
          </div>
        </Section>

        {/* Skills Section */}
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

        {/* Experience Section */}
        <Section title="Proof of Work (Experience)" icon={Briefcase} onEdit={() => handleEditClick('experience')}>
          <div className="space-y-6">
            {user.experiences?.map((exp, idx) => (
              <div key={idx} className="flex gap-4 group">
                <div className="w-12 h-12 rounded-xl bg-dark-bg border border-dark-border flex flex-col items-center justify-center shrink-0 group-hover:border-neon-purple transition-colors">
                  {exp.type === 'Internship' ? <Briefcase className="w-5 h-5 text-neon-purple" /> : <Code className="w-5 h-5 text-neon-cyan" />}
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-bold text-white mb-1">{exp.title}</h3>
                  <p className="text-gray-400 text-sm mb-2">{exp.company}</p>
                  <p className="text-gray-500 text-xs font-mono uppercase tracking-widest">{exp.duration}</p>
                </div>
              </div>
            ))}
            {(!user.experiences || user.experiences.length === 0) && <p className="text-gray-500 text-sm">No experience added.</p>}
          </div>
        </Section>

        {/* Resume / LinkedIn PDF Inventory */}
        <Section title="Resume & LinkedIn PDF Inventory" icon={FileText}>
          <input type="file" ref={resumeInputRef} onChange={handleResumeUpload} accept=".pdf,.doc,.docx,.txt" className="hidden" />
          <div className="flex flex-col md:flex-row items-center justify-between bg-dark-bg border border-dashed border-gray-600 rounded-xl p-6 hover:border-neon-cyan transition-colors group">
            <div className="flex items-center gap-4 mb-4 md:mb-0">
              <div className="w-12 h-12 rounded-full bg-neon-cyan/10 flex items-center justify-center">
                <FileText className="w-6 h-6 text-neon-cyan" />
              </div>
              <div>
                <h3 className="text-white font-bold group-hover:text-neon-cyan transition-colors">
                  {user.resumeUrl || 'No Resume / LinkedIn PDF Uploaded'}
                  {user.resumeData?.atsScore ? ` • ATS ${user.resumeData.atsScore}%` : ''}
                </h3>
                <p className="text-gray-500 text-xs">Upload Resume or LinkedIn "Save to PDF" to auto-fill skills & verify profile</p>
              </div>
            </div>
            <Button variant="outline" neonColor="cyan" onClick={() => resumeInputRef.current?.click()}>
              Upload & Auto-Parse PDF
            </Button>
          </div>
        </Section>
      </div>

      {/* MODALS */}
      <Modal isOpen={editingSection === 'identity'} onClose={() => setEditingSection(null)} title="Edit Character Identity">
        <div className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div><label className="text-xs font-semibold text-neon-cyan uppercase tracking-wider mb-1 block">Full Name</label><input type="text" value={identityData.name} onChange={(e) => setIdentityData({ ...identityData, name: e.target.value })} className="w-full bg-dark-bg border border-dark-border rounded-lg py-2.5 px-3 text-white" /></div>
            <div><label className="text-xs font-semibold text-neon-cyan uppercase tracking-wider mb-1 block">Title / Role</label><input type="text" value={identityData.title} onChange={(e) => setIdentityData({ ...identityData, title: e.target.value })} className="w-full bg-dark-bg border border-dark-border rounded-lg py-2.5 px-3 text-white" /></div>
            <div><label className="text-xs font-semibold text-neon-cyan uppercase tracking-wider mb-1 block">College</label><input type="text" value={identityData.college} onChange={(e) => setIdentityData({ ...identityData, college: e.target.value })} className="w-full bg-dark-bg border border-dark-border rounded-lg py-2.5 px-3 text-white" /></div>
            <div><label className="text-xs font-semibold text-neon-cyan uppercase tracking-wider mb-1 block">Graduation Year</label><input type="text" value={identityData.graduationYear} onChange={(e) => setIdentityData({ ...identityData, graduationYear: e.target.value })} className="w-full bg-dark-bg border border-dark-border rounded-lg py-2.5 px-3 text-white" /></div>
            <div><label className="text-xs font-semibold text-neon-cyan uppercase tracking-wider mb-1 block">City</label><input type="text" value={identityData.location} onChange={(e) => setIdentityData({ ...identityData, location: e.target.value })} className="w-full bg-dark-bg border border-dark-border rounded-lg py-2.5 px-3 text-white" /></div>
            <div><label className="text-xs font-semibold text-neon-cyan uppercase tracking-wider mb-1 block">Expected Package</label><input type="text" value={identityData.expectedPackage} onChange={(e) => setIdentityData({ ...identityData, expectedPackage: e.target.value })} className="w-full bg-dark-bg border border-dark-border rounded-lg py-2.5 px-3 text-white" /></div>
            <div><label className="text-xs font-semibold text-neon-cyan uppercase tracking-wider mb-1 block">Phone Number</label><input type="text" value={identityData.phone} onChange={(e) => setIdentityData({ ...identityData, phone: e.target.value })} className="w-full bg-dark-bg border border-dark-border rounded-lg py-2.5 px-3 text-white" /></div>
            <div><label className="text-xs font-semibold text-neon-cyan uppercase tracking-wider mb-1 block">Date of Birth</label><input type="text" value={identityData.dob} onChange={(e) => setIdentityData({ ...identityData, dob: e.target.value })} className="w-full bg-dark-bg border border-dark-border rounded-lg py-2.5 px-3 text-white" /></div>
          </div>
          <label className="flex items-center gap-2 text-sm text-gray-300">
            <input type="checkbox" checked={identityData.openToWork} onChange={(e) => setIdentityData({ ...identityData, openToWork: e.target.checked })} className="accent-neon-cyan" />
            Visible to HRs as Open-to-Work on India Ranklist
          </label>
          <div className="pt-4 border-t border-dark-border">
            <Button variant="primary" onClick={handleSave} className="w-full py-3">Save Identity Updates</Button>
          </div>
        </div>
      </Modal>

      <Modal isOpen={editingSection === 'links'} onClose={() => setEditingSection(null)} title="Edit & Sync Social Artifacts">
        <div className="space-y-4">
          <div><label className="text-xs font-semibold text-neon-cyan uppercase tracking-wider mb-1 block">GitHub Profile URL or Username</label><input type="text" value={linksData.github} onChange={(e) => setLinksData({ ...linksData, github: e.target.value })} className="w-full bg-dark-bg border border-dark-border rounded-lg py-2.5 px-3 text-white" /></div>
          <div><label className="text-xs font-semibold text-neon-cyan uppercase tracking-wider mb-1 block">LeetCode Profile URL or Username</label><input type="text" value={linksData.leetcode} onChange={(e) => setLinksData({ ...linksData, leetcode: e.target.value })} className="w-full bg-dark-bg border border-dark-border rounded-lg py-2.5 px-3 text-white" /></div>
          <div><label className="text-xs font-semibold text-neon-cyan uppercase tracking-wider mb-1 block">Codeforces Profile URL or Handle</label><input type="text" value={linksData.codeforces} onChange={(e) => setLinksData({ ...linksData, codeforces: e.target.value })} className="w-full bg-dark-bg border border-dark-border rounded-lg py-2.5 px-3 text-white" /></div>
          <div><label className="text-xs font-semibold text-neon-cyan uppercase tracking-wider mb-1 block">LinkedIn Profile URL</label><input type="text" value={linksData.linkedin} onChange={(e) => setLinksData({ ...linksData, linkedin: e.target.value })} className="w-full bg-dark-bg border border-dark-border rounded-lg py-2.5 px-3 text-white" /></div>
          <div className="pt-4 border-t border-dark-border">
            <Button variant="primary" onClick={handleSave} className="w-full py-3">Save & Sync Live Stats</Button>
          </div>
        </div>
      </Modal>

      <Modal isOpen={editingSection === 'skills'} onClose={() => setEditingSection(null)} title="Edit Key Skills">
        <div className="space-y-5">
          <div>
            <label className="text-xs font-semibold text-neon-cyan uppercase tracking-wider mb-2 block">Add New Skill</label>
            <input
              type="text"
              placeholder="Type a skill and press Enter"
              value={skillInput}
              onChange={(e) => setSkillInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && skillInput.trim()) {
                  setSkillsData([...skillsData, skillInput.trim()]);
                  setSkillInput('');
                }
              }}
              className="w-full bg-dark-bg border border-dark-border rounded-lg py-3 px-4 text-white"
            />
          </div>
          <div className="flex flex-wrap gap-2 mt-4 bg-dark-bg/50 p-4 rounded-xl border border-dark-border/30 min-h-[100px]">
            {skillsData.length === 0 && <p className="text-gray-500 text-sm italic w-full text-center mt-2">No skills added yet.</p>}
            {skillsData.map((skill, idx) => (
              <span key={idx} className="px-3 py-1.5 bg-neon-cyan/10 border border-neon-cyan/30 text-neon-cyan rounded-md text-sm font-mono flex items-center gap-2">
                {skill}
                <button onClick={() => setSkillsData(skillsData.filter((_, i) => i !== idx))} className="hover:text-white transition-colors">
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}
          </div>
          <div className="pt-4 border-t border-dark-border">
            <Button variant="primary" onClick={handleSave} className="w-full py-3">Save Arsenal</Button>
          </div>
        </div>
      </Modal>

      <Modal isOpen={editingSection === 'education'} onClose={() => setEditingSection(null)} title="Edit Education">
        <div className="space-y-6">
          {educationData.map((edu, idx) => (
            <div key={idx} className="bg-dark-bg/60 p-5 rounded-xl border border-dark-border relative group">
              <button onClick={() => setEducationData(educationData.filter((_, i) => i !== idx))} className="absolute top-3 right-3 text-gray-500 hover:text-red-400 bg-dark-surface p-1.5 rounded-lg border border-dark-border">
                <Trash2 className="w-4 h-4" />
              </button>
              <div className="space-y-4 pr-6">
                <div><label className="text-xs font-semibold text-gray-400 uppercase mb-1 block">Degree</label><input type="text" value={edu.degree} onChange={(e) => { const n = [...educationData]; n[idx] = { ...n[idx], degree: e.target.value }; setEducationData(n); }} className="w-full bg-dark-surface border border-dark-border rounded-lg py-2 px-3 text-white" /></div>
                <div><label className="text-xs font-semibold text-gray-400 uppercase mb-1 block">Institution</label><input type="text" value={edu.institution} onChange={(e) => { const n = [...educationData]; n[idx] = { ...n[idx], institution: e.target.value }; setEducationData(n); }} className="w-full bg-dark-surface border border-dark-border rounded-lg py-2 px-3 text-white" /></div>
                <div className="flex gap-4">
                  <div className="flex-1"><label className="text-xs font-semibold text-gray-400 uppercase mb-1 block">Passing Year</label><input type="text" value={edu.passingYear} onChange={(e) => { const n = [...educationData]; n[idx] = { ...n[idx], passingYear: e.target.value }; setEducationData(n); }} className="w-full bg-dark-surface border border-dark-border rounded-lg py-2 px-3 text-white" /></div>
                  <div className="flex-1"><label className="text-xs font-semibold text-gray-400 uppercase mb-1 block">Score / CGPA</label><input type="text" value={edu.score} onChange={(e) => { const n = [...educationData]; n[idx] = { ...n[idx], score: e.target.value }; setEducationData(n); }} className="w-full bg-dark-surface border border-dark-border rounded-lg py-2 px-3 text-white" /></div>
                </div>
              </div>
            </div>
          ))}
          <Button variant="outline" neonColor="cyan" onClick={() => setEducationData([...educationData, { degree: '', institution: '', passingYear: '', score: '' }])} className="w-full border-dashed py-3">
            <Plus className="w-5 h-5 mr-2" /> Add Educational Record
          </Button>
          <Button variant="primary" onClick={handleSave} className="w-full py-3">Save Education</Button>
        </div>
      </Modal>

      <Modal isOpen={editingSection === 'experience'} onClose={() => setEditingSection(null)} title="Edit Proof of Work">
        <div className="space-y-6">
          {experienceData.map((exp, idx) => (
            <div key={idx} className="bg-dark-bg/60 p-5 rounded-xl border border-dark-border relative group">
              <button onClick={() => setExperienceData(experienceData.filter((_, i) => i !== idx))} className="absolute top-3 right-3 text-gray-500 hover:text-red-400 bg-dark-surface p-1.5 rounded-lg border border-dark-border">
                <Trash2 className="w-4 h-4" />
              </button>
              <div className="space-y-4 pr-6">
                <div><label className="text-xs font-semibold text-gray-400 uppercase mb-1 block">Role Title</label><input type="text" value={exp.title} onChange={(e) => { const n = [...experienceData]; n[idx] = { ...n[idx], title: e.target.value }; setExperienceData(n); }} className="w-full bg-dark-surface border border-dark-border rounded-lg py-2 px-3 text-white" /></div>
                <div><label className="text-xs font-semibold text-gray-400 uppercase mb-1 block">Company / Project Name</label><input type="text" value={exp.company} onChange={(e) => { const n = [...experienceData]; n[idx] = { ...n[idx], company: e.target.value }; setExperienceData(n); }} className="w-full bg-dark-surface border border-dark-border rounded-lg py-2 px-3 text-white" /></div>
                <div className="flex gap-4">
                  <div className="flex-1"><label className="text-xs font-semibold text-gray-400 uppercase mb-1 block">Duration</label><input type="text" value={exp.duration} onChange={(e) => { const n = [...experienceData]; n[idx] = { ...n[idx], duration: e.target.value }; setExperienceData(n); }} className="w-full bg-dark-surface border border-dark-border rounded-lg py-2 px-3 text-white" /></div>
                  <div className="flex-1">
                    <label className="text-xs font-semibold text-gray-400 uppercase mb-1 block">Type</label>
                    <select value={exp.type} onChange={(e) => { const n = [...experienceData]; n[idx] = { ...n[idx], type: e.target.value as Experience['type'] }; setExperienceData(n); }} className="w-full bg-dark-surface border border-dark-border rounded-lg py-2 px-3 text-white">
                      <option value="Internship">Internship</option>
                      <option value="Employment">Employment</option>
                      <option value="Project">Project</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>
          ))}
          <Button variant="outline" neonColor="purple" onClick={() => setExperienceData([...experienceData, { title: '', company: '', duration: '', type: 'Project' }])} className="w-full border-dashed py-3">
            <Plus className="w-5 h-5 mr-2" /> Add Experience Record
          </Button>
          <Button variant="primary" onClick={handleSave} className="w-full py-3">Save Proof of Work</Button>
        </div>
      </Modal>
    </div>
  );
}
