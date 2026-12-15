import React, { useState } from 'react';
import {
  MessageCircle,
  MessageSquare,
  Headphones,
  CheckCircle,
  ShieldCheck,
  Tv,
  Globe,
  Download,
  Video,
  FolderOpen,
  ClipboardList,
} from 'lucide-react';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { auth, authFetch, db, handleFirestoreError, OperationType } from '../firebase';
import type { LegalPageId, Locale, SiteContent } from '../types';
import type { TranslationBundle } from '../i18n/translations';

interface SupportAndFooterProps {
  locale: Locale;
  onChangeLocale: (loc: Locale) => void;
  content: SiteContent;
  t: TranslationBundle;
  onOpenLegal: (page: LegalPageId) => void;
  onOpenAdmin: () => void;
  onOpenChat?: () => void;
  onOpenMeet?: () => void;
  onOpenPicker?: () => void;
  onOpenForms?: () => void;
}

export const SupportAndFooter: React.FC<SupportAndFooterProps> = ({
  locale,
  onChangeLocale,
  content,
  t,
  onOpenLegal,
  onOpenAdmin,
  onOpenChat,
  onOpenMeet,
  onOpenPicker,
  onOpenForms,
}) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const whatsappDigits = content.whatsappNumber.replace(/[^\d]/g, '').replace(/^00/, '');
  const whatsappUrl = `https://wa.me/${whatsappDigits}?text=${encodeURIComponent(
    locale === 'fr'
      ? 'Bonjour AMINE NOVA, je souhaite obtenir des informations sur vos abonnements.'
      : locale === 'en'
        ? 'Hello AMINE NOVA, I would like information about your subscription plans.'
        : 'مرحباً AMINE NOVA، أود الحصول على معلومات حول باقات الاشتراك.',
  )}`;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    const cleanName = name.trim().slice(0, 120);
    const cleanEmail = email.trim().slice(0, 160);
    const cleanSubject = subject.trim().slice(0, 160);
    const cleanMessage = message.trim().slice(0, 3000);

    if (cleanName.length < 2 || !cleanEmail.includes('@') || cleanSubject.length < 2 || cleanMessage.length < 5) {
      setErrorMsg(
        locale === 'fr'
          ? 'Veuillez remplir tous les champs requis avec des informations valides.'
          : locale === 'en'
            ? 'Please complete all required fields with valid information.'
            : 'يرجى ملء جميع الحقول المطلوبة بمعلومات صحيحة.',
      );
      return;
    }

    setSubmitting(true);
    const ticketId = `ticket_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    const user = auth.currentUser;
    const userId = user && user.emailVerified ? user.uid : 'guest';

    try {
      await setDoc(doc(db, 'support_tickets', ticketId), {
        userId,
        name: cleanName,
        email: cleanEmail,
        subject: cleanSubject,
        message: cleanMessage,
        status: 'open',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      const sqlTicketPayload = JSON.stringify({
        ticketRef: ticketId,
        name: cleanName,
        email: cleanEmail,
        subject: cleanSubject,
        message: cleanMessage,
      });
      if (user && user.emailVerified) {
        void authFetch('/api/sql/tickets', { method: 'POST', body: sqlTicketPayload }).catch(() => {});
      } else {
        void fetch('/api/sql/tickets', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: sqlTicketPayload,
        }).catch(() => {});
      }
      setSubmitted(true);
      setName('');
      setEmail('');
      setSubject('');
      setMessage('');
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.CREATE, `support_tickets/${ticketId}`);
      } catch (wrapped) {
        setErrorMsg(
          wrapped instanceof Error
            ? 'Impossible d’enregistrer la demande. Veuillez réessayer.'
            : 'Erreur lors de l’envoi.',
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      {/* Support & WhatsApp Section */}
      <section id="support" className="py-20 lg:py-24 bg-[#080B14] border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-12">
            <p className="text-xs sm:text-sm font-medium text-[#1769FF] mb-2">
              {t.support.kicker}
            </p>
            <h2
              className="font-display font-bold text-white tracking-tight mb-3"
              style={{ fontSize: 'clamp(1.75rem, 3vw, 2.5rem)', textWrap: 'balance' }}
            >
              {t.support.title}
            </h2>
            <p className="text-base text-[#AAB2C5] leading-relaxed">{t.support.subtitle}</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            {/* WhatsApp Direct Column */}
            <div className="lg:col-span-5 flex flex-col justify-between rounded-2xl bg-gradient-to-br from-[#101A35] to-[#0c1328] border border-white/10 p-8">
              <div>
                <div className="w-12 h-12 rounded-xl bg-[#1769FF]/15 text-[#1769FF] flex items-center justify-center mb-6">
                  <MessageCircle className="w-6 h-6" aria-hidden="true" />
                </div>
                <h3 className="font-display text-xl font-bold text-white mb-3">
                  {t.support.whatsappTitle}
                </h3>
                <p className="text-sm text-[#AAB2C5] leading-relaxed mb-8">
                  {t.support.whatsappDesc}
                </p>

                <div className="space-y-3 text-sm text-[#AAB2C5] border-t border-white/10 pt-6 mb-8">
                  <div className="flex items-center justify-between">
                    <span>WhatsApp</span>
                    <span className="font-mono-tabular text-white">{content.whatsappNumber}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>E-mail</span>
                    <span className="font-mono-tabular text-white">{content.supportEmail}</span>
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-3.5 px-5 rounded-xl bg-[#1769FF] hover:bg-[#1769FF]/90 text-sm font-semibold text-white inline-flex items-center justify-center gap-2 transition-colors"
                >
                  <MessageCircle className="w-4 h-4" aria-hidden="true" />
                  <span>{t.support.whatsappCta}</span>
                </a>
                {onOpenChat && (
                  <button
                    type="button"
                    onClick={onOpenChat}
                    className="w-full py-3 px-5 rounded-xl bg-[#080B14] border border-white/12 hover:bg-white/5 text-sm font-semibold text-white inline-flex items-center justify-center gap-2 transition-colors"
                  >
                    <MessageSquare className="w-4 h-4 text-[#7957FF]" aria-hidden="true" />
                    <span>
                      {locale === 'fr'
                        ? 'Ouvrir Google Chat'
                        : locale === 'en'
                          ? 'Open Google Chat'
                          : 'فتح Google Chat'}
                    </span>
                  </button>
                )}
                {onOpenMeet && (
                  <button
                    type="button"
                    onClick={onOpenMeet}
                    className="w-full py-3 px-5 rounded-xl bg-[#080B14] border border-white/12 hover:bg-white/5 text-sm font-semibold text-white inline-flex items-center justify-center gap-2 transition-colors"
                  >
                    <Video className="w-4 h-4 text-[#1769FF]" aria-hidden="true" />
                    <span>
                      {locale === 'fr'
                        ? 'Assistance vidéo Google Meet'
                        : locale === 'en'
                          ? 'Video Support via Google Meet'
                          : 'دعم الفيديو عبر Google Meet'}
                    </span>
                  </button>
                )}
                {onOpenPicker && (
                  <button
                    type="button"
                    onClick={onOpenPicker}
                    className="w-full py-3 px-5 rounded-xl bg-[#080B14] border border-white/12 hover:bg-white/5 text-sm font-semibold text-white inline-flex items-center justify-center gap-2 transition-colors"
                  >
                    <FolderOpen className="w-4 h-4 text-[#7957FF]" aria-hidden="true" />
                    <span>
                      {locale === 'fr'
                        ? 'Joindre un document (Google Picker)'
                        : locale === 'en'
                          ? 'Attach Document (Google Picker)'
                          : 'إرفاق مستند (Google Picker)'}
                    </span>
                  </button>
                )}
                {onOpenForms && (
                  <button
                    type="button"
                    onClick={onOpenForms}
                    className="w-full py-3 px-5 rounded-xl bg-[#080B14] border border-white/12 hover:bg-white/5 text-sm font-semibold text-white inline-flex items-center justify-center gap-2 transition-colors"
                  >
                    <ClipboardList className="w-4 h-4 text-[#1769FF]" aria-hidden="true" />
                    <span>
                      {locale === 'fr'
                        ? 'Questionnaires & Avis (Google Forms)'
                        : locale === 'en'
                          ? 'Surveys & Forms (Google Forms)'
                          : 'الاستبيانات (Google Forms)'}
                    </span>
                  </button>
                )}
              </div>
            </div>

            {/* Support Form Column */}
            <div className="lg:col-span-7 rounded-2xl bg-[#101A35]/70 border border-white/10 p-8">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-lg bg-[#7957FF]/15 text-[#7957FF] flex items-center justify-center">
                  <Headphones className="w-5 h-5" aria-hidden="true" />
                </div>
                <h3 className="font-display text-xl font-bold text-white">
                  {t.support.formTitle}
                </h3>
              </div>

              {submitted ? (
                <div className="rounded-xl bg-[#080B14]/80 border border-[#1769FF]/35 p-6 text-center my-6">
                  <CheckCircle className="w-10 h-10 text-[#1769FF] mx-auto mb-3" />
                  <h4 className="font-display text-lg font-semibold text-white mb-2">
                    {t.support.successTitle}
                  </h4>
                  <p className="text-sm text-[#AAB2C5] mb-5">{t.support.successDesc}</p>
                  <button
                    type="button"
                    onClick={() => setSubmitted(false)}
                    className="px-4 py-2 rounded-lg bg-[#101A35] border border-white/12 text-xs font-medium text-white hover:bg-white/5"
                  >
                    {locale === 'fr'
                      ? 'Envoyer un autre message'
                      : locale === 'en'
                        ? 'Send another message'
                        : 'إرسال رسالة أخرى'}
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-[#AAB2C5] mb-1.5">
                        {t.support.nameLabel}
                      </label>
                      <input
                        type="text"
                        required
                        maxLength={120}
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="w-full px-4 py-2.5 rounded-xl bg-[#080B14] border border-white/12 text-sm text-white placeholder-[#AAB2C5]/40 focus:outline-none focus:border-[#1769FF]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#AAB2C5] mb-1.5">
                        {t.support.emailLabel}
                      </label>
                      <input
                        type="email"
                        required
                        maxLength={160}
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full px-4 py-2.5 rounded-xl bg-[#080B14] border border-white/12 text-sm text-white placeholder-[#AAB2C5]/40 focus:outline-none focus:border-[#1769FF]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#AAB2C5] mb-1.5">
                      {t.support.subjectLabel}
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={160}
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl bg-[#080B14] border border-white/12 text-sm text-white placeholder-[#AAB2C5]/40 focus:outline-none focus:border-[#1769FF]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#AAB2C5] mb-1.5">
                      {t.support.messageLabel}
                    </label>
                    <textarea
                      rows={4}
                      required
                      maxLength={3000}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl bg-[#080B14] border border-white/12 text-sm text-white placeholder-[#AAB2C5]/40 focus:outline-none focus:border-[#1769FF] resize-none"
                    />
                  </div>

                  {errorMsg && <p className="text-xs text-rose-400">{errorMsg}</p>}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-6 py-3 rounded-xl bg-gradient-to-r from-[#1769FF] to-[#7957FF] hover:opacity-95 disabled:opacity-60 text-sm font-semibold text-white transition-opacity"
                  >
                    {submitting ? t.support.submitting : t.support.submitButton}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Professional Footer */}
      <footer className="bg-[#080B14] pt-14 pb-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-white/10">
            <div className="md:col-span-5">
              <div className="flex items-center gap-2.5 text-lg font-bold text-white mb-4">
                <span className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#1769FF] to-[#7957FF] flex items-center justify-center">
                  <Tv className="w-4 h-4 text-white" aria-hidden="true" />
                </span>
                <span className="font-display">AMINE NOVA</span>
              </div>
              <p className="text-sm text-[#AAB2C5] leading-relaxed max-w-sm mb-5">
                {t.footer.tagline}
              </p>
              <div className="flex items-center gap-2 text-xs text-[#AAB2C5] mb-5">
                <ShieldCheck className="w-4 h-4 text-[#1769FF] shrink-0" aria-hidden="true" />
                <span>{t.footer.complianceTag}</span>
              </div>
              <a
                href="/api/download-html"
                download="amine-nova.html"
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#101A35] hover:bg-[#101A35]/80 border border-white/12 text-xs font-medium text-white transition-colors"
              >
                <Download className="w-3.5 h-3.5 text-[#1769FF]" aria-hidden="true" />
                <span>{t.footer.downloadHtml}</span>
              </a>
            </div>

            <div className="md:col-span-3">
              <h4 className="font-display text-sm font-semibold text-white mb-4">
                {t.footer.navigationTitle}
              </h4>
              <ul className="space-y-2.5 text-sm text-[#AAB2C5]">
                <li>
                  <a href="#abonnements" className="hover:text-white transition-colors">
                    {t.nav.plans}
                  </a>
                </li>
                <li>
                  <a href="#avantages" className="hover:text-white transition-colors">
                    {t.nav.advantages}
                  </a>
                </li>
                <li>
                  <a href="#appareils" className="hover:text-white transition-colors">
                    {t.nav.devices}
                  </a>
                </li>
                <li>
                  <a href="#faq" className="hover:text-white transition-colors">
                    {t.nav.faq}
                  </a>
                </li>
                <li>
                  <a href="#support" className="hover:text-white transition-colors">
                    {t.nav.support}
                  </a>
                </li>
              </ul>
            </div>

            <div className="md:col-span-4">
              <h4 className="font-display text-sm font-semibold text-white mb-4">
                {t.footer.legalTitle}
              </h4>
              <ul className="space-y-2.5 text-sm text-[#AAB2C5]">
                <li>
                  <button
                    type="button"
                    onClick={() => onOpenLegal('privacy')}
                    className="hover:text-white transition-colors text-start"
                  >
                    {t.footer.privacy}
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onOpenLegal('terms')}
                    className="hover:text-white transition-colors text-start"
                  >
                    {t.footer.terms}
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onOpenLegal('legal')}
                    className="hover:text-white transition-colors text-start"
                  >
                    {t.footer.legalNotice}
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onOpenLegal('cookies')}
                    className="hover:text-white transition-colors text-start"
                  >
                    {t.footer.cookies}
                  </button>
                </li>
                <li className="pt-2">
                  <button
                    type="button"
                    onClick={onOpenAdmin}
                    className="text-xs font-medium text-[#1769FF] hover:text-white transition-colors"
                  >
                    {t.nav.admin}
                  </button>
                </li>
              </ul>
            </div>
          </div>

          <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#AAB2C5]">
            <p>
              © {new Date().getFullYear()} AMINE NOVA. {t.footer.rights}
            </p>
            <div className="flex items-center gap-2">
              <Globe className="w-3.5 h-3.5 text-[#1769FF]" aria-hidden="true" />
              {(['fr', 'en', 'ar'] as Locale[]).map((loc) => (
                <button
                  key={loc}
                  type="button"
                  onClick={() => onChangeLocale(loc)}
                  className={`px-2 py-1 rounded transition-colors ${
                    locale === loc ? 'text-white bg-white/10' : 'hover:text-white'
                  }`}
                >
                  {loc.toUpperCase()}
                </button>
              ))}
            </div>
          </div>
        </div>
      </footer>
    </>
  );
};
