import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { fetchJobs } from '../services/mockApi';
import type { JobPosting } from '../types';
import { Briefcase, MapPin, Building2, Wallet, Clock, CheckCircle2, Search, SlidersHorizontal, Star, Bookmark, Lock } from 'lucide-react';
import { Button } from '../components/Button';
import { useStore } from '../store/useStore';

export default function Jobs() {
  const user = useStore((state) => state.user);
  const [jobs, setJobs] = useState<JobPosting[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("Recommended");
  
  // Filter states
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedWorkModes, setSelectedWorkModes] = useState<string[]>([]);
  const [selectedSalaries, setSelectedSalaries] = useState<string[]>([]);
  const [selectedDepartments, setSelectedDepartments] = useState<string[]>([]);

  useEffect(() => {
    fetchJobs().then(data => {
      setJobs(data);
      setIsLoading(false);
    });
  }, []);

  const tabs = ["Recommended jobs", "Job invites", "Jobs from alerts", "Application status", "Saved jobs"];

  const toggleFilter = (setState: React.Dispatch<React.SetStateAction<string[]>>, value: string) => {
    setState(prev => prev.includes(value) ? prev.filter(item => item !== value) : [...prev, value]);
  };

  const filteredJobs = jobs.filter(job => {
    // 1. Search Query
    const query = searchQuery.toLowerCase();
    const matchesSearch = !query || 
      job.title.toLowerCase().includes(query) || 
      job.company.toLowerCase().includes(query) ||
      job.tags.some(tag => tag.toLowerCase().includes(query));

    // 2. Work Mode
    const matchesMode = selectedWorkModes.length === 0 || selectedWorkModes.some(mode => job.workMode.toLowerCase().includes(mode.toLowerCase()));
    
    // 3. Salary (fuzzy match for mock)
    const matchesSalary = selectedSalaries.length === 0 || selectedSalaries.some(sal => {
      if (sal === "0-3 Lakhs" && job.salary.includes("2.5-3.5")) return true;
      if (sal === "3-6 Lakhs" && (job.salary.includes("3-5") || job.salary.includes("2.5-3.5"))) return true;
      if (sal === "10-15 Lakhs" && job.salary.includes("15-25")) return true; // Just throwing it in to show filtering
      return false;
    });

    // 4. Department
    const matchesDept = selectedDepartments.length === 0 || selectedDepartments.some(dept => job.department.toLowerCase().includes(dept.toLowerCase()));

    return matchesSearch && matchesMode && matchesSalary && matchesDept;
  });

  return (
    <div className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full flex flex-col md:flex-row gap-8">
      
      {/* LEFT SIDEBAR - Filters */}
      <div className="w-full md:w-64 shrink-0 space-y-6">
        <div className="flex items-center gap-2 mb-4">
          <SlidersHorizontal className="w-5 h-5 text-neon-cyan" />
          <h2 className="text-xl font-bold text-white uppercase tracking-wider">All Filters</h2>
        </div>

        {/* Filter Section: Work Mode */}
        <div className="bg-dark-surface border border-dark-border rounded-xl p-5 shadow-lg">
          <h3 className="text-gray-300 font-bold mb-3 uppercase text-sm tracking-widest">Work Mode</h3>
          <div className="space-y-3">
            {[
              { label: 'Work from office (19)', value: 'Office' },
              { label: 'Hybrid (2)', value: 'Hybrid' },
              { label: 'Remote (5)', value: 'Remote' }
            ].map(mode => (
              <label key={mode.value} className="flex items-center gap-3 cursor-pointer group" onClick={() => toggleFilter(setSelectedWorkModes, mode.value)}>
                <div className={`w-4 h-4 rounded-sm border ${selectedWorkModes.includes(mode.value) ? 'border-neon-cyan' : 'border-gray-500'} group-hover:border-neon-cyan flex items-center justify-center transition-colors`}>
                  <CheckCircle2 className={`w-3 h-3 text-neon-cyan transition-opacity ${selectedWorkModes.includes(mode.value) ? 'opacity-100' : 'opacity-0 group-hover:opacity-50'}`} />
                </div>
                <span className={`text-sm transition-colors ${selectedWorkModes.includes(mode.value) ? 'text-neon-cyan' : 'text-gray-400 group-hover:text-white'}`}>{mode.label}</span>
              </label>
            ))}
          </div>
        </div>

        {/* Filter Section: Salary */}
        <div className="bg-dark-surface border border-dark-border rounded-xl p-5 shadow-lg">
          <h3 className="text-gray-300 font-bold mb-3 uppercase text-sm tracking-widest">Salary</h3>
          <div className="space-y-3">
            {["0-3 Lakhs", "3-6 Lakhs", "6-10 Lakhs", "10-15 Lakhs"].map((sal, i) => (
              <label key={i} className="flex items-center gap-3 cursor-pointer group" onClick={() => toggleFilter(setSelectedSalaries, sal)}>
                <div className={`w-4 h-4 rounded-sm border ${selectedSalaries.includes(sal) ? 'border-neon-purple' : 'border-gray-500'} group-hover:border-neon-purple flex items-center justify-center transition-colors`}>
                  <CheckCircle2 className={`w-3 h-3 text-neon-purple transition-opacity ${selectedSalaries.includes(sal) ? 'opacity-100' : 'opacity-0 group-hover:opacity-50'}`} />
                </div>
                <span className={`text-sm transition-colors ${selectedSalaries.includes(sal) ? 'text-neon-purple' : 'text-gray-400 group-hover:text-white'}`}>{sal}</span>
              </label>
            ))}
          </div>
        </div>

        {/* Filter Section: Department */}
        <div className="bg-dark-surface border border-dark-border rounded-xl p-5 shadow-lg">
          <h3 className="text-gray-300 font-bold mb-3 uppercase text-sm tracking-widest">Department</h3>
          <div className="space-y-3">
            {["Engineering", "Data Science", "Human Resources"].map((dept, i) => (
              <label key={i} className="flex items-center gap-3 cursor-pointer group" onClick={() => toggleFilter(setSelectedDepartments, dept)}>
                <div className={`w-4 h-4 rounded-sm border ${selectedDepartments.includes(dept) ? 'border-neon-cyan' : 'border-gray-500'} group-hover:border-neon-cyan flex items-center justify-center transition-colors`}>
                  <CheckCircle2 className={`w-3 h-3 text-neon-cyan transition-opacity ${selectedDepartments.includes(dept) ? 'opacity-100' : 'opacity-0 group-hover:opacity-50'}`} />
                </div>
                <span className={`text-sm transition-colors ${selectedDepartments.includes(dept) ? 'text-neon-cyan' : 'text-gray-400 group-hover:text-white'}`}>{dept}</span>
              </label>
            ))}
          </div>
        </div>
      </div>

      {/* RIGHT MAIN AREA */}
      <div className="flex-1">
        {/* Top Header / Search */}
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

        <div className="flex items-center justify-between mb-8 overflow-x-auto pb-2 scrollbar-hide border-b border-dark-border">
          <div className="flex gap-6 whitespace-nowrap">
            {tabs.map((tab) => (
              <button 
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`pb-3 text-sm font-bold uppercase tracking-wider transition-colors relative ${activeTab === tab ? "text-neon-cyan" : "text-gray-500 hover:text-gray-300"}`}
              >
                {tab}
                {activeTab === tab && (
                  <motion.div layoutId="jobtab" className="absolute bottom-0 left-0 right-0 h-0.5 bg-neon-cyan shadow-[0_0_10px_#66FCF1]" />
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Job List */}
        {isLoading ? (
          <div className="text-center py-20 text-neon-cyan animate-pulse font-mono uppercase tracking-widest">
            Scanning for Opportunities...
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
                transition={{ delay: index * 0.1 }}
                className="bg-dark-surface border border-dark-border rounded-2xl p-6 shadow-lg hover:border-neon-purple/50 transition-all group relative overflow-hidden"
              >
                <div className="absolute top-0 left-0 w-1 h-full bg-neon-purple opacity-0 group-hover:opacity-100 transition-opacity" />
                
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h2 className="text-xl font-bold text-white group-hover:text-neon-cyan transition-colors mb-1">{job.title}</h2>
                    <div className="flex items-center gap-2 text-gray-400 text-sm">
                      <Building2 className="w-4 h-4" />
                      <span className="font-medium text-gray-300">{job.company}</span>
                      <span className="flex items-center gap-1 text-yellow-500 bg-yellow-500/10 px-1.5 py-0.5 rounded text-xs ml-2 border border-yellow-500/20">
                        <Star className="w-3 h-3 fill-yellow-500" /> {job.rating}
                      </span>
                      <span className="text-gray-500 text-xs hover:underline cursor-pointer">({job.reviews} Reviews)</span>
                    </div>
                  </div>
                  <button className="text-gray-500 hover:text-neon-cyan transition-colors">
                    <Bookmark className="w-5 h-5" />
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-4 text-sm text-gray-400 mb-4 font-mono">
                  <div className="flex items-center gap-1.5"><Briefcase className="w-4 h-4" /> {job.experience}</div>
                  <div className="w-1 h-1 rounded-full bg-gray-600" />
                  <div className="flex items-center gap-1.5"><Wallet className="w-4 h-4" /> {job.salary}</div>
                  <div className="w-1 h-1 rounded-full bg-gray-600" />
                  <div className="flex items-center gap-1.5"><MapPin className="w-4 h-4" /> {job.location}</div>
                </div>

                <div className="flex items-center gap-2 mb-6">
                  <span className="text-xs text-gray-500 uppercase tracking-wider flex items-center gap-1"><Clock className="w-3 h-3" /> {job.workMode}</span>
                  <span className="w-1 h-1 rounded-full bg-gray-600" />
                  <span className="text-xs text-gray-500 uppercase tracking-wider">{job.department}</span>
                </div>

                <div className="flex flex-wrap gap-2 mb-6">
                  {job.tags.map(tag => (
                    <span key={tag} className="px-2.5 py-1 text-xs font-mono bg-dark-bg border border-dark-border rounded text-gray-300">
                      {tag}
                    </span>
                  ))}
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-dark-border">
                  <span className="text-xs text-gray-500">{job.postedAt}</span>
                  {user && user.publicSkillScore >= job.requiredXP ? (
                    <Button variant="primary" className="py-2 text-sm shadow-[0_0_15px_rgba(102,252,241,0.2)]">
                      Apply with Placify XP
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
