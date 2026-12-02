import { useEffect, useState, useCallback } from 'react';
import { fetchLeaderboardWithFacets } from '../services/api';
import type { LeaderboardEntry } from '../types';
import { CandidateDossierModal } from '../components/CandidateDossierModal';
import { Button } from '../components/Button';
import {
  BarChart2,
  Code,
  Terminal,
  Briefcase,
  Trophy,
  Globe,
  MapPin,
  Banknote,
  Search,
  CheckCircle2,
  GraduationCap,
  Eye
} from 'lucide-react';
import { motion } from 'framer-motion';

export default function Rankings() {
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [facets, setFacets] = useState<{ colleges: string[]; locations: string[]; graduationYears: string[]; skills: string[] }>({
    colleges: [],
    locations: [],
    graduationYears: [],
    skills: []
  });
  const [totals, setTotals] = useState({ indiaCount: 0, globalCount: 0 });
  const [region, setRegion] = useState<'India' | 'Global'>('India');
  const [domain, setDomain] = useState('all');
  const [search, setSearch] = useState('');
  const [collegeFilter, setCollegeFilter] = useState('');
  const [yearFilter, setYearFilter] = useState('');
  const [locationFilter, setLocationFilter] = useState('');
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedCandidate, setSelectedCandidate] = useState<LeaderboardEntry | null>(null);

  const loadRanklist = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await fetchLeaderboardWithFacets({
        region,
        domain,
        search,
        college: collegeFilter,
        graduationYear: yearFilter,
        location: locationFilter,
        verifiedOnly
      });
      setLeaderboard(data.entries);
      setFacets(data.facets);
      setTotals(data.totals);
    } finally {
      setIsLoading(false);
    }
  }, [region, domain, search, collegeFilter, yearFilter, locationFilter, verifiedOnly]);

  useEffect(() => {
    loadRanklist();
  }, [loadRanklist]);

  const domains = [
    { id: 'all', label: 'All Domains' },
    { id: 'dsa', label: 'DSA & CP' },
    { id: 'backend', label: 'Backend' },
    { id: 'frontend', label: 'Frontend' },
    { id: 'aiml', label: 'AI / ML' }
  ];

  return (
    <div className="flex-1 w-full bg-dark-bg p-4 sm:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-8 gap-6">
          <div>
            <h1 className="text-4xl font-black text-white uppercase tracking-tight flex items-center gap-3 mb-2">
              <BarChart2 className="w-10 h-10 text-neon-cyan" /> {region} Power Ranklist
            </h1>
            <p className="text-gray-400">
              Verified rankings computed automatically from GitHub commits/stars, LeetCode solves, Codeforces, LinkedIn & Arena proof-of-work.
            </p>
          </div>

          <div className="flex bg-dark-surface p-1.5 rounded-lg border border-dark-border shadow-lg">
            <button
              onClick={() => setRegion('India')}
              className={`flex items-center gap-2 px-6 py-2 text-sm font-bold uppercase rounded-md transition-all ${
                region === 'India' ? 'bg-neon-cyan text-dark-bg shadow-[0_0_15px_#66FCF1]' : 'text-gray-500 hover:text-gray-300'
              }`}
            >
              <MapPin className="w-4 h-4" /> India ({totals.indiaCount})
            </button>
            <button
              onClick={() => setRegion('Global')}
              className={`flex items-center gap-2 px-6 py-2 text-sm font-bold uppercase rounded-md transition-all ${
                region === 'Global' ? 'bg-neon-purple text-white shadow-[0_0_15px_rgba(186,85,211,0.4)]' : 'text-gray-500 hover:text-gray-300'
              }`}
            >
              <Globe className="w-4 h-4" /> Global ({totals.globalCount})
            </button>
          </div>
        </div>

        {/* Domain Tabs + Filters */}
        <div className="bg-dark-surface border border-dark-border rounded-2xl p-4 mb-6 space-y-4">
          <div className="flex flex-wrap gap-2">
            {domains.map((d) => (
              <button
                key={d.id}
                onClick={() => setDomain(d.id)}
                className={`px-4 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all ${
                  domain === d.id
                    ? 'bg-neon-cyan/20 text-neon-cyan border border-neon-cyan/50'
                    : 'bg-dark-bg text-gray-400 border border-dark-border hover:text-white'
                }`}
              >
                {d.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            <div className="relative lg:col-span-2">
              <Search className="w-4 h-4 text-gray-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search student, skill, or college..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full bg-dark-bg border border-dark-border rounded-lg py-2 pl-9 pr-3 text-sm text-white focus:outline-none focus:border-neon-cyan"
              />
            </div>
            <select
              value={collegeFilter}
              onChange={(e) => setCollegeFilter(e.target.value)}
              className="bg-dark-bg border border-dark-border rounded-lg py-2 px-3 text-sm text-white focus:outline-none focus:border-neon-cyan"
            >
              <option value="">All Colleges</option>
              {facets.colleges.map((c) => <option key={c} value={c}>{c}</option>)}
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

          <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
            <div className="flex flex-wrap gap-6 text-xs font-bold uppercase text-gray-300 tracking-wider">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-sm bg-[#66FCF1] shadow-[0_0_5px_#66FCF1]" /> DSA & CP (LeetCode / CF)
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-sm bg-[#BA55D3] shadow-[0_0_5px_#BA55D3]" /> GitHub Projects
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-sm bg-[#FF4500] shadow-[0_0_5px_#FF4500]" /> Profile, LinkedIn & Arena
              </div>
            </div>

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
        </div>

        {isLoading ? (
          <div className="flex justify-center py-20 text-neon-cyan animate-pulse font-mono tracking-widest uppercase">
            Computing Live {region} Rankings...
          </div>
        ) : leaderboard.length === 0 ? (
          <div className="bg-dark-surface border border-dark-border rounded-2xl p-12 text-center text-gray-400">
            No candidates match the selected filters.
          </div>
        ) : (
          <div className="space-y-4">
            {leaderboard.map((entry, index) => {
              const total = Math.max(entry.score || 1, 1);
              const codingPct = ((entry.learningScore || 0) / total) * 100;
              const buildingPct = ((entry.buildingScore || 0) / total) * 100;
              const profilePct = ((entry.competingScore || 0) / total) * 100;

              return (
                <motion.div
                  key={entry.userId}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  onClick={() => setSelectedCandidate(entry)}
                  className="bg-dark-surface border border-dark-border rounded-2xl p-6 flex flex-col lg:flex-row items-start lg:items-center gap-6 shadow-lg hover:border-neon-cyan/50 transition-colors relative overflow-hidden group cursor-pointer"
                >
                  {entry.rank === 1 && <div className="absolute top-0 left-0 w-2 h-full bg-gradient-to-b from-neon-cyan to-neon-purple" />}

                  {/* Player Info */}
                  <div className="flex items-center gap-4 w-full lg:w-[42%] shrink-0">
                    <div className="w-12 text-center shrink-0">
                      <span className={`text-3xl font-black ${entry.rank === 1 ? 'text-transparent bg-clip-text bg-gradient-to-r from-neon-cyan to-neon-purple' : 'text-gray-400'}`}>
                        #{entry.rank}
                      </span>
                    </div>
                    <img
                      src={entry.avatarUrl || `https://api.dicebear.com/7.x/avataaars/svg?seed=${entry.username}`}
                      alt={entry.username}
                      className="w-12 h-12 rounded-full bg-dark-bg border border-dark-border object-cover shrink-0"
                    />
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="text-lg font-bold text-white group-hover:text-neon-cyan transition-colors truncate">
                          {entry.name || entry.username}
                        </h3>
                        {entry.isVerified && <CheckCircle2 className="w-4 h-4 text-neon-cyan shrink-0" />}
                        <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-neon-purple/10 text-neon-purple border border-neon-purple/30">
                          {entry.primaryDomain}
                        </span>
                      </div>
                      <div className="text-xs text-gray-400 flex flex-wrap items-center gap-2 mt-1">
                        <span className="flex items-center gap-1"><GraduationCap className="w-3.5 h-3.5" /> {entry.college} ({entry.graduationYear})</span>
                        <span>•</span>
                        <span>{entry.location}</span>
                      </div>
                      <div className="flex flex-wrap items-center gap-2.5 mt-2">
                        <div className="flex items-center gap-1 text-xs text-gray-300 font-mono">
                          <Trophy className="w-3.5 h-3.5 text-neon-purple" /> {entry.score.toLocaleString()} XP
                        </div>
                        {entry.expectedPackage && (
                          <div className="flex items-center gap-1 text-[11px] text-[#00FF00] font-mono bg-[#00FF00]/10 px-2 py-0.5 rounded-sm border border-[#00FF00]/30 font-bold">
                            <Banknote className="w-3 h-3" /> {entry.expectedPackage}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Score Breakdown Bars */}
                  <div className="flex-1 w-full space-y-2.5">
                    <div className="flex items-center gap-3">
                      <div className="w-24 shrink-0 flex items-center gap-1.5 text-xs font-bold text-gray-400 uppercase">
                        <Code className="w-3.5 h-3.5 text-neon-cyan" /> {entry.learningScore.toLocaleString()}
                      </div>
                      <div className="flex-1 h-2 bg-dark-bg rounded-full overflow-hidden">
                        <div style={{ width: `${codingPct}%` }} className="h-full bg-neon-cyan shadow-[0_0_8px_#66FCF1]" />
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="w-24 shrink-0 flex items-center gap-1.5 text-xs font-bold text-gray-400 uppercase">
                        <Terminal className="w-3.5 h-3.5 text-neon-purple" /> {entry.buildingScore.toLocaleString()}
                      </div>
                      <div className="flex-1 h-2 bg-dark-bg rounded-full overflow-hidden">
                        <div style={{ width: `${buildingPct}%` }} className="h-full bg-neon-purple shadow-[0_0_8px_#BA55D3]" />
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="w-24 shrink-0 flex items-center gap-1.5 text-xs font-bold text-gray-400 uppercase">
                        <Briefcase className="w-3.5 h-3.5 text-[#FF4500]" /> {entry.competingScore.toLocaleString()}
                      </div>
                      <div className="flex-1 h-2 bg-dark-bg rounded-full overflow-hidden">
                        <div style={{ width: `${profilePct}%` }} className="h-full bg-[#FF4500] shadow-[0_0_8px_#FF4500]" />
                      </div>
                    </div>
                  </div>

                  <Button
                    variant="outline"
                    neonColor="cyan"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedCandidate(entry);
                    }}
                    className="text-xs py-2 px-4 shrink-0 gap-1.5"
                  >
                    <Eye className="w-3.5 h-3.5" /> Dossier
                  </Button>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>

      <CandidateDossierModal candidate={selectedCandidate} onClose={() => setSelectedCandidate(null)} />
    </div>
  );
}
