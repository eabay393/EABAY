import React, { useState } from 'react';
import { 
  X, Briefcase, Building2, Calendar, Clock, CheckCircle2, 
  Eye, Award, XCircle, AlertCircle, FileText, ChevronRight,
  ExternalLink, Trash2, ShieldCheck, Mail
} from 'lucide-react';
import { JobApplication, JobApplicationStatus } from '../../types';
import { useAppStore } from '../../store/useAppStore';
import { confirmUserAction } from '../../lib/uiFeedback';

interface MyApplicationsModalProps {
  onClose: () => void;
  onViewJob?: (jobId: string) => void;
}

export const MyApplicationsModal: React.FC<MyApplicationsModalProps> = ({
  onClose,
  onViewJob
}) => {
  const { jobApplications, withdrawJobApplication, user } = useAppStore();
  const [selectedApp, setSelectedApp] = useState<JobApplication | null>(null);
  const [filterStatus, setFilterStatus] = useState<string>('ALL');

  // Filter applications for current user (or fallback demo apps)
  const myApplications = jobApplications.filter(
    (app) => !user?.id || app.userId === user.id || app.userId.startsWith('user-seeker') || app.userId.startsWith('guest-')
  );

  const filteredApps = myApplications.filter((app) => {
    if (filterStatus === 'ALL') return true;
    return app.status === filterStatus;
  });

  const getStatusBadge = (status: JobApplicationStatus) => {
    switch (status) {
      case 'APPLIED':
        return (
          <span className="bg-blue-50 text-blue-700 border border-blue-200 px-2.5 py-1 rounded-full text-xs font-bold inline-flex items-center gap-1">
            <Clock className="w-3 h-3" /> Applied
          </span>
        );
      case 'VIEWED':
        return (
          <span className="bg-purple-50 text-purple-700 border border-purple-200 px-2.5 py-1 rounded-full text-xs font-bold inline-flex items-center gap-1">
            <Eye className="w-3 h-3" /> Reviewed
          </span>
        );
      case 'SHORTLISTED':
        return (
          <span className="bg-amber-50 text-amber-800 border border-amber-200 px-2.5 py-1 rounded-full text-xs font-bold inline-flex items-center gap-1">
            <Award className="w-3 h-3" /> Shortlisted
          </span>
        );
      case 'INTERVIEW':
        return (
          <span className="bg-indigo-50 text-indigo-700 border border-indigo-200 px-2.5 py-1 rounded-full text-xs font-bold inline-flex items-center gap-1">
            <Calendar className="w-3 h-3" /> Interview Scheduled
          </span>
        );
      case 'HIRED':
        return (
          <span className="bg-emerald-50 text-emerald-700 border border-emerald-200 px-2.5 py-1 rounded-full text-xs font-bold inline-flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3" /> Hired
          </span>
        );
      case 'REJECTED':
        return (
          <span className="bg-rose-50 text-rose-700 border border-rose-200 px-2.5 py-1 rounded-full text-xs font-bold inline-flex items-center gap-1">
            <XCircle className="w-3 h-3" /> Not Selected
          </span>
        );
      default:
        return null;
    }
  };

  const handleWithdraw = async (appId: string) => {
    const confirmed = await confirmUserAction({
      title: 'Withdraw Application',
      message: 'Are you sure you want to withdraw this application? This action cannot be undone.',
      confirmLabel: 'Withdraw',
      destructive: true,
    });
    if (confirmed) {
      withdrawJobApplication(appId);
      if (selectedApp?.id === appId) {
        setSelectedApp(null);
      }
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in">
      <div className="bg-white w-full max-w-3xl max-h-[92vh] rounded-3xl shadow-2xl flex flex-col overflow-hidden animate-in zoom-in-95">
        
        {/* Header */}
        <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <div>
            <span className="text-[11px] font-black uppercase tracking-wider text-blue-600 block">
              Application Tracker
            </span>
            <h2 className="text-xl font-black text-slate-900">My Job Applications</h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-2xl bg-white border border-slate-200 text-slate-400 hover:text-slate-700 hover:bg-slate-50 transition-all"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Filter Pills */}
        <div className="px-5 py-3 border-b border-slate-100 flex items-center gap-2 overflow-x-auto hide-scrollbar bg-white text-xs">
          {['ALL', 'APPLIED', 'VIEWED', 'SHORTLISTED', 'INTERVIEW', 'HIRED', 'REJECTED'].map((st) => (
            <button
              key={st}
              onClick={() => setFilterStatus(st)}
              className={`px-3 py-1.5 rounded-xl font-bold whitespace-nowrap transition-all ${
                filterStatus === st
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {st === 'ALL' ? `All (${myApplications.length})` : st}
            </button>
          ))}
        </div>

        {/* Content Body */}
        <div className="p-5 overflow-y-auto flex-1 text-slate-700 space-y-3">
          {filteredApps.length === 0 ? (
            <div className="text-center py-12">
              <Briefcase className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <h3 className="font-black text-slate-800 text-base">No Applications Found</h3>
              <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                {filterStatus === 'ALL'
                  ? "You haven't submitted any job applications yet. Browse open opportunities on the marketplace!"
                  : `No applications with status "${filterStatus}".`}
              </p>
            </div>
          ) : (
            filteredApps.map((app) => (
              <div
                key={app.id}
                className="p-4 rounded-2xl border border-slate-200 bg-white hover:border-blue-200 hover:shadow-xs transition-all space-y-3"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-bold text-xs text-slate-500">{app.companyName}</span>
                      <span className="text-slate-300">•</span>
                      <span className="text-xs text-slate-400">
                        Applied {new Date(app.appliedAt).toLocaleDateString()}
                      </span>
                    </div>
                    <h3 className="font-black text-slate-900 text-base">{app.jobTitle}</h3>
                  </div>
                  <div className="shrink-0">{getStatusBadge(app.status)}</div>
                </div>

                {/* Candidate Info Summary */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-600 pt-2 border-t border-slate-100">
                  <div className="flex items-center gap-2">
                    <FileText className="w-3.5 h-3.5 text-slate-400" />
                    <span>CV: {app.resumeFileName || 'Pasted Profile Resume'}</span>
                  </div>
                  {app.portfolioUrl && (
                    <div className="flex items-center gap-2">
                      <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
                      <a
                        href={app.portfolioUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="text-blue-600 hover:underline truncate"
                      >
                        {app.portfolioUrl}
                      </a>
                    </div>
                  )}
                </div>

                {/* Cover Letter preview */}
                {app.coverLetter && (
                  <div className="p-3 bg-slate-50 rounded-xl text-xs text-slate-600 line-clamp-2 leading-relaxed">
                    <strong className="text-slate-700">Cover Letter: </strong>
                    {app.coverLetter}
                  </div>
                )}

                {/* Interview Notice if status === INTERVIEW */}
                {app.status === 'INTERVIEW' && (
                  <div className="p-3 bg-indigo-50 border border-indigo-100 rounded-xl text-xs text-indigo-900 flex items-start gap-2">
                    <Calendar className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-black block">Interview Stage Active</span>
                      <span>The hiring manager will reach out to {app.applicantEmail} regarding the scheduled interview.</span>
                    </div>
                  </div>
                )}

                {/* Actions */}
                <div className="flex items-center justify-between pt-1">
                  <span className="text-[11px] text-slate-400 font-mono">
                    ID: {app.id}
                  </span>
                  <div className="flex items-center gap-2">
                    {onViewJob && (
                      <button
                        onClick={() => onViewJob(app.jobId)}
                        className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 transition-all flex items-center gap-1"
                      >
                        View Job Post
                      </button>
                    )}
                    {app.status === 'APPLIED' && (
                      <button
                        onClick={() => handleWithdraw(app.id)}
                        className="px-3 py-1.5 rounded-lg border border-rose-200 text-xs font-bold text-rose-600 hover:bg-rose-50 transition-all flex items-center gap-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" /> Withdraw
                      </button>
                    )}
                  </div>
                </div>

              </div>
            ))
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-100 bg-slate-50/50 flex items-center justify-between text-xs text-slate-500">
          <span>Total Applications: {myApplications.length}</span>
          <button
            onClick={onClose}
            className="px-5 py-2 bg-slate-900 text-white font-bold rounded-xl hover:bg-slate-800 transition-all"
          >
            Done
          </button>
        </div>

      </div>
    </div>
  );
};
