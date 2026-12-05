import React, { useState, useMemo } from 'react';
import { 
  Briefcase, Search, MapPin, DollarSign, Clock, CheckCircle2, 
  X, Filter, Bookmark, Sparkles, Building2, Globe, ArrowRight, 
  Bell, User, ShieldCheck, Plus, ChevronRight, SlidersHorizontal, 
  FileText, Calendar, Send
} from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { useTranslation } from '../lib/i18n';
import { Job, JobApplication } from '../types';
import { JobDetailModal } from '../components/jobs/JobDetailModal';
import { JobApplicationModal } from '../components/jobs/JobApplicationModal';
import { MyApplicationsModal } from '../components/jobs/MyApplicationsModal';
import { SavedJobsModal } from '../components/jobs/SavedJobsModal';
import { JobAlertsModal } from '../components/jobs/JobAlertsModal';
import { JobSeekerProfileModal } from '../components/jobs/JobSeekerProfileModal';
import { EmployerRegistrationModal } from '../components/jobs/EmployerRegistrationModal';

export const JobsView: React.FC = () => {
  const { 
    jobs, 
    employerProfiles, 
    savedJobIds, 
    toggleSaveJob, 
    jobApplications, 
    user, 
    currentLocation, 
    setUser,
    setActiveTab,
    language 
  } = useAppStore();
  const { t } = useTranslation(language);

  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState('');
  const [searchLocation, setSearchLocation] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedType, setSelectedType] = useState<string>('ALL');
  const [selectedWorkplace, setSelectedWorkplace] = useState<string>('ALL');
  const [minSalaryFilter, setMinSalaryFilter] = useState<number | ''>('');
  const [showFiltersModal, setShowFiltersModal] = useState(false);

  // Modals state
  const [detailJob, setDetailJob] = useState<Job | null>(null);
  const [applyingJob, setApplyingJob] = useState<Job | null>(null);
  const [showMyApplications, setShowMyApplications] = useState(false);
  const [showSavedJobs, setShowSavedJobs] = useState(false);
  const [showJobAlerts, setShowJobAlerts] = useState(false);
  const [showSeekerProfile, setShowSeekerProfile] = useState(false);
  const [showEmployerRegister, setShowEmployerRegister] = useState(false);

  const categories = [
    'All',
    'Video Editing',
    'Design',
    'Technology',
    'Marketing',
    'Sales',
    'Hospitality',
    'Restaurant',
    'Delivery',
    'Driving',
    'Construction',
    'Cleaning',
    'Retail',
    'Healthcare',
    'Education',
    'Finance',
    'Administration',
    'Remote Work'
  ];

  // User applied job IDs
  const appliedJobIds = useMemo(() => {
    return jobApplications.map((a) => a.jobId);
  }, [jobApplications]);

  // Strict: Only PUBLISHED jobs appear in public search
  const publishedJobs = useMemo(() => {
    return jobs.filter((j) => j.status === 'PUBLISHED');
  }, [jobs]);

  // Filtered Jobs
  const filteredJobs = useMemo(() => {
    return publishedJobs.filter((job) => {
      // Category
      if (selectedCategory !== 'All') {
        if (selectedCategory === 'Remote Work') {
          if (!job.isRemote && job.workplaceType !== 'REMOTE') return false;
        } else if (job.category !== selectedCategory) {
          return false;
        }
      }

      // Keyword / Title / Company / Skills search
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesTitle = job.title.toLowerCase().includes(q);
        const matchesCompany = job.companyName.toLowerCase().includes(q);
        const matchesDesc = job.description.toLowerCase().includes(q);
        const matchesSkills = job.skills?.some((s) => s.toLowerCase().includes(q));
        if (!matchesTitle && !matchesCompany && !matchesDesc && !matchesSkills) {
          return false;
        }
      }

      // Location search
      if (searchLocation.trim()) {
        const locQ = searchLocation.toLowerCase();
        const matchesCity = job.location.city.toLowerCase().includes(locQ);
        const matchesCountry = job.location.country.toLowerCase().includes(locQ);
        const matchesRemote = job.isRemote && 'remote'.includes(locQ);
        if (!matchesCity && !matchesCountry && !matchesRemote) {
          return false;
        }
      }

      // Job Type
      if (selectedType !== 'ALL' && job.type !== selectedType) {
        return false;
      }

      // Workplace
      if (selectedWorkplace !== 'ALL' && job.workplaceType !== selectedWorkplace) {
        return false;
      }

      // Min Salary filter (if specified on job)
      if (typeof minSalaryFilter === 'number' && minSalaryFilter > 0) {
        if (job.salaryMin && job.salaryMin < minSalaryFilter) {
          return false;
        }
      }

      return true;
    });
  }, [publishedJobs, selectedCategory, searchQuery, searchLocation, selectedType, selectedWorkplace, minSalaryFilter]);

  // Curated Subsets
  const featuredJobs = useMemo(() => {
    return publishedJobs.filter((j) => j.featured);
  }, [publishedJobs]);

  const remoteJobs = useMemo(() => {
    return publishedJobs.filter((j) => j.isRemote || j.workplaceType === 'REMOTE');
  }, [publishedJobs]);

  const nearbyJobs = useMemo(() => {
    if (!currentLocation?.city && !currentLocation?.country) return publishedJobs.slice(0, 4);
    const userCity = (currentLocation.city || '').toLowerCase();
    const userCountry = (currentLocation.country || '').toLowerCase();
    const local = publishedJobs.filter((j) => {
      const jobCity = (j.location?.city || '').toLowerCase();
      const jobCountry = (j.location?.country || '').toLowerCase();
      return (userCity && jobCity && jobCity === userCity) || (userCountry && jobCountry && jobCountry === userCountry);
    });
    return local.length > 0 ? local : publishedJobs.slice(0, 4);
  }, [publishedJobs, currentLocation]);

  const handleOpenEmployerPortal = () => {
    // If user already employer, switch role or set
    if (user) {
      setUser({ ...user, role: 'employer', status: 'ACTIVE' });
    } else {
      setShowEmployerRegister(true);
    }
  };

  const getEmployerForJob = (empId: string) => {
    return employerProfiles.find((e) => e.id === empId);
  };

  return (
    <div className="min-h-screen bg-slate-50 pb-24 text-slate-900 font-sans animate-in fade-in">
      
      {/* Hero Section with Global Search */}
      <div className="bg-[#0B0F19] text-white pt-8 pb-20 px-4 sm:px-6 lg:px-8 relative overflow-hidden border-b border-slate-800">
        <div className="max-w-7xl mx-auto relative z-10 space-y-6">
          
          {/* Top Bar Navigation */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-orange-500 animate-pulse"></span>
              <span className="text-xs font-black uppercase tracking-wider text-orange-400">
                EABAY Global Employment Exchange
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs">
              <button
                onClick={() => setShowMyApplications(true)}
                className="px-3.5 py-2 bg-white/10 hover:bg-white/20 rounded-xl font-bold transition-all flex items-center gap-1.5 border border-white/10 relative"
              >
                <FileText className="w-3.5 h-3.5 text-blue-400" />
                <span>{t('jobs.myApplications')}</span>
                {appliedJobIds.length > 0 && (
                  <span className="w-4 h-4 rounded-full bg-blue-500 text-white text-[10px] font-black flex items-center justify-center">
                    {appliedJobIds.length}
                  </span>
                )}
              </button>

              <button
                onClick={() => setShowSavedJobs(true)}
                className="px-3.5 py-2 bg-white/10 hover:bg-white/20 rounded-xl font-bold transition-all flex items-center gap-1.5 border border-white/10"
              >
                <Bookmark className="w-3.5 h-3.5 text-amber-400" />
                <span>{t('jobs.savedJobs')} ({savedJobIds.length})</span>
              </button>

              <button
                onClick={() => setShowJobAlerts(true)}
                className="px-3.5 py-2 bg-white/10 hover:bg-white/20 rounded-xl font-bold transition-all flex items-center gap-1.5 border border-white/10"
              >
                <Bell className="w-3.5 h-3.5 text-indigo-400" />
                <span>{t('jobs.jobAlerts')}</span>
              </button>

              <button
                onClick={() => setShowSeekerProfile(true)}
                className="px-3.5 py-2 bg-white/10 hover:bg-white/20 rounded-xl font-bold transition-all flex items-center gap-1.5 border border-white/10"
              >
                <User className="w-3.5 h-3.5 text-emerald-400" />
                <span>{t('account.profile')}</span>
              </button>

              <button
                onClick={handleOpenEmployerPortal}
                className="px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white font-bold rounded-xl transition-all flex items-center gap-1.5 shadow-md"
              >
                <Briefcase className="w-3.5 h-3.5" />
                <span>{t('jobs.employerPortal')}</span>
              </button>
            </div>
          </div>

          {/* Heading */}
          <div className="max-w-2xl space-y-2">
            <h1 className="text-3xl sm:text-4xl font-black font-display tracking-tight leading-tight">
              {t('jobs.heroTitle')}
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
              {t('jobs.heroSubtitle')}
            </p>
          </div>

          {/* Search Inputs Bar */}
          <div className="bg-white/10 backdrop-blur-md p-2 rounded-2xl border border-white/15 shadow-2xl flex flex-col sm:flex-row items-center gap-2">
            <div className="flex items-center gap-2 flex-1 px-3 py-1.5 w-full">
              <Search className="w-5 h-5 text-white/50 shrink-0" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t('jobs.searchPlaceholder')}
                className="bg-transparent border-none outline-none w-full text-white placeholder:text-white/40 text-xs sm:text-sm font-medium"
              />
              {searchQuery && (
                <button onClick={() => setSearchQuery('')} className="text-white/50 hover:text-white">
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="h-6 w-px bg-white/20 hidden sm:block"></div>

            <div className="flex items-center gap-2 sm:w-64 px-3 py-1.5 w-full">
              <MapPin className="w-5 h-5 text-white/50 shrink-0" />
              <input
                type="text"
                value={searchLocation}
                onChange={(e) => setSearchLocation(e.target.value)}
                placeholder={t('jobs.locationPlaceholder')}
                className="bg-transparent border-none outline-none w-full text-white placeholder:text-white/40 text-xs sm:text-sm font-medium"
              />
              {searchLocation && (
                <button onClick={() => setSearchLocation('')} className="text-white/50 hover:text-white">
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <button
              onClick={() => setShowFiltersModal(true)}
              className="p-3 bg-white/10 hover:bg-white/20 text-white rounded-xl transition-all shrink-0"
              title="Filter by salary & type"
            >
              <SlidersHorizontal className="w-4 h-4" />
            </button>
          </div>

        </div>
      </div>

      {/* Category Pills Strip */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-7 relative z-20">
        <div className="flex gap-2 overflow-x-auto hide-scrollbar pb-2">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-2.5 rounded-full text-xs font-bold whitespace-nowrap transition-all shadow-xs ${
                selectedCategory === cat
                  ? 'bg-orange-500 text-white shadow-md'
                  : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Main Body */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8 space-y-10">
        
        {/* Curated Section 1: Featured Positions (if category is All & no active search) */}
        {selectedCategory === 'All' && !searchQuery && !searchLocation && featuredJobs.length > 0 && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-500" />
                <h2 className="text-base sm:text-lg font-black text-slate-900">
                  Featured Global Opportunities
                </h2>
              </div>
              <span className="text-xs text-slate-400 font-bold">{featuredJobs.length} Highlighted</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {featuredJobs.map((job) => (
                <JobCard
                  key={job.id}
                  job={job}
                  isApplied={appliedJobIds.includes(job.id)}
                  isSaved={savedJobIds.includes(job.id)}
                  onSelectJob={() => setDetailJob(job)}
                  onApply={() => setApplyingJob(job)}
                  onToggleSave={() => toggleSaveJob(job.id)}
                />
              ))}
            </div>
          </div>
        )}

        {/* Primary Search Results / All Listings */}
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200 pb-3">
            <div>
              <h2 className="text-base sm:text-lg font-black text-slate-900">
                {selectedCategory === 'All' ? 'All Verified Positions' : `${selectedCategory} Roles`}
              </h2>
              <p className="text-xs text-slate-500">
                Showing {filteredJobs.length} active opportunities matching your search
              </p>
            </div>

            {/* Quick Filter Reset */}
            {(selectedCategory !== 'All' || searchQuery || searchLocation || selectedType !== 'ALL' || selectedWorkplace !== 'ALL') && (
              <button
                onClick={() => {
                  setSelectedCategory('All');
                  setSearchQuery('');
                  setSearchLocation('');
                  setSelectedType('ALL');
                  setSelectedWorkplace('ALL');
                  setMinSalaryFilter('');
                }}
                className="text-xs font-bold text-orange-600 hover:underline self-start sm:self-center"
              >
                Clear All Filters
              </button>
            )}
          </div>

          {filteredJobs.length === 0 ? (
            <div className="bg-white p-12 text-center rounded-3xl border border-slate-200 space-y-3 max-w-lg mx-auto">
              <Briefcase className="w-12 h-12 text-slate-300 mx-auto" />
              <h3 className="font-black text-slate-900 text-base">NO JOBS AVAILABLE IN THIS AREA YET</h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                No jobs matched your selected location and filters. Try exploring remote roles, changing your location, or clearing search filters.
              </p>
              <button
                onClick={() => {
                  setSelectedCategory('All');
                  setSearchQuery('');
                  setSearchLocation('');
                }}
                className="px-5 py-2.5 bg-slate-900 text-white font-bold rounded-xl text-xs"
              >
                Reset Search
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredJobs.map((job) => (
                <JobCard
                  key={job.id}
                  job={job}
                  isApplied={appliedJobIds.includes(job.id)}
                  isSaved={savedJobIds.includes(job.id)}
                  onSelectJob={() => setDetailJob(job)}
                  onApply={() => setApplyingJob(job)}
                  onToggleSave={() => toggleSaveJob(job.id)}
                />
              ))}
            </div>
          )}
        </div>

        {/* Curated Section 2: Remote Work Spotlight */}
        {selectedCategory === 'All' && !searchQuery && remoteJobs.length > 0 && (
          <div className="space-y-4 pt-6 border-t border-slate-200">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Globe className="w-4 h-4 text-emerald-600" />
                <h2 className="text-base sm:text-lg font-black text-slate-900">
                  Remote Positions Anywhere in the World
                </h2>
              </div>
              <button
                onClick={() => setSelectedCategory('Remote Work')}
                className="text-xs font-bold text-blue-600 hover:underline"
              >
                View All Remote ({remoteJobs.length})
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {remoteJobs.slice(0, 4).map((job) => (
                <JobCard
                  key={job.id}
                  job={job}
                  isApplied={appliedJobIds.includes(job.id)}
                  isSaved={savedJobIds.includes(job.id)}
                  onSelectJob={() => setDetailJob(job)}
                  onApply={() => setApplyingJob(job)}
                  onToggleSave={() => toggleSaveJob(job.id)}
                />
              ))}
            </div>
          </div>
        )}

      </div>

      {/* Detail Modal */}
      {detailJob && (
        <JobDetailModal
          job={detailJob}
          employer={getEmployerForJob(detailJob.employerId)}
          isApplied={appliedJobIds.includes(detailJob.id)}
          onClose={() => setDetailJob(null)}
          onApplyClick={(job) => {
            setDetailJob(null);
            setApplyingJob(job);
          }}
        />
      )}

      {/* Application Modal */}
      {applyingJob && (
        <JobApplicationModal
          job={applyingJob}
          onClose={() => setApplyingJob(null)}
          onSuccess={(app) => {
            setApplyingJob(null);
          }}
        />
      )}

      {/* My Applications Tracker Modal */}
      {showMyApplications && (
        <MyApplicationsModal
          onClose={() => setShowMyApplications(false)}
          onViewJob={(jobId) => {
            setShowMyApplications(false);
            const found = jobs.find((j) => j.id === jobId);
            if (found) setDetailJob(found);
          }}
        />
      )}

      {/* Saved Jobs Modal */}
      {showSavedJobs && (
        <SavedJobsModal
          onClose={() => setShowSavedJobs(false)}
          onSelectJob={(job) => setDetailJob(job)}
        />
      )}

      {/* Job Alerts Modal */}
      {showJobAlerts && (
        <JobAlertsModal onClose={() => setShowJobAlerts(false)} />
      )}

      {/* Seeker Profile Modal */}
      {showSeekerProfile && (
        <JobSeekerProfileModal onClose={() => setShowSeekerProfile(false)} />
      )}

      {/* Employer Registration Modal */}
      {showEmployerRegister && (
        <EmployerRegistrationModal
          onClose={() => setShowEmployerRegister(false)}
          onRegistered={(emp) => {
            setShowEmployerRegister(false);
            if (user) {
              setUser({ ...user, role: 'employer', status: 'ACTIVE' });
            }
          }}
        />
      )}

      {/* Filters Modal */}
      {showFiltersModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in">
          <div className="bg-white w-full max-w-md rounded-3xl p-6 shadow-2xl space-y-4 animate-in zoom-in-95 text-xs">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h3 className="text-base font-black text-slate-900">Search Filters</h3>
              <button onClick={() => setShowFiltersModal(false)} className="text-slate-400 hover:text-slate-700">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Employment Type</label>
              <select
                value={selectedType}
                onChange={(e) => setSelectedType(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-none"
              >
                <option value="ALL">All Types</option>
                <option value="FULL_TIME">Full-time</option>
                <option value="PART_TIME">Part-time</option>
                <option value="CONTRACT">Contract</option>
                <option value="FREELANCE">Freelance</option>
                <option value="INTERNSHIP">Internship</option>
              </select>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Workplace Setting</label>
              <select
                value={selectedWorkplace}
                onChange={(e) => setSelectedWorkplace(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-none"
              >
                <option value="ALL">All Settings</option>
                <option value="REMOTE">Remote Worldwide</option>
                <option value="HYBRID">Hybrid</option>
                <option value="ON_SITE">On-site</option>
              </select>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Minimum Base Salary ($ / month)</label>
              <input
                type="number"
                value={minSalaryFilter}
                onChange={(e) => setMinSalaryFilter(e.target.value ? Number(e.target.value) : '')}
                placeholder="e.g. 2000"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-none"
              />
            </div>

            <div className="pt-2 flex items-center justify-between">
              <button
                type="button"
                onClick={() => {
                  setSelectedType('ALL');
                  setSelectedWorkplace('ALL');
                  setMinSalaryFilter('');
                  setShowFiltersModal(false);
                }}
                className="font-bold text-slate-500 hover:text-slate-800"
              >
                Reset
              </button>
              <button
                type="button"
                onClick={() => setShowFiltersModal(false)}
                className="px-5 py-2.5 bg-slate-900 text-white font-bold rounded-xl"
              >
                Apply Filters
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

// ==========================================
// Reusable Job Card Component
// ==========================================
interface JobCardProps {
  job: Job;
  isApplied: boolean;
  isSaved: boolean;
  onSelectJob: () => void;
  onApply: () => void;
  onToggleSave: () => void;
}

const JobCard: React.FC<JobCardProps> = ({
  job,
  isApplied,
  isSaved,
  onSelectJob,
  onApply,
  onToggleSave
}) => {
  return (
    <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-xs hover:border-orange-200 hover:shadow-md transition-all flex flex-col justify-between gap-4 group">
      <div>
        {/* Top Meta */}
        <div className="flex items-start justify-between gap-3 mb-2">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-slate-50 border border-slate-200 p-0.5 flex items-center justify-center shrink-0 overflow-hidden">
              {job.companyLogo ? (
                <img src={job.companyLogo} alt={job.companyName} className="w-full h-full object-cover rounded-xl" />
              ) : (
                <Building2 className="w-6 h-6 text-slate-400" />
              )}
            </div>
            <div>
              <span className="font-bold text-xs text-slate-500 block">{job.companyName}</span>
              <h3 
                onClick={onSelectJob}
                className="font-black text-slate-900 text-base group-hover:text-orange-600 transition-colors cursor-pointer leading-snug"
              >
                {job.title}
              </h3>
            </div>
          </div>

          <button
            onClick={(e) => {
              e.stopPropagation();
              onToggleSave();
            }}
            className={`p-2 rounded-xl transition-all ${
              isSaved ? 'text-amber-500 bg-amber-50' : 'text-slate-400 hover:text-slate-600 hover:bg-slate-100'
            }`}
            title={isSaved ? 'Saved' : 'Save job'}
          >
            <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-amber-500' : ''}`} />
          </button>
        </div>

        {/* Badges */}
        <div className="flex flex-wrap items-center gap-1.5 mt-2">
          {job.featured && (
            <span className="px-2 py-0.5 bg-amber-100 text-amber-900 text-[10px] font-black uppercase rounded-md">
              Featured
            </span>
          )}
          <span className="px-2 py-0.5 bg-slate-100 text-slate-700 text-[10px] font-bold rounded-md">
            {job.category}
          </span>
          <span className="px-2 py-0.5 bg-slate-100 text-slate-700 text-[10px] font-bold rounded-md">
            {job.type.replace('_', ' ')}
          </span>
          {job.isRemote && (
            <span className="px-2 py-0.5 bg-emerald-50 text-emerald-700 text-[10px] font-bold rounded-md flex items-center gap-1">
              <Globe className="w-2.5 h-2.5" /> Remote
            </span>
          )}
        </div>

        {/* Snippet Description */}
        <p className="text-xs text-slate-600 line-clamp-2 mt-3 leading-relaxed">
          {job.description}
        </p>
      </div>

      {/* Bottom Footer Details & Apply */}
      <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
        <div className="space-y-0.5">
          <span className="font-black text-slate-900 text-xs block">
            {job.salaryRange || 'Competitive'}
          </span>
          <span className="text-[11px] text-slate-400 flex items-center gap-1">
            <MapPin className="w-3 h-3" />
            {job.location.city}, {job.location.country}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={onSelectJob}
            className="px-3 py-1.5 text-xs font-bold text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition-all"
          >
            Details
          </button>

          <button
            onClick={onApply}
            disabled={isApplied}
            className={`px-4 py-1.5 text-xs font-bold rounded-xl transition-all shadow-xs flex items-center gap-1 ${
              isApplied
                ? 'bg-emerald-600 text-white cursor-default'
                : 'bg-slate-900 hover:bg-slate-800 text-white'
            }`}
          >
            {isApplied ? (
              <>
                <CheckCircle2 className="w-3.5 h-3.5" /> Applied
              </>
            ) : (
              <>
                Apply <ArrowRight className="w-3 h-3" />
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
