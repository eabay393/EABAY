import React, { useEffect, useState } from 'react';
import {
  Database, RefreshCw, ShieldCheck, Lock, Globe, Trash2, Play,
  CheckCircle2, AlertTriangle, Copy, Check, HardDrive, Sparkles
} from 'lucide-react';
import {
  cloudStorageService,
  type StorageConfigResponse,
  type StorageFileListItem,
  type StorageUsageSummary,
} from '../../lib/storage/cloudStorageService';
import { ProtectedFilePreview } from '../common/ProtectedFilePreview';
import { useAppStore } from '../../store/useAppStore';
import { firebaseProjectId } from '../../lib/firebase';

// Minimal valid 1x1 PNG test asset (non-sensitive) for live round-trip connection test
const TEST_PNG_BASE64 =
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=';

function base64ToBlob(base64: string, mime: string): Blob {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return new Blob([bytes], { type: mime });
}

export const AdminStoragePanel: React.FC = () => {
  const { products = [], shops = [], restaurants = [], orders = [], user } = useAppStore();

  const [config, setConfig] = useState<StorageConfigResponse | null>(null);
  const [files, setFiles] = useState<StorageFileListItem[]>([]);
  const [usage, setUsage] = useState<StorageUsageSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [probeRunning, setProbeRunning] = useState(false);
  const [probeResult, setProbeResult] = useState<{ ok: boolean; message: string } | null>(null);
  const [cleanupRunning, setCleanupRunning] = useState(false);
  const [cleanupResult, setCleanupResult] = useState<string | null>(null);
  const [copiedSteps, setCopiedSteps] = useState(false);

  const loadAll = async (forceRefresh = false) => {
    setLoading(true);
    setError(null);
    try {
      const [cfg, listRes] = await Promise.all([
        cloudStorageService.getStorageConfig(forceRefresh),
        cloudStorageService.listUserFiles({ includeAllAdmin: true }),
      ]);
      setConfig(cfg);
      if (listRes.error) {
        setError(listRes.error);
      } else {
        setFiles(listRes.files || []);
        setUsage(listRes.usage || null);
      }
    } catch (err: any) {
      setError(err?.message || 'Unable to load Supabase Storage telemetry.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll(true);
  }, []);

  const handleRunLiveProbe = async () => {
    setProbeRunning(true);
    setProbeResult(null);
    try {
      const testBlob = base64ToBlob(TEST_PNG_BASE64, 'image/png');
      const uploadRes = await cloudStorageService.uploadFile(
        testBlob,
        'eabay-live-probe.png',
        'application-media',
        { entityId: 'admin_probe', entityType: 'live_verification', compress: false, deduplicate: false }
      );
      if (!uploadRes.success || !uploadRes.fileId) {
        setProbeResult({
          ok: false,
          message: uploadRes.error || 'Upload test failed.',
        });
        setProbeRunning(false);
        return;
      }

      const delRes = await cloudStorageService.deleteFile(uploadRes.fileId);
      if (!delRes.success) {
        setProbeResult({
          ok: false,
          message: `Uploaded test object (${uploadRes.fileId}) but cleanup failed: ${delRes.error}`,
        });
        setProbeRunning(false);
        return;
      }

      setProbeResult({
        ok: true,
        message: `Live Supabase Storage round-trip passed: uploaded ${uploadRes.objectPath}, verified reference, and deleted cleanly.`,
      });
      await loadAll(true);
    } catch (err: any) {
      setProbeResult({
        ok: false,
        message: err?.message || 'Unexpected error during live storage test.',
      });
    } finally {
      setProbeRunning(false);
    }
  };

  const handleCleanupUnused = async () => {
    setCleanupRunning(true);
    setCleanupResult(null);
    const referencedUrls = new Set<string>();
    if (user?.photoURL) referencedUrls.add(user.photoURL);
    for (const p of products) {
      for (const img of p.images || []) referencedUrls.add(img);
    }
    for (const s of shops) {
      if (s.logoUrl) referencedUrls.add(s.logoUrl);
      if (s.coverUrl) referencedUrls.add(s.coverUrl);
    }
    for (const r of restaurants) {
      if (r.logoUrl) referencedUrls.add(r.logoUrl);
      if (r.coverUrl) referencedUrls.add(r.coverUrl);
    }
    for (const o of orders) {
      if ((o as any).paymentProofUrl) referencedUrls.add((o as any).paymentProofUrl);
      if ((o as any).deliveryProofUrl) referencedUrls.add((o as any).deliveryProofUrl);
    }

    const res = await cloudStorageService.cleanupUnusedFiles({
      referencedUrlsOrPaths: Array.from(referencedUrls),
      olderThanHours: 1,
    });
    setCleanupRunning(false);
    if (!res.success) {
      setCleanupResult(res.error || 'Cleanup failed.');
    } else {
      setCleanupResult(
        `Scanned ${res.scanned} active object(s); removed ${res.deletedCount} unused file(s), freeing ${(res.freedBytes / 1024).toFixed(1)} KB.`
      );
      await loadAll(false);
    }
  };

  const handleDeleteFile = async (fileId: string) => {
    const res = await cloudStorageService.deleteFile(fileId);
    if (res.success) {
      setFiles(prev => prev.filter(f => f.fileId !== fileId));
    } else {
      setError(res.error || 'Unable to delete file.');
    }
  };

  const handleCopyInstructions = () => {
    const projectLabel = firebaseProjectId || 'gen-lang-client-0422452231';
    const text = `Supabase Setup Checklist for EABAY:\n1. Open Supabase Dashboard -> Authentication -> Third-Party Auth -> Add Provider -> Firebase (Project ID: ${projectLabel})\n2. Open SQL Editor and run the file: supabase/storage_setup.sql\n3. Refresh EABAY Admin -> Supabase Storage.`;
    navigator.clipboard?.writeText(text);
    setCopiedSteps(true);
    setTimeout(() => setCopiedSteps(false), 2000);
  };

  const usedMb = usage ? (usage.usedBytes / (1024 * 1024)).toFixed(2) : '0.00';
  const quotaMb = usage ? Math.round(usage.quotaBytes / (1024 * 1024)) : config?.userQuotaMb || 100;
  const usagePercent = usage && usage.quotaBytes > 0 ? Math.min(100, Math.round((usage.usedBytes / usage.quotaBytes) * 100)) : 0;

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header Card */}
      <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-black uppercase bg-emerald-100 text-emerald-800">
              Sole Provider • Supabase Free Plan
            </span>
            <span className="text-xs font-mono text-slate-500">
              {config?.supabaseUrl || 'https://wnqphtuojbiiftxnpnnp.supabase.co'}
            </span>
          </div>
          <h2 className="text-2xl font-black text-slate-900 font-display flex items-center gap-2">
            <Database className="w-6 h-6 text-emerald-600" />
            Centralized Supabase Storage Console
          </h2>
          <p className="text-xs text-slate-500 font-medium">
            Manages all 9 public and private storage buckets, Firebase JWT Row Level Security, image compression, deduplication, and quota cleanup.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => loadAll(true)}
            disabled={loading}
            className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-black flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh Status
          </button>
          <button
            type="button"
            onClick={handleCleanupUnused}
            disabled={cleanupRunning}
            className="px-3.5 py-2 bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 rounded-xl text-xs font-black flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            {cleanupRunning ? 'Cleaning...' : 'Clean Unused Files'}
          </button>
          <button
            type="button"
            onClick={handleRunLiveProbe}
            disabled={probeRunning}
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-black flex items-center gap-1.5 shadow-sm transition-colors cursor-pointer"
          >
            <Play className="w-3.5 h-3.5" />
            {probeRunning ? 'Testing...' : 'Run Live Storage Test'}
          </button>
        </div>
      </div>

      {/* Live Probe or Cleanup Result */}
      {probeResult && (
        <div
          className={`p-4 rounded-2xl border text-xs font-bold flex items-start gap-2.5 ${
            probeResult.ok
              ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
              : 'bg-rose-50 border-rose-200 text-rose-800'
          }`}
        >
          {probeResult.ok ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
          ) : (
            <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
          )}
          <span>{probeResult.message}</span>
        </div>
      )}

      {cleanupResult && (
        <div className="p-4 rounded-2xl border bg-slate-50 border-slate-200 text-slate-800 text-xs font-bold">
          {cleanupResult}
        </div>
      )}

      {/* Setup SQL / Firebase Third-Party Auth Action Banner */}
      {config?.sqlSetupRequired && (
        <div className="bg-amber-50 border border-amber-200 rounded-3xl p-5 space-y-3">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex items-start gap-2.5">
              <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <h3 className="text-sm font-black text-amber-950">Supabase SQL & Firebase Auth Setup Required</h3>
                <p className="text-xs text-amber-900 mt-1">
                  {config.blocker || 'Buckets cannot be created automatically with a publishable key.'}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleCopyInstructions}
              className="px-3 py-1.5 bg-white border border-amber-300 rounded-xl text-xs font-black text-amber-900 hover:bg-amber-100 flex items-center gap-1.5 cursor-pointer"
            >
              {copiedSteps ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              {copiedSteps ? 'Copied Checklist' : 'Copy Setup Checklist'}
            </button>
          </div>
          <ol className="list-decimal list-inside text-xs text-amber-950 space-y-1 font-medium">
            <li>Open Supabase Dashboard → Authentication → Third-Party Auth → Add Firebase (`{firebaseProjectId || 'gen-lang-client-0422452231'}`).</li>
            <li>Open Supabase Dashboard → SQL Editor, paste `supabase/storage_setup.sql` from this project, and execute it.</li>
            <li>Click <strong>Refresh Status</strong> above to verify all 9 buckets are live.</li>
          </ol>
        </div>
      )}

      {/* Free Plan Quota & Buckets Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-black text-slate-900 flex items-center gap-2">
              <HardDrive className="w-4 h-4 text-emerald-600" />
              Free-Plan Quota Usage
            </h3>
            <span className="text-xs font-black text-emerald-700">{usagePercent}%</span>
          </div>
          <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
            <div className="h-full bg-emerald-500 transition-all" style={{ width: `${usagePercent}%` }} />
          </div>
          <div className="flex justify-between text-xs font-semibold text-slate-600">
            <span>{usedMb} MB used</span>
            <span>{quotaMb} MB per-user cap</span>
          </div>
          <div className="pt-3 border-t border-slate-100 space-y-1.5 text-xs text-slate-600">
            <p className="flex justify-between">
              <span>Connection Status:</span>
              <strong className={config?.connected ? 'text-emerald-700' : 'text-rose-600'}>
                {config?.connected ? 'Reachable' : 'Offline'}
              </strong>
            </p>
            <p className="flex justify-between">
              <span>Auth Integration:</span>
              <strong className="text-slate-900">{config?.authMode || 'firebase_third_party_jwt'}</strong>
            </p>
            <p className="flex justify-between">
              <span>Tracked Active Objects:</span>
              <strong className="text-slate-900">{files.length}</strong>
            </p>
          </div>
        </div>

        <div className="lg:col-span-2 bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-3">
          <h3 className="text-sm font-black text-slate-900 flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            9 Centralized Storage Buckets
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
            {(config?.buckets || []).map((b) => (
              <div key={b.id} className="p-3 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
                <div className="flex items-center justify-between gap-1">
                  <span className="text-xs font-black text-slate-900 truncate">{b.id}</span>
                  {b.public ? (
                    <span title="Public Catalog Bucket">
                      <Globe className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                    </span>
                  ) : (
                    <span title="Private Signed-URL Bucket">
                      <Lock className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                    </span>
                  )}
                </div>
                <div className="flex items-center justify-between text-[11px] font-bold">
                  <span className={b.public ? 'text-blue-700' : 'text-amber-800'}>
                    {b.public ? 'Public' : 'Private'} • {b.maxSizeMb}MB
                  </span>
                  <span className={b.ready ? 'text-emerald-700' : 'text-slate-500'}>
                    {b.ready ? 'Ready' : 'Pending SQL'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Stored Files Inventory */}
      <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-black text-slate-900">Recent Uploaded Files ({files.length})</h3>
            <p className="text-xs text-slate-500">All private files resolve exclusively via expiring signed URLs.</p>
          </div>
        </div>

        {error && (
          <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs font-bold text-rose-700">
            {error}
          </div>
        )}

        {files.length === 0 ? (
          <div className="text-center py-10 text-xs font-bold text-slate-400 border-2 border-dashed border-slate-200 rounded-2xl">
            No active files indexed yet.
          </div>
        ) : (
          <div className="space-y-2.5">
            {files.slice(0, 50).map((f) => (
              <div key={f.fileId} className="p-3 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-black text-slate-900 truncate">{f.filename}</span>
                    <span className="px-2 py-0.5 rounded-lg bg-slate-200 text-slate-700 text-[10px] font-black">
                      {f.bucket}
                    </span>
                    <span className="text-[11px] font-bold text-slate-500">
                      {(f.sizeBytes / 1024).toFixed(1)} KB • {f.mimeType}
                    </span>
                  </div>
                  <p className="text-[10px] font-mono text-slate-400 truncate mt-0.5">{f.objectPath}</p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <ProtectedFilePreview fileUrl={f.url} filename={f.filename} compact />
                  <button
                    type="button"
                    onClick={() => handleDeleteFile(f.fileId)}
                    className="p-2 text-rose-600 hover:bg-rose-50 rounded-xl transition-colors cursor-pointer"
                    title="Delete from Supabase Storage"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
