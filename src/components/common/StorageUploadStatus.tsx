import React from 'react';
import { Loader2, CheckCircle2, AlertCircle } from 'lucide-react';

interface StorageUploadStatusProps {
  uploading: boolean;
  progress: number;
  label?: string;
  error?: string | null;
  successMessage?: string | null;
}

export const StorageUploadStatus: React.FC<StorageUploadStatusProps> = ({
  uploading,
  progress,
  label = 'Uploading to Supabase Storage...',
  error,
  successMessage,
}) => {
  if (!uploading && !error && !successMessage) return null;

  return (
    <div className="space-y-1.5">
      {uploading && (
        <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-xl space-y-1.5">
          <div className="flex items-center justify-between text-[11px] font-bold text-slate-700">
            <span className="inline-flex items-center gap-1.5">
              <Loader2 className="w-3.5 h-3.5 animate-spin text-emerald-600" />
              {label}
            </span>
            <span className="text-emerald-700">{progress}%</span>
          </div>
          <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden">
            <div
              className="h-full bg-emerald-500 transition-all duration-200"
              style={{ width: `${Math.min(100, Math.max(5, progress))}%` }}
            />
          </div>
        </div>
      )}
      {error && (
        <div className="p-2.5 bg-rose-50 border border-rose-200 rounded-xl text-xs font-semibold text-rose-700 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}
      {!uploading && !error && successMessage && (
        <div className="p-2.5 bg-emerald-50 border border-emerald-200 rounded-xl text-xs font-semibold text-emerald-800 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
          <span>{successMessage}</span>
        </div>
      )}
    </div>
  );
};
