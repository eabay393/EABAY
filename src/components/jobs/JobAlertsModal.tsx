import React, { useState } from 'react';
import { X, Bell, Plus, Trash2, CheckCircle2, Search, MapPin, Tag } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { JobAlert } from '../../types';

interface JobAlertsModalProps {
  onClose: () => void;
}

export const JobAlertsModal: React.FC<JobAlertsModalProps> = ({ onClose }) => {
  const { jobAlerts, addJobAlert, deleteJobAlert, user } = useAppStore();

  const [keyword, setKeyword] = useState('');
  const [category, setCategory] = useState('All Categories');
  const [location, setLocation] = useState('');
  const [frequency, setFrequency] = useState<'DAILY' | 'WEEKLY' | 'INSTANT'>('DAILY');
  const [addedNotice, setAddedNotice] = useState(false);

  const categories = [
    'All Categories',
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

  const handleCreateAlert = (e: React.FormEvent) => {
    e.preventDefault();
    if (!keyword.trim() && category === 'All Categories') return;

    const newAlert: JobAlert = {
      id: `alert-${Date.now()}`,
      userId: user?.id || 'guest-user-1',
      title: keyword.trim() ? `Alert: ${keyword.trim()}` : `Alert: ${category}`,
      keywords: keyword.trim() || undefined,
      category: category !== 'All Categories' ? category : undefined,
      location: location.trim() || undefined,
      frequency,
      active: true,
      createdAt: Date.now()
    };

    addJobAlert(newAlert);
    setKeyword('');
    setLocation('');
    setAddedNotice(true);
    setTimeout(() => setAddedNotice(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in">
      <div className="bg-white w-full max-w-xl max-h-[90vh] rounded-3xl shadow-2xl flex flex-col overflow-hidden animate-in zoom-in-95">
        
        {/* Header */}
        <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <Bell className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-lg font-black text-slate-900">Job Alerts</h2>
              <span className="text-xs text-slate-500 font-bold">Never miss matching career opportunities</span>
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
        <div className="p-5 overflow-y-auto flex-1 space-y-5">
          
          {/* Create Alert Form */}
          <form onSubmit={handleCreateAlert} className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-3">
            <span className="text-xs font-black text-slate-900 block">Create New Custom Job Alert</span>
            
            <div className="space-y-2">
              <div className="relative">
                <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
                <input
                  type="text"
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                  placeholder="Keywords (e.g. Video Editor, Python, Logistics)"
                  className="w-full pl-9 pr-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-medium text-slate-900 outline-none focus:border-blue-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-medium text-slate-900 outline-none focus:border-blue-500"
                >
                  {categories.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>

                <div className="relative">
                  <MapPin className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
                  <input
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="Location / Remote"
                    className="w-full pl-9 pr-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-medium text-slate-900 outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between pt-1">
                <div className="flex items-center gap-1.5 text-xs text-slate-600 font-bold">
                  <span>Notify me:</span>
                  {(['DAILY', 'WEEKLY', 'INSTANT'] as const).map((freq) => (
                    <button
                      type="button"
                      key={freq}
                      onClick={() => setFrequency(freq)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all ${
                        frequency === freq
                          ? 'bg-blue-600 text-white'
                          : 'bg-slate-200/70 text-slate-600 hover:bg-slate-300'
                      }`}
                    >
                      {freq}
                    </button>
                  ))}
                </div>

                <button
                  type="submit"
                  className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl shadow-xs transition-all flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" /> Set Alert
                </button>
              </div>
            </div>

            {addedNotice && (
              <div className="p-2 bg-emerald-100 text-emerald-800 rounded-xl text-xs font-bold flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                Alert created successfully!
              </div>
            )}
          </form>

          {/* Active Alerts List */}
          <div className="space-y-2">
            <span className="text-xs font-bold text-slate-500 block">Your Active Job Alerts ({jobAlerts.length})</span>
            
            {jobAlerts.length === 0 ? (
              <div className="text-center py-6 text-xs text-slate-400">
                No job alerts set. Create one above to receive email updates on new postings.
              </div>
            ) : (
              jobAlerts.map((alert) => (
                <div
                  key={alert.id}
                  className="p-3 bg-white border border-slate-200 rounded-2xl flex items-center justify-between gap-3 text-xs"
                >
                  <div className="space-y-0.5">
                    <span className="font-black text-slate-900 block">{alert.title}</span>
                    <div className="flex items-center gap-2 text-[11px] text-slate-500">
                      {alert.category && <span className="bg-slate-100 px-2 py-0.5 rounded">{alert.category}</span>}
                      {alert.location && <span>📍 {alert.location}</span>}
                      <span className="font-bold text-blue-600 uppercase">{alert.frequency}</span>
                    </div>
                  </div>

                  <button
                    onClick={() => deleteJobAlert(alert.id)}
                    className="p-2 text-slate-400 hover:text-red-600 rounded-xl hover:bg-slate-50 transition-all"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))
            )}
          </div>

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
