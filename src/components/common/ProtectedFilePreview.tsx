import React, { useEffect, useState } from 'react';
import { FileText, Download, ExternalLink, AlertCircle, Lock } from 'lucide-react';
import { getFirebaseIdToken } from '../../lib/authHeaders';
import { cloudStorageService, isProtectedStorageUrl } from '../../lib/storage/cloudStorageService';

interface ProtectedFilePreviewProps {
  fileUrl: string;
  alt?: string;
  filename?: string;
  label?: string;
  compact?: boolean;
  className?: string;
}

export const ProtectedFilePreview: React.FC<ProtectedFilePreviewProps> = ({
  fileUrl,
  alt = 'Uploaded Document',
  filename,
  label,
  compact = false,
  className = 'max-h-48 mx-auto rounded-lg object-contain',
}) => {
  const protectedUrl = isProtectedStorageUrl(fileUrl);
  const [resolvedUrl, setResolvedUrl] = useState<string | null>(protectedUrl ? null : fileUrl);
  const [isSignedUrl, setIsSignedUrl] = useState(false);
  const [contentType, setContentType] = useState<string>('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!fileUrl) return;
    if (!isProtectedStorageUrl(fileUrl)) {
      setResolvedUrl(fileUrl);
      setIsSignedUrl(false);
      setError(null);
      return;
    }

    let cancelled = false;
    let objectUrlToRevoke: string | null = null;

    (async () => {
      try {
        // Prefer expiring Supabase signed URL for private documents
        const signed = await cloudStorageService.getSignedUrl(fileUrl, 300);
        if (signed.success && signed.signedUrl && !cancelled) {
          setResolvedUrl(signed.signedUrl);
          setIsSignedUrl(true);
          setError(null);
          return;
        }

        // Fallback to authenticated server stream
        const token = await getFirebaseIdToken();
        const headers: Record<string, string> = {};
        if (token) headers.Authorization = `Bearer ${token}`;

        const res = await fetch(fileUrl, { headers });
        if (!res.ok) {
          const data = await res.json().catch(() => ({}));
          if (!cancelled) {
            setError(
              data?.error ||
                signed.error ||
                `Unable to load protected document (HTTP ${res.status}).`
            );
          }
          return;
        }
        const mime = res.headers.get('content-type') || '';
        const blob = await res.blob();
        const objUrl = URL.createObjectURL(blob);
        objectUrlToRevoke = objUrl;
        if (!cancelled) {
          setContentType(mime);
          setResolvedUrl(objUrl);
          setIsSignedUrl(false);
          setError(null);
        }
      } catch (err: any) {
        if (!cancelled) {
          setError(err?.message || 'Unable to load protected document.');
        }
      }
    })();

    return () => {
      cancelled = true;
      if (objectUrlToRevoke) {
        URL.revokeObjectURL(objectUrlToRevoke);
      }
    };
  }, [fileUrl]);

  if (error) {
    return (
      <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700 flex items-center justify-center gap-2">
        <AlertCircle className="w-4 h-4 shrink-0" />
        <span>{error}</span>
      </div>
    );
  }

  const isPdf = contentType.includes('pdf') || (filename || fileUrl).toLowerCase().endsWith('.pdf');

  if (!resolvedUrl) {
    return (
      <div className="p-4 text-xs text-slate-400 font-medium text-center">
        Generating secure signed preview...
      </div>
    );
  }

  if (compact) {
    return (
      <div className="flex flex-wrap items-center justify-between gap-2 p-2.5 bg-white rounded-xl border border-slate-200">
        <div className="flex items-center gap-2 min-w-0">
          {isPdf ? (
            <FileText className="w-4 h-4 text-emerald-600 shrink-0" />
          ) : (
            <img src={resolvedUrl} alt={alt} className="w-8 h-8 rounded-lg object-cover border border-slate-200 shrink-0" referrerPolicy="no-referrer" />
          )}
          <div className="min-w-0 text-left">
            <span className="text-xs font-bold text-slate-800 block truncate max-w-[180px]">
              {label || filename || 'Protected Document'}
            </span>
            {isSignedUrl && (
              <span className="text-[10px] font-semibold text-emerald-700 inline-flex items-center gap-1">
                <Lock className="w-2.5 h-2.5" /> Signed URL (5m)
              </span>
            )}
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => cloudStorageService.openOrDownloadProtectedFile(fileUrl, filename, false)}
            className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
          >
            <ExternalLink className="w-3 h-3" /> Open
          </button>
          <button
            type="button"
            onClick={() => cloudStorageService.openOrDownloadProtectedFile(fileUrl, filename, true)}
            className="px-2.5 py-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 rounded-lg text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
          >
            <Download className="w-3 h-3" /> Download
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-2 text-center">
      {isPdf ? (
        <div className="p-4 bg-white rounded-xl border border-slate-200 flex flex-col items-center gap-2">
          <FileText className="w-10 h-10 text-emerald-600" />
          <span className="text-xs font-bold text-slate-800">{filename || 'Private PDF Document'}</span>
        </div>
      ) : (
        <img src={resolvedUrl} alt={alt} className={className} referrerPolicy="no-referrer" />
      )}
      {isSignedUrl && (
        <p className="text-[10px] font-semibold text-emerald-700 inline-flex items-center gap-1 justify-center">
          <Lock className="w-3 h-3" /> Protected Supabase Signed URL (expires in 5m)
        </p>
      )}
      <div className="flex items-center justify-center gap-2">
        <button
          type="button"
          onClick={() => cloudStorageService.openOrDownloadProtectedFile(fileUrl, filename, false)}
          className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
        >
          <ExternalLink className="w-3 h-3" /> Open
        </button>
        <button
          type="button"
          onClick={() => cloudStorageService.openOrDownloadProtectedFile(fileUrl, filename, true)}
          className="px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 rounded-lg text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
        >
          <Download className="w-3 h-3" /> Download
        </button>
      </div>
    </div>
  );
};
