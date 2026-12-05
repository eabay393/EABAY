import React from 'react';
import { X, Bookmark, Briefcase, MapPin, DollarSign, Clock, ArrowRight, Trash2 } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { Job } from '../../types';

interface SavedJobsModalProps {
  onClose: () => void;
  onSelectJob: (job: Job) => void;
}

export const SavedJobsModal: React.FC<SavedJobsModalProps> = ({ onClose, onSelectJob }) => {
  const { jobs, savedJobIds, toggleSaveJob } = useAppStore();

  const savedJobs = jobs.filter((j) => savedJobIds.includes(j.id));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in">
      <div className="bg-white w-full max-w-2xl max-h-[90vh] rounded-3xl shadow-2xl flex flex-col overflow-hidden animate-in zoom-in-95">
        
        {/* Header */}
        <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <Bookmark className="w-4 h-4 fill-amber-500" />
            </div>
            <div>
              <h2 className="text-lg font-black text-slate-900">Saved Jobs</h2>
              <span className="text-xs text-slate-500 font-bold">{savedJobs.length} Bookmarked Positions</span>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-2xl bg-white border border-slate-200 text-slate-400 hover:text-slate-700 hover:bg-slate-50 transition-all"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 overflow-y-auto flex-1 space-y-3">
          {savedJobs.length === 0 ? (
            <div className="text-center py-12">
              <Bookmark className="w-12 h-12 text-slate-300 mx-auto mb-2" />
              <h3 className="font-black text-slate-800 text-base">No Saved Jobs Yet</h3>
              <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                Bookmark interesting job postings by tapping the bookmark icon on any job card.
              </p>
            </div>
          ) : (
            savedJobs.map((job) => (
              <div
                key={job.id}
                className="p-4 rounded-2xl border border-slate-200 bg-white hover:border-amber-200 hover:shadow-xs transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div>
                  <span className="text-xs font-bold text-slate-500">{job.companyName}</span>
                  <h3 className="font-black text-slate-900 text-base">{job.title}</h3>
                  <div className="flex flex-wrap items-center gap-3 mt-1.5 text-xs text-slate-500 font-medium">
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-slate-400" />
                      {job.isRemote ? 'Remote' : `${job.location.city}, ${job.location.country}`}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3 text-slate-400" />
                      {job.type.replace('_', ' ')}
                    </span>
                    <span className="font-bold text-slate-800">
                      {job.salaryRange || 'Competitive'}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                  <button
                    onClick={() => toggleSaveJob(job.id)}
                    className="p-2 text-slate-400 hover:text-rose-600 rounded-xl hover:bg-slate-100 transition-all"
                    title="Remove from saved"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => {
                      onClose();
                      onSelectJob(job);
                    }}
                    className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl transition-all flex items-center gap-1"
                  >
                    View Job <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-100 bg-slate-50/50 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 bg-slate-900 text-white font-bold text-xs rounded-xl hover:bg-slate-800 transition-all"
          >
            Done
          </button>
        </div>

      </div>
    </div>
  );
};
