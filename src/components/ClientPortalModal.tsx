import React, { useEffect, useState } from 'react';
import { X, User as UserIcon, LogOut, ShieldCheck } from 'lucide-react';
import type { User } from 'firebase/auth';
import { collection, getDocs, limit, query, where } from 'firebase/firestore';
import { db, googleSignIn, handleFirestoreError, logout, OperationType } from '../firebase';
import type { Order, SupportTicket } from '../types';
import type { TranslationBundle } from '../i18n/translations';

interface ClientPortalModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: User | null;
  isAdmin: boolean;
  t: TranslationBundle;
  onOpenAdmin: () => void;
}

export const ClientPortalModal: React.FC<ClientPortalModalProps> = ({
  isOpen,
  onClose,
  user,
  isAdmin,
  t,
  onOpenAdmin,
}) => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isOpen || !user || !user.emailVerified) return;
    let active = true;

    const loadUserRecords = async () => {
      setLoading(true);
      try {
        const ordersSnap = await getDocs(
          query(collection(db, 'orders'), where('userId', '==', user.uid), limit(20)),
        );
        if (active) {
          setOrders(
            ordersSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Order, 'id'>) })),
          );
        }

        const ticketsSnap = await getDocs(
          query(collection(db, 'support_tickets'), where('userId', '==', user.uid), limit(20)),
        );
        if (active) {
          setTickets(
            ticketsSnap.docs.map((d) => ({
              id: d.id,
              ...(d.data() as Omit<SupportTicket, 'id'>),
            })),
          );
        }
      } catch (err) {
        try {
          handleFirestoreError(err, OperationType.LIST, 'orders');
        } catch {
          // Handled safely in UI
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    loadUserRecords();
    return () => {
      active = false;
    };
  }, [isOpen, user]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-2xl rounded-2xl bg-[#080B14] border border-white/15 shadow-2xl overflow-hidden">
        <div className="px-6 py-4 bg-[#101A35] border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <UserIcon className="w-4 h-4 text-[#1769FF]" />
            <h2 className="font-display text-lg font-bold text-white">{t.clientPortal.title}</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-lg hover:bg-white/10 flex items-center justify-center text-[#AAB2C5] hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 sm:p-8 max-h-[80vh] overflow-y-auto space-y-6">
          {!user ? (
            <div className="text-center py-6">
              <p className="text-sm text-[#AAB2C5] mb-6 max-w-md mx-auto">
                {t.clientPortal.subtitle}
              </p>
              <button
                type="button"
                onClick={() => void googleSignIn().catch(() => {})}
                className="gsi-material-button"
                aria-label={t.clientPortal.signInGoogle}
              >
                <div className="gsi-material-button-state" />
                <div className="gsi-material-button-content-wrapper">
                  <div className="gsi-material-button-icon">
                    <svg
                      version="1.1"
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 48 48"
                      style={{ display: 'block' }}
                    >
                      <path
                        fill="#EA4335"
                        d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
                      />
                      <path
                        fill="#4285F4"
                        d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
                      />
                      <path
                        fill="#FBBC05"
                        d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
                      />
                      <path
                        fill="#34A853"
                        d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
                      />
                      <path fill="none" d="M0 0h48v48H0z" />
                    </svg>
                  </div>
                  <span className="gsi-material-button-contents">{t.clientPortal.signInGoogle}</span>
                </div>
              </button>
            </div>
          ) : (
            <>
              <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl bg-[#101A35]/70 border border-white/10 p-4">
                <div>
                  <p className="text-sm font-semibold text-white">{user.displayName || user.email}</p>
                  <p className="text-xs text-[#AAB2C5]">{user.email}</p>
                </div>
                <div className="flex items-center gap-2.5">
                  {isAdmin && (
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onOpenAdmin();
                      }}
                      className="px-3.5 py-2 rounded-lg bg-[#7957FF] hover:bg-[#7957FF]/90 text-xs font-semibold text-white inline-flex items-center gap-1.5"
                    >
                      <ShieldCheck className="w-3.5 h-3.5" />
                      <span>{t.nav.admin}</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => void logout()}
                    className="px-3.5 py-2 rounded-lg bg-[#080B14] border border-white/12 text-xs font-medium text-[#AAB2C5] hover:text-white inline-flex items-center gap-1.5"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>{t.clientPortal.signOut}</span>
                  </button>
                </div>
              </div>

              <div>
                <h3 className="font-display text-sm font-semibold text-white mb-3">
                  {t.clientPortal.myOrders}
                </h3>
                {loading ? (
                  <p className="text-xs text-[#AAB2C5]">Chargement...</p>
                ) : orders.length === 0 ? (
                  <p className="text-xs text-[#AAB2C5]">{t.clientPortal.noOrders}</p>
                ) : (
                  <div className="space-y-2.5">
                    {orders.map((ord) => (
                      <div
                        key={ord.id}
                        className="rounded-xl bg-[#101A35]/50 border border-white/10 p-4 flex items-center justify-between gap-4"
                      >
                        <div>
                          <p className="text-sm font-semibold text-white">
                            {ord.planName} ·{' '}
                            <span className="font-mono-tabular text-xs text-[#1769FF]">
                              {ord.orderNumber}
                            </span>
                          </p>
                          <p className="text-xs text-[#AAB2C5]">
                            {ord.deviceType} · {ord.paymentReference}
                          </p>
                        </div>
                        <div className="text-end">
                          <p className="font-mono-tabular text-sm font-bold text-white">
                            {ord.amountEur} €
                          </p>
                          <p className="text-xs text-[#AAB2C5]">{ord.status}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <h3 className="font-display text-sm font-semibold text-white mb-3">
                  {t.clientPortal.myTickets}
                </h3>
                {loading ? (
                  <p className="text-xs text-[#AAB2C5]">Chargement...</p>
                ) : tickets.length === 0 ? (
                  <p className="text-xs text-[#AAB2C5]">{t.clientPortal.noTickets}</p>
                ) : (
                  <div className="space-y-2.5">
                    {tickets.map((tk) => (
                      <div
                        key={tk.id}
                        className="rounded-xl bg-[#101A35]/50 border border-white/10 p-4"
                      >
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <p className="text-sm font-semibold text-white">{tk.subject}</p>
                          <span className="text-xs text-[#1769FF]">{tk.status}</span>
                        </div>
                        <p className="text-xs text-[#AAB2C5]">{tk.message}</p>
                        {tk.adminReply && (
                          <p className="mt-2 pt-2 border-t border-white/10 text-xs text-white">
                            Réponse support : {tk.adminReply}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
