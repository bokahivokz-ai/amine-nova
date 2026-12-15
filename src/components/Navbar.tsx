import React, { useState } from 'react';
import {
  Tv,
  Globe,
  ShoppingCart,
  User,
  Menu,
  X,
  Download,
  MessageSquare,
  Video,
  FolderOpen,
  ClipboardList,
} from 'lucide-react';
import type { Locale } from '../types';
import type { TranslationBundle } from '../i18n/translations';

interface NavbarProps {
  locale: Locale;
  onChangeLocale: (loc: Locale) => void;
  t: TranslationBundle;
  cartCount: number;
  onOpenCheckout: () => void;
  onOpenPortal: () => void;
  onOpenChat: () => void;
  onOpenMeet: () => void;
  onOpenPicker: () => void;
  onOpenForms: () => void;
  onScrollToPlans: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  locale,
  onChangeLocale,
  t,
  cartCount,
  onOpenCheckout,
  onOpenPortal,
  onOpenChat,
  onOpenMeet,
  onOpenPicker,
  onOpenForms,
  onScrollToPlans,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [langMenuOpen, setLangMenuOpen] = useState(false);

  const navLinks = [
    { href: '#abonnements', label: t.nav.plans },
    { href: '#avantages', label: t.nav.advantages },
    { href: '#appareils', label: t.nav.devices },
    { href: '#avis', label: t.nav.reviews },
    { href: '#support', label: t.nav.support },
  ];

  const localeLabels: Record<Locale, string> = {
    fr: 'FR',
    en: 'EN',
    ar: 'AR',
  };

