import React, { useEffect, useState } from 'react';
import { X, User as UserIcon, LogOut, ShieldCheck } from 'lucide-react';
import { signInWithPopup, signOut } from 'firebase/auth';
import type { User } from 'firebase/auth';
import { collection, getDocs, limit, query, where } from 'firebase/firestore';
import { auth, db, googleProvider, handleFirestoreError, OperationType } from '../firebase';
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
                onClick={() => signInWithPopup(auth, googleProvider)}
                className="px-6 py-3 rounded-xl bg-gradient-to-r from-[#1769FF] to-[#7957FF] text-sm font-semibold text-white hover:opacity-95"
              >
                {t.clientPortal.signInGoogle}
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
                    onClick={() => signOut(auth)}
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
