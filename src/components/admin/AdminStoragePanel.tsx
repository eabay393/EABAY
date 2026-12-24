import React, { useEffect, useState } from 'react';
import {
  Database, RefreshCw, ShieldCheck, Lock, Globe, Trash2, Play,
  CheckCircle2, AlertTriangle, HardDrive, Sparkles
} from 'lucide-react';
import {
  cloudStorageService,
  type StorageConfigResponse,
  type StorageFileListItem,
  type StorageUsageSummary,
} from '../../lib/storage/cloudStorageService';
import { ProtectedFilePreview } from '../common/ProtectedFilePreview';
import { useAppStore } from '../../store/useAppStore';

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
      setError(err?.message || 'Unable to load storage status.');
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
        'eabay-storage-test.png',
        'application-media',
        { entityId: 'admin_probe', entityType: 'live_verification', deduplicate: false }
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
          message: `Uploaded test file (${uploadRes.fileId}) but cleanup failed: ${delRes.error}`,
        });
        setProbeRunning(false);
        return;
      }

      setProbeResult({
        ok: true,
        message: `Storage test passed (${uploadRes.provider === 'CLOUDFLARE_R2' ? 'Cloudflare R2' : 'Local Dev Fallback'}): uploaded test image and deleted it cleanly.`,
      });
      await loadAll(true);
    } catch (err: any) {
      setProbeResult({
        ok: false,
        message: err?.message || 'Unexpected error during storage test.',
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
        `Removed ${res.deletedCount} unused file(s), freeing ${(res.freedBytes / 1024).toFixed(1)} KB.`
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

  const usedMb = usage ? (usage.usedBytes / (1024 * 1024)).toFixed(2) : '0.00';
  const quotaMb = usage ? Math.round(usage.quotaBytes / (1024 * 1024)) : config?.userQuotaMb || 250;
  const usagePercent = usage && usage.quotaBytes > 0 ? Math.min(100, Math.round((usage.usedBytes / usage.quotaBytes) * 100)) : 0;

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 flex-wrap">
            <span
              className={`px-2.5 py-0.5 rounded-full text-[11px] font-black uppercase ${
                config?.activeStorageMode === 'r2'
                  ? 'bg-emerald-100 text-emerald-800'
                  : config?.activeStorageMode === 'local-dev'
                    ? 'bg-amber-100 text-amber-800'
                    : 'bg-rose-100 text-rose-800'
              }`}
            >
              {config?.activeStorageMode === 'r2'
                ? 'Cloudflare R2 Connected'
                : config?.activeStorageMode === 'local-dev'
                  ? 'Local Dev Fallback'
                  : 'Cloudflare R2 Not Configured'}
            </span>
          </div>
          <h2 className="text-2xl font-black text-slate-900 font-display flex items-center gap-2">
            <Database className="w-6 h-6 text-emerald-600" />
            File Storage Manager
          </h2>
          <p className="text-xs text-slate-500 font-medium">
            {config?.activeStorageMode === 'r2'
              ? 'Uploaded images, documents, and payment receipts are stored in Cloudflare R2. Private files use short-lived presigned URLs.'
              : config?.blocker || 'Configure Cloudflare R2 credentials on the server to store uploaded files.'}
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
            Refresh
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
            {probeRunning ? 'Testing...' : 'Test Upload'}
          </button>
        </div>
      </div>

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

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-black text-slate-900 flex items-center gap-2">
              <HardDrive className="w-4 h-4 text-emerald-600" />
              Storage Usage
            </h3>
            <span className="text-xs font-black text-emerald-700">{usagePercent}%</span>
          </div>
          <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
            <div className="h-full bg-emerald-500 transition-all" style={{ width: `${usagePercent}%` }} />
          </div>
          <div className="flex justify-between text-xs font-semibold text-slate-600">
            <span>{usedMb} MB used</span>
            <span>{quotaMb} MB limit</span>
          </div>
          <div className="pt-3 border-t border-slate-100 space-y-1.5 text-xs text-slate-600">
            <p className="flex justify-between">
              <span>Status:</span>
              <strong className={config?.connected ? 'text-emerald-700' : 'text-rose-600'}>
                {config?.connected ? 'Ready' : 'Missing R2 Keys'}
              </strong>
            </p>
            <p className="flex justify-between">
              <span>Mode:</span>
              <strong className="text-slate-900">
                {config?.activeStorageMode === 'r2'
                  ? 'Cloudflare R2'
                  : config?.activeStorageMode === 'local-dev'
                    ? 'Local Dev Disk'
                    : 'Unconfigured'}
              </strong>
            </p>
            <p className="flex justify-between">
              <span>Active Files:</span>
              <strong className="text-slate-900">{files.length}</strong>
            </p>
          </div>
        </div>

        <div className="lg:col-span-2 bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-3">
          <h3 className="text-sm font-black text-slate-900 flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            Storage Folders
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
            {(config?.buckets || []).map((b) => (
              <div key={b.id} className="p-3 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
                <div className="flex items-center justify-between gap-1">
                  <span className="text-xs font-black text-slate-900 truncate">{b.id}</span>
                  {b.public ? (
                    <span title="Public Folder">
                      <Globe className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                    </span>
                  ) : (
                    <span title="Private Folder">
                      <Lock className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                    </span>
                  )}
                </div>
                <div className="flex items-center justify-between text-[11px] font-bold">
                  <span className={b.public ? 'text-blue-700' : 'text-amber-800'}>
                    {b.public ? 'Public' : 'Private'} • {b.maxSizeMb}MB
                  </span>
                  <span className="text-emerald-700">Ready</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-black text-slate-900">Recent Uploaded Files ({files.length})</h3>
            <p className="text-xs text-slate-500">Private files use short-lived signed links.</p>
          </div>
        </div>

        {error && (
          <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs font-bold text-rose-700">
            {error}
          </div>
        )}

        {files.length === 0 ? (
          <div className="text-center py-10 text-xs font-bold text-slate-400 border-2 border-dashed border-slate-200 rounded-2xl">
            No files uploaded yet.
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
                    title="Delete file"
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