  return (
    <header className="sticky top-0 z-40 bg-[#080B14]/88 backdrop-blur-md border-b border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3 sm:gap-8">
        {/* Zone 1: Brand Wordmark */}
        <a
          href="#top"
          className="flex items-center gap-2 sm:gap-2.5 text-base sm:text-lg font-bold tracking-tight text-white whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1769FF] rounded-md"
        >
          <span className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#1769FF] to-[#7957FF] flex items-center justify-center shrink-0">
            <Tv className="w-4 h-4 text-white" aria-hidden="true" />
          </span>
          <span className="font-display tracking-tight">AMINE NOVA</span>
        </a>

        {/* Zone 2: Single-Line Navigation Links */}
        <nav className="hidden lg:flex items-center gap-6 text-sm font-medium text-[#AAB2C5]">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="hover:text-white transition-colors whitespace-nowrap shrink-0 py-1 border-b border-transparent hover:border-[#1769FF]"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Actions */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {/* Language selector */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setLangMenuOpen((prev) => !prev)}
              aria-label="Language"
              className="h-10 px-3 rounded-lg border border-white/10 bg-[#101A35]/70 hover:bg-[#101A35] text-xs font-medium text-[#AAB2C5] hover:text-white inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
            >
              <Globe className="w-4 h-4 text-[#1769FF]" aria-hidden="true" />
              <span>{localeLabels[locale]}</span>
            </button>
            {langMenuOpen && (
              <div
                className="absolute right-0 mt-2 w-32 rounded-xl bg-[#101A35] border border-white/12 shadow-2xl py-1.5 z-50"
                onMouseLeave={() => setLangMenuOpen(false)}
              >
                {(['fr', 'en', 'ar'] as Locale[]).map((loc) => (
                  <button
                    key={loc}
                    type="button"
                    onClick={() => {
                      onChangeLocale(loc);
                      setLangMenuOpen(false);
                    }}
                    className={`w-full text-start px-3.5 py-2 text-xs font-medium transition-colors flex items-center justify-between ${
                      locale === loc
                        ? 'text-white bg-[#1769FF]/20'
                        : 'text-[#AAB2C5] hover:text-white hover:bg-white/5'
                    }`}
                  >
                    <span>
                      {loc === 'fr' ? 'Français' : loc === 'en' ? 'English' : 'العربية'}
                    </span>
                    <span className="font-mono-tabular text-[11px] opacity-75">
                      {localeLabels[loc]}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Cart / Order Button */}
          <button
            type="button"
            onClick={onOpenCheckout}
            aria-label="Panier"
            className="relative h-10 w-10 rounded-lg border border-white/10 bg-[#101A35]/70 hover:bg-[#101A35] text-[#AAB2C5] hover:text-white inline-flex items-center justify-center transition-colors shrink-0"
          >
            <ShoppingCart className="w-4 h-4" aria-hidden="true" />
            {cartCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#1769FF] text-[10px] font-semibold text-white flex items-center justify-center font-mono-tabular">
                {cartCount}
              </span>
            )}
          </button>

          {/* Account / Admin Portal */}
          <button
            type="button"
            onClick={onOpenPortal}
            aria-label={t.nav.clientPortal}
            className="h-10 w-10 rounded-lg border border-white/10 bg-[#101A35]/70 hover:bg-[#101A35] text-[#AAB2C5] hover:text-white inline-flex items-center justify-center transition-colors shrink-0"
          >
            <User className="w-4 h-4" aria-hidden="true" />
          </button>

          {/* Google Chat Workspace */}
          <button
            type="button"
            onClick={onOpenChat}
            aria-label="Google Chat"
            title="Google Chat"
            className="h-10 w-10 rounded-lg border border-white/10 bg-[#101A35]/70 hover:bg-[#101A35] text-[#AAB2C5] hover:text-white inline-flex items-center justify-center transition-colors shrink-0"
          >
            <MessageSquare className="w-4 h-4 text-[#1769FF]" aria-hidden="true" />
          </button>

          {/* Google Meet Workspace */}
          <button
            type="button"
            onClick={onOpenMeet}
            aria-label="Google Meet"
            title="Google Meet"
            className="h-10 w-10 rounded-lg border border-white/10 bg-[#101A35]/70 hover:bg-[#101A35] text-[#AAB2C5] hover:text-white inline-flex items-center justify-center transition-colors shrink-0"
          >
            <Video className="w-4 h-4 text-[#7957FF]" aria-hidden="true" />
          </button>

          {/* Google Picker Workspace */}
          <button
            type="button"
            onClick={onOpenPicker}
            aria-label="Google Picker"
            title="Google Picker"
            className="h-10 w-10 rounded-lg border border-white/10 bg-[#101A35]/70 hover:bg-[#101A35] text-[#AAB2C5] hover:text-white inline-flex items-center justify-center transition-colors shrink-0"
          >
            <FolderOpen className="w-4 h-4 text-[#1769FF]" aria-hidden="true" />
          </button>

          {/* Google Forms Workspace */}
          <button
            type="button"
            onClick={onOpenForms}
            aria-label="Google Forms"
            title="Google Forms"
            className="h-10 w-10 rounded-lg border border-white/10 bg-[#101A35]/70 hover:bg-[#101A35] text-[#AAB2C5] hover:text-white inline-flex items-center justify-center transition-colors shrink-0"
          >
            <ClipboardList className="w-4 h-4 text-[#7957FF]" aria-hidden="true" />
          </button>

          {/* Direct Standalone HTML Download */}
          <a
            href="/api/download-html"
            download="amine-nova.html"
            aria-label={t.footer.downloadHtml}
            title={t.footer.downloadHtml}
            className="hidden sm:inline-flex h-10 px-3 rounded-lg border border-white/10 bg-[#101A35]/70 hover:bg-[#101A35] text-xs font-medium text-[#AAB2C5] hover:text-white items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
          >
            <Download className="w-4 h-4 text-[#1769FF]" aria-hidden="true" />
            <span>HTML</span>
          </a>

          {/* Primary CTA */}
          <button
            type="button"
            onClick={onScrollToPlans}
            className="hidden sm:inline-flex h-10 px-4 rounded-lg bg-gradient-to-r from-[#1769FF] to-[#7957FF] hover:opacity-95 text-xs font-semibold text-white items-center transition-opacity whitespace-nowrap shrink-0"
          >
            {t.nav.choosePlan}
          </button>

          {/* Mobile Drawer Trigger */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label="Menu"
            className="lg:hidden h-10 w-10 rounded-lg border border-white/10 bg-[#101A35]/70 text-white inline-flex items-center justify-center shrink-0"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-[#080B14] border-b border-white/10 px-4 py-4 space-y-2">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2.5 rounded-lg text-sm font-medium text-[#AAB2C5] hover:text-white hover:bg-[#101A35]"
            >
              {link.label}
            </a>
          ))}
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              onOpenChat();
            }}
            className="w-full flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium text-[#AAB2C5] hover:text-white hover:bg-[#101A35]"
          >
            <MessageSquare className="w-4 h-4 text-[#1769FF]" aria-hidden="true" />
            <span>Google Chat</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              onOpenMeet();
            }}
            className="w-full flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium text-[#AAB2C5] hover:text-white hover:bg-[#101A35]"
          >
            <Video className="w-4 h-4 text-[#7957FF]" aria-hidden="true" />
            <span>Google Meet</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              onOpenPicker();
            }}
            className="w-full flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium text-[#AAB2C5] hover:text-white hover:bg-[#101A35]"
          >
            <FolderOpen className="w-4 h-4 text-[#1769FF]" aria-hidden="true" />
            <span>Google Picker</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              onOpenForms();
            }}
            className="w-full flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium text-[#AAB2C5] hover:text-white hover:bg-[#101A35]"
          >
            <ClipboardList className="w-4 h-4 text-[#7957FF]" aria-hidden="true" />
            <span>Google Forms</span>
          </button>
          <a
            href="/api/download-html"
            download="amine-nova.html"
            onClick={() => setMobileMenuOpen(false)}
            className="flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium text-[#AAB2C5] hover:text-white hover:bg-[#101A35]"
          >
            <Download className="w-4 h-4 text-[#1769FF]" aria-hidden="true" />
            <span>{t.footer.downloadHtml}</span>
          </a>
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              onScrollToPlans();
            }}
            className="w-full mt-2 py-2.5 px-4 rounded-lg bg-gradient-to-r from-[#1769FF] to-[#7957FF] text-sm font-semibold text-white"
          >
            {t.nav.choosePlan}
          </button>
        </div>
      )}
    </header>
  );
};
