import { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import type { User } from 'firebase/auth';
import { collection, doc, getDoc, getDocs, limit, orderBy, query } from 'firebase/firestore';
import { auth, authFetch, BOOTSTRAP_ADMIN_EMAIL, db } from './firebase';
import { DEFAULT_PLANS, DEFAULT_SITE_CONTENT } from './data/defaults';
import { TRANSLATIONS } from './i18n/translations';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { PricingSection } from './components/PricingSection';
import { MediaShowcaseSections } from './components/MediaShowcaseSections';
import { AdvantagesAndDevices } from './components/AdvantagesAndDevices';
import { ReviewsAndFaq } from './components/ReviewsAndFaq';
import { SupportAndFooter } from './components/SupportAndFooter';
import { CheckoutModal } from './components/CheckoutModal';
import { CookieBanner, LegalModal } from './components/LegalAndCookieModals';
import { ClientPortalModal } from './components/ClientPortalModal';
import { AdminDashboard } from './components/AdminDashboard';
import { GoogleChatWorkspace } from './components/GoogleChatWorkspace';
import { GoogleMeetWorkspace } from './components/GoogleMeetWorkspace';
import { GooglePickerWorkspace } from './components/GooglePickerWorkspace';
import { GoogleFormsWorkspace } from './components/GoogleFormsWorkspace';
import type { CookiePreferences, LegalPageId, Locale, Order, Plan, SiteContent } from './types';

const COOKIE_STORAGE_KEY = 'nova_iptv_cookie_prefs';

export default function App() {
  const [locale, setLocale] = useState<Locale>('fr');
  const [plans, setPlans] = useState<Plan[]>(DEFAULT_PLANS);
  const [siteContent, setSiteContent] = useState<SiteContent>(DEFAULT_SITE_CONTENT);

  // Auth & RBAC state
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);

  // Interactive UI views
  const [viewMode, setViewMode] = useState<
    'storefront' | 'admin' | 'chat' | 'meet' | 'picker' | 'forms'
  >('storefront');
  const [chatDraftMessage, setChatDraftMessage] = useState<string | null>(null);
  const [meetContextNote, setMeetContextNote] = useState<string | null>(null);
  const [selectedPlan, setSelectedPlan] = useState<Plan | null>(null);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [portalOpen, setPortalOpen] = useState(false);
  const [legalPage, setLegalPage] = useState<LegalPageId | null>(null);
  const [recentOrderCount, setRecentOrderCount] = useState(0);

  // Cookie consent
  const [cookiePrefs, setCookiePrefs] = useState<CookiePreferences | null>(() => {
    try {
      const raw = localStorage.getItem(COOKIE_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as CookiePreferences) : null;
    } catch {
      return null;
    }
  });

  // Sync document direction (RTL for Arabic) and lang attribute
  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = locale === 'ar' ? 'rtl' : 'ltr';
  }, [locale]);

  // Auth & Admin status listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (!currentUser || !currentUser.emailVerified) {
        setIsAdmin(false);
        return;
      }
      void authFetch('/api/sql/users/sync', { method: 'POST' }).catch(() => {});
      if (currentUser.email === BOOTSTRAP_ADMIN_EMAIL) {
        setIsAdmin(true);
        return;
      }
      try {
        const adminSnap = await getDoc(doc(db, 'admins', currentUser.uid));
        setIsAdmin(adminSnap.exists());
      } catch {
        setIsAdmin(false);
      }
    });
    return unsubscribe;
  }, []);

  // Load public catalog & CMS content from Firestore (falling back cleanly to defaults)
  const loadPublicCatalog = useCallback(async () => {
    try {
      const [plansSnap, contentSnap] = await Promise.all([
        getDocs(query(collection(db, 'plans'), orderBy('sortOrder', 'asc'), limit(20))),
        getDoc(doc(db, 'site_content', 'main')),
      ]);

      if (!plansSnap.empty) {
        const loadedPlans = plansSnap.docs.map((d) => ({
          ...(d.data() as Plan),
          id: d.id,
        }));
        setPlans(loadedPlans);
      } else {
        setPlans(DEFAULT_PLANS);
      }

      if (contentSnap.exists()) {
        setSiteContent(contentSnap.data() as SiteContent);
      } else {
        setSiteContent(DEFAULT_SITE_CONTENT);
      }
    } catch {
      // Keep default catalog if Firestore is not yet seeded or offline
    }
  }, []);

  useEffect(() => {
    loadPublicCatalog();
  }, [loadPublicCatalog]);

  const handleSaveCookies = (analytics: boolean) => {
    const prefs: CookiePreferences = {
      essential: true,
      analytics,
      savedAt: new Date().toISOString(),
    };
    setCookiePrefs(prefs);
    try {
      localStorage.setItem(COOKIE_STORAGE_KEY, JSON.stringify(prefs));
    } catch {
      // Ignore storage quota errors
    }
  };

  const handleSelectPlan = (plan: Plan) => {
    setSelectedPlan(plan);
    setCheckoutOpen(true);
  };

  const handleOrderCreated = (_order: Order) => {
    setRecentOrderCount((c) => c + 1);
  };

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const t = TRANSLATIONS[locale];

  return (
    <ErrorBoundary>
      {viewMode === 'admin' ? (
        <AdminDashboard
          user={user}
          isAdmin={isAdmin}
          onExit={() => setViewMode('storefront')}
          plans={plans}
          onRefreshPublicData={loadPublicCatalog}
          siteContent={siteContent}
        />
      ) : viewMode === 'chat' ? (
        <div className="min-h-screen bg-[#080B14] text-white">
          <GoogleChatWorkspace
            locale={locale}
            onExit={() => setViewMode('storefront')}
            initialDraftMessage={chatDraftMessage}
            onClearDraft={() => setChatDraftMessage(null)}
          />
        </div>
      ) : viewMode === 'meet' ? (
        <div className="min-h-screen bg-[#080B14] text-white">
          <GoogleMeetWorkspace
            locale={locale}
            onExit={() => setViewMode('storefront')}
            initialContextNote={meetContextNote}
            onClearContextNote={() => setMeetContextNote(null)}
            onShareToChat={(msg) => {
              setChatDraftMessage(msg);
              setViewMode('chat');
            }}
          />
        </div>
      ) : viewMode === 'picker' ? (
        <div className="min-h-screen bg-[#080B14] text-white">
          <GooglePickerWorkspace
            locale={locale}
            onExit={() => setViewMode('storefront')}
            onShareToChat={(msg) => {
              setChatDraftMessage(msg);
              setViewMode('chat');
            }}
          />
        </div>
      ) : viewMode === 'forms' ? (
        <div className="min-h-screen bg-[#080B14] text-white">
          <GoogleFormsWorkspace
            locale={locale}
            onExit={() => setViewMode('storefront')}
            onShareToChat={(msg) => {
              setChatDraftMessage(msg);
              setViewMode('chat');
            }}
          />
        </div>
      ) : (
        <div className="min-h-screen bg-[#080B14] text-white">
          <Navbar
            locale={locale}
            onChangeLocale={setLocale}
            t={t}
            cartCount={selectedPlan ? 1 : recentOrderCount}
            onOpenCheckout={() => {
              if (!selectedPlan && plans.length > 0) {
                const defaultAnnual = plans.find((p) => p.isHighlighted) || plans[0];
                setSelectedPlan(defaultAnnual);
              }
              setCheckoutOpen(true);
            }}
            onOpenPortal={() => setPortalOpen(true)}
            onOpenChat={() => setViewMode('chat')}
            onOpenMeet={() => setViewMode('meet')}
            onOpenPicker={() => setViewMode('picker')}
            onOpenForms={() => setViewMode('forms')}
            onScrollToPlans={() => scrollToSection('abonnements')}
          />

          <main>
            <HeroSection
              locale={locale}
              content={siteContent}
              t={t}
              onExplorePlans={() => scrollToSection('abonnements')}
              onContactSupport={() => scrollToSection('support')}
            />

            <PricingSection
              locale={locale}
              plans={plans}
              t={t}
              onSelectPlan={handleSelectPlan}
            />

            <MediaShowcaseSections
              locale={locale}
              t={t}
              onExplorePlans={() => scrollToSection('abonnements')}
            />

            <AdvantagesAndDevices locale={locale} content={siteContent} t={t} />

            <ReviewsAndFaq locale={locale} t={t} />

            <SupportAndFooter
              locale={locale}
              onChangeLocale={setLocale}
              content={siteContent}
              t={t}
              onOpenLegal={(page) => setLegalPage(page)}
              onOpenAdmin={() => setViewMode('admin')}
              onOpenChat={() => setViewMode('chat')}
              onOpenMeet={() => setViewMode('meet')}
              onOpenPicker={() => setViewMode('picker')}
              onOpenForms={() => setViewMode('forms')}
            />
          </main>

          <CheckoutModal
            isOpen={checkoutOpen}
            onClose={() => setCheckoutOpen(false)}
            locale={locale}
            t={t}
            plans={plans}
            selectedPlan={selectedPlan}
            onSelectPlan={setSelectedPlan}
            content={siteContent}
            onOrderCreated={handleOrderCreated}
          />

          <ClientPortalModal
            isOpen={portalOpen}
            onClose={() => setPortalOpen(false)}
            user={user}
            isAdmin={isAdmin}
            t={t}
            onOpenAdmin={() => setViewMode('admin')}
          />

          <LegalModal
            activePage={legalPage}
            onClose={() => setLegalPage(null)}
            locale={locale}
            cookiePrefs={cookiePrefs}
            onSaveCookiePrefs={handleSaveCookies}
          />

          <CookieBanner
            visible={cookiePrefs === null}
            t={t}
            onAcceptAll={() => handleSaveCookies(true)}
            onEssentialOnly={() => handleSaveCookies(false)}
            onOpenSettings={() => setLegalPage('cookies')}
          />
        </div>
      )}
    </ErrorBoundary>
  );
}
