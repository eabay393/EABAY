import React, { useState } from 'react';
import { 
  Briefcase, MapPin, Building2, Clock, DollarSign, Calendar, 
  Share2, Bookmark, CheckCircle2, AlertCircle, X, Globe, Mail, 
  Phone, ExternalLink, ShieldCheck, Award, Sparkles, Send, Users
} from 'lucide-react';
import { Job, EmployerProfile } from '../../types';
import { useAppStore } from '../../store/useAppStore';

interface JobDetailModalProps {
  job: Job;
  employer?: EmployerProfile;
  onClose: () => void;
  onApplyClick: (job: Job) => void;
  isApplied?: boolean;
}

export const JobDetailModal: React.FC<JobDetailModalProps> = ({
  job,
  employer,
  onClose,
  onApplyClick,
  isApplied = false
}) => {
  const { savedJobIds, toggleSaveJob } = useAppStore();
  const [copiedLink, setCopiedLink] = useState(false);

  const isSaved = savedJobIds.includes(job.id);
  const isClosed = job.status === 'CLOSED' || (job.closingDate && job.closingDate < new Date().toISOString().split('T')[0]);

  const handleShare = () => {
    navigator.clipboard?.writeText(window.location.href);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const getWorkplaceBadge = (wp: string) => {
    switch (wp) {
      case 'REMOTE':
        return <span className="bg-emerald-50 text-emerald-700 border border-emerald-200 px-2.5 py-1 rounded-full text-xs font-bold flex items-center gap-1"><Globe className="w-3 h-3" /> Worldwide Remote</span>;
      case 'HYBRID':
        return <span className="bg-blue-50 text-blue-700 border border-blue-200 px-2.5 py-1 rounded-full text-xs font-bold flex items-center gap-1"><Building2 className="w-3 h-3" /> Hybrid Workplace</span>;
      default:
        return <span className="bg-slate-100 text-slate-700 border border-slate-200 px-2.5 py-1 rounded-full text-xs font-bold flex items-center gap-1"><MapPin className="w-3 h-3" /> On-site</span>;
    }
  };

  const getTypeBadge = (type: string) => {
    return (
      <span className="bg-slate-100 text-slate-800 px-2.5 py-1 rounded-full text-xs font-bold flex items-center gap-1">
        <Clock className="w-3 h-3 text-slate-500" />
        {type.replace('_', ' ')}
      </span>
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in">
      <div className="bg-white w-full max-w-3xl max-h-[92vh] rounded-3xl shadow-2xl flex flex-col overflow-hidden animate-in zoom-in-95">
        
        {/* Header */}
        <div className="p-5 sm:p-6 border-b border-slate-100 flex items-start justify-between gap-4 bg-slate-50/50">
          <div className="flex items-start gap-4">
            <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-white border border-slate-200 p-1 flex items-center justify-center shadow-xs overflow-hidden shrink-0">
              {job.companyLogo ? (
                <img src={job.companyLogo} alt={job.companyName} className="w-full h-full object-cover rounded-xl" />
              ) : (
                <Building2 className="w-7 h-7 text-slate-400" />
              )}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <span className="font-bold text-slate-700 text-sm">{job.companyName}</span>
                {employer?.status === 'APPROVED' && (
                  <span className="inline-flex items-center gap-0.5 text-[10px] font-black uppercase tracking-wider bg-emerald-100 text-emerald-800 px-1.5 py-0.5 rounded-md">
                    <ShieldCheck className="w-3 h-3" /> Verified Employer
                  </span>
                )}
                {job.featured && (
                  <span className="inline-flex items-center gap-0.5 text-[10px] font-black uppercase tracking-wider bg-amber-100 text-amber-900 px-1.5 py-0.5 rounded-md">
                    <Sparkles className="w-3 h-3" /> Featured
                  </span>
                )}
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-slate-900 leading-snug">
                {job.title}
              </h2>
              <div className="flex flex-wrap items-center gap-2 mt-2">
                {getWorkplaceBadge(job.workplaceType)}
                {getTypeBadge(job.type)}
                <span className="text-xs font-semibold text-slate-500 flex items-center gap-1">
                  <MapPin className="w-3 h-3 text-slate-400" />
                  {job.isRemote ? 'Remote Available' : `${job.location.city}, ${job.location.country}`}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              onClick={() => toggleSaveJob(job.id)}
              className={`p-2.5 rounded-2xl border transition-all ${
                isSaved 
                  ? 'bg-amber-50 text-amber-600 border-amber-200' 
                  : 'bg-white text-slate-500 border-slate-200 hover:bg-slate-50'
              }`}
              title={isSaved ? 'Remove from saved' : 'Save job'}
            >
              <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-amber-500' : ''}`} />
            </button>
            <button
              onClick={handleShare}
              className="p-2.5 rounded-2xl bg-white border border-slate-200 text-slate-500 hover:bg-slate-50 transition-all relative"
              title="Share job link"
            >
              <Share2 className="w-4 h-4" />
              {copiedLink && (
                <span className="absolute -bottom-8 left-1/2 -translate-x-1/2 bg-slate-900 text-white text-[10px] font-bold px-2 py-0.5 rounded shadow-md whitespace-nowrap">
                  Link Copied!
                </span>
              )}
            </button>
            <button
              onClick={onClose}
              className="p-2.5 rounded-2xl bg-white border border-slate-200 text-slate-400 hover:text-slate-700 hover:bg-slate-50 transition-all"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Content Body */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-6 flex-1 text-slate-700 text-sm leading-relaxed">
          
          {/* Key Metrics Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-50 border border-slate-200 p-3.5 rounded-2xl">
            <div>
              <span className="text-[11px] font-bold text-slate-400 block uppercase">Compensation</span>
              <span className="font-black text-slate-900 text-sm">
                {job.salaryRange ? job.salaryRange : (job.salaryMin ? `$${job.salaryMin} - $${job.salaryMax} / ${job.salaryPeriod?.toLowerCase()}` : 'Competitive / Unspecified')}
              </span>
            </div>
            <div>
              <span className="text-[11px] font-bold text-slate-400 block uppercase">Category</span>
              <span className="font-black text-slate-900 text-sm">{job.category}</span>
            </div>
            <div>
              <span className="text-[11px] font-bold text-slate-400 block uppercase">Posted</span>
              <span className="font-black text-slate-900 text-sm">
                {new Date(job.createdAt).toLocaleDateString()}
              </span>
            </div>
            <div>
              <span className="text-[11px] font-bold text-slate-400 block uppercase">Closing Date</span>
              <span className={`font-black text-sm ${isClosed ? 'text-red-600' : 'text-slate-900'}`}>
                {job.closingDate ? job.closingDate : 'Rolling Basis'}
                {isClosed && ' (Closed)'}
              </span>
            </div>
          </div>

          {/* Job Description */}
          <div>
            <h3 className="font-black text-slate-900 text-base mb-2">About The Role</h3>
            <p className="text-slate-600 leading-relaxed whitespace-pre-line">
              {job.description}
            </p>
          </div>

          {/* Responsibilities */}
          {job.responsibilities && job.responsibilities.length > 0 && (
            <div>
              <h3 className="font-black text-slate-900 text-base mb-2">Key Responsibilities</h3>
              <ul className="space-y-2">
                {job.responsibilities.map((r, i) => (
                  <li key={i} className="flex items-start gap-2.5 text-slate-600">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>{r}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Requirements */}
          {job.requirements && job.requirements.length > 0 && (
            <div>
              <h3 className="font-black text-slate-900 text-base mb-2">Candidate Requirements</h3>
              <ul className="space-y-2">
                {job.requirements.map((req, i) => (
                  <li key={i} className="flex items-start gap-2.5 text-slate-600">
                    <span className="w-1.5 h-1.5 rounded-full bg-blue-600 shrink-0 mt-2"></span>
                    <span>{req}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Skills Required */}
          {job.skills && job.skills.length > 0 && (
            <div>
              <h3 className="font-black text-slate-900 text-base mb-2">Required Skills & Tools</h3>
              <div className="flex flex-wrap gap-2">
                {job.skills.map((skill, i) => (
                  <span key={i} className="bg-slate-100 text-slate-800 text-xs font-bold px-3 py-1.5 rounded-xl border border-slate-200">
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Benefits */}
          {job.benefits && job.benefits.length > 0 && (
            <div>
              <h3 className="font-black text-slate-900 text-base mb-2">Benefits & Perks</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {job.benefits.map((b, i) => (
                  <div key={i} className="p-3 bg-emerald-50/50 rounded-xl border border-emerald-100 flex items-start gap-2 text-xs font-semibold text-emerald-900">
                    <Award className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>{b}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* About Company */}
          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2 text-xs">
            <span className="font-black text-slate-900 text-sm block">About {job.companyName}</span>
            <p className="text-slate-600 leading-relaxed">
              {job.companyDescription || employer?.description || 'Leading employer on EABAY Global Jobs Marketplace.'}
            </p>
            {employer?.website && (
              <a
                href={employer.website}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 font-bold text-blue-600 hover:underline pt-1"
              >
                Visit Company Website <ExternalLink className="w-3 h-3" />
              </a>
            )}
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-4 sm:p-5 border-t border-slate-100 bg-white flex items-center justify-between gap-3">
          <div>
            <span className="text-[11px] text-slate-400 font-bold block">Application Deadline</span>
            <span className={`text-xs font-black ${isClosed ? 'text-red-600' : 'text-slate-800'}`}>
              {job.closingDate ? job.closingDate : 'Open until filled'}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={onClose}
              className="px-4 py-2.5 text-xs font-bold text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition-all"
            >
              Close
            </button>
            <button
              onClick={() => onApplyClick(job)}
              disabled={isClosed || isApplied}
              className={`px-6 py-2.5 text-xs font-bold rounded-xl shadow-md transition-all flex items-center gap-2 ${
                isApplied
                  ? 'bg-emerald-600 text-white cursor-default'
                  : isClosed
                  ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                  : 'bg-blue-600 hover:bg-blue-500 text-white hover:shadow-lg'
              }`}
            >
              {isApplied ? (
                <>
                  <CheckCircle2 className="w-4 h-4" /> Applied
                </>
              ) : isClosed ? (
                'Applications Closed'
              ) : (
                <>
                  <Send className="w-4 h-4" /> Apply Now
                </>
              )}
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
