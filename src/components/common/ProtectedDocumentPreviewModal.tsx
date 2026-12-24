import React, { useEffect, useState } from 'react';
import {
  X, Download, ExternalLink, Loader2, ShieldAlert, FileText, Lock
} from 'lucide-react';
import { cloudStorageService } from '../../lib/storage/cloudStorageService';
import { isBusinessDocumentImage, isBusinessDocumentPdf } from '../../lib/adminVerificationStatus';

export interface ProtectedDocumentPreviewItem {
  name: string;
  label?: string;
  url?: string;
  fileId?: string;
  mimeType?: string;
  isPublicImage?: boolean;
}

interface Props {
  documentItem: ProtectedDocumentPreviewItem | null;
  onClose: () => void;
}

export const ProtectedDocumentPreviewModal: React.FC<Props> = ({ documentItem, onClose }) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [resolvedMime, setResolvedMime] = useState<string>('');
  const [actionBusy, setActionBusy] = useState<'open' | 'download' | null>(null);

  useEffect(() => {
    if (!documentItem) {
      setPreviewUrl(null);
      setError(null);
      setResolvedMime('');
      return;
    }

    let cancelled = false;
    let createdBlobUrl: string | null = null;

    const loadPreview = async () => {
      setLoading(true);
      setError(null);
      setPreviewUrl(null);
      setResolvedMime(documentItem.mimeType || '');

      const sourceUrl = documentItem.url || '';
      const sourceFileId = documentItem.fileId;

      if (!sourceUrl && !sourceFileId) {
        setError('No document file reference is attached to this record.');
        setLoading(false);
        return;
      }

      // Public branding images (store logo / banner) can be previewed directly if safe HTTPS/HTTP URL
      if (documentItem.isPublicImage && /^https?:\/\//i.test(sourceUrl) && !/\.r2\.cloudflarestorage\.com\//i.test(sourceUrl)) {
        setPreviewUrl(sourceUrl);
        setResolvedMime('image/jpeg');
        setLoading(false);
        return;
      }

      const res = await cloudStorageService.fetchProtectedFileBlob(sourceUrl || sourceFileId!, sourceFileId);
      if (cancelled) return;

      if (!res.success || !res.blob) {
        setError(res.error || 'Could not load protected document for preview.');
        setLoading(false);
        return;
      }

      createdBlobUrl = URL.createObjectURL(res.blob);
      setPreviewUrl(createdBlobUrl);
      setResolvedMime(res.mimeType || documentItem.mimeType || res.blob.type || 'application/octet-stream');
      setLoading(false);
    };

    loadPreview();

    return () => {
      cancelled = true;
      if (createdBlobUrl) {
        URL.revokeObjectURL(createdBlobUrl);
      }
    };
  }, [documentItem?.url, documentItem?.fileId, documentItem?.name, documentItem?.isPublicImage]);

  if (!documentItem) return null;

  const isPdf = isBusinessDocumentPdf(documentItem.name, resolvedMime);
  const isImage = !isPdf && (isBusinessDocumentImage(documentItem.name, resolvedMime) || Boolean(documentItem.isPublicImage));

  const handleOpenSecurely = async () => {
    const target = documentItem.fileId || documentItem.url;
    if (!target) return;
    setActionBusy('open');
    setError(null);
    const res = await cloudStorageService.openOrDownloadProtectedFile(
      documentItem.url || target,
      documentItem.name,
      false,
      documentItem.fileId
    );
    setActionBusy(null);
    if (!res.success) {
      setError(res.error || 'Could not open document in a new tab.');
    }
  };

  const handleDownload = async () => {
    const target = documentItem.fileId || documentItem.url;
    if (!target) return;
    setActionBusy('download');
    setError(null);
    const res = await cloudStorageService.openOrDownloadProtectedFile(
      documentItem.url || target,
      documentItem.name,
      true,
      documentItem.fileId
    );
    setActionBusy(null);
    if (!res.success) {
      setError(res.error || 'Could not download document.');
    }
  };

  return (
    <div className="fixed inset-0 z-[70] bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6">
      <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-4xl max-h-[92vh] flex flex-col overflow-hidden">
        {/* Top bar */}
        <div className="px-5 py-4 bg-slate-900 text-white flex items-center justify-between gap-4 shrink-0">
          <div className="min-w-0 flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center shrink-0">
              <FileText className="w-4 h-4 text-emerald-400" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h4 className="text-sm font-black truncate">{documentItem.label || 'Document Preview'}</h4>
                {!documentItem.isPublicImage && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-500/20 text-emerald-300 text-[9px] font-black uppercase tracking-wider shrink-0">
                    <Lock className="w-2.5 h-2.5" /> Protected
                  </span>
                )}
              </div>
              <p className="text-[11px] text-slate-400 truncate">{documentItem.name}</p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleOpenSecurely}
              disabled={actionBusy !== null}
              className="px-3 py-1.5 bg-white/10 hover:bg-white/20 text-white rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              {actionBusy === 'open' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <ExternalLink className="w-3.5 h-3.5" />}
              <span className="hidden sm:inline">Open Securely</span>
            </button>
            <button
              type="button"
              onClick={handleDownload}
              disabled={actionBusy !== null}
              className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-black inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              {actionBusy === 'download' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Download className="w-3.5 h-3.5" />}
              <span className="hidden sm:inline">Download</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-2 text-slate-300 hover:text-white hover:bg-white/10 rounded-xl cursor-pointer"
              aria-label="Close document preview"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Viewer body */}
        <div className="flex-1 bg-slate-100 overflow-auto flex items-center justify-center min-h-[360px] p-4">
          {loading ? (
            <div className="text-center space-y-2 py-12">
              <Loader2 className="w-8 h-8 animate-spin text-emerald-600 mx-auto" />
              <p className="text-xs font-bold text-slate-600">Loading document securely from Cloudflare R2...</p>
            </div>
          ) : error ? (
            <div className="max-w-md bg-white border border-rose-200 rounded-2xl p-6 text-center space-y-3 shadow-sm">
              <ShieldAlert className="w-9 h-9 text-rose-600 mx-auto" />
              <p className="text-sm font-black text-slate-900">Unable to preview document</p>
              <p className="text-xs text-rose-700 font-medium leading-relaxed">{error}</p>
              <div className="flex items-center justify-center gap-2 pt-2">
                <button
                  type="button"
                  onClick={handleOpenSecurely}
                  className="px-3.5 py-2 bg-slate-900 text-white rounded-xl text-xs font-bold cursor-pointer"
                >
                  Open Securely
                </button>
                <button
                  type="button"
                  onClick={handleDownload}
                  className="px-3.5 py-2 bg-emerald-600 text-white rounded-xl text-xs font-bold cursor-pointer"
                >
                  Download Original
                </button>
              </div>
            </div>
          ) : previewUrl && isPdf ? (
            <iframe
              src={previewUrl}
              title={documentItem.name}
              className="w-full h-[68vh] rounded-xl border border-slate-300 bg-white shadow-sm"
            />
          ) : previewUrl && isImage ? (
            <img
              src={previewUrl}
              alt={documentItem.name}
              className="max-w-full max-h-[68vh] object-contain rounded-xl shadow-md border border-slate-200 bg-white"
            />
          ) : previewUrl ? (
            <div className="max-w-sm bg-white rounded-2xl p-6 border border-slate-200 text-center space-y-3">
              <FileText className="w-10 h-10 text-slate-400 mx-auto" />
              <p className="text-xs font-bold text-slate-800">Inline preview is not available for this file format.</p>
              <p className="text-[11px] text-slate-500">{documentItem.name}</p>
              <button
                type="button"
                onClick={handleDownload}
                className="px-4 py-2 bg-emerald-600 text-white rounded-xl text-xs font-black cursor-pointer"
              >
                Download Original File
              </button>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
};
