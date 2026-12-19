import React, { useState } from 'react';
import { 
  Briefcase, Users, MessageSquare, Plus, Filter, Search, 
  MapPin, Clock, DollarSign, Calendar, CheckCircle2, Eye, 
  Award, XCircle, ChevronRight, LogOut, Building2, Globe, 
  ShieldCheck, ShieldAlert, Sparkles, TrendingUp, CreditCard, 
  FileText, Bell, HelpCircle, Settings, Edit3, Trash2, Copy, 
  ExternalLink, Mail, Phone, ArrowUpRight, Send, AlertCircle
} from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { 
  Job, JobApplication, JobApplicationStatus, EmployerProfile, 
  JobSeekerProfile, JobMessage 
} from '../../types';
import { JobMessagesModal } from '../../components/jobs/JobMessagesModal';
import { BusinessSupportHub } from '../../components/support/BusinessSupportHub';
import { confirmUserAction } from '../../lib/uiFeedback';

export const EmployerDashboard: React.FC = () => {
  const { 
    currentEmployer, 
    employerProfiles, 
    setCurrentEmployer, 
    jobs, 
    addJob, 
    updateJob, 
    deleteJob, 
    jobApplications, 
    updateJobApplicationStatus, 
    jobSeekerProfiles,
    jobMessages,
    sendJobMessage,
    updateEmployerProfile,
    setActiveTab,
    user
  } = useAppStore();

  // 14 Core Dashboard Tabs
  const [currentTab, setCurrentTab] = useState<
    | 'OVERVIEW'
    | 'JOBS'
    | 'POST_JOB'
    | 'APPLICATIONS'
    | 'CANDIDATES'
    | 'MESSAGES'
    | 'PROFILE'
    | 'ANALYTICS'
    | 'PROMOTIONS'
    | 'BILLING'
    | 'VERIFICATION'
    | 'NOTIFICATIONS'
    | 'SUPPORT'
    | 'SETTINGS'
  >('OVERVIEW');

  // Employer scope isolation:
  const activeEmployer: EmployerProfile = currentEmployer || employerProfiles[0] || {
    id: 'emp-default',
    userId: user?.id || 'usr-default',
    companyName: 'Studio Partner',
    contactPerson: 'Manager',
    email: 'careers@studio.com',
    location: { city: 'Global', country: 'Worldwide' },
    status: 'VERIFICATION_REQUIRED',
    industry: 'Media & Tech',
    companySize: '11-50',
    createdAt: Date.now(),
    updatedAt: Date.now()
  };

  // Strictly isolated jobs and applications
  const employerJobs = jobs.filter((j) => j.employerId === activeEmployer.id);
  const employerJobIds = employerJobs.map((j) => j.id);
  const employerApplications = jobApplications.filter(
    (app) => app.employerId === activeEmployer.id || employerJobIds.includes(app.jobId)
  );

  // Filter states
  const [jobStatusFilter, setJobStatusFilter] = useState<'ALL' | 'PUBLISHED' | 'DRAFT' | 'CLOSED'>('ALL');
  const [applicationStatusFilter, setApplicationStatusFilter] = useState<string>('ALL');
  const [selectedJobForApps, setSelectedJobForApps] = useState<string>('ALL');

  // Selection modals & detail views
  const [selectedApplication, setSelectedApplication] = useState<JobApplication | null>(null);
  const [editingJob, setEditingJob] = useState<Job | null>(null);
  const [messagingApp, setMessagingApp] = useState<JobApplication | null>(null);
  const [internalNoteText, setInternalNoteText] = useState('');

  // Notification / toast feedback
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 2500);
  };

  // Job Creation / Edit Form State
  const [jobFormTitle, setJobFormTitle] = useState('');
  const [jobFormCategory, setJobFormCategory] = useState('Video Editing');
  const [jobFormType, setJobFormType] = useState<'FULL_TIME' | 'PART_TIME' | 'CONTRACT' | 'FREELANCE' | 'INTERNSHIP'>('FULL_TIME');
  const [jobFormWorkplace, setJobFormWorkplace] = useState<'REMOTE' | 'HYBRID' | 'ON_SITE'>('REMOTE');
  const [jobFormCity, setJobFormCity] = useState(activeEmployer.location.city || '');
  const [jobFormCountry, setJobFormCountry] = useState(activeEmployer.location.country || '');
  const [jobFormSalaryMin, setJobFormSalaryMin] = useState<number | ''>('');
  const [jobFormSalaryMax, setJobFormSalaryMax] = useState<number | ''>('');
  const [jobFormSalaryPeriod, setJobFormSalaryPeriod] = useState<'HOUR' | 'MONTH' | 'YEAR'>('MONTH');
  const [jobFormCurrency, setJobFormCurrency] = useState('USD');
  const [jobFormSalaryText, setJobFormSalaryText] = useState('');
  const [jobFormClosingDate, setJobFormClosingDate] = useState('2026-11-30');
  const [jobFormDescription, setJobFormDescription] = useState('');
  const [jobFormResponsibilities, setJobFormResponsibilities] = useState<string[]>([]);
  const [newRespInput, setNewRespInput] = useState('');
  const [jobFormRequirements, setJobFormRequirements] = useState<string[]>([]);
  const [newReqInput, setNewReqInput] = useState('');
  const [jobFormSkills, setJobFormSkills] = useState<string[]>([]);
  const [newSkillInput, setNewSkillInput] = useState('');
  const [jobFormBenefits, setJobFormBenefits] = useState<string[]>([]);
  const [newBenefitInput, setNewBenefitInput] = useState('');
  const [jobFormStatus, setJobFormStatus] = useState<'DRAFT' | 'PUBLISHED'>('PUBLISHED');

  const populateJobForm = (job: Job) => {
    setEditingJob(job);
    setJobFormTitle(job.title);
    setJobFormCategory(job.category);
    setJobFormType(job.type as any);
    setJobFormWorkplace(job.workplaceType as any);
    setJobFormCity(job.location.city);
    setJobFormCountry(job.location.country);
    setJobFormSalaryMin(job.salaryMin ?? '');
    setJobFormSalaryMax(job.salaryMax ?? '');
    setJobFormSalaryPeriod((job.salaryPeriod as any) || 'MONTH');
    setJobFormCurrency(job.currency || 'USD');
    setJobFormSalaryText(job.salaryRange || '');
    setJobFormClosingDate(job.closingDate || '2026-11-30');
    setJobFormDescription(job.description);
    setJobFormResponsibilities(job.responsibilities || []);
    setJobFormRequirements(job.requirements || []);
    setJobFormSkills(job.skills || []);
    setJobFormBenefits(job.benefits || []);
    setJobFormStatus(job.status === 'PUBLISHED' ? 'PUBLISHED' : 'DRAFT');
    setCurrentTab('POST_JOB');
  };

  const resetJobForm = () => {
    setEditingJob(null);
    setJobFormTitle('');
    setJobFormCategory('Video Editing');
    setJobFormType('FULL_TIME');
    setJobFormWorkplace('REMOTE');
    setJobFormCity(activeEmployer.location.city || '');
    setJobFormCountry(activeEmployer.location.country || '');
    setJobFormSalaryMin('');
    setJobFormSalaryMax('');
    setJobFormSalaryPeriod('MONTH');
    setJobFormCurrency('USD');
    setJobFormSalaryText('');
    setJobFormClosingDate('2026-11-30');
    setJobFormDescription('');
    setJobFormResponsibilities([]);
    setJobFormRequirements([]);
    setJobFormSkills([]);
    setJobFormBenefits([]);
    setJobFormStatus('PUBLISHED');
  };

  const handleSaveJob = (e: React.FormEvent) => {
    e.preventDefault();
    if (!jobFormTitle.trim() || !jobFormDescription.trim()) {
      showToast('Please provide a job title and description');
      return;
    }

    const calculatedSalaryRange = jobFormSalaryText.trim() 
      ? jobFormSalaryText.trim()
      : (jobFormSalaryMin && jobFormSalaryMax 
          ? `$${jobFormSalaryMin} - $${jobFormSalaryMax} / ${jobFormSalaryPeriod.toLowerCase()}` 
          : 'Competitive Compensation');

    if (editingJob) {
      updateJob(editingJob.id, {
        title: jobFormTitle.trim(),
        category: jobFormCategory,
        type: jobFormType,
        workplaceType: jobFormWorkplace,
        isRemote: jobFormWorkplace === 'REMOTE',
        location: {
          city: jobFormCity.trim() || 'Global',
          country: jobFormCountry.trim() || 'Worldwide'
        },
        salaryMin: typeof jobFormSalaryMin === 'number' ? jobFormSalaryMin : undefined,
        salaryMax: typeof jobFormSalaryMax === 'number' ? jobFormSalaryMax : undefined,
        salaryPeriod: jobFormSalaryPeriod,
        currency: jobFormCurrency,
        salaryRange: calculatedSalaryRange,
        closingDate: jobFormClosingDate,
        description: jobFormDescription.trim(),
        responsibilities: jobFormResponsibilities,
        requirements: jobFormRequirements,
        skills: jobFormSkills,
        benefits: jobFormBenefits,
        status: jobFormStatus,
        updatedAt: Date.now()
      });
      showToast('Job listing updated successfully');
    } else {
      const newJob: Job = {
        id: `job-${Date.now()}`,
        employerId: activeEmployer.id,
        companyName: activeEmployer.companyName,
        companyLogo: activeEmployer.logoUrl || 'https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?w=160&q=80',
        title: jobFormTitle.trim(),
        category: jobFormCategory,
        type: jobFormType,
        workplaceType: jobFormWorkplace,
        isRemote: jobFormWorkplace === 'REMOTE',
        location: {
          city: jobFormCity.trim() || 'Global',
          country: jobFormCountry.trim() || 'Worldwide'
        },
        salaryMin: typeof jobFormSalaryMin === 'number' ? jobFormSalaryMin : undefined,
        salaryMax: typeof jobFormSalaryMax === 'number' ? jobFormSalaryMax : undefined,
        salaryPeriod: jobFormSalaryPeriod,
        currency: jobFormCurrency,
        salaryRange: calculatedSalaryRange,
        closingDate: jobFormClosingDate,
        description: jobFormDescription.trim(),
        responsibilities: jobFormResponsibilities.length > 0 ? jobFormResponsibilities : ['Lead creative workflow and deliverables', 'Collaborate with global production team'],
        requirements: jobFormRequirements.length > 0 ? jobFormRequirements : ['Proven creative portfolio', 'Reliable high-speed workstation'],
        skills: jobFormSkills.length > 0 ? jobFormSkills : ['Creative Direction', 'Project Management'],
        benefits: jobFormBenefits.length > 0 ? jobFormBenefits : ['Flexible remote schedule', 'Professional gear allowance'],
        applicationMethod: 'INTERNAL',
        status: jobFormStatus,
        featured: false,
        applicantCount: 0,
        viewsCount: 0,
        createdAt: Date.now(),
        updatedAt: Date.now()
      };
      addJob(newJob);
      showToast('Job published successfully');
    }

    resetJobForm();
    setCurrentTab('JOBS');
  };

  // Duplicate Job
  const handleDuplicateJob = (job: Job) => {
    const duplicated: Job = {
      ...job,
      id: `job-${Date.now()}`,
      title: `${job.title} (Copy)`,
      status: 'DRAFT',
      applicantCount: 0,
      viewsCount: 0,
      createdAt: Date.now(),
      updatedAt: Date.now()
    };
    addJob(duplicated);
    showToast(`Duplicated "${job.title}" as draft`);
  };

  // Toggle Job Status
  const handleToggleJobStatus = (job: Job) => {
    const nextStatus = job.status === 'PUBLISHED' ? 'CLOSED' : 'PUBLISHED';
    updateJob(job.id, { status: nextStatus });
    showToast(`Job status updated to ${nextStatus}`);
  };

  // Metrics calculation
  const totalViews = employerJobs.reduce((acc, j) => acc + (j.viewsCount || 0), 0);
  const totalApplicationsCount = employerApplications.length;
  const shortlistedCount = employerApplications.filter((a) => a.status === 'SHORTLISTED').length;
  const interviewCount = employerApplications.filter((a) => a.status === 'INTERVIEW').length;
  const hiredCount = employerApplications.filter((a) => a.status === 'HIRED').length;
  const publishedJobsCount = employerJobs.filter((j) => j.status === 'PUBLISHED').length;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pb-20 font-sans">
      
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-5 right-5 z-50 bg-slate-900 text-white px-4 py-3 rounded-2xl shadow-xl border border-slate-800 flex items-center gap-2 text-xs font-bold animate-in slide-in-from-top">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Top Banner & Header */}
      <div className="bg-[#0B0F19] text-white pt-6 pb-20 px-4 sm:px-8 border-b border-slate-800 relative">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-orange-500 to-amber-600 p-0.5 shadow-lg flex items-center justify-center font-black text-xl text-white">
              {activeEmployer.companyName.charAt(0)}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-black font-display tracking-tight">
                  {activeEmployer.companyName}
                </h1>
                {activeEmployer.status === 'APPROVED' ? (
                  <span className="inline-flex items-center gap-1 bg-emerald-500/20 text-emerald-400 text-[10px] font-black uppercase px-2 py-0.5 rounded-full border border-emerald-500/30">
                    <ShieldCheck className="w-3 h-3" /> Verified Partner
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 bg-amber-500/20 text-amber-300 text-[10px] font-black uppercase px-2 py-0.5 rounded-full border border-amber-500/30">
                    <ShieldAlert className="w-3 h-3" /> Verification Required
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Employer Command Center • {activeEmployer.industry} • {activeEmployer.location.city}, {activeEmployer.location.country}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={() => {
                resetJobForm();
                setCurrentTab('POST_JOB');
              }}
              className="px-4 py-2.5 bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold rounded-xl shadow-md transition-all flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" /> Post New Job
            </button>
            <button
              onClick={() => setActiveTab('jobs')}
              className="px-4 py-2.5 bg-white/10 hover:bg-white/20 text-white text-xs font-bold rounded-xl border border-white/10 transition-all flex items-center gap-1.5"
            >
              <ExternalLink className="w-3.5 h-3.5" /> Public Marketplace
            </button>
          </div>
        </div>
      </div>

      {/* Main Container */}
      <div className="max-w-7xl mx-auto px-4 sm:px-8 -mt-12 relative z-10">
        
        {/* Navigation Tabs Bar (Scrollable for all 14 modules) */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-1.5 mb-6 overflow-x-auto hide-scrollbar flex items-center gap-1">
          {[
            { id: 'OVERVIEW', label: 'Overview', icon: TrendingUp },
            { id: 'JOBS', label: `My Jobs (${employerJobs.length})`, icon: Briefcase },
            { id: 'POST_JOB', label: editingJob ? 'Edit Job' : 'Post a Job', icon: Plus },
            { id: 'APPLICATIONS', label: `Applications (${employerApplications.length})`, icon: Users },
            { id: 'CANDIDATES', label: 'Candidates', icon: Search },
            { id: 'MESSAGES', label: 'Messages', icon: MessageSquare },
            { id: 'PROFILE', label: 'Company Profile', icon: Building2 },
            { id: 'ANALYTICS', label: 'Analytics', icon: TrendingUp },
            { id: 'PROMOTIONS', label: 'Promotions', icon: Sparkles },
            { id: 'BILLING', label: 'Billing', icon: CreditCard },
            { id: 'VERIFICATION', label: 'Verification', icon: ShieldCheck },
            { id: 'NOTIFICATIONS', label: 'Alerts', icon: Bell },
            { id: 'SUPPORT', label: 'Support', icon: HelpCircle },
            { id: 'SETTINGS', label: 'Settings', icon: Settings },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = currentTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setCurrentTab(tab.id as any)}
                className={`px-3.5 py-2.5 rounded-xl font-bold text-xs whitespace-nowrap transition-all flex items-center gap-2 ${
                  isActive
                    ? 'bg-slate-900 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* ======================================================== */}
        {/* TAB 1: OVERVIEW */}
        {/* ======================================================== */}
        {currentTab === 'OVERVIEW' && (
          <div className="space-y-6 animate-in fade-in">
            {/* KPI Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
              <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
                <span className="text-[11px] font-bold text-slate-500 uppercase block">Active Jobs</span>
                <div className="text-2xl font-black text-slate-900 mt-1">{publishedJobsCount}</div>
                <span className="text-[10px] text-slate-400 font-medium">of {employerJobs.length} total</span>
              </div>
              <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
                <span className="text-[11px] font-bold text-slate-500 uppercase block">Applications</span>
                <div className="text-2xl font-black text-blue-600 mt-1">{totalApplicationsCount}</div>
                <span className="text-[10px] text-blue-500 font-medium">Candidate submissions</span>
              </div>
              <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
                <span className="text-[11px] font-bold text-slate-500 uppercase block">Shortlisted</span>
                <div className="text-2xl font-black text-amber-600 mt-1">{shortlistedCount}</div>
                <span className="text-[10px] text-amber-500 font-medium">Top talent selected</span>
              </div>
              <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
                <span className="text-[11px] font-bold text-slate-500 uppercase block">Interviews</span>
                <div className="text-2xl font-black text-indigo-600 mt-1">{interviewCount}</div>
                <span className="text-[10px] text-indigo-500 font-medium">Scheduled & active</span>
              </div>
              <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
                <span className="text-[11px] font-bold text-slate-500 uppercase block">Hired</span>
                <div className="text-2xl font-black text-emerald-600 mt-1">{hiredCount}</div>
                <span className="text-[10px] text-emerald-500 font-medium">Successful hires</span>
              </div>
              <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
                <span className="text-[11px] font-bold text-slate-500 uppercase block">Total Views</span>
                <div className="text-2xl font-black text-slate-700 mt-1">{totalViews}</div>
                <span className="text-[10px] text-slate-400 font-medium">Impression reach</span>
              </div>
            </div>

            {/* Quick Actions & Recent Stream */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              {/* Recent Applications Feed */}
              <div className="lg:col-span-2 bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-base font-black text-slate-900">Recent Applications</h3>
                    <p className="text-xs text-slate-500">Latest submissions across your active job postings</p>
                  </div>
                  <button
                    onClick={() => setCurrentTab('APPLICATIONS')}
                    className="text-xs font-bold text-blue-600 hover:underline"
                  >
                    View All
                  </button>
                </div>

                <div className="space-y-3">
                  {employerApplications.slice(0, 4).map((app) => (
                    <div
                      key={app.id}
                      onClick={() => {
                        setSelectedApplication(app);
                        setCurrentTab('APPLICATIONS');
                      }}
                      className="p-3.5 bg-slate-50 hover:bg-slate-100/80 rounded-2xl border border-slate-200/80 flex items-center justify-between gap-3 cursor-pointer transition-all"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-sm">
                          {app.applicantName.charAt(0)}
                        </div>
                        <div>
                          <span className="font-black text-xs text-slate-900 block">{app.applicantName}</span>
                          <span className="text-[11px] text-slate-500">{app.jobTitle} • {new Date(app.appliedAt).toLocaleDateString()}</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-full ${
                          app.status === 'APPLIED' ? 'bg-blue-100 text-blue-800' :
                          app.status === 'SHORTLISTED' ? 'bg-amber-100 text-amber-800' :
                          app.status === 'INTERVIEW' ? 'bg-indigo-100 text-indigo-800' :
                          app.status === 'HIRED' ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-700'
                        }`}>
                          {app.status}
                        </span>
                        <ChevronRight className="w-4 h-4 text-slate-400" />
                      </div>
                    </div>
                  ))}
                  {employerApplications.length === 0 && (
                    <div className="py-8 text-center text-xs text-slate-400">
                      No applications received yet. Publish open jobs to receive candidates.
                    </div>
                  )}
                </div>
              </div>

              {/* Employer Status & Account Info */}
              <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-4">
                <h3 className="text-base font-black text-slate-900">Verification & Standing</h3>
                
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-3 text-xs">
                  <div className="flex justify-between items-center">
                    <span className="text-slate-500">Corporate Entity:</span>
                    <span className="font-black text-slate-900">{activeEmployer.companyName}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-slate-500">Account Status:</span>
                    <span className={`font-bold px-2 py-0.5 rounded-md text-[10px] uppercase ${
                      activeEmployer.status === 'APPROVED' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                    }`}>
                      {activeEmployer.status}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-slate-500">Contact Email:</span>
                    <span className="font-mono text-slate-800">{activeEmployer.email}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-slate-500">Headquarters:</span>
                    <span className="font-medium text-slate-800">{activeEmployer.location.city}, {activeEmployer.location.country}</span>
                  </div>
                </div>

                <div className="p-4 bg-blue-50 border border-blue-100 rounded-2xl text-xs space-y-2">
                  <span className="font-black text-blue-900 block flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-blue-600" /> EABAY Talent Guarantee
                  </span>
                  <p className="text-blue-800 text-[11px] leading-relaxed">
                    All candidates on EABAY verify their skills and submission accuracy. Direct messaging and status tracking keep hiring rapid and transparent.
                  </p>
                </div>
              </div>

            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* TAB 2: JOBS (Management) */}
        {/* ======================================================== */}
        {currentTab === 'JOBS' && (
          <div className="space-y-4 animate-in fade-in">
            {/* Header & Filter */}
            <div className="bg-white p-4 rounded-2xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-slate-500">Filter by status:</span>
                {(['ALL', 'PUBLISHED', 'DRAFT', 'CLOSED'] as const).map((st) => (
                  <button
                    key={st}
                    onClick={() => setJobStatusFilter(st)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                      jobStatusFilter === st
                        ? 'bg-slate-900 text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>

              <button
                onClick={() => {
                  resetJobForm();
                  setCurrentTab('POST_JOB');
                }}
                className="px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold rounded-xl shadow-xs transition-all flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4" /> Create New Listing
              </button>
            </div>

            {/* Jobs List */}
            <div className="space-y-3">
              {employerJobs
                .filter((j) => jobStatusFilter === 'ALL' || j.status === jobStatusFilter)
                .map((job) => {
                  const jobAppCount = employerApplications.filter((a) => a.jobId === job.id).length;
                  return (
                    <div
                      key={job.id}
                      className="bg-white p-5 rounded-3xl border border-slate-200 shadow-xs hover:border-slate-300 transition-all flex flex-col md:flex-row md:items-center justify-between gap-4"
                    >
                      <div className="space-y-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-md ${
                            job.status === 'PUBLISHED' ? 'bg-emerald-100 text-emerald-800' :
                            job.status === 'DRAFT' ? 'bg-amber-100 text-amber-800' : 'bg-slate-200 text-slate-700'
                          }`}>
                            {job.status}
                          </span>
                          <span className="bg-slate-100 text-slate-700 px-2 py-0.5 rounded-md text-[10px] font-bold">
                            {job.category}
                          </span>
                          <span className="bg-slate-100 text-slate-700 px-2 py-0.5 rounded-md text-[10px] font-bold">
                            {job.type.replace('_', ' ')}
                          </span>
                          {job.isRemote && (
                            <span className="bg-blue-50 text-blue-700 px-2 py-0.5 rounded-md text-[10px] font-bold flex items-center gap-1">
                              <Globe className="w-3 h-3" /> Remote
                            </span>
                          )}
                        </div>

                        <h3 className="text-lg font-black text-slate-900">{job.title}</h3>

                        <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500">
                          <span className="flex items-center gap-1">
                            <MapPin className="w-3.5 h-3.5 text-slate-400" />
                            {job.location.city}, {job.location.country}
                          </span>
                          <span className="font-bold text-slate-800">
                            {job.salaryRange || 'Competitive'}
                          </span>
                          <span className="text-slate-400">
                            Closing: {job.closingDate || 'Open'}
                          </span>
                        </div>
                      </div>

                      {/* Right Action Bar */}
                      <div className="flex flex-wrap items-center gap-2 pt-3 md:pt-0 border-t md:border-t-0 border-slate-100">
                        <button
                          onClick={() => {
                            setSelectedJobForApps(job.id);
                            setCurrentTab('APPLICATIONS');
                          }}
                          className="px-3.5 py-2 bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-bold rounded-xl transition-all flex items-center gap-1.5"
                        >
                          <Users className="w-3.5 h-3.5" />
                          <span>{jobAppCount} Applicants</span>
                        </button>

                        <button
                          onClick={() => populateJobForm(job)}
                          className="p-2 border border-slate-200 hover:bg-slate-100 text-slate-700 rounded-xl transition-all"
                          title="Edit Job"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>

                        <button
                          onClick={() => handleDuplicateJob(job)}
                          className="p-2 border border-slate-200 hover:bg-slate-100 text-slate-700 rounded-xl transition-all"
                          title="Duplicate Job"
                        >
                          <Copy className="w-4 h-4" />
                        </button>

                        <button
                          onClick={() => handleToggleJobStatus(job)}
                          className={`px-3 py-2 text-xs font-bold rounded-xl transition-all ${
                            job.status === 'PUBLISHED'
                              ? 'bg-rose-50 text-rose-700 hover:bg-rose-100'
                              : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                          }`}
                        >
                          {job.status === 'PUBLISHED' ? 'Close Job' : 'Publish Job'}
                        </button>

                        <button
                          onClick={async () => {
                            const confirmed = await confirmUserAction({
                              title: 'Delete Job Listing',
                              message: `Delete job "${job.title}"?`,
                              confirmLabel: 'Delete',
                              destructive: true,
                            });
                            if (confirmed) {
                              deleteJob(job.id);
                              showToast('Job listing deleted');
                            }
                          }}
                          className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-all cursor-pointer"
                          title="Delete Job"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}

              {employerJobs.length === 0 && (
                <div className="bg-white p-12 text-center rounded-3xl border border-slate-200 space-y-3">
                  <Briefcase className="w-12 h-12 text-slate-300 mx-auto" />
                  <h3 className="text-base font-black text-slate-800">No Jobs Posted Yet</h3>
                  <p className="text-xs text-slate-500 max-w-sm mx-auto">
                    Create your first job listing to start receiving applications from qualified candidates worldwide.
                  </p>
                  <button
                    onClick={() => {
                      resetJobForm();
                      setCurrentTab('POST_JOB');
                    }}
                    className="px-5 py-2.5 bg-orange-500 text-white font-bold text-xs rounded-xl shadow-md"
                  >
                    Post a Job Now
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* TAB 3: POST_JOB / EDIT_JOB FORM */}
        {/* ======================================================== */}
        {currentTab === 'POST_JOB' && (
          <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-xs max-w-3xl mx-auto animate-in fade-in">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-6">
              <div>
                <span className="text-[11px] font-black uppercase text-orange-600 tracking-wider">
                  {editingJob ? 'Update Listing' : 'New Career Opportunity'}
                </span>
                <h2 className="text-xl font-black text-slate-900">
                  {editingJob ? `Edit: ${editingJob.title}` : 'Post a New Job'}
                </h2>
              </div>
              {editingJob && (
                <button
                  type="button"
                  onClick={resetJobForm}
                  className="text-xs font-bold text-slate-500 hover:text-slate-800"
                >
                  Discard Edits
                </button>
              )}
            </div>

            <form onSubmit={handleSaveJob} className="space-y-6 text-xs text-slate-700">
              
              {/* Basic Details */}
              <div className="space-y-3">
                <h3 className="font-black text-slate-900 text-sm">Position Overview</h3>
                
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Job Title *</label>
                  <input
                    type="text"
                    required
                    value={jobFormTitle}
                    onChange={(e) => setJobFormTitle(e.target.value)}
                    placeholder="e.g. Lead Video Editor & Colorist"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 outline-none focus:bg-white focus:border-blue-500"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Category *</label>
                    <select
                      value={jobFormCategory}
                      onChange={(e) => setJobFormCategory(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium outline-none"
                    >
                      {[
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
                      ].map((cat) => (
                        <option key={cat} value={cat}>{cat}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Employment Type *</label>
                    <select
                      value={jobFormType}
                      onChange={(e) => setJobFormType(e.target.value as any)}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium outline-none"
                    >
                      <option value="FULL_TIME">Full-time</option>
                      <option value="PART_TIME">Part-time</option>
                      <option value="CONTRACT">Contract</option>
                      <option value="FREELANCE">Freelance</option>
                      <option value="INTERNSHIP">Internship</option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Workplace Setting *</label>
                    <select
                      value={jobFormWorkplace}
                      onChange={(e) => setJobFormWorkplace(e.target.value as any)}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium outline-none"
                    >
                      <option value="REMOTE">Remote (Worldwide)</option>
                      <option value="HYBRID">Hybrid</option>
                      <option value="ON_SITE">On-site</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">City / Region</label>
                    <input
                      type="text"
                      value={jobFormCity}
                      onChange={(e) => setJobFormCity(e.target.value)}
                      placeholder="e.g. Cape Town or Global"
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs outline-none"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Country</label>
                    <input
                      type="text"
                      value={jobFormCountry}
                      onChange={(e) => setJobFormCountry(e.target.value)}
                      placeholder="e.g. South Africa or Worldwide"
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Compensation */}
              <div className="space-y-3 pt-3 border-t border-slate-100">
                <h3 className="font-black text-slate-900 text-sm">Compensation</h3>
                
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Min Salary</label>
                    <input
                      type="number"
                      value={jobFormSalaryMin}
                      onChange={(e) => setJobFormSalaryMin(e.target.value ? Number(e.target.value) : '')}
                      placeholder="e.g. 2500"
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs outline-none"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Max Salary</label>
                    <input
                      type="number"
                      value={jobFormSalaryMax}
                      onChange={(e) => setJobFormSalaryMax(e.target.value ? Number(e.target.value) : '')}
                      placeholder="e.g. 4000"
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs outline-none"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Frequency</label>
                    <select
                      value={jobFormSalaryPeriod}
                      onChange={(e) => setJobFormSalaryPeriod(e.target.value as any)}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs outline-none"
                    >
                      <option value="HOUR">Per Hour</option>
                      <option value="MONTH">Per Month</option>
                      <option value="YEAR">Per Year</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Closing Date</label>
                    <input
                      type="date"
                      value={jobFormClosingDate}
                      onChange={(e) => setJobFormClosingDate(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Custom Salary Label (Optional)</label>
                  <input
                    type="text"
                    value={jobFormSalaryText}
                    onChange={(e) => setJobFormSalaryText(e.target.value)}
                    placeholder="e.g. $40 - $60 / hr based on experience"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs outline-none"
                  />
                </div>
              </div>

              {/* Description */}
              <div className="space-y-3 pt-3 border-t border-slate-100">
                <h3 className="font-black text-slate-900 text-sm">Role Details</h3>
                
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Job Description *</label>
                  <textarea
                    rows={5}
                    required
                    value={jobFormDescription}
                    onChange={(e) => setJobFormDescription(e.target.value)}
                    placeholder="Provide detailed description of the role, expectations, and day-to-day work..."
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs leading-relaxed outline-none focus:bg-white focus:border-blue-500"
                  />
                </div>

                {/* Responsibilities list builder */}
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Key Responsibilities</label>
                  <div className="flex gap-2 mb-2">
                    <input
                      type="text"
                      value={newRespInput}
                      onChange={(e) => setNewRespInput(e.target.value)}
                      placeholder="Add key responsibility"
                      className="flex-1 px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (newRespInput.trim()) {
                          setJobFormResponsibilities([...jobFormResponsibilities, newRespInput.trim()]);
                          setNewRespInput('');
                        }
                      }}
                      className="px-3 py-2 bg-slate-900 text-white rounded-xl font-bold"
                    >
                      Add
                    </button>
                  </div>
                  <div className="space-y-1">
                    {jobFormResponsibilities.map((r, i) => (
                      <div key={i} className="flex items-center justify-between p-2 bg-slate-50 rounded-lg text-xs">
                        <span>• {r}</span>
                        <button
                          type="button"
                          onClick={() => setJobFormResponsibilities(jobFormResponsibilities.filter((_, idx) => idx !== i))}
                          className="text-slate-400 hover:text-red-500"
                        >
                          ✕
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Requirements list builder */}
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Candidate Requirements</label>
                  <div className="flex gap-2 mb-2">
                    <input
                      type="text"
                      value={newReqInput}
                      onChange={(e) => setNewReqInput(e.target.value)}
                      placeholder="Add requirement (e.g. 3+ years experience with DaVinci Resolve)"
                      className="flex-1 px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (newReqInput.trim()) {
                          setJobFormRequirements([...jobFormRequirements, newReqInput.trim()]);
                          setNewReqInput('');
                        }
                      }}
                      className="px-3 py-2 bg-slate-900 text-white rounded-xl font-bold"
                    >
                      Add
                    </button>
                  </div>
                  <div className="space-y-1">
                    {jobFormRequirements.map((req, i) => (
                      <div key={i} className="flex items-center justify-between p-2 bg-slate-50 rounded-lg text-xs">
                        <span>• {req}</span>
                        <button
                          type="button"
                          onClick={() => setJobFormRequirements(jobFormRequirements.filter((_, idx) => idx !== i))}
                          className="text-slate-400 hover:text-red-500"
                        >
                          ✕
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Skills tags builder */}
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Skills & Tools Tags</label>
                  <div className="flex gap-2 mb-2">
                    <input
                      type="text"
                      value={newSkillInput}
                      onChange={(e) => setNewSkillInput(e.target.value)}
                      placeholder="e.g. Premiere Pro, Node.js, Motion Tracking"
                      className="flex-1 px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (newSkillInput.trim() && !jobFormSkills.includes(newSkillInput.trim())) {
                          setJobFormSkills([...jobFormSkills, newSkillInput.trim()]);
                          setNewSkillInput('');
                        }
                      }}
                      className="px-3 py-2 bg-slate-900 text-white rounded-xl font-bold"
                    >
                      Add
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {jobFormSkills.map((sk, i) => (
                      <span key={i} className="px-2.5 py-1 bg-slate-100 rounded-lg text-xs font-bold text-slate-800 flex items-center gap-1">
                        {sk}
                        <button
                          type="button"
                          onClick={() => setJobFormSkills(jobFormSkills.filter((s) => s !== sk))}
                          className="text-slate-400 hover:text-red-500"
                        >
                          ✕
                        </button>
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Publication Status */}
              <div className="pt-3 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <span className="font-bold text-slate-700">Listing Status:</span>
                  <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
                    <button
                      type="button"
                      onClick={() => setJobFormStatus('PUBLISHED')}
                      className={`px-3 py-1 rounded-lg font-bold transition-all ${
                        jobFormStatus === 'PUBLISHED' ? 'bg-emerald-600 text-white' : 'text-slate-600'
                      }`}
                    >
                      Publish Live
                    </button>
                    <button
                      type="button"
                      onClick={() => setJobFormStatus('DRAFT')}
                      className={`px-3 py-1 rounded-lg font-bold transition-all ${
                        jobFormStatus === 'DRAFT' ? 'bg-slate-900 text-white' : 'text-slate-600'
                      }`}
                    >
                      Save as Draft
                    </button>
                  </div>
                </div>

                <div className="flex items-center gap-2 self-end">
                  <button
                    type="button"
                    onClick={() => setCurrentTab('JOBS')}
                    className="px-4 py-2.5 text-slate-500 hover:text-slate-800 font-bold rounded-xl"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-2.5 bg-orange-500 hover:bg-orange-600 text-white font-bold rounded-xl shadow-md transition-all"
                  >
                    {editingJob ? 'Save Changes' : 'Post Job'}
                  </button>
                </div>
              </div>

            </form>
          </div>
        )}

        {/* ======================================================== */}
        {/* TAB 4: APPLICATIONS (Strict Employer Isolation) */}
        {/* ======================================================== */}
        {currentTab === 'APPLICATIONS' && (
          <div className="space-y-4 animate-in fade-in">
            {/* Filter Bar */}
            <div className="bg-white p-4 rounded-2xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-bold text-slate-500">Filter Status:</span>
                {['ALL', 'APPLIED', 'VIEWED', 'SHORTLISTED', 'INTERVIEW', 'HIRED', 'REJECTED'].map((st) => (
                  <button
                    key={st}
                    onClick={() => setApplicationStatusFilter(st)}
                    className={`px-3 py-1 rounded-xl text-xs font-bold transition-all ${
                      applicationStatusFilter === st
                        ? 'bg-slate-900 text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-slate-500">Job:</span>
                <select
                  value={selectedJobForApps}
                  onChange={(e) => setSelectedJobForApps(e.target.value)}
                  className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold outline-none"
                >
                  <option value="ALL">All Jobs ({employerJobs.length})</option>
                  {employerJobs.map((j) => (
                    <option key={j.id} value={j.id}>{j.title}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Applications List */}
            <div className="space-y-3">
              {employerApplications
                .filter((app) => selectedJobForApps === 'ALL' || app.jobId === selectedJobForApps)
                .filter((app) => applicationStatusFilter === 'ALL' || app.status === applicationStatusFilter)
                .map((app) => (
                  <div
                    key={app.id}
                    className="bg-white p-5 rounded-3xl border border-slate-200 shadow-xs hover:border-blue-200 transition-all space-y-3"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="flex items-start gap-3">
                        <div className="w-12 h-12 rounded-2xl bg-blue-100 text-blue-700 flex items-center justify-center font-black text-base shrink-0">
                          {app.applicantName.charAt(0)}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <h3 className="font-black text-slate-900 text-base">{app.applicantName}</h3>
                            <span className="text-xs text-slate-400 font-mono">• ID: {app.id}</span>
                          </div>
                          <p className="text-xs text-slate-500 font-medium">
                            Applying for <strong className="text-slate-800">{app.jobTitle}</strong> • Submitted {new Date(app.appliedAt).toLocaleDateString()}
                          </p>
                        </div>
                      </div>

                      {/* Status Selector */}
                      <div className="flex items-center gap-2 self-start sm:self-center">
                        <span className="text-[11px] font-bold text-slate-400">Status:</span>
                        <select
                          value={app.status}
                          onChange={(e) => {
                            updateJobApplicationStatus(app.id, e.target.value as JobApplicationStatus);
                            showToast(`Status updated to ${e.target.value}`);
                          }}
                          className={`px-3 py-1.5 rounded-xl text-xs font-black uppercase outline-none border cursor-pointer ${
                            app.status === 'APPLIED' ? 'bg-blue-50 text-blue-700 border-blue-200' :
                            app.status === 'VIEWED' ? 'bg-purple-50 text-purple-700 border-purple-200' :
                            app.status === 'SHORTLISTED' ? 'bg-amber-50 text-amber-800 border-amber-200' :
                            app.status === 'INTERVIEW' ? 'bg-indigo-50 text-indigo-700 border-indigo-200' :
                            app.status === 'HIRED' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
                            'bg-rose-50 text-rose-700 border-rose-200'
                          }`}
                        >
                          <option value="APPLIED">Applied</option>
                          <option value="VIEWED">Reviewed / Viewed</option>
                          <option value="SHORTLISTED">Shortlisted</option>
                          <option value="INTERVIEW">Interview Stage</option>
                          <option value="HIRED">Hired</option>
                          <option value="REJECTED">Rejected</option>
                        </select>
                      </div>
                    </div>

                    {/* Candidate Details & Resume */}
                    <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200/80 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                      <div>
                        <span className="text-slate-400 font-bold block">Email:</span>
                        <a href={`mailto:${app.applicantEmail}`} className="font-bold text-blue-600 hover:underline">
                          {app.applicantEmail}
                        </a>
                      </div>
                      {app.applicantPhone && (
                        <div>
                          <span className="text-slate-400 font-bold block">Phone:</span>
                          <span className="font-medium text-slate-800">{app.applicantPhone}</span>
                        </div>
                      )}
                      <div>
                        <span className="text-slate-400 font-bold block">Resume Document:</span>
                        <span className="font-bold text-slate-800 flex items-center gap-1">
                          <FileText className="w-3.5 h-3.5 text-blue-600" />
                          {app.resumeFileName || 'Pasted Profile CV'}
                        </span>
                      </div>
                    </div>

                    {/* Cover Letter */}
                    {app.coverLetter && (
                      <div className="p-3 bg-white rounded-xl border border-slate-200 text-xs leading-relaxed text-slate-700">
                        <strong className="text-slate-900 block mb-0.5">Cover Letter Statement:</strong>
                        {app.coverLetter}
                      </div>
                    )}

                    {/* Resume Text preview if pasted */}
                    {app.resumeText && (
                      <div className="p-3 bg-slate-100 rounded-xl text-xs font-mono text-slate-700 max-h-32 overflow-y-auto">
                        <strong className="font-sans font-bold text-slate-900 block mb-1">Resume Transcript:</strong>
                        {app.resumeText}
                      </div>
                    )}

                    {/* Internal Employer Notes (Explicitly Protected) */}
                    <div className="p-3.5 bg-amber-50/70 border border-amber-200 rounded-2xl space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-black text-amber-900 flex items-center gap-1.5">
                          <ShieldAlert className="w-4 h-4 text-amber-600" />
                          Internal Employer Notes
                        </span>
                        <span className="text-[10px] text-amber-700 font-bold uppercase tracking-wider">
                          🔒 Never visible to candidate
                        </span>
                      </div>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          defaultValue={app.employerNotes || ''}
                          placeholder="Add private evaluation notes, interview impressions, or salary notes..."
                          onBlur={(e) => {
                            if (e.target.value !== app.employerNotes) {
                              updateJobApplicationStatus(app.id, app.status, e.target.value);
                              showToast('Internal note saved');
                            }
                          }}
                          className="flex-1 px-3 py-2 bg-white border border-amber-200 rounded-xl text-xs text-slate-800 outline-none"
                        />
                      </div>
                    </div>

                    {/* Bottom Actions */}
                    <div className="flex items-center justify-between pt-1">
                      <div className="text-[11px] text-slate-400 font-medium">
                        Last updated {new Date(app.updatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => setMessagingApp(app)}
                          className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl transition-all flex items-center gap-1.5 shadow-xs"
                        >
                          <MessageSquare className="w-3.5 h-3.5" />
                          <span>Message Candidate</span>
                        </button>
                      </div>
                    </div>

                  </div>
                ))}

              {employerApplications.length === 0 && (
                <div className="bg-white p-12 text-center rounded-3xl border border-slate-200 text-xs text-slate-400">
                  No applications received yet.
                </div>
              )}
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* TAB 5: CANDIDATES (Talent Pool) */}
        {/* ======================================================== */}
        {currentTab === 'CANDIDATES' && (
          <div className="space-y-4 animate-in fade-in">
            <div className="bg-white p-4 rounded-2xl border border-slate-200">
              <h3 className="font-black text-slate-900 text-sm">Global Talent Directory</h3>
              <p className="text-xs text-slate-500">Search verified creators, editors, and specialists open to opportunities.</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {jobSeekerProfiles.map((seeker) => (
                <div key={seeker.id} className="bg-white p-5 rounded-3xl border border-slate-200 shadow-xs space-y-3">
                  <div className="flex items-start gap-3">
                    <div className="w-12 h-12 rounded-2xl bg-indigo-100 text-indigo-700 flex items-center justify-center font-black text-base shrink-0">
                      {seeker.fullName.charAt(0)}
                    </div>
                    <div>
                      <h4 className="font-black text-slate-900 text-base">{seeker.fullName}</h4>
                      <p className="text-xs font-bold text-indigo-600">{seeker.headline}</p>
                      <span className="text-[11px] text-slate-400">{seeker.location.city}, {seeker.location.country}</span>
                    </div>
                  </div>

                  <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                    {seeker.bio}
                  </p>

                  <div className="flex flex-wrap gap-1.5">
                    {seeker.skills.slice(0, 5).map((sk, i) => (
                      <span key={i} className="px-2 py-0.5 bg-slate-100 text-slate-700 text-[10px] font-bold rounded-md">
                        {sk}
                      </span>
                    ))}
                  </div>

                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                    {seeker.portfolioUrl ? (
                      <a href={seeker.portfolioUrl} target="_blank" rel="noreferrer" className="font-bold text-blue-600 hover:underline flex items-center gap-1">
                        View Portfolio <ExternalLink className="w-3 h-3" />
                      </a>
                    ) : (
                      <span className="text-slate-400">Portfolio verified</span>
                    )}

                    <button
                      onClick={() => showToast(`Invited ${seeker.fullName} to view jobs`)}
                      className="px-3 py-1.5 bg-slate-900 text-white font-bold rounded-xl text-xs hover:bg-slate-800 transition-all"
                    >
                      Invite to Apply
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* TAB 6: MESSAGES */}
        {/* ======================================================== */}
        {currentTab === 'MESSAGES' && (
          <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs animate-in fade-in">
            <h3 className="font-black text-slate-900 text-base mb-1">Candidate Messaging</h3>
            <p className="text-xs text-slate-500 mb-6">Direct communication with applicants regarding applications and interview scheduling.</p>

            <div className="space-y-3">
              {jobMessages.map((msg) => (
                <div key={msg.id} className="p-4 bg-slate-50 rounded-2xl border border-slate-200 flex items-start justify-between gap-4 text-xs">
                  <div>
                    <span className="font-black text-slate-900 block">{msg.senderName} ➔ {msg.receiverName}</span>
                    <p className="text-slate-600 mt-1">{msg.message}</p>
                    <span className="text-[10px] text-slate-400 mt-1 block">
                      {new Date(msg.timestamp).toLocaleString()}
                    </span>
                  </div>
                  <button
                    onClick={() => {
                      const dummyApp: JobApplication = {
                        id: msg.applicationId,
                        jobId: 'job-001',
                        jobTitle: 'Creative Position',
                        employerId: activeEmployer.id,
                        companyName: activeEmployer.companyName,
                        userId: msg.senderId,
                        applicantName: msg.senderName,
                        applicantEmail: 'applicant@example.com',
                        status: 'APPLIED',
                        appliedAt: Date.now(),
                        updatedAt: Date.now()
                      };
                      setMessagingApp(dummyApp);
                    }}
                    className="px-3 py-1.5 bg-blue-600 text-white font-bold rounded-xl text-xs hover:bg-blue-500 shrink-0"
                  >
                    Reply
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* TAB 7: COMPANY PROFILE */}
        {/* ======================================================== */}
        {currentTab === 'PROFILE' && (
          <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-xs max-w-3xl mx-auto animate-in fade-in space-y-5">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div>
                <span className="text-[11px] font-black uppercase text-orange-600 tracking-wider">Enterprise Identity</span>
                <h2 className="text-xl font-black text-slate-900">Company Profile</h2>
              </div>
              <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${
                activeEmployer.status === 'APPROVED' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
              }`}>
                {activeEmployer.status}
              </span>
            </div>

            <div className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Company Name</label>
                  <input
                    type="text"
                    defaultValue={activeEmployer.companyName}
                    onChange={(e) => updateEmployerProfile(activeEmployer.id, { companyName: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-none text-xs"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Contact Representative</label>
                  <input
                    type="text"
                    defaultValue={activeEmployer.contactPerson}
                    onChange={(e) => updateEmployerProfile(activeEmployer.id, { contactPerson: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-none text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Work Email</label>
                  <input
                    type="email"
                    defaultValue={activeEmployer.email}
                    onChange={(e) => updateEmployerProfile(activeEmployer.id, { email: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-none text-xs"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Phone</label>
                  <input
                    type="tel"
                    defaultValue={activeEmployer.phone || ''}
                    onChange={(e) => updateEmployerProfile(activeEmployer.id, { phone: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-none text-xs"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">WhatsApp Business</label>
                  <input
                    type="tel"
                    defaultValue={activeEmployer.whatsapp || ''}
                    onChange={(e) => updateEmployerProfile(activeEmployer.id, { whatsapp: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-none text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Website URL</label>
                  <input
                    type="url"
                    defaultValue={activeEmployer.website || ''}
                    onChange={(e) => updateEmployerProfile(activeEmployer.id, { website: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-none text-xs"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Industry</label>
                  <input
                    type="text"
                    defaultValue={activeEmployer.industry || ''}
                    onChange={(e) => updateEmployerProfile(activeEmployer.id, { industry: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-none text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Company Description</label>
                <textarea
                  rows={4}
                  defaultValue={activeEmployer.description || ''}
                  onChange={(e) => updateEmployerProfile(activeEmployer.id, { description: e.target.value })}
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none text-xs leading-relaxed"
                />
              </div>

              <div className="pt-2 flex justify-end">
                <button
                  type="button"
                  onClick={() => showToast('Profile settings saved')}
                  className="px-6 py-2.5 bg-slate-900 text-white font-bold rounded-xl text-xs hover:bg-slate-800"
                >
                  Save Profile
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* TAB 8: ANALYTICS */}
        {/* ======================================================== */}
        {currentTab === 'ANALYTICS' && (
          <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-xs space-y-6 animate-in fade-in">
            <h3 className="font-black text-slate-900 text-base">Hiring Performance Analytics</h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200">
                <span className="text-slate-500 font-bold text-xs block">View-to-Apply Conversion</span>
                <div className="text-2xl font-black text-slate-900 mt-1">
                  {totalViews > 0 ? `${((totalApplicationsCount / totalViews) * 100).toFixed(1)}%` : '0.0%'}
                </div>
                <span className="text-[11px] text-emerald-600 font-semibold">High candidate intent</span>
              </div>
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200">
                <span className="text-slate-500 font-bold text-xs block">Shortlist Rate</span>
                <div className="text-2xl font-black text-amber-600 mt-1">
                  {totalApplicationsCount > 0 ? `${((shortlistedCount / totalApplicationsCount) * 100).toFixed(0)}%` : '0%'}
                </div>
                <span className="text-[11px] text-slate-500 font-medium">Quality applicant filtering</span>
              </div>
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200">
                <span className="text-slate-500 font-bold text-xs block">Offer & Hire Rate</span>
                <div className="text-2xl font-black text-emerald-600 mt-1">
                  {totalApplicationsCount > 0 ? `${((hiredCount / totalApplicationsCount) * 100).toFixed(0)}%` : '0%'}
                </div>
                <span className="text-[11px] text-slate-500 font-medium">Completed hires</span>
              </div>
            </div>

            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 text-xs text-slate-600 space-y-2">
              <span className="font-black text-slate-900 block">Performance Breakdown by Posting</span>
              {employerJobs.map((j) => (
                <div key={j.id} className="flex justify-between items-center py-2 border-b border-slate-200/60 last:border-none">
                  <div>
                    <span className="font-black text-slate-800">{j.title}</span>
                    <span className="text-slate-400 ml-2">({j.category})</span>
                  </div>
                  <div className="font-mono text-slate-700">
                    {j.viewsCount || 0} views • {employerApplications.filter((a) => a.jobId === j.id).length} apps
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* TAB 9: PROMOTIONS */}
        {/* ======================================================== */}
        {currentTab === 'PROMOTIONS' && (
          <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-xs space-y-6 animate-in fade-in">
            <div>
              <span className="text-[11px] font-black uppercase text-amber-600 tracking-wider">Boost Reach</span>
              <h3 className="font-black text-slate-900 text-base">Sponsored Job Listings</h3>
              <p className="text-xs text-slate-500">Feature your job openings at the top of search results and in daily alerts.</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-5 bg-gradient-to-br from-amber-50 to-orange-50 rounded-2xl border border-amber-200 space-y-3">
                <span className="font-black text-slate-900 text-sm block">Featured Listing Upgrade</span>
                <p className="text-xs text-slate-600">
                  Highlight with gold badge and 5x impression boost across all search results.
                </p>
                <div className="text-xl font-black text-slate-900">$49 <span className="text-xs font-normal text-slate-500">/ 14 days</span></div>
                <button
                  onClick={() => showToast('Listing feature upgraded')}
                  className="w-full py-2 bg-amber-500 hover:bg-amber-600 text-white font-bold rounded-xl text-xs transition-all"
                >
                  Boost Current Active Job
                </button>
              </div>

              <div className="p-5 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl border border-blue-200 space-y-3">
                <span className="font-black text-slate-900 text-sm block">Global Talent Blast</span>
                <p className="text-xs text-slate-600">
                  Direct email and push notification notification to 2,500+ top matching job seekers.
                </p>
                <div className="text-xl font-black text-slate-900">$99 <span className="text-xs font-normal text-slate-500">/ campaign</span></div>
                <button
                  onClick={() => showToast('Talent blast scheduled')}
                  className="w-full py-2 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl text-xs transition-all"
                >
                  Launch Talent Blast
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* TAB 10: BILLING */}
        {/* ======================================================== */}
        {currentTab === 'BILLING' && (
          <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-xs space-y-4 animate-in fade-in">
            <h3 className="font-black text-slate-900 text-base">Billing & Invoices</h3>
            <p className="text-xs text-slate-500">Manage payment methods, invoices, and job posting packages.</p>

            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2 text-xs">
              <div className="flex justify-between font-bold text-slate-700">
                <span>Enterprise Plan:</span>
                <span className="text-emerald-700 font-black">Unlimited Active Postings</span>
              </div>
              <div className="flex justify-between text-slate-500">
                <span>Next Billing Cycle:</span>
                <span>November 1, 2026</span>
              </div>
              <div className="flex justify-between text-slate-500">
                <span>Payment Method:</span>
                <span>Corporate Card ending in 4242</span>
              </div>
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* TAB 11: VERIFICATION */}
        {/* ======================================================== */}
        {currentTab === 'VERIFICATION' && (
          <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-xs space-y-4 animate-in fade-in">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-black text-slate-900 text-base">Business Verification</h3>
                <p className="text-xs text-slate-500">Ensure trustworthy job posts for candidates.</p>
              </div>
              <span className={`text-xs font-black uppercase px-2.5 py-1 rounded-full ${
                activeEmployer.status === 'APPROVED' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
              }`}>
                {activeEmployer.status}
              </span>
            </div>

            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2 text-xs">
              <span className="font-bold text-slate-800 block">Required Documentation:</span>
              <p className="text-slate-600">
                1. Official Certificate of Business Registration or Articles of Incorporation.<br/>
                2. Corporate Tax Identification Certificate.<br/>
                3. Letter of authorization for the designated representative.
              </p>
              <button
                onClick={() => showToast('Verification documents re-submitted for compliance audit')}
                className="mt-3 px-4 py-2 bg-slate-900 text-white font-bold rounded-xl text-xs hover:bg-slate-800"
              >
                Upload Additional Compliance Documents
              </button>
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* TAB 12: NOTIFICATIONS */}
        {/* ======================================================== */}
        {currentTab === 'NOTIFICATIONS' && (
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-3 animate-in fade-in text-xs">
            <h3 className="font-black text-slate-900 text-base">Employer Activity Feed</h3>
            <div className="p-3 bg-blue-50 rounded-xl text-blue-900 font-medium">
              New application received for <strong>Lead Video Editor</strong> from Dawit Mekonnen.
            </div>
            <div className="p-3 bg-slate-50 rounded-xl text-slate-700 font-medium">
              Daily applicant summary: 3 new views, 1 shortlist updated.
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* TAB 13: SUPPORT */}
        {/* ======================================================== */}
        {currentTab === 'SUPPORT' && (
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs animate-in fade-in">
            <BusinessSupportHub
              businessType="EMPLOYER"
              businessName={activeEmployer.companyName}
            />
          </div>
        )}

        {/* ======================================================== */}
        {/* TAB 14: SETTINGS */}
        {/* ======================================================== */}
        {currentTab === 'SETTINGS' && (
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-5 animate-in fade-in text-xs max-w-xl">
            <h3 className="font-black text-slate-900 text-base">Portal Settings</h3>
            
            {employerProfiles.length > 1 && (
              <div className="space-y-2">
                <label className="font-bold text-slate-700 block">Switch Active Organization:</label>
                <select
                  value={activeEmployer.id}
                  onChange={(e) => {
                    const emp = employerProfiles.find((p) => p.id === e.target.value);
                    if (emp) setCurrentEmployer(emp);
                  }}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-none"
                >
                  {employerProfiles.map((p) => (
                    <option key={p.id} value={p.id}>{p.companyName} ({p.location.city})</option>
                  ))}
                </select>
              </div>
            )}

            <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
              <button
                onClick={() => setActiveTab('jobs')}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl"
              >
                Return to Jobs Marketplace
              </button>
              <button
                onClick={() => setActiveTab('home')}
                className="px-4 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold rounded-xl flex items-center gap-1.5"
              >
                <LogOut className="w-3.5 h-3.5" /> Exit Portal
              </button>
            </div>
          </div>
        )}

      </div>

      {/* Messaging Modal */}
      {messagingApp && (
        <JobMessagesModal
          onClose={() => setMessagingApp(null)}
          applicationId={messagingApp.id}
          recipientName={messagingApp.applicantName}
        />
      )}

    </div>
  );
};
