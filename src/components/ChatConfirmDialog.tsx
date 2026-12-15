import React from 'react';
import { AlertTriangle, X } from 'lucide-react';

export interface PendingChatAction {
  title: string;
  description: string;
  preview?: string;
  confirmLabel: string;
  cancelLabel: string;
  destructive?: boolean;
  onConfirm: () => Promise<void>;
}

interface ChatConfirmDialogProps {
  action: PendingChatAction | null;
  busy: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export const ChatConfirmDialog: React.FC<ChatConfirmDialogProps> = ({
  action,
  busy,
  onCancel,
  onConfirm,
}) => {
  if (!action) return null;

  return (
    <div
      className="fixed inset-0 z-[70] bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="chat-confirm-title"
    >
      <div className="w-full max-w-md rounded-2xl bg-[#080B14] border border-white/15 shadow-2xl overflow-hidden">
        <div className="px-5 py-4 bg-[#101A35] border-b border-white/10 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <AlertTriangle
              className={`w-4 h-4 ${action.destructive ? 'text-rose-400' : 'text-[#1769FF]'}`}
              aria-hidden="true"
            />
            <h3 id="chat-confirm-title" className="font-display text-base font-bold text-white">
              {action.title}
            </h3>
          </div>
          <button
            type="button"
            onClick={onCancel}
            disabled={busy}
            aria-label={action.cancelLabel}
            className="w-8 h-8 rounded-lg hover:bg-white/10 flex items-center justify-center text-[#AAB2C5] hover:text-white disabled:opacity-50"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <p className="text-sm text-[#AAB2C5] leading-relaxed">{action.description}</p>
          {action.preview && (
            <div className="rounded-xl bg-[#101A35]/80 border border-white/10 p-3.5 text-xs text-white/90 whitespace-pre-wrap max-h-40 overflow-y-auto">
              {action.preview}
            </div>
          )}

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onCancel}
              disabled={busy}
              className="px-4 py-2 rounded-xl bg-[#101A35] border border-white/12 text-xs font-medium text-[#AAB2C5] hover:text-white disabled:opacity-50"
            >
              {action.cancelLabel}
            </button>
            <button
              type="button"
              onClick={onConfirm}
              disabled={busy}
              className={`px-4 py-2 rounded-xl text-xs font-semibold text-white transition-opacity disabled:opacity-60 ${
                action.destructive
                  ? 'bg-rose-600 hover:bg-rose-500'
                  : 'bg-gradient-to-r from-[#1769FF] to-[#7957FF] hover:opacity-95'
              }`}
            >
              {busy ? '...' : action.confirmLabel}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
