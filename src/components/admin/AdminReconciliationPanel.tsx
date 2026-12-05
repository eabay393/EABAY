import React, { useState, useEffect } from 'react';
import { 
  AlertTriangle, CheckCircle2, RefreshCw, ShieldAlert, Search, 
  FileSearch, Check, Clock, ChevronRight, Info
} from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { ReconciliationIssue } from '../../types';

export const AdminReconciliationPanel: React.FC = () => {
  const { 
    reconciliationIssues = [], 
    runReconciliation, 
    resolveReconciliationIssue,
    adminRole,
    orders = [],
    paymentRecords = [],
    ledgerEntries = []
  } = useAppStore();

  const [filterSeverity, setFilterSeverity] = useState<string>('ALL');
  const [filterStatus, setFilterStatus] = useState<string>('ALL');
  const [selectedIssue, setSelectedIssue] = useState<ReconciliationIssue | null>(null);
  const [resolutionNotes, setResolutionNotes] = useState('');
  const [isAuditing, setIsAuditing] = useState(false);

  // Trigger reconciliation audit on mount if empty
  useEffect(() => {
    runReconciliation();
  }, []);

  const handleRunAudit = () => {
    setIsAuditing(true);
    setTimeout(() => {
      runReconciliation();
      setIsAuditing(false);
    }, 600);
  };

  const safeIssues = reconciliationIssues || [];

  const filteredIssues = safeIssues.filter(issue => {
    const matchesSeverity = filterSeverity === 'ALL' || issue.severity === filterSeverity;
    const matchesStatus = filterStatus === 'ALL' || issue.status === filterStatus;
    return matchesSeverity && matchesStatus;
  });

  const openIssuesCount = safeIssues.filter(i => i.status === 'REQUIRES_REVIEW' || i.status === 'INVESTIGATING').length;

  const handleResolveSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedIssue) return;
    if (!resolutionNotes.trim()) {
      alert('Please provide resolution notes for the compliance audit trail.');
      return;
    }

    resolveReconciliationIssue(selectedIssue.id, resolutionNotes.trim());
    setSelectedIssue(null);
    setResolutionNotes('');
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className={`w-2.5 h-2.5 rounded-full ${openIssuesCount > 0 ? 'bg-amber-500 animate-ping' : 'bg-emerald-500'}`}></span>
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Continuous Integrity Monitor</span>
          </div>
          <h2 className="text-xl font-black text-slate-900 tracking-tight">Financial Reconciliation & Anomaly Engine</h2>
          <p className="text-xs text-slate-500 font-medium">
            Cross-verifies Orders, Invoices, Payment Gateways, Settlements, and Ledger Double-Entries
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleRunAudit}
            disabled={isAuditing}
            className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl transition-colors flex items-center gap-2 shadow disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isAuditing ? 'animate-spin' : ''}`} />
            {isAuditing ? 'Auditing Ledgers...' : 'Run Reconciliation Audit'}
          </button>
        </div>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Open Anomalies</p>
            <p className={`text-2xl font-black mt-1 ${openIssuesCount > 0 ? 'text-amber-600' : 'text-emerald-600'}`}>
              {openIssuesCount} Requires Review
            </p>
          </div>
          <ShieldAlert className={`w-8 h-8 ${openIssuesCount > 0 ? 'text-amber-500' : 'text-emerald-500'} opacity-80`} />
        </div>

        <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Resolved Audit Flags</p>
            <p className="text-2xl font-black text-slate-900 mt-1">
              {safeIssues.filter(i => i.status === 'RESOLVED').length}
            </p>
          </div>
          <CheckCircle2 className="w-8 h-8 text-emerald-500 opacity-80" />
        </div>

        <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Total Entities Scanned</p>
            <p className="text-2xl font-black text-slate-900 mt-1">
              {orders.length + paymentRecords.length + ledgerEntries.length}
            </p>
          </div>
          <FileSearch className="w-8 h-8 text-blue-500 opacity-80" />
        </div>
      </div>

      {/* Control Filter Bar */}
      <div className="bg-white rounded-3xl p-4 shadow-sm border border-slate-100 flex flex-wrap gap-3 items-center">
        <div className="text-xs font-bold text-slate-700">Filter By:</div>
        <select
          value={filterSeverity}
          onChange={(e) => setFilterSeverity(e.target.value)}
          className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:outline-none"
        >
          <option value="ALL">All Severities</option>
          <option value="HIGH">High Severity</option>
          <option value="MEDIUM">Medium Severity</option>
          <option value="LOW">Low Severity</option>
        </select>

        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:outline-none"
        >
          <option value="ALL">All Audit Statuses</option>
          <option value="OPEN">Open (Requires Review)</option>
          <option value="RESOLVED">Resolved</option>
        </select>
      </div>

      {/* Issues List */}
      <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
        {filteredIssues.length === 0 ? (
          <div className="py-16 text-center text-slate-400">
            <CheckCircle2 className="w-12 h-12 mx-auto mb-3 text-emerald-500 opacity-80" />
            <p className="font-bold text-base text-slate-800">Clean Reconciliation Audit</p>
            <p className="text-xs text-slate-400 mt-1">
              No discrepancies detected between customer invoices, ledger entries, and payment records.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {filteredIssues.map((issue) => {
              const isHigh = issue.severity === 'HIGH';
              const isOpen = issue.status === 'REQUIRES_REVIEW';
              return (
                <div key={issue.id} className="p-5 hover:bg-slate-50/70 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1 max-w-xl">
                    <div className="flex items-center gap-2">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wider ${
                        isHigh ? 'bg-rose-100 text-rose-800' : 'bg-amber-100 text-amber-800'
                      }`}>
                        {issue.severity} SEVERITY
                      </span>

                      <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-slate-100 text-slate-600">
                        {issue.issueType.replace(/_/g, ' ')}
                      </span>

                      {isOpen ? (
                        <span className="px-2 py-0.5 rounded text-[10px] font-black uppercase bg-amber-100 text-amber-900">
                          REQUIRES REVIEW
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-emerald-100 text-emerald-800">
                          RESOLVED
                        </span>
                      )}
                    </div>

                    <p className="font-bold text-sm text-slate-900">{issue.description}</p>

                    <div className="flex items-center gap-3 text-[11px] text-slate-500">
                      <span>Source Entity: <strong className="font-mono text-slate-700">{issue.entityId}</strong></span>
                      <span>•</span>
                      <span>Detected: {new Date(issue.detectedAt).toLocaleDateString()} {new Date(issue.detectedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                    </div>

                    {issue.resolutionNotes && (
                      <p className="text-xs text-emerald-700 bg-emerald-50 p-2 rounded-lg mt-2">
                        <strong>Auditor Notes:</strong> {issue.resolutionNotes}
                      </p>
                    )}
                  </div>

                  <div className="shrink-0">
                    {isOpen && (
                      <button
                        onClick={() => setSelectedIssue(issue)}
                        className="px-3.5 py-1.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl shadow transition-colors"
                      >
                        Investigate & Resolve
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Resolution Modal */}
      {selectedIssue && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4 animate-in fade-in zoom-in duration-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-black text-lg text-slate-900">Resolve Audit Anomaly</h3>
              <button onClick={() => setSelectedIssue(null)} className="text-slate-400 hover:text-slate-600 font-bold">✕</button>
            </div>

            <div className="bg-slate-50 p-3 rounded-xl text-xs space-y-1">
              <p><strong>Issue:</strong> {selectedIssue.issueType.replace(/_/g, ' ')}</p>
              <p><strong>Entity:</strong> {selectedIssue.entityId}</p>
              <p className="text-slate-600 mt-1">{selectedIssue.description}</p>
            </div>

            <form onSubmit={handleResolveSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Auditor Resolution Notes & Reconciliation Evidence <span className="text-rose-500">*</span>
                </label>
                <textarea
                  rows={3}
                  required
                  placeholder="e.g., Verified bank statement shows delayed EFT clearing; customer verified invoice reference manually matched..."
                  value={resolutionNotes}
                  onChange={(e) => setResolutionNotes(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setSelectedIssue(null)}
                  className="px-4 py-2 bg-slate-100 text-slate-600 text-xs font-bold rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow transition-colors"
                >
                  Mark as Resolved
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
