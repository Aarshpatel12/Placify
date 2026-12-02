import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { apiFetchPublicProfile, apiRecruiterInviteCandidate } from '../services/api';
import { useStore } from '../store/useStore';
import type { User } from '../types';
import { getLevelInfo } from '../types';
import { Button } from '../components/Button';
import {
  CheckCircle2,
  MapPin,
  GraduationCap,
  Terminal,
  Code,
  Trophy,
  Briefcase,
  ExternalLink,
  Send,
  Star,
  FileText
} from 'lucide-react';

export default function PublicProfile() {
  const { username } = useParams<{ username: string }>();
  const currentUser = useStore((s) => s.user);
  const loginDemo = useStore((s) => s.loginDemo);

  const [profile, setProfile] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [inviteStatus, setInviteStatus] = useState('');

  useEffect(() => {
    if (!username) return;
    setLoading(true);
    apiFetchPublicProfile(username)
      .then((p) => {
        setProfile(p);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message || 'Profile not found');
        setLoading(false);
      });
  }, [username]);

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center text-neon-cyan animate-pulse font-mono">
        Loading Verified Scorecard...
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
        <h1 className="text-3xl font-black text-white mb-2">Profile Not Found</h1>
        <p className="text-gray-400 mb-6">{error || 'This Placify profile URL does not exist.'}</p>
        <Link to="/rankings"><Button variant="primary">Explore India Ranklist</Button></Link>
      </div>
    );
  }

  const { level } = getLevelInfo(profile.publicSkillScore);
  const gh = profile.externalStats?.github;
  const lc = profile.externalStats?.leetcode;
  const cf = profile.externalStats?.codeforces;

  const handleInvite = async () => {
    try {
      await apiRecruiterInviteCandidate({ studentId: profile.id, status: 'interview_invited' });
      setInviteStatus('Interview invite sent directly to student!');
    } catch (err: any) {
      setInviteStatus(err.message || 'Failed to invite');
    }
  };

  return (
    <div className="flex-1 max-w-5xl mx-auto px-4 sm:px-6 py-10 w-full space-y-6">
      {/* Header Banner */}
      <div className="bg-dark-surface border border-dark-border rounded-2xl p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="flex items-center gap-5">
          <img
            src={profile.avatarUrl}
            alt={profile.name}
            className="w-24 h-24 rounded-2xl border-2 border-neon-cyan bg-dark-bg object-cover"
          />
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-3xl font-black text-white">{profile.name}</h1>
              {profile.isVerified && (
                <span className="text-xs bg-neon-cyan/10 text-neon-cyan border border-neon-cyan/30 px-2.5 py-0.5 rounded-full font-bold flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Verified Proof-of-Work
                </span>
              )}
            </div>
            <p className="text-gray-400 text-sm mt-1">
              @{profile.username} • LVL {level} • {profile.primaryDomain || 'Full-Stack'}
            </p>
            <div className="flex flex-wrap items-center gap-4 text-xs text-gray-400 mt-2">
              {profile.college && <span className="flex items-center gap-1"><GraduationCap className="w-4 h-4 text-neon-purple" /> {profile.college} ({profile.graduationYear})</span>}
              {profile.location && <span className="flex items-center gap-1"><MapPin className="w-4 h-4 text-neon-cyan" /> {profile.location}</span>}
            </div>
          </div>
        </div>

        <div className="flex flex-col items-start md:items-end gap-2">
          <div className="flex items-center gap-3">
            <div className="bg-dark-bg px-4 py-2 rounded-xl border border-dark-border text-center">
              <div className="text-[10px] uppercase text-gray-500 font-bold">India Rank</div>
              <div className="text-2xl font-black text-neon-cyan">#{profile.indiaRank || '-'}</div>
            </div>
            <div className="bg-dark-bg px-4 py-2 rounded-xl border border-dark-border text-center">
              <div className="text-[10px] uppercase text-gray-500 font-bold">Placify XP</div>
              <div className="text-2xl font-black text-neon-purple flex items-center gap-1">
                <Trophy className="w-5 h-5" /> {(profile.publicSkillScore || 0).toLocaleString()}
              </div>
            </div>
          </div>

          {currentUser?.role === 'recruiter' ? (
            <Button variant="primary" neonColor="cyan" onClick={handleInvite} className="mt-2 gap-2 text-xs py-2">
              <Send className="w-4 h-4" /> Invite to Interview
            </Button>
          ) : (
            <button onClick={() => loginDemo('recruiter')} className="text-xs text-neon-purple hover:underline mt-1">
              HR? Switch to Recruiter Mode to invite
            </button>
          )}
          {inviteStatus && <div className="text-xs text-neon-cyan font-mono">{inviteStatus}</div>}
        </div>
      </div>

      {/* Synced Platform Breakdown */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-dark-surface border border-dark-border rounded-2xl p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="font-bold text-white flex items-center gap-2"><Terminal className="w-5 h-5 text-neon-cyan" /> GitHub</span>
            {profile.verifiedAccounts?.github?.verified && <span className="text-xs text-green-400 font-mono">Verified</span>}
          </div>
          {gh ? (
            <div className="space-y-1 text-sm text-gray-300 font-mono">
              <div>Public Repos: <span className="text-white font-bold">{gh.publicRepos || 0}</span></div>
              <div>Total Stars: <span className="text-white font-bold">{gh.totalStars || 0}</span></div>
              <div>Followers: <span className="text-white font-bold">{gh.followers || 0}</span></div>
              <div className="text-xs text-gray-400 pt-1">Stack: {(gh.topLanguages || []).join(', ')}</div>
            </div>
          ) : <div className="text-xs text-gray-500">No GitHub stats synced.</div>}
        </div>

        <div className="bg-dark-surface border border-dark-border rounded-2xl p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="font-bold text-white flex items-center gap-2"><Code className="w-5 h-5 text-neon-purple" /> LeetCode</span>
            {profile.verifiedAccounts?.leetcode?.verified && <span className="text-xs text-green-400 font-mono">Verified</span>}
          </div>
          {lc ? (
            <div className="space-y-1 text-sm text-gray-300 font-mono">
              <div>Problems Solved: <span className="text-white font-bold">{lc.totalSolved || 0}</span></div>
              <div>Easy / Med / Hard: <span className="text-white">{lc.easySolved}/{lc.mediumSolved}/{lc.hardSolved}</span></div>
              <div>Contest Rating: <span className="text-neon-cyan">{lc.contestRating || 'N/A'}</span></div>
            </div>
          ) : <div className="text-xs text-gray-500">No LeetCode stats synced.</div>}
        </div>

        <div className="bg-dark-surface border border-dark-border rounded-2xl p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="font-bold text-white flex items-center gap-2"><FileText className="w-5 h-5 text-yellow-400" /> Credentials</span>
            {profile.verifiedAccounts?.linkedin?.verified && <span className="text-xs text-green-400 font-mono">LinkedIn PDF</span>}
          </div>
          <div className="space-y-1 text-sm text-gray-300 font-mono">
            <div>ATS Score: <span className="text-white font-bold">{profile.resumeData?.atsScore ? `${profile.resumeData.atsScore}%` : 'Pending'}</span></div>
            <div>Codeforces: <span className="text-white">{cf?.rating || 'N/A'}</span></div>
            <div>Expected: <span className="text-green-400">{profile.expectedPackage || 'Open'}</span></div>
          </div>
        </div>
      </div>

      {/* Top Repositories & Links */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-dark-surface border border-dark-border rounded-2xl p-6">
          <h2 className="text-lg font-bold text-white mb-4">Key Skills</h2>
          <div className="flex flex-wrap gap-2 mb-6">
            {(profile.keySkills || []).map((s) => (
              <span key={s} className="px-3 py-1 bg-dark-bg border border-dark-border rounded-lg text-xs font-mono text-neon-cyan">
                {s}
              </span>
            ))}
          </div>
          <h2 className="text-lg font-bold text-white mb-3">Verified Links</h2>
          <div className="space-y-2 text-sm">
            {profile.links?.github && (
              <a href={profile.links.github} target="_blank" rel="noreferrer" className="flex items-center justify-between p-2.5 bg-dark-bg rounded-lg border border-dark-border hover:border-neon-cyan text-gray-300">
                <span>GitHub</span> <ExternalLink className="w-4 h-4" />
              </a>
            )}
            {profile.links?.leetcode && (
              <a href={profile.links.leetcode} target="_blank" rel="noreferrer" className="flex items-center justify-between p-2.5 bg-dark-bg rounded-lg border border-dark-border hover:border-neon-cyan text-gray-300">
                <span>LeetCode</span> <ExternalLink className="w-4 h-4" />
              </a>
            )}
            {profile.links?.linkedin && (
              <a href={profile.links.linkedin} target="_blank" rel="noreferrer" className="flex items-center justify-between p-2.5 bg-dark-bg rounded-lg border border-dark-border hover:border-neon-cyan text-gray-300">
                <span>LinkedIn</span> <ExternalLink className="w-4 h-4" />
              </a>
            )}
          </div>
        </div>

        <div className="bg-dark-surface border border-dark-border rounded-2xl p-6 space-y-5">
          <div>
            <h2 className="text-lg font-bold text-white mb-3">Top Repositories</h2>
            <div className="space-y-2">
              {(gh?.topRepositories || []).map((r) => (
                <div key={r.name} className="p-3 bg-dark-bg rounded-lg border border-dark-border flex items-center justify-between">
                  <div>
                    <div className="font-bold text-white text-sm">{r.name}</div>
                    {r.description && <div className="text-xs text-gray-400">{r.description}</div>}
                  </div>
                  <span className="text-xs font-mono text-yellow-400 flex items-center gap-1"><Star className="w-3.5 h-3.5" /> {r.stars}</span>
                </div>
              ))}
              {(!gh?.topRepositories || gh.topRepositories.length === 0) && (
                <p className="text-xs text-gray-500">No repositories synced yet.</p>
              )}
            </div>
          </div>

          <div>
            <h2 className="text-lg font-bold text-white mb-3">Experience</h2>
            <div className="space-y-2">
              {(profile.experiences || []).map((exp, idx) => (
                <div key={idx} className="p-3 bg-dark-bg rounded-lg border border-dark-border flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Briefcase className="w-4 h-4 text-neon-purple" />
                    <div>
                      <div className="text-sm font-bold text-white">{exp.title}</div>
                      <div className="text-xs text-gray-400">{exp.company}</div>
                    </div>
                  </div>
                  <span className="text-xs font-mono text-gray-500">{exp.duration}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
