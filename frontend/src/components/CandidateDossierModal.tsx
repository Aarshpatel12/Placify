import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Modal } from './Modal';
import { Button } from './Button';
import type { LeaderboardEntry, JobPosting } from '../types';
import { useStore } from '../store/useStore';
import { apiRecruiterInviteCandidate } from '../services/api';
import {
  CheckCircle2,
  MapPin,
  GraduationCap,
  Code,
  Terminal,
  ExternalLink,
  Trophy,
  Send,
  Star,
  Briefcase,
  FileText
} from 'lucide-react';

interface CandidateDossierModalProps {
  candidate: LeaderboardEntry | null;
  onClose: () => void;
  recruiterJobs?: JobPosting[];
  onInvited?: () => void;
}

export const CandidateDossierModal: React.FC<CandidateDossierModalProps> = ({
  candidate,
  onClose,
  recruiterJobs = [],
  onInvited
}) => {
  const user = useStore((s) => s.user);
  const loginDemo = useStore((s) => s.loginDemo);
  const [selectedJobId, setSelectedJobId] = useState('');
  const [note, setNote] = useState('');
  const [sending, setSending] = useState(false);
  const [feedback, setFeedback] = useState('');

  if (!candidate) return null;

  const gh = candidate.externalStats?.github;
  const lc = candidate.externalStats?.leetcode;
  const cf = candidate.externalStats?.codeforces;

  const handleInvite = async (status: 'shortlisted' | 'interview_invited') => {
    setSending(true);
    setFeedback('');
    try {
      await apiRecruiterInviteCandidate({
        studentId: candidate.userId,
        jobId: selectedJobId || undefined,
        status,
        note: note || undefined
      });
      setFeedback(status === 'shortlisted' ? 'Candidate shortlisted to your HR pipeline!' : 'Interview invite sent directly to student!');
      onInvited?.();
    } catch (err: any) {
      setFeedback(err.message || 'Action failed');
    } finally {
      setSending(false);
    }
  };

  return (
    <Modal isOpen={Boolean(candidate)} onClose={onClose} title={`Verified Candidate Dossier — ${candidate.name || candidate.username}`}>
      <div className="space-y-6">
        {/* Top Banner */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-dark-bg p-4 rounded-xl border border-dark-border">
          <div className="flex items-center gap-4">
            <img
              src={candidate.avatarUrl || `https://api.dicebear.com/7.x/avataaars/svg?seed=${candidate.username}`}
              alt={candidate.username}
              className="w-16 h-16 rounded-full border-2 border-neon-cyan bg-dark-surface object-cover"
            />
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-xl font-black text-white">{candidate.name || candidate.username}</h3>
                {candidate.isVerified && (
                  <span className="text-[11px] bg-neon-cyan/10 text-neon-cyan border border-neon-cyan/30 px-2 py-0.5 rounded-full font-bold flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3" /> Verified
                  </span>
                )}
              </div>
              <p className="text-xs text-gray-400 mt-0.5 flex flex-wrap items-center gap-2">
                <span className="flex items-center gap-1"><GraduationCap className="w-3.5 h-3.5 text-neon-purple" /> {candidate.college || 'Independent'} ({candidate.graduationYear || '2027'})</span>
                <span>•</span>
                <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5 text-neon-cyan" /> {candidate.location || 'India'}</span>
              </p>
              <div className="flex items-center gap-2 mt-2">
                <span className="text-xs font-mono bg-neon-purple/10 text-neon-purple px-2 py-0.5 rounded border border-neon-purple/30">
                  India #{candidate.indiaRank || candidate.rank}
                </span>
                <span className="text-xs font-mono text-neon-cyan font-bold flex items-center gap-1">
                  <Trophy className="w-3.5 h-3.5" /> {candidate.score.toLocaleString()} XP
                </span>
                {candidate.expectedPackage && (
                  <span className="text-xs font-mono text-green-400 bg-green-400/10 px-2 py-0.5 rounded border border-green-400/30">
                    {candidate.expectedPackage}
                  </span>
                )}
              </div>
            </div>
          </div>

          <Link
            to={`/u/${candidate.username}`}
            onClick={onClose}
            className="text-xs text-neon-cyan hover:underline flex items-center gap-1 shrink-0 font-mono"
          >
            Public Link <ExternalLink className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* Live Synced Proof of Work Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="bg-dark-bg p-3.5 rounded-xl border border-dark-border">
            <div className="flex items-center justify-between text-xs text-gray-400 mb-1.5 font-bold uppercase">
              <span className="flex items-center gap-1"><Terminal className="w-3.5 h-3.5 text-neon-cyan" /> GitHub</span>
              {candidate.verifiedAccounts?.github?.verified && <CheckCircle2 className="w-3.5 h-3.5 text-green-400" />}
            </div>
            {gh ? (
              <div className="text-sm text-white font-mono space-y-0.5">
                <div>{gh.publicRepos || 0} Repos • {gh.totalStars || 0} Stars</div>
                <div className="text-xs text-gray-400">{(gh.topLanguages || []).slice(0, 3).join(', ') || 'Code'}</div>
              </div>
            ) : (
              <div className="text-xs text-gray-500">Not synced</div>
            )}
          </div>

          <div className="bg-dark-bg p-3.5 rounded-xl border border-dark-border">
            <div className="flex items-center justify-between text-xs text-gray-400 mb-1.5 font-bold uppercase">
              <span className="flex items-center gap-1"><Code className="w-3.5 h-3.5 text-neon-purple" /> LeetCode</span>
              {candidate.verifiedAccounts?.leetcode?.verified && <CheckCircle2 className="w-3.5 h-3.5 text-green-400" />}
            </div>
            {lc ? (
              <div className="text-sm text-white font-mono space-y-0.5">
                <div>{lc.totalSolved || 0} Solved</div>
                <div className="text-xs text-gray-400">
                  E:{lc.easySolved || 0} M:{lc.mediumSolved || 0} H:{lc.hardSolved || 0}
                </div>
              </div>
            ) : (
              <div className="text-xs text-gray-500">Not synced</div>
            )}
          </div>

          <div className="bg-dark-bg p-3.5 rounded-xl border border-dark-border">
            <div className="flex items-center justify-between text-xs text-gray-400 mb-1.5 font-bold uppercase">
              <span className="flex items-center gap-1"><FileText className="w-3.5 h-3.5 text-yellow-400" /> LinkedIn & ATS</span>
              {candidate.verifiedAccounts?.linkedin?.verified && <CheckCircle2 className="w-3.5 h-3.5 text-green-400" />}
            </div>
            <div className="text-sm text-white font-mono space-y-0.5">
              <div>{candidate.resumeData?.atsScore ? `ATS ${candidate.resumeData.atsScore}%` : (candidate.resumeUrl || 'Profile Active')}</div>
              <div className="text-xs text-gray-400">
                {cf?.rating ? `CF Rating: ${cf.rating}` : (candidate.primaryDomain || 'Full-Stack')}
              </div>
            </div>
          </div>
        </div>

        {/* Skills & Repositories */}
        <div>
          <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-2">Verified Tech Stack</h4>
          <div className="flex flex-wrap gap-2">
            {(candidate.keySkills || []).map((skill) => (
              <span key={skill} className="px-2.5 py-1 text-xs font-mono bg-dark-bg border border-dark-border rounded text-neon-cyan">
                {skill}
              </span>
            ))}
          </div>
        </div>

        {gh?.topRepositories && gh.topRepositories.length > 0 && (
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-2">Top GitHub Repositories</h4>
            <div className="space-y-2">
              {gh.topRepositories.slice(0, 3).map((repo) => (
                <div key={repo.name} className="bg-dark-bg border border-dark-border rounded-lg p-3 flex items-center justify-between">
                  <div>
                    <div className="text-sm font-bold text-white">{repo.name}</div>
                    {repo.description && <div className="text-xs text-gray-400 line-clamp-1">{repo.description}</div>}
                  </div>
                  <div className="flex items-center gap-3 text-xs font-mono text-gray-400 shrink-0">
                    <span>{repo.language}</span>
                    <span className="flex items-center gap-1 text-yellow-400"><Star className="w-3 h-3" /> {repo.stars}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Experience */}
        {candidate.experiences && candidate.experiences.length > 0 && (
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-2">Experience & Projects</h4>
            <div className="space-y-2">
              {candidate.experiences.map((exp, i) => (
                <div key={i} className="flex items-center justify-between text-sm bg-dark-bg p-2.5 rounded-lg border border-dark-border">
                  <div className="flex items-center gap-2">
                    <Briefcase className="w-4 h-4 text-neon-purple" />
                    <span className="text-white font-semibold">{exp.title}</span>
                    <span className="text-gray-400">@ {exp.company}</span>
                  </div>
                  <span className="text-xs text-gray-500 font-mono">{exp.duration}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* HR Hiring Action Section */}
        <div className="border-t border-dark-border pt-4">
          {user?.role === 'recruiter' ? (
            <div className="space-y-3 bg-neon-purple/5 border border-neon-purple/30 rounded-xl p-4">
              <h4 className="text-sm font-bold text-white uppercase tracking-wider">Direct HR Action</h4>
              {recruiterJobs.length > 0 && (
                <select
                  value={selectedJobId}
                  onChange={(e) => setSelectedJobId(e.target.value)}
                  className="w-full bg-dark-bg border border-dark-border rounded-lg py-2 px-3 text-sm text-white focus:outline-none focus:border-neon-purple"
                >
                  <option value="">Direct Company Invite (General Engineering Pool)</option>
                  {recruiterJobs.map((j) => (
                    <option key={j.id} value={j.id}>{j.title} ({j.salary})</option>
                  ))}
                </select>
              )}
              <input
                type="text"
                placeholder="Optional interview note (e.g. Fast-track to Technical Round 1 this Friday)"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                className="w-full bg-dark-bg border border-dark-border rounded-lg py-2 px-3 text-sm text-white focus:outline-none focus:border-neon-purple"
              />
              {feedback && (
                <div className="text-xs text-neon-cyan font-mono bg-neon-cyan/10 border border-neon-cyan/30 p-2 rounded">
                  {feedback}
                </div>
              )}
              <div className="flex flex-col sm:flex-row gap-3">
                <Button variant="outline" neonColor="purple" disabled={sending} onClick={() => handleInvite('shortlisted')} className="flex-1">
                  Shortlist Candidate
                </Button>
                <Button variant="primary" neonColor="cyan" disabled={sending} onClick={() => handleInvite('interview_invited')} className="flex-1 gap-2">
                  <Send className="w-4 h-4" /> Send Interview Invite
                </Button>
              </div>
            </div>
          ) : (
            <div className="bg-dark-bg border border-dark-border rounded-xl p-4 flex flex-col sm:flex-row items-center justify-between gap-3">
              <div className="text-xs text-gray-400">
                <strong className="text-white block text-sm">Hiring as an HR / Recruiter?</strong>
                Switch to an HR account to shortlist or send direct interview invites from the India Ranklist.
              </div>
              <Button variant="outline" neonColor="purple" onClick={() => loginDemo('recruiter')} className="shrink-0 text-xs py-2">
                Switch to Demo HR
              </Button>
            </div>
          )}
        </div>
      </div>
    </Modal>
  );
};
