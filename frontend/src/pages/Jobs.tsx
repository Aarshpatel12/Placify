import React, { useEffect, useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import {
  apiFetchJobsData,
  apiApplyJob,
  apiAutoApplyAll,
  apiToggleSaveJob,
  apiRespondInvite
} from '../services/api';
import type { JobPosting, JobApplication } from '../types';
import {
  Briefcase,
  MapPin,
  Building2,
  Wallet,
  Clock,
  CheckCircle2,
  Search,
  SlidersHorizontal,
  Star,
  Bookmark,
  Lock,
  Sparkles,
  Check,
  Send
} from 'lucide-react';
import { Button } from '../components/Button';
import { useStore } from '../store/useStore';

export default function Jobs() {
  const { user, setAuthModalOpen } = useStore();
  const [jobs, setJobs] = useState<JobPosting[]>([]);
  const [applications, setApplications] = useState<JobApplication[]>([]);
  const [invites, setInvites] = useState<JobApplication[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('Recommended jobs');
  const [toast, setToast] = useState('');
  const [isAutoApplying, setIsAutoApplying] = useState(false);

  // Filter states
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedWorkModes, setSelectedWorkModes] = useState<string[]>([]);
  const [selectedSalaries, setSelectedSalaries] = useState<string[]>([]);
  const [selectedDepartments, setSelectedDepartments] = useState<string[]>([]);

  const loadJobs = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await apiFetchJobsData();
      setJobs(data.jobs);
      setApplications(data.applications);
      setInvites(data.invites);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadJobs();
  }, [loadJobs, user]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3500);
  };

  const tabs = ['Recommended jobs', 'Job invites', 'Jobs from alerts', 'Application status', 'Saved jobs'];

  const toggleFilter = (setState: React.Dispatch<React.SetStateAction<string[]>>, value: string) => {
    setState((prev) => (prev.includes(value) ? prev.filter((item) => item !== value) : [...prev, value]));
  };

  const handleApply = async (job: JobPosting) => {
    if (!user) {
      setAuthModalOpen(true);
      return;
    }
    try {
      await apiApplyJob(job.id);
      showToast(`Applied to ${job.company} (${job.title}) with your verified Placify profile!`);
      loadJobs();
    } catch (err: any) {
      showToast(err.message || 'Apply failed');
    }
  };

  const handleAutoApplyAll = async () => {
    if (!user) {
      setAuthModalOpen(true);
      return;
    }
    setIsAutoApplying(true);
    try {
      const res = await apiAutoApplyAll();
      if (res.appliedCount > 0) {
        showToast(`Auto-applied to ${res.appliedCount} matching jobs in 1 click!`);
      } else {
        showToast('You have already applied to all currently eligible roles.');
      }
      loadJobs();
    } finally {
      setIsAutoApplying(false);
    }
  };

  const handleSave = async (jobId: string) => {
    if (!user) {
      setAuthModalOpen(true);
      return;
    }
    const res = await apiToggleSaveJob(jobId);
    showToast(res.saved ? 'Saved job to bookmarks.' : 'Removed from saved jobs.');
    loadJobs();
  };

  const handleRespondInvite = async (appId: string, action: 'accept' | 'decline') => {
    await apiRespondInvite(appId, action);
    showToast(action === 'accept' ? 'Interview accepted! HR has been notified.' : 'Invite declined.');
    loadJobs();
  };

  const eligibleUnappliedCount = jobs.filter(
    (j) => user && user.publicSkillScore >= j.requiredXP && !j.applicationStatus
  ).length;

  const filteredJobs = jobs
    .filter((job) => {
      if (activeTab === 'Saved jobs' && !job.isSaved) return false;
      if (activeTab === 'Jobs from alerts') {
        const matchesUserSkill = (user?.keySkills || []).some((sk) =>
          job.tags.some((t) => t.toLowerCase().includes(sk.toLowerCase()) || sk.toLowerCase().includes(t.toLowerCase()))
        );
        if (!matchesUserSkill && (job.matchScore || 0) < 60) return false;
      }

      const query = searchQuery.toLowerCase();
      const matchesSearch =
        !query ||
        job.title.toLowerCase().includes(query) ||
        job.company.toLowerCase().includes(query) ||
        job.tags.some((tag) => tag.toLowerCase().includes(query));

      const matchesMode =
        selectedWorkModes.length === 0 ||
        selectedWorkModes.some((mode) => job.workMode.toLowerCase().includes(mode.toLowerCase()));

      const matchesSalary =
        selectedSalaries.length === 0 ||
        selectedSalaries.some((sal) => {
          const num = parseInt(job.salary.replace(/[^0-9]/g, ''), 10) || 0;
          if (sal === '0-6 Lakhs') return num <= 6;
          if (sal === '6-15 Lakhs') return num >= 6 && num <= 15;
          if (sal === '15+ Lakhs') return num >= 15;
          return true;
        });

      const matchesDept =
        selectedDepartments.length === 0 ||
        selectedDepartments.some((dept) => job.department.toLowerCase().includes(dept.toLowerCase()));

      return matchesSearch && matchesMode && matchesSalary && matchesDept;
    })
    .sort((a, b) => (b.matchScore || 0) - (a.matchScore || 0));

  return (
    <div className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full flex flex-col md:flex-row gap-8">
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 bg-dark-surface border border-neon-cyan text-neon-cyan px-5 py-3 rounded-xl shadow-[0_0_25px_rgba(102,252,241,0.3)] font-mono text-sm">
          {toast}
        </div>
      )}

      {/* LEFT SIDEBAR - Filters */}
      <div className="w-full md:w-64 shrink-0 space-y-6">
        <div className="flex items-center gap-2 mb-4">
          <SlidersHorizontal className="w-5 h-5 text-neon-cyan" />
          <h2 className="text-xl font-bold text-white uppercase tracking-wider">All Filters</h2>
        </div>

        <div className="bg-dark-surface border border-dark-border rounded-xl p-5 shadow-lg">
          <h3 className="text-gray-300 font-bold mb-3 uppercase text-sm tracking-widest">Work Mode</h3>
          <div className="space-y-3">
            {[
              { label: 'Work from office', value: 'Office' },
              { label: 'Hybrid', value: 'Hybrid' },
              { label: 'Remote', value: 'Remote' }
            ].map((mode) => (
              <label
                key={mode.value}
                className="flex items-center gap-3 cursor-pointer group"
                onClick={() => toggleFilter(setSelectedWorkModes, mode.value)}
              >
                <div
                  className={`w-4 h-4 rounded-sm border ${
                    selectedWorkModes.includes(mode.value) ? 'border-neon-cyan' : 'border-gray-500'
                  } group-hover:border-neon-cyan flex items-center justify-center transition-colors`}
                >
                  <CheckCircle2
                    className={`w-3 h-3 text-neon-cyan transition-opacity ${
                      selectedWorkModes.includes(mode.value) ? 'opacity-100' : 'opacity-0 group-hover:opacity-50'
                    }`}
                  />
                </div>
                <span className={`text-sm transition-colors ${selectedWorkModes.includes(mode.value) ? 'text-neon-cyan' : 'text-gray-400 group-hover:text-white'}`}>
                  {mode.label}
                </span>
              </label>
            ))}
          </div>
        </div>

        <div className="bg-dark-surface border border-dark-border rounded-xl p-5 shadow-lg">
          <h3 className="text-gray-300 font-bold mb-3 uppercase text-sm tracking-widest">Package (LPA)</h3>
          <div className="space-y-3">
            {['0-6 Lakhs', '6-15 Lakhs', '15+ Lakhs'].map((sal, i) => (
              <label key={i} className="flex items-center gap-3 cursor-pointer group" onClick={() => toggleFilter(setSelectedSalaries, sal)}>
                <div
                  className={`w-4 h-4 rounded-sm border ${
                    selectedSalaries.includes(sal) ? 'border-neon-purple' : 'border-gray-500'
                  } group-hover:border-neon-purple flex items-center justify-center transition-colors`}
                >
                  <CheckCircle2
                    className={`w-3 h-3 text-neon-purple transition-opacity ${
                      selectedSalaries.includes(sal) ? 'opacity-100' : 'opacity-0 group-hover:opacity-50'
                    }`}
                  />
                </div>
                <span className={`text-sm transition-colors ${selectedSalaries.includes(sal) ? 'text-neon-purple' : 'text-gray-400 group-hover:text-white'}`}>
                  {sal}
                </span>
              </label>
            ))}
          </div>
        </div>

        <div className="bg-dark-surface border border-dark-border rounded-xl p-5 shadow-lg">
          <h3 className="text-gray-300 font-bold mb-3 uppercase text-sm tracking-widest">Department</h3>
          <div className="space-y-3">
            {['Engineering', 'Data Science'].map((dept, i) => (
              <label key={i} className="flex items-center gap-3 cursor-pointer group" onClick={() => toggleFilter(setSelectedDepartments, dept)}>
                <div
                  className={`w-4 h-4 rounded-sm border ${
                    selectedDepartments.includes(dept) ? 'border-neon-cyan' : 'border-gray-500'
                  } group-hover:border-neon-cyan flex items-center justify-center transition-colors`}
                >
                  <CheckCircle2
                    className={`w-3 h-3 text-neon-cyan transition-opacity ${
                      selectedDepartments.includes(dept) ? 'opacity-100' : 'opacity-0 group-hover:opacity-50'
                    }`}
                  />
                </div>
                <span className={`text-sm transition-colors ${selectedDepartments.includes(dept) ? 'text-neon-cyan' : 'text-gray-400 group-hover:text-white'}`}>
                  {dept}
                </span>
              </label>
            ))}
          </div>
        </div>
      </div>

      {/* RIGHT MAIN AREA */}
      <div className="flex-1">
        {/* 1-Click Auto-Apply Banner */}
        <div className="bg-gradient-to-r from-neon-cyan/10 via-dark-surface to-neon-purple/10 border border-neon-cyan/30 rounded-2xl p-5 mb-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <div className="text-xs font-mono uppercase tracking-widest text-neon-cyan flex items-center gap-1.5 font-bold">
              <Sparkles className="w-4 h-4" /> Zero-Time-Wasted Applying
            </div>
            <h2 className="text-lg font-bold text-white mt-0.5">
              {user
                ? `${eligibleUnappliedCount} open verified roles match your ${user.publicSkillScore.toLocaleString()} XP right now`
                : 'Sign in once to auto-apply to every job matching your verified score'}
            </h2>
          </div>
          <Button
            variant="primary"
            neonColor="cyan"
            disabled={isAutoApplying}
            onClick={handleAutoApplyAll}
            className="shrink-0 py-2.5 px-5 text-xs font-bold gap-2"
          >
            <Send className="w-4 h-4" /> {isAutoApplying ? 'Applying...' : '1-Click Auto-Apply Eligible'}
          </Button>
        </div>

        {/* Search */}
        <div className="bg-dark-surface border border-dark-border rounded-xl p-2 flex items-center gap-2 mb-6 shadow-lg">
          <Search className="w-5 h-5 text-gray-500 ml-3" />
          <input
            type="text"
            placeholder="Search by job title, skills, or company..."
            className="bg-transparent border-none outline-none text-white w-full p-2 placeholder-gray-500"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        {/* Tabs */}
        <div className="flex items-center justify-between mb-8 overflow-x-auto pb-2 scrollbar-hide border-b border-dark-border">
          <div className="flex gap-6 whitespace-nowrap">
            {tabs.map((tab) => {
              const badgeCount =
                tab === 'Job invites'
                  ? invites.length
                  : tab === 'Application status'
                    ? applications.length
                    : 0;
              return (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`pb-3 text-sm font-bold uppercase tracking-wider transition-colors relative flex items-center gap-2 ${
                    activeTab === tab ? 'text-neon-cyan' : 'text-gray-500 hover:text-gray-300'
                  }`}
                >
                  {tab}
                  {badgeCount > 0 && (
                    <span className="px-1.5 py-0.5 text-[10px] rounded-full bg-neon-purple text-white">{badgeCount}</span>
                  )}
                  {activeTab === tab && (
                    <motion.div layoutId="jobtab" className="absolute bottom-0 left-0 right-0 h-0.5 bg-neon-cyan shadow-[0_0_10px_#66FCF1]" />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* INVITES OR APPLICATION STATUS VIEW */}
        {activeTab === 'Job invites' ? (
          <div className="space-y-4">
            {invites.length === 0 ? (
              <div className="text-center py-16 bg-dark-surface border border-dark-border rounded-2xl text-gray-400">
                No direct HR interview invites yet. Keep syncing your GitHub & LeetCode to climb the India Ranklist!
              </div>
            ) : (
              invites.map((inv) => (
                <div key={inv.id} className="bg-dark-surface border border-neon-purple/40 rounded-2xl p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono uppercase px-2 py-0.5 rounded bg-neon-purple/20 text-neon-purple font-bold">
                        Direct HR Invite
                      </span>
                      <span className="text-xs font-mono text-neon-cyan">{inv.matchScore}% Match</span>
                    </div>
                    <h3 className="text-xl font-bold text-white mt-2">{inv.jobTitle}</h3>
                    <p className="text-sm text-gray-400">{inv.company}</p>
                    {inv.note && <p className="text-xs text-gray-300 mt-2 bg-dark-bg p-3 rounded-lg border border-dark-border">"{inv.note}"</p>}
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {inv.status === 'interview_invited' ? (
                      <>
                        <Button variant="primary" neonColor="cyan" onClick={() => handleRespondInvite(inv.id, 'accept')} className="text-xs py-2 px-4">
                          Accept Interview
                        </Button>
                        <Button variant="outline" neonColor="purple" onClick={() => handleRespondInvite(inv.id, 'decline')} className="text-xs py-2 px-4">
                          Decline
                        </Button>
                      </>
                    ) : (
                      <span className="text-xs font-mono uppercase px-3 py-1.5 rounded bg-neon-cyan/10 text-neon-cyan border border-neon-cyan/30 font-bold">
                        Status: {inv.status.replace('_', ' ')}
                      </span>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        ) : activeTab === 'Application status' ? (
          <div className="space-y-4">
            {applications.length === 0 ? (
              <div className="text-center py-16 bg-dark-surface border border-dark-border rounded-2xl text-gray-400">
                You haven’t applied to any roles yet. Use 1-Click Auto-Apply above to apply instantly!
              </div>
            ) : (
              applications.map((app) => (
                <div key={app.id} className="bg-dark-surface border border-dark-border rounded-2xl p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div>
                    <h3 className="text-lg font-bold text-white">{app.jobTitle}</h3>
                    <p className="text-sm text-gray-400">{app.company} • {app.matchScore}% Match</p>
                    {app.note && <p className="text-xs text-gray-500 mt-1">{app.note}</p>}
                  </div>
                  <span className="text-xs font-mono uppercase px-3 py-1.5 rounded bg-neon-cyan/10 text-neon-cyan border border-neon-cyan/30 font-bold shrink-0">
                    {app.status.replace('_', ' ')}
                  </span>
                </div>
              ))
            )}
          </div>
        ) : isLoading ? (
          <div className="text-center py-20 text-neon-cyan animate-pulse font-mono uppercase tracking-widest">
            Scanning Matching Opportunities...
          </div>
        ) : filteredJobs.length === 0 ? (
          <div className="text-center py-20 text-gray-500 font-mono tracking-widest">
            No matching jobs found. Try adjusting your filters.
          </div>
        ) : (
          <div className="space-y-4">
            {filteredJobs.map((job, index) => (
              <motion.div
                key={job.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className="bg-dark-surface border border-dark-border rounded-2xl p-6 shadow-lg hover:border-neon-purple/50 transition-all group relative overflow-hidden"
              >
                <div className="absolute top-0 left-0 w-1 h-full bg-neon-purple opacity-0 group-hover:opacity-100 transition-opacity" />

                <div className="flex justify-between items-start mb-4">
                  <div>
                    <div className="flex items-center gap-3 flex-wrap mb-1">
                      <h2 className="text-xl font-bold text-white group-hover:text-neon-cyan transition-colors">{job.title}</h2>
                      {user && job.matchScore !== undefined && (
                        <span className="text-xs font-mono px-2 py-0.5 rounded bg-neon-cyan/10 text-neon-cyan border border-neon-cyan/30 font-bold">
                          {job.matchScore}% Match
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2 text-gray-400 text-sm">
                      <Building2 className="w-4 h-4" />
                      <span className="font-medium text-gray-300">{job.company}</span>
                      <span className="flex items-center gap-1 text-yellow-500 bg-yellow-500/10 px-1.5 py-0.5 rounded text-xs ml-2 border border-yellow-500/20">
                        <Star className="w-3 h-3 fill-yellow-500" /> {job.rating}
                      </span>
                      <span className="text-gray-500 text-xs">({job.reviews} Reviews)</span>
                    </div>
                  </div>
                  <button
                    onClick={() => handleSave(job.id)}
                    className={`transition-colors ${job.isSaved ? 'text-neon-cyan' : 'text-gray-500 hover:text-neon-cyan'}`}
                  >
                    <Bookmark className={`w-5 h-5 ${job.isSaved ? 'fill-neon-cyan' : ''}`} />
                  </button>
                </div>

                {job.description && <p className="text-sm text-gray-400 mb-4">{job.description}</p>}

                <div className="flex flex-wrap items-center gap-4 text-sm text-gray-400 mb-4 font-mono">
                  <div className="flex items-center gap-1.5"><Briefcase className="w-4 h-4" /> {job.experience}</div>
                  <div className="w-1 h-1 rounded-full bg-gray-600" />
                  <div className="flex items-center gap-1.5"><Wallet className="w-4 h-4" /> {job.salary}</div>
                  <div className="w-1 h-1 rounded-full bg-gray-600" />
                  <div className="flex items-center gap-1.5"><MapPin className="w-4 h-4" /> {job.location}</div>
                </div>

                <div className="flex items-center gap-2 mb-4">
                  <span className="text-xs text-gray-500 uppercase tracking-wider flex items-center gap-1">
                    <Clock className="w-3 h-3" /> {job.workMode}
                  </span>
                  <span className="w-1 h-1 rounded-full bg-gray-600" />
                  <span className="text-xs text-gray-500 uppercase tracking-wider">{job.department}</span>
                </div>

                <div className="flex flex-wrap gap-2 mb-6">
                  {job.tags.map((tag) => (
                    <span key={tag} className="px-2.5 py-1 text-xs font-mono bg-dark-bg border border-dark-border rounded text-gray-300">
                      {tag}
                    </span>
                  ))}
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-dark-border">
                  <span className="text-xs text-gray-500">{job.postedAt}</span>
                  {job.applicationStatus ? (
                    <span className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-green-400 bg-green-400/10 border border-green-400/30 px-4 py-2 rounded-md">
                      <Check className="w-4 h-4" /> {job.applicationStatus.replace('_', ' ')}
                    </span>
                  ) : !user ? (
                    <Button variant="outline" neonColor="cyan" onClick={() => setAuthModalOpen(true)} className="py-2 text-xs">
                      Sign In to 1-Click Apply
                    </Button>
                  ) : user.publicSkillScore >= job.requiredXP ? (
                    <Button
                      variant="primary"
                      onClick={() => handleApply(job)}
                      className="py-2 text-sm shadow-[0_0_15px_rgba(102,252,241,0.2)]"
                    >
                      1-Click Apply with Placify XP
                    </Button>
                  ) : (
                    <div className="flex items-center gap-2 text-xs font-bold text-gray-500 bg-dark-bg border border-gray-600 px-4 py-2.5 rounded-md uppercase tracking-wider cursor-not-allowed">
                      <Lock className="w-4 h-4" /> Requires {job.requiredXP.toLocaleString()} XP
                    </div>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
