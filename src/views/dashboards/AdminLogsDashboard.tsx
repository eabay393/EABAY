import React, { useEffect, useState, useMemo } from 'react';
import { Shield, Search, Activity, UserCheck, AlertTriangle, Clock, RefreshCw, FileText, Download } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { AuditAction, AuditLog } from '../../types';
import { getAuthHeaders } from '../../lib/authHeaders';
import { motion, AnimatePresence } from 'motion/react';

export function AdminLogsDashboard() {
  const { auditLogs = [] } = useAppStore();
  const [serverLogs, setServerLogs] = useState<AuditLog[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedAction, setSelectedAction] = useState<AuditAction | 'ALL'>('ALL');

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const headers = await getAuthHeaders();
        const res = await fetch('/api/admin/audit-logs?limit=200', { headers });
        if (res.ok && active) {
          const data = await res.json();
          if (Array.isArray(data?.logs)) {
            setServerLogs(data.logs);
          }
        }
      } catch {
        // Keep local logs if offline
      }
    })();
    return () => {
      active = false;
    };
  }, []);
  
  const safeLogs = useMemo(() => {
    const map = new Map<string, any>();
    for (const l of auditLogs || []) {
      if (l?.id) map.set(l.id, l);
    }
    for (const l of serverLogs || []) {
      if (l?.id) map.set(l.id, l);
    }
    return Array.from(map.values()).sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));
  }, [auditLogs, serverLogs]);

  const filteredLogs = useMemo(() => {
    return safeLogs.filter(log => {
      if (!log) return false;
      const details = log.details || '';
      const entityId = log.entityId || '';
      const performedByName = log.performedByName || '';
      const term = (searchTerm || '').toLowerCase();

      const matchesSearch = details.toLowerCase().includes(term) ||
                            entityId.toLowerCase().includes(term) ||
                            performedByName.toLowerCase().includes(term);
      
      const matchesAction = selectedAction === 'ALL' || log.action === selectedAction;
      
      return matchesSearch && matchesAction;
    });
  }, [safeLogs, searchTerm, selectedAction]);

  const getActionIcon = (action: AuditAction) => {
    switch (action) {
      case 'UPDATE_STATUS': return <Activity className="w-5 h-5 text-blue-500" />;
      case 'APPROVE_RIDER': return <UserCheck className="w-5 h-5 text-emerald-500" />;
      case 'REASSIGN_DELIVERY': return <RefreshCw className="w-5 h-5 text-amber-500" />;
      case 'SYSTEM_ALERT': return <AlertTriangle className="w-5 h-5 text-rose-500" />;
      default: return <FileText className="w-5 h-5 text-slate-500" />;
    }
  };

  const getActionBadgeClass = (action: AuditAction) => {
    switch (action) {
      case 'UPDATE_STATUS': return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'APPROVE_RIDER': return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'REASSIGN_DELIVERY': return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'SYSTEM_ALERT': return 'bg-rose-50 text-rose-700 border-rose-200';
      default: return 'bg-slate-50 text-slate-700 border-slate-200';
    }
  };

  const handleExportCSV = () => {
    if (filteredLogs.length === 0) return;

    const headers = ['ID', 'Action', 'Entity Type', 'Entity ID', 'Details', 'User', 'User ID', 'Date', 'Time'];
    
    const csvContent = [
      headers.join(','),
      ...filteredLogs.map(log => {
        const date = new Date(log.timestamp);
        const dateStr = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' }).format(date);
        const timeStr = new Intl.DateTimeFormat('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false }).format(date);
        
        return [
          log.id,
          log.action,
          log.entityType,
          log.entityId,
          `"${(log.details || '').replace(/"/g, '""')}"`,
          `"${(log.performedByName || '').replace(/"/g, '""')}"`,
          log.performedBy,
          `"${dateStr}"`,
          `"${timeStr}"`
        ].join(',');
      })
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `eabay_audit_logs_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="max-w-6xl mx-auto p-4 md:p-6 lg:p-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 bg-[#0F172A] rounded-xl flex items-center justify-center shadow-lg">
              <Shield className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-3xl font-black text-slate-900 font-display tracking-tight">Security & Audit Logs</h1>
          </div>
          <p className="text-slate-500 font-medium">Track platform activities, sensitive actions, and integrity logs.</p>
        </div>
        
        <div className="flex items-center gap-3 bg-white p-2 rounded-2xl shadow-sm border border-slate-200/60">
          <div className="px-4 py-2 bg-slate-50 rounded-xl">
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Total Logs</p>
            <p className="text-lg font-black text-[#0F172A]">{safeLogs.length}</p>
          </div>
          
          <button 
            onClick={handleExportCSV}
            disabled={filteredLogs.length === 0}
            className="flex items-center gap-2 px-4 py-3 bg-[#0F172A] hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-xl font-bold transition-all"
          >
            <Download className="w-4 h-4" />
            <span className="hidden sm:inline">Export CSV</span>
          </button>
        </div>
      </div>

      <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200/60 mb-6">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <input
              type="text"
              placeholder="Search by ID, user, or details..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:bg-white focus:ring-2 focus:ring-[#0F172A]/10 focus:border-[#0F172A] outline-none transition-all font-medium text-slate-900 placeholder:text-slate-400"
            />
          </div>
          
          <select
            value={selectedAction}
            onChange={(e) => setSelectedAction(e.target.value as any)}
            className="px-6 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:bg-white focus:ring-2 focus:ring-[#0F172A]/10 focus:border-[#0F172A] outline-none transition-all font-bold text-slate-700"
          >
            <option value="ALL">All Actions</option>
            <option value="UPDATE_STATUS">Status Updates</option>
            <option value="APPROVE_RIDER">Rider Approvals</option>
            <option value="REASSIGN_DELIVERY">Delivery Reassignments</option>
            <option value="SYSTEM_ALERT">System Alerts</option>
          </select>
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-slate-200/60 shadow-sm overflow-hidden">
        {filteredLogs.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200">
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Action</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Entity</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Details</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">User</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                <AnimatePresence initial={false}>
                  {filteredLogs.map((log, index) => (
                    <motion.tr 
                      key={log.id}
                      initial={{ opacity: 0, y: -20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      transition={{ duration: 0.3, delay: Math.min(index * 0.05, 0.5) }}
                      className="hover:bg-slate-50/50 transition-colors bg-white"
                    >
                      <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-slate-50 border border-slate-100 flex items-center justify-center">
                          {getActionIcon(log.action)}
                        </div>
                        <span className={`px-3 py-1 text-xs font-bold rounded-lg border ${getActionBadgeClass(log.action)}`}>
                          {log.action.replace('_', ' ')}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-sm font-bold text-slate-900">{log.entityType}</p>
                      <p className="text-xs font-medium text-slate-500 font-mono">{log.entityId}</p>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-sm font-medium text-slate-700 max-w-md">{log.details}</p>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-sm font-bold text-slate-900">{log.performedByName}</p>
                      <p className="text-xs font-medium text-slate-500 font-mono">{log.performedBy}</p>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-col gap-1">
                        <div className="flex items-center gap-1.5 text-sm font-bold text-slate-700">
                          <Clock className="w-3.5 h-3.5 text-slate-400" />
                          {new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' }).format(new Date(log.timestamp))}
                        </div>
                        <p className="text-xs font-medium text-slate-500">
                          {new Intl.DateTimeFormat('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false }).format(new Date(log.timestamp))}
                        </p>
                      </div>
                    </td>
                    </motion.tr>
                  ))}
                </AnimatePresence>
              </tbody>
            </table>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center p-12 text-center">
            <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mb-4">
              <Shield className="w-10 h-10 text-slate-300" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 mb-1">No Audit Logs Found</h3>
            <p className="text-sm font-medium text-slate-500 max-w-sm mx-auto">
              {searchTerm || selectedAction !== 'ALL' 
                ? "We couldn't find any logs matching your search and filter criteria." 
                : "The system audit log is currently empty."}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
