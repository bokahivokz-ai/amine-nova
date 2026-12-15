import React, { useState } from 'react';
import { X, ShieldCheck } from 'lucide-react';
import type { CookiePreferences, LegalPageId, Locale } from '../types';
import type { TranslationBundle } from '../i18n/translations';

interface LegalModalProps {
  activePage: LegalPageId | null;
  onClose: () => void;
  locale: Locale;
  cookiePrefs: CookiePreferences | null;
  onSaveCookiePrefs: (analytics: boolean) => void;
}

export const LegalModal: React.FC<LegalModalProps> = ({
  activePage,
  onClose,
  locale,
  cookiePrefs,
  onSaveCookiePrefs,
}) => {
  const [analyticsEnabled, setAnalyticsEnabled] = useState(cookiePrefs?.analytics ?? false);

  if (!activePage) return null;

  const titles: Record<LegalPageId, Record<Locale, string>> = {
    privacy: {
      fr: 'Politique de confidentialité & RGPD',
      en: 'Privacy Policy & GDPR',
      ar: 'سياسة الخصوصية وحماية البيانات',
    },
    terms: {
      fr: 'Conditions Générales de Vente (CGV)',
      en: 'General Terms of Sale',
      ar: 'الشروط العامة للبيع',
    },
    legal: {
      fr: 'Mentions légales & Licences',
      en: 'Legal Notice & Licensing',
      ar: 'الإشعار القانوني والتراخيص',
    },
    cookies: {
      fr: 'Gestion des cookies',
      en: 'Cookie Preferences',
      ar: 'إدارة ملفات الارتباط',
    },
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-2xl rounded-2xl bg-[#080B14] border border-white/15 shadow-2xl overflow-hidden">
        <div className="px-6 py-4 bg-[#101A35] border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-4 h-4 text-[#1769FF]" />
            <h2 className="font-display text-lg font-bold text-white">
              {titles[activePage][locale]}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-lg hover:bg-white/10 flex items-center justify-center text-[#AAB2C5] hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 sm:p-8 max-h-[75vh] overflow-y-auto text-sm text-[#AAB2C5] leading-relaxed space-y-4">
          {activePage === 'privacy' && (
            <>
              <p className="text-white font-medium">
                1. Collecte et protection des données personnelles
              </p>
              <p>
                AMINE NOVA collecte uniquement les données strictement nécessaires au traitement des
                commandes, à l’activation des abonnements et à l’assistance client (nom, adresse
                e-mail, numéro de contact, type d’appareil).
              </p>
              <p className="text-white font-medium">2. Sécurité des paiements</p>
              <p>
                Aucune donnée complète de carte bancaire n’est enregistrée sur les serveurs d’AMINE
                NOVA. Les transactions sont chiffrées via TLS et traitées par un prestataire de
                paiement conforme.
              </p>
              <p className="text-white font-medium">3. Vos droits RGPD</p>
              <p>
                Conformément au Règlement Général sur la Protection des Données (RGPD), vous
                disposez d’un droit d’accès, de rectification, de portabilité et de suppression de vos
                données en écrivant à notre support.
              </p>
              <p className="text-white font-medium">4. Cartographie &amp; Géolocalisation (Google Maps)</p>
              <p>
                La localisation des revendeurs intègre des fonctionnalités Google Maps Platform
                soumises aux{' '}
                <a
                  href="https://cloud.google.com/maps-platform/terms?utm_campaign=gmp_mcp_codeassist_v1_aistudio"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#1769FF] underline hover:text-white"
                >
                  Conditions d’utilisation de Google Maps Platform
                </a>{' '}
                et à la{' '}
                <a
                  href="https://policies.google.com/privacy?utm_campaign=gmp_mcp_codeassist_v1_aistudio"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#1769FF] underline hover:text-white"
                >
                  Politique de confidentialité Google
                </a>
                . Le partage de votre position reste strictement optionnel et déclenché uniquement
                sur action explicite de votre part.
              </p>
            </>
          )}

          {activePage === 'terms' && (
            <>
              <p className="text-white font-medium">1. Objet et offres d’abonnement</p>
              <p>
                Les présentes Conditions Générales de Vente régissent la souscription aux formules
                numériques AMINE NOVA (1 mois à 15 €, 6 mois à 50 €, 12 mois à 80 € TTC).
              </p>
              <p className="text-white font-medium">2. Activation et fourniture du service</p>
              <p>
                L’abonnement est activé après confirmation de paiement. Il s’agit d’un paiement
                unique sans prélèvement automatique caché.
              </p>
              <p className="text-white font-medium">3. Usage personnel et licence</p>
              <p>
                L’accès est strictement réservé à un usage privé et familial. Toute redistribution ou
                retransmission publique non autorisée est interdite.
              </p>
            </>
          )}

          {activePage === 'legal' && (
            <>
              <p className="text-white font-medium">Éditeur de la plateforme : AMINE NOVA Digital</p>
              <p>
                Plateforme européenne de distribution de flux télévisuels et de vidéo à la demande
                numérique.
              </p>
              <p className="text-white font-medium">Conformité et droits de diffusion</p>
              <p>
                AMINE NOVA s’engage fermement à ne proposer exclusivement que des chaînes TV, films
                et contenus à la demande pour lesquels la plateforme dispose des licences et
                autorisations de distribution nécessaires auprès des ayants droit.
              </p>
              <p className="text-white font-medium">Services tiers Google Maps Platform</p>
              <p>
                La carte interactive des points équipements est fournie via Google Maps Platform et
                régie par les{' '}
                <a
                  href="https://maps.google.com/help/terms_maps/?utm_campaign=gmp_mcp_codeassist_v1_aistudio"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#1769FF] underline hover:text-white"
                >
                  Conditions supplémentaires d’utilisation Google Maps
                </a>
                .
              </p>
            </>
          )}

          {activePage === 'cookies' && (
            <div className="space-y-5">
              <div className="rounded-xl bg-[#101A35]/70 border border-white/10 p-4 flex items-center justify-between gap-4">
                <div>
                  <p className="font-medium text-white">Cookies essentiels</p>
                  <p className="text-xs text-[#AAB2C5]">
                    Indispensables à la sécurité, à la langue choisie et au processus de commande.
                  </p>
                </div>
                <span className="text-xs font-medium text-[#1769FF]">Toujours actif</span>
              </div>

              <label className="rounded-xl bg-[#101A35]/70 border border-white/10 p-4 flex items-center justify-between gap-4 cursor-pointer">
                <div>
                  <p className="font-medium text-white">Cookies de mesure d’audience</p>
                  <p className="text-xs text-[#AAB2C5]">
                    Permettent d’améliorer la qualité de streaming et la navigation.
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={analyticsEnabled}
                  onChange={(e) => setAnalyticsEnabled(e.target.checked)}
                  className="w-4 h-4 rounded text-[#1769FF]"
                />
              </label>

              <button
                type="button"
                onClick={() => {
                  onSaveCookiePrefs(analyticsEnabled);
                  onClose();
                }}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-[#1769FF] to-[#7957FF] text-sm font-semibold text-white"
              >
                Enregistrer mes préférences
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

interface CookieBannerProps {
  visible: boolean;
  t: TranslationBundle;
  onAcceptAll: () => void;
  onEssentialOnly: () => void;
  onOpenSettings: () => void;
}

export const CookieBanner: React.FC<CookieBannerProps> = ({
  visible,
  t,
  onAcceptAll,
  onEssentialOnly,
  onOpenSettings,
}) => {
  if (!visible) return null;

  return (
    <div className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-6 sm:max-w-md z-40 rounded-2xl bg-[#101A35] border border-white/15 p-4 shadow-2xl">
      <p className="font-display text-sm font-semibold text-white mb-1">{t.cookies.bannerTitle}</p>
      <p className="text-xs text-[#AAB2C5] leading-relaxed mb-3.5">{t.cookies.bannerDesc}</p>
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={onAcceptAll}
          className="px-3.5 py-2 rounded-lg bg-[#1769FF] hover:bg-[#1769FF]/90 text-xs font-semibold text-white"
        >
          {t.cookies.acceptAll}
        </button>
        <button
          type="button"
          onClick={onEssentialOnly}
          className="px-3.5 py-2 rounded-lg bg-[#080B14] border border-white/12 text-xs font-medium text-white hover:bg-white/5"
        >
          {t.cookies.essentialOnly}
        </button>
        <button
          type="button"
          onClick={onOpenSettings}
          className="px-2.5 py-2 text-xs text-[#AAB2C5] hover:text-white"
        >
          {t.cookies.customize}
        </button>
      </div>
    </div>
  );
};
