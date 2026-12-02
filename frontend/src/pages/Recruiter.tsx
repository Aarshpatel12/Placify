import React, { useEffect, useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import {
  Building2,
  Users,
  PlusCircle,
  Search,
  CheckCircle2,
  MapPin,
  GraduationCap,
  Send,
  Briefcase,
  Trophy,
  Filter
} from 'lucide-react';
import { Button } from '../components/Button';
import { CandidateDossierModal } from '../components/CandidateDossierModal';
import { useStore } from '../store/useStore';
import {
  fetchLeaderboardWithFacets,
  apiFetchRecruiterPipeline,
  apiCreateJob,
  apiRecruiterInviteCandidate,
  apiUpdatePipelineStatus
} from '../services/api';
import type { LeaderboardEntry, JobPosting, JobApplication } from '../types';

export default function Recruiter() {
  const { user, loginDemo, setAuthModalOpen } = useStore();
  const [activeTab, setActiveTab] = useState<'talent' | 'pipeline' | 'post'>('talent');

  // Talent pool state
  const [candidates, setCandidates] = useState<LeaderboardEntry[]>([]);
  const [facets, setFacets] = useState<{ colleges: string[]; locations: string[]; graduationYears: string[]; skills: string[] }>({
    colleges: [],
    locations: [],
    graduationYears: [],
    skills: []
  });
  const [search, setSearch] = useState('');
  const [skillFilter, setSkillFilter] = useState('');
  const [collegeFilter, setCollegeFilter] = useState('');
  const [yearFilter, setYearFilter] = useState('');
  const [locationFilter, setLocationFilter] = useState('');
  const [domainFilter, setDomainFilter] = useState('all');
  const [verifiedOnly, setVerifiedOnly] = useState(false);

  // Pipeline & Jobs state
  const [recruiterJobs, setRecruiterJobs] = useState<JobPosting[]>([]);
  const [pipeline, setPipeline] = useState<JobApplication[]>([]);
  const [selectedCandidate, setSelectedCandidate] = useState<LeaderboardEntry | null>(null);
  const [toast, setToast] = useState('');

  // Create Job form
  const [jobForm, setJobForm] = useState({
    title: '',
    company: user?.companyName || 'Razorpay',
    salary: '14 - 22 LPA',
    location: 'Bengaluru',
    workMode: 'Hybrid' as 'Remote' | 'Hybrid' | 'Office',
    department: 'Engineering',
    experience: '0-2 Yrs',
    requiredXP: 5000,
    tags: 'React, TypeScript, Node.js',
    description: '',
    isAutoMatchEnabled: true
  });

  const loadTalent = useCallback(async () => {
    const res = await fetchLeaderboardWithFacets({
      region: 'India',
      domain: domainFilter,
      search,
      skill: skillFilter,
      college: collegeFilter,
      graduationYear: yearFilter,
      location: locationFilter,
      verifiedOnly,
      openToWorkOnly: true
    });
    setCandidates(res.entries);
    setFacets(res.facets);
  }, [domainFilter, search, skillFilter, collegeFilter, yearFilter, locationFilter, verifiedOnly]);

  const loadPipeline = useCallback(async () => {
    if (user?.role !== 'recruiter') return;
    try {
      const data = await apiFetchRecruiterPipeline();
      setRecruiterJobs(data.jobs);
      setPipeline(data.pipeline);
    } catch {
      // ignore if unauthorized
    }
  }, [user]);

  useEffect(() => {
    loadTalent();
  }, [loadTalent]);

  useEffect(() => {
    loadPipeline();
  }, [loadPipeline]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3500);
  };

  const handleQuickInvite = async (c: LeaderboardEntry) => {
    try {
      await apiRecruiterInviteCandidate({
        studentId: c.userId,
        jobId: recruiterJobs[0]?.id,
        status: 'interview_invited'
      });
      showToast(`Interview invite sent to ${c.name || c.username}!`);
      loadPipeline();
    } catch (err: any) {
      showToast(err.message || 'Could not send invite');
    }
  };

  const handleCreateJob = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiCreateJob({
        ...jobForm,
        tags: jobForm.tags.split(',').map((t) => t.trim()).filter(Boolean)
      });
      showToast('Job posted! Qualifying Indian candidates can now auto-apply.');
      setJobForm({ ...jobForm, title: '', description: '' });
      await loadPipeline();
      setActiveTab('pipeline');
    } catch (err: any) {
      showToast(err.message || 'Failed to post job');
    }
  };

  const handleStatusChange = async (appId: string, nextStatus: string) => {
    await apiUpdatePipelineStatus(appId, nextStatus);
    showToast(`Updated candidate status to ${nextStatus.replace('_', ' ')}`);
    loadPipeline();
  };

  if (user?.role !== 'recruiter') {
    return (
      <div className="flex-1 max-w-4xl mx-auto px-4 py-20 w-full flex flex-col items-center justify-center text-center">
        <div className="w-20 h-20 rounded-2xl bg-neon-purple/10 border border-neon-purple flex items-center justify-center mb-6 shadow-[0_0_30px_rgba(179,136,255,0.2)]">
          <Building2 className="w-10 h-10 text-neon-purple" />
        </div>
        <h1 className="text-4xl font-black text-white uppercase tracking-tight mb-3">HR & Recruiter Command Center</h1>
        <p className="text-gray-400 max-w-xl mb-8">
          Stop sifting through thousands of unverified PDF resumes. Search India’s verified ranklist built from real GitHub, LeetCode, and LinkedIn data and send direct interview invites in one click.
        </p>
        <div className="flex flex-col sm:flex-row gap-4">
          <Button variant="primary" neonColor="purple" onClick={() => loginDemo('recruiter')} className="px-8 py-3">
            Enter Demo HR Portal (Razorpay)
          </Button>
          <Button variant="outline" neonColor="cyan" onClick={() => setAuthModalOpen(true)} className="px-8 py-3">
            Create Recruiter Account
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full space-y-6">
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 bg-dark-surface border border-neon-cyan text-neon-cyan px-5 py-3 rounded-xl shadow-[0_0_25px_rgba(102,252,241,0.3)] font-mono text-sm">
          {toast}
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 border-b border-dark-border pb-6">
        <div>
          <div className="text-xs font-mono uppercase tracking-widest text-neon-purple mb-1">
            {user.companyName || 'Hiring Partner'} • Verified Recruiter Workspace
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-white uppercase tracking-tight flex items-center gap-3">
            <Building2 className="w-8 h-8 text-neon-purple" /> HR Hiring Portal
          </h1>
          <p className="text-gray-400 text-sm mt-1">
            Discover top Indian students ranked by verified GitHub, LeetCode, and LinkedIn proof-of-work.
          </p>
        </div>

        <div className="flex gap-2 bg-dark-surface p-1.5 rounded-xl border border-dark-border">
          <button
            onClick={() => setActiveTab('talent')}
            className={`px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider flex items-center gap-2 transition-all ${
              activeTab === 'talent' ? 'bg-neon-cyan text-dark-bg' : 'text-gray-400 hover:text-white'
            }`}
          >
            <Users className="w-4 h-4" /> India Talent ({candidates.length})
          </button>
          <button
            onClick={() => setActiveTab('pipeline')}
            className={`px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider flex items-center gap-2 transition-all ${
              activeTab === 'pipeline' ? 'bg-neon-purple text-white' : 'text-gray-400 hover:text-white'
            }`}
          >
            <Briefcase className="w-4 h-4" /> Pipeline ({pipeline.length})
          </button>
          <button
            onClick={() => setActiveTab('post')}
            className={`px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider flex items-center gap-2 transition-all ${
              activeTab === 'post' ? 'bg-neon-cyan text-dark-bg' : 'text-gray-400 hover:text-white'
            }`}
          >
            <PlusCircle className="w-4 h-4" /> Post Job
          </button>
        </div>
      </div>

      {/* TAB 1: INDIA TALENT POOL */}
      {activeTab === 'talent' && (
        <div className="space-y-6">
          {/* HR Filter Bar */}
          <div className="bg-dark-surface border border-dark-border rounded-2xl p-5 space-y-4">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-gray-400">
              <Filter className="w-4 h-4 text-neon-cyan" /> Filter India Ranklist
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
              <div className="relative lg:col-span-2">
                <Search className="w-4 h-4 text-gray-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search name, skill (React, Go), or college..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full bg-dark-bg border border-dark-border rounded-lg py-2 pl-9 pr-3 text-sm text-white focus:outline-none focus:border-neon-cyan"
                />
              </div>
              <select
                value={domainFilter}
                onChange={(e) => setDomainFilter(e.target.value)}
                className="bg-dark-bg border border-dark-border rounded-lg py-2 px-3 text-sm text-white focus:outline-none focus:border-neon-cyan"
              >
                <option value="all">All Domains</option>
                <option value="dsa">DSA & CP</option>
                <option value="backend">Backend</option>
                <option value="frontend">Frontend</option>
                <option value="aiml">AI / ML</option>
              </select>
              <select
                value={skillFilter}
                onChange={(e) => setSkillFilter(e.target.value)}
                className="bg-dark-bg border border-dark-border rounded-lg py-2 px-3 text-sm text-white focus:outline-none focus:border-neon-cyan"
              >
                <option value="">All Skills</option>
                {facets.skills.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
              <select
                value={yearFilter}
                onChange={(e) => setYearFilter(e.target.value)}
                className="bg-dark-bg border border-dark-border rounded-lg py-2 px-3 text-sm text-white focus:outline-none focus:border-neon-cyan"
              >
                <option value="">All Batches</option>
                {facets.graduationYears.map((y) => <option key={y} value={y}>Batch {y}</option>)}
              </select>
              <select
                value={locationFilter}
                onChange={(e) => setLocationFilter(e.target.value)}
                className="bg-dark-bg border border-dark-border rounded-lg py-2 px-3 text-sm text-white focus:outline-none focus:border-neon-cyan"
              >
                <option value="">All Cities</option>
                {facets.locations.map((loc) => <option key={loc} value={loc}>{loc}</option>)}
              </select>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <div className="flex items-center gap-4">
                <select
                  value={collegeFilter}
                  onChange={(e) => setCollegeFilter(e.target.value)}
                  className="bg-dark-bg border border-dark-border rounded-lg py-1.5 px-3 text-xs text-gray-300 focus:outline-none focus:border-neon-cyan"
                >
                  <option value="">All Colleges</option>
                  {facets.colleges.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
                <label className="flex items-center gap-2 text-xs text-gray-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={verifiedOnly}
                    onChange={(e) => setVerifiedOnly(e.target.checked)}
                    className="accent-neon-cyan"
                  />
                  Verified Accounts Only
                </label>
              </div>
              <button
                onClick={() => {
                  setSearch(''); setSkillFilter(''); setCollegeFilter(''); setYearFilter(''); setLocationFilter(''); setDomainFilter('all'); setVerifiedOnly(false);
                }}
                className="text-xs text-gray-400 hover:text-neon-cyan"
              >
                Reset Filters
              </button>
            </div>
          </div>

          {/* Candidate Cards */}
          <div className="space-y-4">
            {candidates.map((c) => (
              <motion.div
                key={c.userId}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-dark-surface border border-dark-border rounded-2xl p-5 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-5 hover:border-neon-purple/50 transition-colors"
              >
                <div className="flex items-start gap-4">
                  <div className="text-center min-w-[52px]">
                    <div className="text-2xl font-black text-neon-cyan">#{c.indiaRank || c.rank}</div>
                    <div className="text-[10px] text-gray-500 uppercase font-bold">India</div>
                  </div>
                  <img
                    src={c.avatarUrl || `https://api.dicebear.com/7.x/avataaars/svg?seed=${c.username}`}
                    alt={c.username}
                    className="w-12 h-12 rounded-full border border-neon-cyan/50 bg-dark-bg object-cover shrink-0"
                  />
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="text-lg font-bold text-white">{c.name || c.username}</h3>
                      {c.isVerified && <CheckCircle2 className="w-4 h-4 text-neon-cyan" />}
                      <span className="text-xs px-2 py-0.5 rounded bg-neon-purple/10 text-neon-purple border border-neon-purple/30 font-mono">
                        {c.primaryDomain}
                      </span>
                    </div>
                    <div className="text-xs text-gray-400 flex flex-wrap items-center gap-3 mt-1">
                      <span className="flex items-center gap-1"><GraduationCap className="w-3.5 h-3.5" /> {c.college} • {c.graduationYear}</span>
                      <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" /> {c.location}</span>
                      <span className="flex items-center gap-1 text-neon-cyan font-mono font-bold"><Trophy className="w-3.5 h-3.5" /> {c.score.toLocaleString()} XP</span>
                    </div>
                    <div className="flex flex-wrap gap-1.5 mt-2.5">
                      {(c.keySkills || []).slice(0, 6).map((sk) => (
                        <span key={sk} className="text-[11px] font-mono px-2 py-0.5 rounded bg-dark-bg border border-dark-border text-gray-300">
                          {sk}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap sm:flex-nowrap items-center gap-3 w-full lg:w-auto justify-end shrink-0">
                  <div className="text-right mr-2 hidden sm:block font-mono text-xs text-gray-400">
                    <div>LC: <span className="text-white">{c.externalStats?.leetcode?.totalSolved || 0}</span></div>
                    <div>GH Stars: <span className="text-white">{c.externalStats?.github?.totalStars || 0}</span></div>
                  </div>
                  <Button variant="outline" neonColor="purple" onClick={() => setSelectedCandidate(c)} className="text-xs py-2 px-4">
                    View Dossier
                  </Button>
                  <Button variant="primary" neonColor="cyan" onClick={() => handleQuickInvite(c)} className="text-xs py-2 px-4 gap-1.5">
                    <Send className="w-3.5 h-3.5" /> Invite
                  </Button>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 2: PIPELINE */}
      {activeTab === 'pipeline' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-dark-surface border border-dark-border rounded-xl p-4">
              <div className="text-xs text-gray-400 uppercase font-bold">Open Roles Posted</div>
              <div className="text-3xl font-black text-white mt-1">{recruiterJobs.length}</div>
            </div>
            <div className="bg-dark-surface border border-dark-border rounded-xl p-4">
              <div className="text-xs text-gray-400 uppercase font-bold">Active Candidates / Invites</div>
              <div className="text-3xl font-black text-neon-cyan mt-1">{pipeline.length}</div>
            </div>
            <div className="bg-dark-surface border border-dark-border rounded-xl p-4">
              <div className="text-xs text-gray-400 uppercase font-bold">Interviews Scheduled</div>
              <div className="text-3xl font-black text-neon-purple mt-1">
                {pipeline.filter((p) => p.status === 'interview_scheduled' || p.status === 'interview_invited').length}
              </div>
            </div>
          </div>

          <div className="space-y-3">
            {pipeline.length === 0 ? (
              <div className="bg-dark-surface border border-dark-border rounded-2xl p-10 text-center text-gray-400">
                No candidates in your pipeline yet. Invite top Indian talent from the Talent tab or post a job!
              </div>
            ) : (
              pipeline.map((item) => (
                <div key={item.id} className="bg-dark-surface border border-dark-border rounded-xl p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-lg font-bold text-white">{item.student?.name || item.studentId}</span>
                      <span className="text-xs font-mono px-2 py-0.5 rounded bg-neon-cyan/10 text-neon-cyan border border-neon-cyan/30">
                        {item.matchScore}% Match
                      </span>
                      <span className="text-xs font-mono px-2 py-0.5 rounded bg-dark-bg border border-dark-border text-gray-300 uppercase">
                        {item.type.replace('_', ' ')}
                      </span>
                    </div>
                    <div className="text-sm text-gray-400 mt-1">
                      Role: <span className="text-white">{item.jobTitle}</span> • {item.student?.college || 'India Pool'} (India #{item.student?.indiaRank || '-'})
                    </div>
                    {item.note && <p className="text-xs text-gray-500 mt-1 italic">"{item.note}"</p>}
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <select
                      value={item.status}
                      onChange={(e) => handleStatusChange(item.id, e.target.value)}
                      className="bg-dark-bg border border-dark-border rounded-lg py-2 px-3 text-xs font-bold uppercase text-white focus:outline-none focus:border-neon-purple"
                    >
                      <option value="applied">Applied</option>
                      <option value="shortlisted">Shortlisted</option>
                      <option value="interview_invited">Interview Invited</option>
                      <option value="interview_scheduled">Interview Scheduled</option>
                      <option value="hired">Hired</option>
                      <option value="rejected">Rejected</option>
                    </select>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* TAB 3: POST JOB */}
      {activeTab === 'post' && (
        <form onSubmit={handleCreateJob} className="bg-dark-surface border border-dark-border rounded-2xl p-6 max-w-3xl space-y-5">
          <h2 className="text-xl font-bold text-white">Post a Verified Role (Auto-Matched to India Ranklist)</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold text-gray-400 uppercase block mb-1">Job Title</label>
              <input
                type="text"
                required
                placeholder="e.g. Backend Engineer (SDE-1)"
                value={jobForm.title}
                onChange={(e) => setJobForm({ ...jobForm, title: e.target.value })}
                className="w-full bg-dark-bg border border-dark-border rounded-lg py-2.5 px-3 text-sm text-white"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-gray-400 uppercase block mb-1">Company Name</label>
              <input
                type="text"
                required
                value={jobForm.company}
                onChange={(e) => setJobForm({ ...jobForm, company: e.target.value })}
                className="w-full bg-dark-bg border border-dark-border rounded-lg py-2.5 px-3 text-sm text-white"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-gray-400 uppercase block mb-1">Package (CTC)</label>
              <input
                type="text"
                required
                value={jobForm.salary}
                onChange={(e) => setJobForm({ ...jobForm, salary: e.target.value })}
                className="w-full bg-dark-bg border border-dark-border rounded-lg py-2.5 px-3 text-sm text-white"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-gray-400 uppercase block mb-1">Location</label>
              <input
                type="text"
                required
                value={jobForm.location}
                onChange={(e) => setJobForm({ ...jobForm, location: e.target.value })}
                className="w-full bg-dark-bg border border-dark-border rounded-lg py-2.5 px-3 text-sm text-white"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-gray-400 uppercase block mb-1">Work Mode</label>
              <select
                value={jobForm.workMode}
                onChange={(e) => setJobForm({ ...jobForm, workMode: e.target.value as any })}
                className="w-full bg-dark-bg border border-dark-border rounded-lg py-2.5 px-3 text-sm text-white"
              >
                <option value="Hybrid">Hybrid</option>
                <option value="Remote">Remote</option>
                <option value="Office">Office</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-bold text-gray-400 uppercase block mb-1">Minimum Verified Placify XP</label>
              <input
                type="number"
                value={jobForm.requiredXP}
                onChange={(e) => setJobForm({ ...jobForm, requiredXP: Number(e.target.value) })}
                className="w-full bg-dark-bg border border-dark-border rounded-lg py-2.5 px-3 text-sm text-white"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-bold text-gray-400 uppercase block mb-1">Required Skills (comma separated)</label>
            <input
              type="text"
              value={jobForm.tags}
              onChange={(e) => setJobForm({ ...jobForm, tags: e.target.value })}
              className="w-full bg-dark-bg border border-dark-border rounded-lg py-2.5 px-3 text-sm text-white"
            />
          </div>

          <div>
            <label className="text-xs font-bold text-gray-400 uppercase block mb-1">Role Description</label>
            <textarea
              rows={3}
              value={jobForm.description}
              onChange={(e) => setJobForm({ ...jobForm, description: e.target.value })}
              placeholder="Describe the engineering responsibilities..."
              className="w-full bg-dark-bg border border-dark-border rounded-lg py-2.5 px-3 text-sm text-white"
            />
          </div>

          <Button type="submit" variant="primary" neonColor="cyan" className="px-8 py-3">
            Publish Job to Verified Pool
          </Button>
        </form>
      )}

      <CandidateDossierModal
        candidate={selectedCandidate}
        onClose={() => setSelectedCandidate(null)}
        recruiterJobs={recruiterJobs}
        onInvited={loadPipeline}
      />
    </div>
  );
}
