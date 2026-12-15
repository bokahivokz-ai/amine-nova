import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ShieldCheck,
  CreditCard,
  ShoppingCart,
  User as UserIcon,
  Headphones,
  Tv,
  Globe,
  Plus,
  Trash2,
  Edit3,
  Download,
  LogOut,
  CheckCircle,
  MessageSquare,
  Video,
  FolderOpen,
  ClipboardList,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import {
  authFetch,
  BOOTSTRAP_ADMIN_EMAIL,
  db,
  googleSignIn,
  handleFirestoreError,
  logout,
  OperationType,
} from '../firebase';
import { GoogleChatWorkspace } from './GoogleChatWorkspace';
import { GoogleMeetWorkspace } from './GoogleMeetWorkspace';
import { GooglePickerWorkspace } from './GooglePickerWorkspace';
import { GoogleFormsWorkspace } from './GoogleFormsWorkspace';
import { formatOrderChatMessage, formatTicketChatMessage } from '../utils/googleChatApi';
import { DEFAULT_PLANS, DEFAULT_SITE_CONTENT } from '../data/defaults';
import type {
  AdminTabId,
  Customer,
  Order,
  OrderStatus,
  PaymentStatus,
  Plan,
  SiteContent,
  SupportTicket,
} from '../types';

interface AdminDashboardProps {
  user: User | null;
  isAdmin: boolean;
  onExit: () => void;
  plans: Plan[];
  onRefreshPublicData: () => void;
  siteContent: SiteContent;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  user,
  isAdmin,
  onExit,
  plans,
  onRefreshPublicData,
  siteContent,
}) => {
  const [activeTab, setActiveTab] = useState<AdminTabId>('overview');
  const [orders, setOrders] = useState<Order[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [loading, setLoading] = useState(false);
  const [statusBanner, setStatusBanner] = useState('');
  const [fatalError, setFatalError] = useState<Error | null>(null);

  // Filters
  const [orderSearch, setOrderSearch] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState<'all' | OrderStatus>('all');
  const [ticketFilter, setTicketFilter] = useState<'all' | SupportTicket['status']>('all');

  // Plan editor state
  const [editingPlan, setEditingPlan] = useState<Plan | null>(null);
  const [planFormOpen, setPlanFormOpen] = useState(false);

  // Customer editor state
  const [customerFormOpen, setCustomerFormOpen] = useState(false);
  const [custName, setCustName] = useState('');
  const [custEmail, setCustEmail] = useState('');
  const [custPhone, setCustPhone] = useState('');
  const [custDevice, setCustDevice] = useState('Smart TV');
  const [custStatus, setCustStatus] = useState<Customer['status']>('active');
  const [custNotes, setCustNotes] = useState('');

  // CMS state
  const [cmsDraft, setCmsDraft] = useState<SiteContent>(siteContent);

  // Ticket reply drafts
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [chatDraftMessage, setChatDraftMessage] = useState<string | null>(null);
  const [meetContextNote, setMeetContextNote] = useState<string | null>(null);

  useEffect(() => {
    setCmsDraft(siteContent);
  }, [siteContent]);

  const loadAdminData = async () => {
    if (!isAdmin) return;
    setLoading(true);
    try {
      const [ordersSnap, customersSnap, ticketsSnap] = await Promise.all([
        getDocs(query(collection(db, 'orders'), orderBy('createdAt', 'desc'), limit(100))),
        getDocs(query(collection(db, 'customers'), orderBy('createdAt', 'desc'), limit(100))),
        getDocs(query(collection(db, 'support_tickets'), orderBy('createdAt', 'desc'), limit(100))),
      ]);

      setOrders(ordersSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Order, 'id'>) })));
      setCustomers(
        customersSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Customer, 'id'>) })),
      );
      setTickets(
        ticketsSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<SupportTicket, 'id'>) })),
      );
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.LIST, 'admin_dashboard');
      } catch (wrapped) {
        setFatalError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAdmin) {
      loadAdminData();
    }
  }, [isAdmin]);

  const showFeedback = (msg: string) => {
    setStatusBanner(msg);
    setTimeout(() => setStatusBanner(''), 3500);
  };

  // Statistics
  const stats = useMemo(() => {
    const paidOrders = orders.filter((o) => o.paymentStatus === 'paid');
    const totalRevenue = paidOrders.reduce((acc, o) => acc + (Number(o.amountEur) || 0), 0);
    const activeSubs = orders.filter((o) => o.status === 'active').length;
    const openTickets = tickets.filter((t) => t.status !== 'resolved').length;
    const byPlan = plans.map((p) => {
      const matching = paidOrders.filter((o) => o.planId === p.id);
      const rev = matching.reduce((sum, o) => sum + (Number(o.amountEur) || 0), 0);
      return { id: p.id, name: p.nameFr, count: matching.length, revenue: rev };
    });
    return { totalRevenue, paidCount: paidOrders.length, activeSubs, openTickets, byPlan };
  }, [orders, tickets, plans]);

  const filteredOrders = useMemo(() => {
    const q = orderSearch.trim().toLowerCase();
    return orders.filter((o) => {
      if (orderStatusFilter !== 'all' && o.status !== orderStatusFilter) return false;
      if (!q) return true;
      return (
        o.orderNumber.toLowerCase().includes(q) ||
        o.customerName.toLowerCase().includes(q) ||
        o.customerEmail.toLowerCase().includes(q) ||
        o.paymentReference.toLowerCase().includes(q)
      );
    });
  }, [orders, orderSearch, orderStatusFilter]);

  const filteredTickets = useMemo(() => {
    return tickets.filter((tk) => (ticketFilter === 'all' ? true : tk.status === ticketFilter));
  }, [tickets, ticketFilter]);

  // Actions
  const handleSeedDefaultPlans = async () => {
    try {
      for (const p of DEFAULT_PLANS) {
        await setDoc(doc(db, 'plans', p.id), {
          ...p,
          updatedAt: serverTimestamp(),
        });
      }
      await setDoc(doc(db, 'site_content', 'main'), {
        ...DEFAULT_SITE_CONTENT,
        updatedAt: serverTimestamp(),
      });
      onRefreshPublicData();
      showFeedback('Catalogue par défaut (15 €, 50 €, 80 €) et contenus initialisés.');
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'plans');
    }
  };

  const handleSavePlan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPlan) return;
    const cleanId = editingPlan.id.replace(/[^a-zA-Z0-9_\-]/g, '') || `plan_${Date.now()}`;
    const payload = {
      id: cleanId,
      slug: editingPlan.slug.trim().slice(0, 64) || cleanId,
      nameFr: editingPlan.nameFr.trim().slice(0, 120),
      nameEn: editingPlan.nameEn.trim().slice(0, 120) || editingPlan.nameFr.trim().slice(0, 120),
      nameAr: editingPlan.nameAr.trim().slice(0, 120) || editingPlan.nameFr.trim().slice(0, 120),
      durationMonths: Math.max(1, Math.min(60, Number(editingPlan.durationMonths) || 1)),
      priceEur: Math.max(1, Math.min(5000, Number(editingPlan.priceEur) || 15)),
      isHighlighted: Boolean(editingPlan.isHighlighted),
      isActive: Boolean(editingPlan.isActive),
      featuresFr: editingPlan.featuresFr.map((s) => s.trim().slice(0, 160)).filter(Boolean).slice(0, 12),
      featuresEn: editingPlan.featuresEn.map((s) => s.trim().slice(0, 160)).filter(Boolean).slice(0, 12),
      featuresAr: editingPlan.featuresAr.map((s) => s.trim().slice(0, 160)).filter(Boolean).slice(0, 12),
      sortOrder: Math.max(0, Math.min(1000, Number(editingPlan.sortOrder) || 1)),
      updatedAt: serverTimestamp(),
    };
    if (payload.featuresFr.length === 0) payload.featuresFr = ['Accès AMINE NOVA 4K'];
    if (payload.featuresEn.length === 0) payload.featuresEn = ['AMINE NOVA 4K Access'];
    if (payload.featuresAr.length === 0) payload.featuresAr = ['وصول AMINE NOVA 4K'];

    try {
      await setDoc(doc(db, 'plans', cleanId), payload);
      setPlanFormOpen(false);
      setEditingPlan(null);
      onRefreshPublicData();
      showFeedback('Formule enregistrée.');
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `plans/${cleanId}`);
    }
  };

  const handleDeletePlan = async (planId: string) => {
    try {
      await deleteDoc(doc(db, 'plans', planId));
      onRefreshPublicData();
      showFeedback('Formule supprimée.');
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `plans/${planId}`);
    }
  };

  const handleUpdateOrder = async (
    orderId: string,
    updates: { status?: OrderStatus; paymentStatus?: PaymentStatus },
  ) => {
    try {
      await updateDoc(doc(db, 'orders', orderId), {
        ...updates,
        updatedAt: serverTimestamp(),
      });
      setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, ...updates } : o)));
      const targetOrder = orders.find((o) => o.id === orderId);
      if (targetOrder) {
        void authFetch(`/api/sql/admin/orders/${encodeURIComponent(targetOrder.orderNumber)}`, {
          method: 'PATCH',
          body: JSON.stringify(updates),
        }).catch(() => {});
      }
      showFeedback('Commande mise à jour.');
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `orders/${orderId}`);
    }
  };

  const handleDeleteOrder = async (orderId: string) => {
    try {
      await deleteDoc(doc(db, 'orders', orderId));
      setOrders((prev) => prev.filter((o) => o.id !== orderId));
      showFeedback('Commande supprimée.');
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `orders/${orderId}`);
    }
  };

  const handleSaveCustomer = async (e: React.FormEvent) => {
    e.preventDefault();
    const customerId = `cust_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    try {
      await setDoc(doc(db, 'customers', customerId), {
        fullName: custName.trim().slice(0, 120),
        email: custEmail.trim().slice(0, 160),
        phone: custPhone.trim().slice(0, 40),
        deviceType: custDevice.trim().slice(0, 60),
        status: custStatus,
        notes: custNotes.trim().slice(0, 1000),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setCustomerFormOpen(false);
      setCustName('');
      setCustEmail('');
      setCustPhone('');
      setCustNotes('');
      await loadAdminData();
      showFeedback('Client ajouté au répertoire.');
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `customers/${customerId}`);
    }
  };

  const handleUpdateTicket = async (
    ticketId: string,
    status: SupportTicket['status'],
    adminReply: string,
  ) => {
    try {
      await updateDoc(doc(db, 'support_tickets', ticketId), {
        status,
        adminReply: adminReply.trim().slice(0, 2000),
        updatedAt: serverTimestamp(),
      });
      setTickets((prev) =>
        prev.map((tk) => (tk.id === ticketId ? { ...tk, status, adminReply } : tk)),
      );
      void authFetch(`/api/sql/admin/tickets/${encodeURIComponent(ticketId)}`, {
        method: 'PATCH',
        body: JSON.stringify({ status, adminReply: adminReply.trim().slice(0, 2000) }),
      }).catch(() => {});
      showFeedback('Ticket de support mis à jour.');
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `support_tickets/${ticketId}`);
    }
  };

  const handleSaveCms = async (e: React.FormEvent) => {
    e.preventDefault();
    const sanitizedCms = {
      heroTitleFr: cmsDraft.heroTitleFr.trim().slice(0, 140),
      heroTitleEn: cmsDraft.heroTitleEn.trim().slice(0, 140),
      heroTitleAr: cmsDraft.heroTitleAr.trim().slice(0, 140),
      heroSubtitleFr: cmsDraft.heroSubtitleFr.trim().slice(0, 400),
      heroSubtitleEn: cmsDraft.heroSubtitleEn.trim().slice(0, 400),
      heroSubtitleAr: cmsDraft.heroSubtitleAr.trim().slice(0, 400),
      whatsappNumber: cmsDraft.whatsappNumber.trim().slice(0, 30),
      supportEmail: cmsDraft.supportEmail.trim().slice(0, 160),
      licensingNoticeFr: cmsDraft.licensingNoticeFr.trim().slice(0, 500),
      licensingNoticeEn: cmsDraft.licensingNoticeEn.trim().slice(0, 500),
      licensingNoticeAr: cmsDraft.licensingNoticeAr.trim().slice(0, 500),
      updatedAt: serverTimestamp(),
    };
    try {
      await setDoc(doc(db, 'site_content', 'main'), sanitizedCms);
      onRefreshPublicData();
      showFeedback('Contenus du site publiés avec succès.');
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'site_content/main');
    }
  };

  const handleExportOrdersCsv = () => {
    const header = [
      'OrderNumber',
      'Customer',
      'Email',
      'Phone',
      'Plan',
      'AmountEUR',
      'PaymentMethod',
      'PaymentStatus',
      'PaymentRef',
      'Status',
    ];
    const rows = filteredOrders.map((o) => [
      o.orderNumber,
      o.customerName,
      o.customerEmail,
      o.customerPhone,
      o.planName,
      String(o.amountEur),
      o.paymentMethod,
      o.paymentStatus,
      o.paymentReference,
      o.status,
    ]);
    const csv = [header, ...rows]
      .map((r) => r.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `nova-iptv-orders-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (fatalError) {
    throw fatalError;
  }

  // Authentication Gate for Non-Admins
  if (!user || !isAdmin) {
    return (
      <div className="min-h-screen bg-[#080B14] text-white flex items-center justify-center p-6">
        <div className="max-w-md w-full rounded-2xl bg-[#101A35] border border-white/15 p-8">
          <button
            type="button"
            onClick={onExit}
            className="inline-flex items-center gap-2 text-xs text-[#AAB2C5] hover:text-white mb-6"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Retour à la boutique</span>
          </button>

          <div className="w-12 h-12 rounded-xl bg-[#1769FF]/15 text-[#1769FF] flex items-center justify-center mb-5">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <h1 className="font-display text-2xl font-bold mb-2">Espace Administration</h1>
          <p className="text-sm text-[#AAB2C5] leading-relaxed mb-6">
            L’accès au tableau de bord est protégé par authentification Google et contrôle des
            droits administrateur ({BOOTSTRAP_ADMIN_EMAIL}).
          </p>

          {user && !isAdmin && (
            <div className="rounded-xl bg-[#080B14] border border-rose-500/30 p-4 mb-5 text-xs text-rose-300">
              Connecté en tant que <strong>{user.email}</strong>. Ce compte ne dispose pas des
              droits administrateur.
            </div>
          )}

          <div className="flex flex-col gap-3">
            <button
              type="button"
              onClick={() => void googleSignIn().catch(() => {})}
              className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-[#1769FF] to-[#7957FF] text-sm font-semibold text-white hover:opacity-95"
            >
              Connexion Administrateur Google
            </button>
            {user && (
              <button
                type="button"
                onClick={() => void logout()}
                className="w-full py-2.5 px-4 rounded-xl bg-[#080B14] border border-white/12 text-xs font-medium text-[#AAB2C5] hover:text-white"
              >
                Changer de compte
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  const navItems: { id: AdminTabId; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'overview', label: 'Statistiques', icon: CreditCard },
    { id: 'plans', label: 'Abonnements & Tarifs', icon: Tv },
    { id: 'orders', label: 'Commandes & Paiements', icon: ShoppingCart },
    { id: 'customers', label: 'Clients', icon: UserIcon },
    { id: 'support', label: 'Support', icon: Headphones },
    { id: 'chat', label: 'Google Chat', icon: MessageSquare },
    { id: 'meet', label: 'Google Meet', icon: Video },
    { id: 'picker', label: 'Google Picker', icon: FolderOpen },
    { id: 'forms', label: 'Google Forms', icon: ClipboardList },
    { id: 'content', label: 'Contenus du site', icon: Globe },
  ];

  return (
    <div className="min-h-screen bg-[#080B14] text-white flex flex-col lg:flex-row">
      {/* Sidebar */}
      <aside className="lg:w-64 bg-[#101A35]/70 border-b lg:border-b-0 lg:border-r border-white/10 p-5 flex flex-col justify-between shrink-0">
        <div>
          <div className="flex items-center justify-between gap-2 pb-5 mb-5 border-b border-white/10">
            <div className="flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#1769FF] to-[#7957FF] flex items-center justify-center">
                <Tv className="w-4 h-4 text-white" />
              </span>
              <span className="font-display font-bold text-base">NOVA Admin</span>
            </div>
            <button
              type="button"
              onClick={onExit}
              className="text-xs text-[#AAB2C5] hover:text-white inline-flex items-center gap-1"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Site</span>
            </button>
          </div>

          <nav className="flex lg:flex-col gap-1.5 overflow-x-auto pb-2 lg:pb-0">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-medium flex items-center gap-2.5 whitespace-nowrap shrink-0 transition-colors ${
                    active
                      ? 'bg-[#1769FF] text-white'
                      : 'text-[#AAB2C5] hover:text-white hover:bg-white/5'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="hidden lg:block pt-5 border-t border-white/10 space-y-2.5">
          <p className="text-xs text-[#AAB2C5] truncate">{user.email}</p>
          <a
            href="/api/download-html"
            download="amine-nova.html"
            className="w-full py-2 px-3 rounded-lg bg-[#1769FF]/15 border border-[#1769FF]/30 text-xs font-medium text-white hover:bg-[#1769FF]/25 inline-flex items-center justify-center gap-2 transition-colors"
          >
            <Download className="w-3.5 h-3.5 text-[#1769FF]" />
            <span>Télécharger HTML</span>
          </a>
          <button
            type="button"
            onClick={() => void logout()}
            className="w-full py-2 px-3 rounded-lg bg-[#080B14] border border-white/10 text-xs text-[#AAB2C5] hover:text-white inline-flex items-center justify-center gap-2"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Déconnexion</span>
          </button>
        </div>
      </aside>

      {/* Main Workspace */}
      <main className="flex-1 p-5 sm:p-8 max-w-6xl w-full mx-auto">
        {statusBanner && (
          <div className="mb-6 rounded-xl bg-[#1769FF]/15 border border-[#1769FF]/40 px-4 py-3 text-sm text-white flex items-center gap-2.5">
            <CheckCircle className="w-4 h-4 text-[#1769FF] shrink-0" />
            <span>{statusBanner}</span>
          </div>
        )}

        {/* TAB 1: OVERVIEW */}
        {activeTab === 'overview' && (
          <div className="space-y-8">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h1 className="font-display text-2xl font-bold">Vue d’ensemble & Statistiques</h1>
                <p className="text-sm text-[#AAB2C5]">
                  Suivi des revenus, commandes, abonnements actifs et support client.
                </p>
              </div>
              <button
                type="button"
                onClick={handleSeedDefaultPlans}
                className="px-4 py-2 rounded-xl bg-[#101A35] border border-white/12 text-xs font-medium text-white hover:bg-white/5"
              >
                Synchroniser catalogue par défaut
              </button>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="rounded-xl bg-[#101A35]/70 border border-white/10 p-5">
                <p className="text-xs text-[#AAB2C5] mb-1">Chiffre d’affaires validé</p>
                <p className="font-display text-2xl font-bold font-mono-tabular">
                  {stats.totalRevenue.toFixed(2)} €
                </p>
              </div>
              <div className="rounded-xl bg-[#101A35]/70 border border-white/10 p-5">
                <p className="text-xs text-[#AAB2C5] mb-1">Paiements confirmés</p>
                <p className="font-display text-2xl font-bold font-mono-tabular">
                  {stats.paidCount}
                </p>
              </div>
              <div className="rounded-xl bg-[#101A35]/70 border border-white/10 p-5">
                <p className="text-xs text-[#AAB2C5] mb-1">Abonnements actifs</p>
                <p className="font-display text-2xl font-bold font-mono-tabular">
                  {stats.activeSubs}
                </p>
              </div>
              <div className="rounded-xl bg-[#101A35]/70 border border-white/10 p-5">
                <p className="text-xs text-[#AAB2C5] mb-1">Tickets support ouverts</p>
                <p className="font-display text-2xl font-bold font-mono-tabular">
                  {stats.openTickets}
                </p>
              </div>
            </div>

            <div className="rounded-2xl bg-[#101A35]/60 border border-white/10 p-6">
              <h2 className="font-display text-base font-semibold mb-4">
                Répartition par formule d’abonnement
              </h2>
              <div className="space-y-4">
                {stats.byPlan.map((item) => {
                  const pct =
                    stats.totalRevenue > 0
                      ? Math.round((item.revenue / stats.totalRevenue) * 100)
                      : 0;
                  return (
                    <div key={item.id}>
                      <div className="flex items-center justify-between text-xs mb-1.5">
                        <span className="text-white font-medium">{item.name}</span>
                        <span className="font-mono-tabular text-[#AAB2C5]">
                          {item.count} ventes · {item.revenue} € ({pct}%)
                        </span>
                      </div>
                      <div className="h-2 rounded-full bg-[#080B14] overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-[#1769FF] to-[#7957FF]"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: PLANS */}
        {activeTab === 'plans' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h1 className="font-display text-2xl font-bold">Abonnements & Tarifs</h1>
                <p className="text-sm text-[#AAB2C5]">
                  Ajoutez, modifiez ou mettez en avant vos formules d’abonnement en temps réel.
                </p>
              </div>
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={handleSeedDefaultPlans}
                  className="px-4 py-2.5 rounded-xl bg-[#101A35] border border-white/12 text-xs font-medium text-white hover:bg-white/5"
                >
                  Initialiser offres par défaut
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setEditingPlan({
                      id: `plan_${Date.now()}`,
                      slug: 'nouvelle-offre',
                      nameFr: 'Nouvelle Formule',
                      nameEn: 'New Plan',
                      nameAr: 'باقة جديدة',
                      durationMonths: 3,
                      priceEur: 30,
                      isHighlighted: false,
                      isActive: true,
                      sortOrder: plans.length + 1,
                      featuresFr: ['Accès chaînes sous licence', 'Qualité 4K UHD'],
                      featuresEn: ['Licensed channels access', '4K UHD quality'],
                      featuresAr: ['قنوات مرخصة', 'دقة 4K UHD'],
                    });
                    setPlanFormOpen(true);
                  }}
                  className="px-4 py-2.5 rounded-xl bg-[#1769FF] hover:bg-[#1769FF]/90 text-xs font-semibold text-white inline-flex items-center gap-1.5"
                >
                  <Plus className="w-4 h-4" />
                  <span>Ajouter une offre</span>
                </button>
              </div>
            </div>

            {planFormOpen && editingPlan && (
              <form
                onSubmit={handleSavePlan}
                className="rounded-2xl bg-[#101A35] border border-[#1769FF]/40 p-6 space-y-4"
              >
                <h2 className="font-display text-lg font-semibold">Éditer la formule</h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs text-[#AAB2C5] mb-1">Nom (FR)</label>
                    <input
                      type="text"
                      required
                      value={editingPlan.nameFr}
                      onChange={(e) => setEditingPlan({ ...editingPlan, nameFr: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg bg-[#080B14] border border-white/12 text-sm text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#AAB2C5] mb-1">Name (EN)</label>
                    <input
                      type="text"
                      required
                      value={editingPlan.nameEn}
                      onChange={(e) => setEditingPlan({ ...editingPlan, nameEn: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg bg-[#080B14] border border-white/12 text-sm text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#AAB2C5] mb-1">الاسم (AR)</label>
                    <input
                      type="text"
                      required
                      value={editingPlan.nameAr}
                      onChange={(e) => setEditingPlan({ ...editingPlan, nameAr: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg bg-[#080B14] border border-white/12 text-sm text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#AAB2C5] mb-1">Durée (mois)</label>
                    <input
                      type="number"
                      min={1}
                      max={60}
                      required
                      value={editingPlan.durationMonths}
                      onChange={(e) =>
                        setEditingPlan({ ...editingPlan, durationMonths: Number(e.target.value) })
                      }
                      className="w-full px-3 py-2 rounded-lg bg-[#080B14] border border-white/12 text-sm text-white font-mono-tabular"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#AAB2C5] mb-1">Tarif (€)</label>
                    <input
                      type="number"
                      min={1}
                      max={5000}
                      required
                      value={editingPlan.priceEur}
                      onChange={(e) =>
                        setEditingPlan({ ...editingPlan, priceEur: Number(e.target.value) })
                      }
                      className="w-full px-3 py-2 rounded-lg bg-[#080B14] border border-white/12 text-sm text-white font-mono-tabular"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#AAB2C5] mb-1">Ordre d’affichage</label>
                    <input
                      type="number"
                      min={0}
                      max={100}
                      value={editingPlan.sortOrder}
                      onChange={(e) =>
                        setEditingPlan({ ...editingPlan, sortOrder: Number(e.target.value) })
                      }
                      className="w-full px-3 py-2 rounded-lg bg-[#080B14] border border-white/12 text-sm text-white font-mono-tabular"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs text-[#AAB2C5] mb-1">
                    Fonctionnalités incluses (FR, une par ligne)
                  </label>
                  <textarea
                    rows={4}
                    value={editingPlan.featuresFr.join('\n')}
                    onChange={(e) =>
                      setEditingPlan({
                        ...editingPlan,
                        featuresFr: e.target.value.split('\n'),
                      })
                    }
                    className="w-full px-3 py-2 rounded-lg bg-[#080B14] border border-white/12 text-sm text-white"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-6">
                  <label className="flex items-center gap-2 text-xs text-white cursor-pointer">
                    <input
                      type="checkbox"
                      checked={editingPlan.isHighlighted}
                      onChange={(e) =>
                        setEditingPlan({ ...editingPlan, isHighlighted: e.target.checked })
                      }
                    />
                    <span>Mettre en avant (offre vedette)</span>
                  </label>
                  <label className="flex items-center gap-2 text-xs text-white cursor-pointer">
                    <input
                      type="checkbox"
                      checked={editingPlan.isActive}
                      onChange={(e) =>
                        setEditingPlan({ ...editingPlan, isActive: e.target.checked })
                      }
                    />
                    <span>Visible sur la boutique</span>
                  </label>
                </div>

                <div className="flex items-center gap-3 pt-2">
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-xl bg-[#1769FF] text-xs font-semibold text-white"
                  >
                    Enregistrer la formule
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setPlanFormOpen(false);
                      setEditingPlan(null);
                    }}
                    className="px-4 py-2.5 rounded-xl bg-[#080B14] border border-white/12 text-xs text-[#AAB2C5]"
                  >
                    Annuler
                  </button>
                </div>
              </form>
            )}

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {plans.map((p) => (
                <div
                  key={p.id}
                  className="rounded-xl bg-[#101A35]/70 border border-white/10 p-5 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="text-xs text-[#AAB2C5] font-mono-tabular">
                        {p.durationMonths} mois · {p.isActive ? 'Actif' : 'Masqué'}
                      </span>
                      {p.isHighlighted && (
                        <span className="text-xs font-semibold text-[#7957FF]">Vedette</span>
                      )}
                    </div>
                    <h3 className="font-display font-bold text-white mb-1">{p.nameFr}</h3>
                    <p className="font-mono-tabular text-2xl font-bold text-white mb-4">
                      {p.priceEur} €
                    </p>
                  </div>
                  <div className="flex items-center gap-2 pt-3 border-t border-white/10">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingPlan(p);
                        setPlanFormOpen(true);
                      }}
                      className="flex-1 py-2 px-3 rounded-lg bg-[#080B14] border border-white/10 text-xs font-medium text-white hover:bg-white/5 inline-flex items-center justify-center gap-1.5"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>Modifier</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeletePlan(p.id)}
                      className="p-2 rounded-lg bg-[#080B14] border border-white/10 text-[#AAB2C5] hover:text-rose-400"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 3: ORDERS & PAYMENTS */}
        {activeTab === 'orders' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h1 className="font-display text-2xl font-bold">Commandes & Paiements</h1>
                <p className="text-sm text-[#AAB2C5]">
                  Suivez les transactions, statuts d’activation et références de paiement.
                </p>
              </div>
              <button
                type="button"
                onClick={handleExportOrdersCsv}
                className="px-4 py-2 rounded-xl bg-[#101A35] border border-white/12 text-xs font-medium text-white hover:bg-white/5 inline-flex items-center gap-2"
              >
                <Download className="w-4 h-4" />
                <span>Exporter CSV</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <input
                type="search"
                placeholder="Rechercher par numéro, client, e-mail..."
                value={orderSearch}
                onChange={(e) => setOrderSearch(e.target.value)}
                className="flex-1 min-w-[220px] px-4 py-2 rounded-xl bg-[#101A35]/70 border border-white/12 text-sm text-white focus:outline-none focus:border-[#1769FF]"
              />
              <select
                value={orderStatusFilter}
                onChange={(e) => setOrderStatusFilter(e.target.value as 'all' | OrderStatus)}
                className="px-3.5 py-2 rounded-xl bg-[#101A35] border border-white/12 text-xs font-medium text-white"
              >
                <option value="all">Tous les statuts</option>
                <option value="active">Actif</option>
                <option value="pending">En attente</option>
                <option value="expired">Expiré</option>
                <option value="cancelled">Annulé</option>
              </select>
            </div>

            {loading ? (
              <p className="text-sm text-[#AAB2C5]">Chargement des commandes...</p>
            ) : filteredOrders.length === 0 ? (
              <div className="rounded-2xl bg-[#101A35]/40 border border-white/10 p-10 text-center text-sm text-[#AAB2C5]">
                Aucune commande enregistrée pour ce filtre.
              </div>
            ) : (
              <div className="rounded-2xl bg-[#101A35]/60 border border-white/10 overflow-x-auto">
                <table className="w-full text-start border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-white/10 text-[#AAB2C5]">
                      <th className="py-3.5 px-4 font-medium text-start">Commande</th>
                      <th className="py-3.5 px-4 font-medium text-start">Client</th>
                      <th className="py-3.5 px-4 font-medium text-start">Offre</th>
                      <th className="py-3.5 px-4 font-medium text-end">Montant</th>
                      <th className="py-3.5 px-4 font-medium text-start">Paiement</th>
                      <th className="py-3.5 px-4 font-medium text-start">Statut</th>
                      <th className="py-3.5 px-4 font-medium text-end">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {filteredOrders.map((o) => (
                      <tr key={o.id} className="hover:bg-white/[0.02]">
                        <td className="py-3.5 px-4 font-mono-tabular text-white">
                          <div>{o.orderNumber}</div>
                          <div className="text-[11px] text-[#AAB2C5]">{o.deviceType}</div>
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="font-medium text-white">{o.customerName}</div>
                          <div className="text-[11px] text-[#AAB2C5]">{o.customerEmail}</div>
                        </td>
                        <td className="py-3.5 px-4 text-white">{o.planName}</td>
                        <td className="py-3.5 px-4 text-end font-mono-tabular font-semibold text-white">
                          {o.amountEur} €
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="font-mono-tabular text-[11px] text-[#1769FF]">
                            {o.paymentReference}
                          </div>
                          <select
                            value={o.paymentStatus}
                            onChange={(e) =>
                              handleUpdateOrder(o.id, {
                                paymentStatus: e.target.value as PaymentStatus,
                              })
                            }
                            className="mt-1 px-2 py-1 rounded bg-[#080B14] border border-white/10 text-[11px] text-white"
                          >
                            <option value="paid">Payé</option>
                            <option value="pending">En attente</option>
                            <option value="failed">Échoué</option>
                            <option value="refunded">Remboursé</option>
                          </select>
                        </td>
                        <td className="py-3.5 px-4">
                          <select
                            value={o.status}
                            onChange={(e) =>
                              handleUpdateOrder(o.id, { status: e.target.value as OrderStatus })
                            }
                            className="px-2 py-1 rounded bg-[#080B14] border border-white/10 text-[11px] text-white"
                          >
                            <option value="active">Actif</option>
                            <option value="pending">En attente</option>
                            <option value="expired">Expiré</option>
                            <option value="cancelled">Annulé</option>
                          </select>
                        </td>
                        <td className="py-3.5 px-4 text-end">
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => {
                                setChatDraftMessage(formatOrderChatMessage(o));
                                setActiveTab('chat');
                              }}
                              className="p-1.5 rounded text-[#1769FF] hover:text-white"
                              aria-label="Partager sur Google Chat"
                              title="Partager sur Google Chat"
                            >
                              <MessageSquare className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteOrder(o.id)}
                              className="p-1.5 rounded text-[#AAB2C5] hover:text-rose-400"
                              aria-label="Supprimer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* TAB 4: CUSTOMERS */}
        {activeTab === 'customers' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h1 className="font-display text-2xl font-bold">Gestion des Clients</h1>
                <p className="text-sm text-[#AAB2C5]">
                  Répertoire CRM et historique des clients ayant souscrit.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCustomerFormOpen((v) => !v)}
                className="px-4 py-2.5 rounded-xl bg-[#1769FF] text-xs font-semibold text-white inline-flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4" />
                <span>Nouveau client</span>
              </button>
            </div>

            {customerFormOpen && (
              <form
                onSubmit={handleSaveCustomer}
                className="rounded-2xl bg-[#101A35] border border-[#1769FF]/40 p-6 grid grid-cols-1 sm:grid-cols-2 gap-4"
              >
                <input
                  type="text"
                  required
                  placeholder="Nom complet"
                  value={custName}
                  onChange={(e) => setCustName(e.target.value)}
                  className="px-3 py-2 rounded-lg bg-[#080B14] border border-white/12 text-sm text-white"
                />
                <input
                  type="email"
                  required
                  placeholder="E-mail"
                  value={custEmail}
                  onChange={(e) => setCustEmail(e.target.value)}
                  className="px-3 py-2 rounded-lg bg-[#080B14] border border-white/12 text-sm text-white"
                />
                <input
                  type="tel"
                  required
                  placeholder="Téléphone"
                  value={custPhone}
                  onChange={(e) => setCustPhone(e.target.value)}
                  className="px-3 py-2 rounded-lg bg-[#080B14] border border-white/12 text-sm text-white"
                />
                <input
                  type="text"
                  required
                  placeholder="Appareil"
                  value={custDevice}
                  onChange={(e) => setCustDevice(e.target.value)}
                  className="px-3 py-2 rounded-lg bg-[#080B14] border border-white/12 text-sm text-white"
                />
                <select
                  value={custStatus}
                  onChange={(e) => setCustStatus(e.target.value as Customer['status'])}
                  className="px-3 py-2 rounded-lg bg-[#080B14] border border-white/12 text-sm text-white"
                >
                  <option value="active">Actif</option>
                  <option value="pending">En attente</option>
                  <option value="suspended">Suspendu</option>
                </select>
                <input
                  type="text"
                  placeholder="Notes"
                  value={custNotes}
                  onChange={(e) => setCustNotes(e.target.value)}
                  className="px-3 py-2 rounded-lg bg-[#080B14] border border-white/12 text-sm text-white"
                />
                <div className="sm:col-span-2 flex gap-3">
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-xl bg-[#1769FF] text-xs font-semibold text-white"
                  >
                    Enregistrer client
                  </button>
                  <button
                    type="button"
                    onClick={() => setCustomerFormOpen(false)}
                    className="px-4 py-2 rounded-xl bg-[#080B14] border border-white/12 text-xs text-[#AAB2C5]"
                  >
                    Annuler
                  </button>
                </div>
              </form>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {customers.map((c) => (
                <div
                  key={c.id}
                  className="rounded-xl bg-[#101A35]/70 border border-white/10 p-5 flex items-start justify-between gap-4"
                >
                  <div>
                    <p className="font-semibold text-white">{c.fullName}</p>
                    <p className="text-xs text-[#AAB2C5]">
                      {c.email} · {c.phone}
                    </p>
                    <p className="text-xs text-[#1769FF] mt-1">
                      {c.deviceType} · {c.status}
                    </p>
                    {c.notes && <p className="text-xs text-[#AAB2C5] mt-2">{c.notes}</p>}
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      try {
                        await deleteDoc(doc(db, 'customers', c.id));
                        setCustomers((prev) => prev.filter((item) => item.id !== c.id));
                        showFeedback('Client retiré.');
                      } catch (err) {
                        handleFirestoreError(err, OperationType.DELETE, `customers/${c.id}`);
                      }
                    }}
                    className="p-2 rounded text-[#AAB2C5] hover:text-rose-400"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
              {orders.map((o) => (
                <div
                  key={`ord_cust_${o.id}`}
                  className="rounded-xl bg-[#101A35]/40 border border-white/10 p-5"
                >
                  <p className="font-semibold text-white">{o.customerName}</p>
                  <p className="text-xs text-[#AAB2C5]">
                    {o.customerEmail} · {o.customerPhone}
                  </p>
                  <p className="text-xs text-[#7957FF] mt-1">
                    Via commande {o.orderNumber} · {o.planName}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 5: SUPPORT TICKETS */}
        {activeTab === 'support' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h1 className="font-display text-2xl font-bold">Demandes de Support</h1>
                <p className="text-sm text-[#AAB2C5]">
                  Consultez, répondez et clôturez les tickets envoyés par les utilisateurs.
                </p>
              </div>
              <select
                value={ticketFilter}
                onChange={(e) =>
                  setTicketFilter(e.target.value as 'all' | SupportTicket['status'])
                }
                className="px-3.5 py-2 rounded-xl bg-[#101A35] border border-white/12 text-xs font-medium text-white"
              >
                <option value="all">Tous les tickets</option>
                <option value="open">Ouvert</option>
                <option value="in_progress">En cours</option>
                <option value="resolved">Résolu</option>
              </select>
            </div>

            {filteredTickets.length === 0 ? (
              <div className="rounded-2xl bg-[#101A35]/40 border border-white/10 p-10 text-center text-sm text-[#AAB2C5]">
                Aucune demande de support dans cette catégorie.
              </div>
            ) : (
              <div className="space-y-4">
                {filteredTickets.map((tk) => {
                  const replyValue = replyDrafts[tk.id] ?? tk.adminReply ?? '';
                  return (
                    <div
                      key={tk.id}
                      className="rounded-2xl bg-[#101A35]/70 border border-white/10 p-6 space-y-4"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <h3 className="font-display text-base font-semibold text-white">
                            {tk.subject}
                          </h3>
                          <p className="text-xs text-[#AAB2C5]">
                            {tk.name} · {tk.email}
                          </p>
                        </div>
                        <span className="text-xs font-medium text-[#1769FF]">{tk.status}</span>
                      </div>
                      <p className="text-sm text-white/90 bg-[#080B14]/70 rounded-xl p-4">
                        {tk.message}
                      </p>
                      <div className="flex flex-col sm:flex-row gap-3">
                        <input
                          type="text"
                          placeholder="Réponse / note administrateur..."
                          value={replyValue}
                          onChange={(e) =>
                            setReplyDrafts((prev) => ({ ...prev, [tk.id]: e.target.value }))
                          }
                          className="flex-1 px-3.5 py-2 rounded-xl bg-[#080B14] border border-white/12 text-xs text-white"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            setChatDraftMessage(formatTicketChatMessage(tk));
                            setActiveTab('chat');
                          }}
                          className="px-3.5 py-2 rounded-xl bg-[#080B14] border border-[#1769FF]/40 text-xs font-medium text-[#1769FF] hover:text-white inline-flex items-center gap-1.5"
                        >
                          <MessageSquare className="w-3.5 h-3.5" />
                          <span>Google Chat</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setMeetContextNote(`Ticket : ${tk.subject} (${tk.name} · ${tk.email})`);
                            setActiveTab('meet');
                          }}
                          className="px-3.5 py-2 rounded-xl bg-[#080B14] border border-[#7957FF]/40 text-xs font-medium text-[#7957FF] hover:text-white inline-flex items-center gap-1.5"
                        >
                          <Video className="w-3.5 h-3.5" />
                          <span>Google Meet</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleUpdateTicket(tk.id, 'in_progress', replyValue)}
                          className="px-3.5 py-2 rounded-xl bg-[#080B14] border border-white/12 text-xs font-medium text-white hover:bg-white/5"
                        >
                          En cours
                        </button>
                        <button
                          type="button"
                          onClick={() => handleUpdateTicket(tk.id, 'resolved', replyValue)}
                          className="px-4 py-2 rounded-xl bg-[#1769FF] text-xs font-semibold text-white"
                        >
                          Marquer résolu
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* TAB 6: GOOGLE CHAT WORKSPACE */}
        {activeTab === 'chat' && (
          <GoogleChatWorkspace
            locale="fr"
            embeddedInAdmin
            initialDraftMessage={chatDraftMessage}
            onClearDraft={() => setChatDraftMessage(null)}
          />
        )}

        {/* TAB 7: GOOGLE MEET WORKSPACE */}
        {activeTab === 'meet' && (
          <GoogleMeetWorkspace
            locale="fr"
            embeddedInAdmin
            initialContextNote={meetContextNote}
            onClearContextNote={() => setMeetContextNote(null)}
            onShareToChat={(msg) => {
              setChatDraftMessage(msg);
              setActiveTab('chat');
            }}
          />
        )}

        {/* TAB 7B: GOOGLE PICKER WORKSPACE */}
        {activeTab === 'picker' && (
          <GooglePickerWorkspace
            locale="fr"
            embeddedInAdmin
            onShareToChat={(msg) => {
              setChatDraftMessage(msg);
              setActiveTab('chat');
            }}
          />
        )}

        {/* TAB 7C: GOOGLE FORMS WORKSPACE */}
        {activeTab === 'forms' && (
          <GoogleFormsWorkspace
            locale="fr"
            embeddedInAdmin
            onShareToChat={(msg) => {
              setChatDraftMessage(msg);
              setActiveTab('chat');
            }}
          />
        )}

        {/* TAB 8: SITE CONTENT CMS */}
        {activeTab === 'content' && (
          <form onSubmit={handleSaveCms} className="space-y-6">
            <div>
              <h1 className="font-display text-2xl font-bold">Contenus & Coordonnées du Site</h1>
              <p className="text-sm text-[#AAB2C5]">
                Modifiez les titres d’accueil, les coordonnées WhatsApp/e-mail et la mention
                légale de licence.
              </p>
            </div>

            <div className="rounded-2xl bg-[#101A35]/70 border border-white/10 p-6 space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-[#AAB2C5] mb-1.5">Numéro WhatsApp</label>
                  <input
                    type="text"
                    required
                    value={cmsDraft.whatsappNumber}
                    onChange={(e) => setCmsDraft({ ...cmsDraft, whatsappNumber: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#080B14] border border-white/12 text-sm text-white font-mono-tabular"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#AAB2C5] mb-1.5">E-mail de support</label>
                  <input
                    type="email"
                    required
                    value={cmsDraft.supportEmail}
                    onChange={(e) => setCmsDraft({ ...cmsDraft, supportEmail: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#080B14] border border-white/12 text-sm text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs text-[#AAB2C5] mb-1.5">Titre Hero (FR)</label>
                  <input
                    type="text"
                    required
                    value={cmsDraft.heroTitleFr}
                    onChange={(e) => setCmsDraft({ ...cmsDraft, heroTitleFr: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#080B14] border border-white/12 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#AAB2C5] mb-1.5">Hero Title (EN)</label>
                  <input
                    type="text"
                    required
                    value={cmsDraft.heroTitleEn}
                    onChange={(e) => setCmsDraft({ ...cmsDraft, heroTitleEn: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#080B14] border border-white/12 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#AAB2C5] mb-1.5">العنوان (AR)</label>
                  <input
                    type="text"
                    required
                    value={cmsDraft.heroTitleAr}
                    onChange={(e) => setCmsDraft({ ...cmsDraft, heroTitleAr: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#080B14] border border-white/12 text-sm text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs text-[#AAB2C5] mb-1.5">Sous-titre Hero (FR)</label>
                <textarea
                  rows={2}
                  required
                  value={cmsDraft.heroSubtitleFr}
                  onChange={(e) => setCmsDraft({ ...cmsDraft, heroSubtitleFr: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#080B14] border border-white/12 text-sm text-white"
                />
              </div>

              <div>
                <label className="block text-xs text-[#AAB2C5] mb-1.5">
                  Mention conformité & licences (FR)
                </label>
                <textarea
                  rows={2}
                  required
                  value={cmsDraft.licensingNoticeFr}
                  onChange={(e) => setCmsDraft({ ...cmsDraft, licensingNoticeFr: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#080B14] border border-white/12 text-sm text-white"
                />
              </div>

              <button
                type="submit"
                className="px-6 py-3 rounded-xl bg-gradient-to-r from-[#1769FF] to-[#7957FF] text-sm font-semibold text-white"
              >
                Publier les modifications
              </button>
            </div>
          </form>
        )}
      </main>
    </div>
  );
};
