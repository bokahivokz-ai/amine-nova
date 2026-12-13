import React from 'react';
import { ShieldCheck, Tv, Clock, Headphones } from 'lucide-react';
import { ASSETS } from '../data/defaults';
import type { Locale, SiteContent } from '../types';
import type { TranslationBundle } from '../i18n/translations';

interface HeroSectionProps {
  locale: Locale;
  content: SiteContent;
  t: TranslationBundle;
  onExplorePlans: () => void;
  onContactSupport: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  locale,
  content,
  t,
  onExplorePlans,
  onContactSupport,
}) => {
  const title =
    locale === 'fr'
      ? content.heroTitleFr
      : locale === 'en'
        ? content.heroTitleEn
        : content.heroTitleAr;
  const subtitle =
    locale === 'fr'
      ? content.heroSubtitleFr
      : locale === 'en'
        ? content.heroSubtitleEn
        : content.heroSubtitleAr;

  const stats = [
    { icon: Tv, label: t.hero.statStreams },
    { icon: ShieldCheck, label: t.hero.statQuality },
    { icon: Headphones, label: t.hero.statSupport },
    { icon: Clock, label: t.hero.statActivation },
  ];

  return (
    <section id="top" className="relative overflow-hidden bg-[#080B14] border-b border-white/10">
      {/* Subtle Ambient Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-32 left-1/2 -translate-x-1/2 w-[900px] h-[420px] rounded-full bg-gradient-to-r from-[#1769FF]/20 via-[#7957FF]/18 to-transparent blur-3xl"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-14 lg:pt-16 lg:pb-20 relative">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          {/* Left Editorial Pitch */}
          <div className="lg:col-span-6 flex flex-col justify-center">
            <p className="text-xs sm:text-sm font-medium text-[#AAB2C5] mb-4">
              {t.hero.kicker}
            </p>
            <h1
              className="font-display font-bold text-white tracking-tight leading-[1.08] mb-6"
              style={{ fontSize: 'clamp(2.25rem, 4.2vw, 3.75rem)', textWrap: 'balance' }}
            >
              {title}
            </h1>
            <p className="text-base sm:text-lg text-[#AAB2C5] leading-relaxed max-w-xl mb-8">
              {subtitle}
            </p>
            <div className="flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={onExplorePlans}
                className="px-6 py-3.5 rounded-xl bg-gradient-to-r from-[#1769FF] to-[#7957FF] hover:opacity-95 text-sm sm:text-base font-semibold text-white shadow-lg shadow-[#1769FF]/25 transition-opacity whitespace-nowrap"
              >
                {t.hero.ctaPrimary}
              </button>
              <button
                type="button"
                onClick={onContactSupport}
                className="px-6 py-3.5 rounded-xl bg-[#101A35] hover:bg-[#101A35]/80 border border-white/12 text-sm sm:text-base font-medium text-white transition-colors whitespace-nowrap"
              >
                {t.hero.ctaSecondary}
              </button>
            </div>
          </div>

          {/* Right Cinema Showcase Banner */}
          <div className="lg:col-span-6">
            <div className="relative h-full min-h-[280px] sm:min-h-[360px] rounded-2xl overflow-hidden bg-[#101A35] border border-white/12">
              <img
                src={ASSETS.heroCinema}
                alt="Salon home cinéma équipé d’un téléviseur OLED diffusant AMINE NOVA en 4K"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover lg:h-full"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#080B14]/85 via-[#080B14]/25 to-transparent"
              />
              <div className="absolute bottom-5 left-5 right-5 flex items-center justify-between gap-4">
                <div>
                  <p className="text-xs text-[#AAB2C5]">AMINE NOVA · 4K HDR</p>
                  <p className="text-sm sm:text-base font-semibold text-white">
                    Smart TV · Apple TV · Mobile · PC
                  </p>
                </div>
                <span className="font-mono-tabular text-xs font-semibold text-white bg-[#080B14]/80 border border-white/15 px-3 py-1.5 rounded-lg whitespace-nowrap">
                  2160p UHD
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Full-Width 4-Column Metric Strip */}
        <div className="mt-10 lg:mt-14 grid grid-cols-2 lg:grid-cols-4 gap-4">
          {stats.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.label}
                className="rounded-xl bg-[#101A35]/65 border border-white/10 px-5 py-4 flex items-center gap-3.5"
              >
                <div className="w-10 h-10 rounded-lg bg-[#1769FF]/15 text-[#1769FF] flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5" aria-hidden="true" />
                </div>
                <span className="text-sm font-semibold text-white font-mono-tabular">
                  {item.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
