import type { CinemaPosterItem, TestimonialItem } from '../data/defaults';
import type { TranslationBundle } from '../i18n/translations';
import type { Locale, Plan, SiteContent } from '../types';

export interface StandaloneHtmlInput {
  css: string;
  assets: {
    heroCinema: string;
    devicesShowcase: string;
    contentCinema: string;
    avatar1: string;
    avatar2: string;
    avatar3: string;
    channelsGrid: string;
  };
  posterSources: Record<string, string>;
  plans: Plan[];
  siteContent: SiteContent;
  translations: Record<Locale, TranslationBundle>;
  cinemaPosters: CinemaPosterItem[];
  testimonials: TestimonialItem[];
}

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function mimeTypeForPath(filePath: string): string {
  const lower = filePath.toLowerCase();
  if (lower.endsWith('.png')) return 'image/png';
  if (lower.endsWith('.webp')) return 'image/webp';
  if (lower.endsWith('.svg')) return 'image/svg+xml';
  return 'image/jpeg';
}

export function extractClassCandidates(source: string): string[] {
  const tokens = new Set<string>();
  const classAttrRegex = /class="([^"]+)"/g;
  let match: RegExpExecArray | null = classAttrRegex.exec(source);
  while (match !== null) {
    for (const part of match[1].split(/\s+/)) {
      const trimmed = part.trim();
      if (trimmed) tokens.add(trimmed);
    }
    match = classAttrRegex.exec(source);
  }
  return Array.from(tokens);
}

// Safely serialize JSON for embedding inside a <script> tag
function safeInlineJson(data: unknown): string {
  return JSON.stringify(data)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}

export function buildStandaloneHtml(input: StandaloneHtmlInput): string {
  const {
    css,
    assets,
    posterSources,
    plans,
    siteContent,
    translations,
    cinemaPosters,
    testimonials,
  } = input;

  const tFr = translations.fr;
  const activePlans = plans.filter((p) => p.isActive).sort((a, b) => a.sortOrder - b.sortOrder);
  const whatsappDigits = siteContent.whatsappNumber.replace(/[^\d]/g, '').replace(/^00/, '');
  const whatsappHref = `https://wa.me/${whatsappDigits}?text=${encodeURIComponent(
    'Bonjour AMINE NOVA, je souhaite obtenir des informations sur vos abonnements.',
  )}`;

  const payload = {
    translations,
    plans: activePlans,
    siteContent,
    cinemaPosters: cinemaPosters.map((p) => ({
      ...p,
      src: posterSources[p.id] || p.src,
    })),
    testimonials: testimonials.map((tm) => ({
      ...tm,
      avatar:
        tm.id === 't1'
          ? assets.avatar1
          : tm.id === 't2'
            ? assets.avatar2
            : tm.id === 't3'
              ? assets.avatar3
              : tm.avatar,
    })),
    whatsappDigits,
  };

  // Pre-seed dynamic utility classes used in JS-rendered templates so Tailwind v4 compiles them
  const dynamicClassSeed = [
    'border-[#7957FF]/70',
    'shadow-2xl',
    'shadow-[#7957FF]/15',
    'border-white/10',
    'bg-[#101A35]/70',
    'text-[#7957FF]',
    'text-[#1769FF]',
    'bg-gradient-to-r',
    'bg-gradient-to-b',
    'from-[#101A35]',
    'via-[#101A35]',
    'to-[#0c1328]',
    'from-[#1769FF]',
    'to-[#7957FF]',
    'bg-[#1769FF]',
    'hover:bg-[#1769FF]/90',
    'border-[#1769FF]',
    'hover:border-white/30',
    'shadow-xl',
    'shadow-[#1769FF]/20',
    'shadow-[#1769FF]/25',
    'rotate-180',
    'bg-white/10',
    'bg-[#1769FF]/20',
    'text-white',
    'text-[#AAB2C5]',
    'hidden',
    'flex',
    'block',
    'grid',
    'w-4',
    'h-4',
    'w-5',
    'h-5',
    'fill-[#1769FF]',
    'rounded-xl',
    'rounded-2xl',
  ].join(' ');

  return `<!doctype html>
<html lang="fr" dir="ltr" class="dark">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>AMINE NOVA – Votre divertissement, sans limites | Streaming 4K</title>
    <meta
      name="description"
      content="Découvrez AMINE NOVA : abonnements TV 4K Ultra HD sous licence officielle, compatibilité Smart TV, mobile et PC, activation instantanée et support client 24/7."
    />
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link
      href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600&family=Outfit:wght@500;600;700;800&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap"
      rel="stylesheet"
    />
    <style>
${css}

@keyframes novaMarqueeRtl {
  0% { transform: translate3d(0, 0, 0); }
  100% { transform: translate3d(-50%, 0, 0); }
}
@keyframes novaZoom {
  0%, 100% { transform: scale(1) translateY(0px); }
  50% { transform: scale(1.035) translateY(-5px); }
}
@keyframes novaSweep {
  0% { transform: translateX(-140%) skewX(-12deg); }
  100% { transform: translateX(340%) skewX(-12deg); }
}
.nova-marquee-rtl {
  display: flex;
  width: max-content;
  animation: novaMarqueeRtl 38s linear infinite;
  will-change: transform;
}
.nova-channels-zoom {
  animation: novaZoom 7s ease-in-out infinite;
}
.nova-sweep {
  animation: novaSweep 4.5s ease-in-out infinite;
}
.nova-paused .nova-marquee-rtl,
.nova-paused .nova-channels-zoom,
.nova-paused .nova-sweep {
  animation-play-state: paused !important;
}
    </style>
  </head>
  <body class="bg-[#080B14] text-white antialiased selection:bg-[#1769FF]/30 selection:text-white">
    <div aria-hidden="true" class="hidden ${escapeHtml(dynamicClassSeed)}"></div>

    <div class="min-h-screen bg-[#080B14] text-white">
      <!-- Sticky Header -->
      <header class="sticky top-0 z-40 bg-[#080B14]/88 backdrop-blur-md border-b border-white/10">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3 sm:gap-8">
          <a href="#top" class="flex items-center gap-2 sm:gap-2.5 text-base sm:text-lg font-bold tracking-tight text-white whitespace-nowrap shrink-0 rounded-md">
            <span class="w-8 h-8 rounded-lg bg-gradient-to-br from-[#1769FF] to-[#7957FF] flex items-center justify-center shrink-0">
              <svg class="w-4 h-4 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="20" height="15" x="2" y="7" rx="2" ry="2"/><polyline points="17 2 12 7 7 2"/></svg>
            </span>
            <span class="font-display tracking-tight">AMINE NOVA</span>
          </a>

          <nav class="hidden lg:flex items-center gap-7 text-sm font-medium text-[#AAB2C5]">
            <a href="#abonnements" data-i18n="nav.plans" class="hover:text-white transition-colors whitespace-nowrap shrink-0 py-1 border-b border-transparent hover:border-[#1769FF]">${escapeHtml(tFr.nav.plans)}</a>
            <a href="#avantages" data-i18n="nav.advantages" class="hover:text-white transition-colors whitespace-nowrap shrink-0 py-1 border-b border-transparent hover:border-[#1769FF]">${escapeHtml(tFr.nav.advantages)}</a>
            <a href="#appareils" data-i18n="nav.devices" class="hover:text-white transition-colors whitespace-nowrap shrink-0 py-1 border-b border-transparent hover:border-[#1769FF]">${escapeHtml(tFr.nav.devices)}</a>
            <a href="#avis" data-i18n="nav.reviews" class="hover:text-white transition-colors whitespace-nowrap shrink-0 py-1 border-b border-transparent hover:border-[#1769FF]">${escapeHtml(tFr.nav.reviews)}</a>
            <a href="#support" data-i18n="nav.support" class="hover:text-white transition-colors whitespace-nowrap shrink-0 py-1 border-b border-transparent hover:border-[#1769FF]">${escapeHtml(tFr.nav.support)}</a>
          </nav>

          <div class="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            <div class="relative">
              <button type="button" id="langToggleBtn" aria-label="Language" class="h-10 px-3 rounded-lg border border-white/10 bg-[#101A35]/70 hover:bg-[#101A35] text-xs font-medium text-[#AAB2C5] hover:text-white inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0">
                <svg class="w-4 h-4 text-[#1769FF]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/></svg>
                <span id="langBadge">FR</span>
              </button>
              <div id="langMenu" class="hidden absolute right-0 mt-2 w-32 rounded-xl bg-[#101A35] border border-white/12 shadow-2xl py-1.5 z-50">
                <button type="button" data-set-locale="fr" class="w-full text-start px-3.5 py-2 text-xs font-medium text-white bg-[#1769FF]/20 flex items-center justify-between"><span>Français</span><span class="font-mono-tabular text-[11px] opacity-75">FR</span></button>
                <button type="button" data-set-locale="en" class="w-full text-start px-3.5 py-2 text-xs font-medium text-[#AAB2C5] hover:text-white hover:bg-white/5 flex items-center justify-between"><span>English</span><span class="font-mono-tabular text-[11px] opacity-75">EN</span></button>
                <button type="button" data-set-locale="ar" class="w-full text-start px-3.5 py-2 text-xs font-medium text-[#AAB2C5] hover:text-white hover:bg-white/5 flex items-center justify-between"><span>العربية</span><span class="font-mono-tabular text-[11px] opacity-75">AR</span></button>
              </div>
            </div>

            <button type="button" id="headerCartBtn" aria-label="Panier" class="relative h-10 w-10 rounded-lg border border-white/10 bg-[#101A35]/70 hover:bg-[#101A35] text-[#AAB2C5] hover:text-white inline-flex items-center justify-center transition-colors shrink-0">
              <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/></svg>
            </button>

            <a href="#abonnements" data-i18n="nav.choosePlan" class="hidden sm:inline-flex h-10 px-4 rounded-lg bg-gradient-to-r from-[#1769FF] to-[#7957FF] hover:opacity-95 text-xs font-semibold text-white items-center transition-opacity whitespace-nowrap shrink-0">${escapeHtml(tFr.nav.choosePlan)}</a>

            <button type="button" id="mobileMenuBtn" aria-label="Menu" class="lg:hidden h-10 w-10 rounded-lg border border-white/10 bg-[#101A35]/70 text-white inline-flex items-center justify-center shrink-0">
              <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="4" x2="20" y1="12" y2="12"/><line x1="4" x2="20" y1="6" y2="6"/><line x1="4" x2="20" y1="18" y2="18"/></svg>
            </button>
          </div>
        </div>

        <div id="mobileMenu" class="hidden lg:hidden bg-[#080B14] border-b border-white/10 px-4 py-4 space-y-2">
          <a href="#abonnements" data-i18n="nav.plans" class="mobile-nav-link block px-3 py-2.5 rounded-lg text-sm font-medium text-[#AAB2C5] hover:text-white hover:bg-[#101A35]">${escapeHtml(tFr.nav.plans)}</a>
          <a href="#avantages" data-i18n="nav.advantages" class="mobile-nav-link block px-3 py-2.5 rounded-lg text-sm font-medium text-[#AAB2C5] hover:text-white hover:bg-[#101A35]">${escapeHtml(tFr.nav.advantages)}</a>
          <a href="#appareils" data-i18n="nav.devices" class="mobile-nav-link block px-3 py-2.5 rounded-lg text-sm font-medium text-[#AAB2C5] hover:text-white hover:bg-[#101A35]">${escapeHtml(tFr.nav.devices)}</a>
          <a href="#avis" data-i18n="nav.reviews" class="mobile-nav-link block px-3 py-2.5 rounded-lg text-sm font-medium text-[#AAB2C5] hover:text-white hover:bg-[#101A35]">${escapeHtml(tFr.nav.reviews)}</a>
          <a href="#support" data-i18n="nav.support" class="mobile-nav-link block px-3 py-2.5 rounded-lg text-sm font-medium text-[#AAB2C5] hover:text-white hover:bg-[#101A35]">${escapeHtml(tFr.nav.support)}</a>
        </div>
      </header>

      <main>
        <!-- Hero Section -->
        <section id="top" class="relative overflow-hidden bg-[#080B14] border-b border-white/10">
          <div aria-hidden="true" class="pointer-events-none absolute -top-32 left-1/2 -translate-x-1/2 w-[900px] h-[420px] rounded-full bg-gradient-to-r from-[#1769FF]/20 via-[#7957FF]/18 to-transparent blur-3xl"></div>
          <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-14 lg:pt-16 lg:pb-20 relative">
            <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
              <div class="lg:col-span-6 flex flex-col justify-center">
                <p data-i18n="hero.kicker" class="text-xs sm:text-sm font-medium text-[#AAB2C5] mb-4">${escapeHtml(tFr.hero.kicker)}</p>
                <h1 id="heroTitle" class="font-display font-bold text-white tracking-tight leading-[1.08] mb-6" style="font-size: clamp(2.25rem, 4.2vw, 3.75rem); text-wrap: balance;">${escapeHtml(siteContent.heroTitleFr)}</h1>
                <p id="heroSubtitle" class="text-base sm:text-lg text-[#AAB2C5] leading-relaxed max-w-xl mb-8">${escapeHtml(siteContent.heroSubtitleFr)}</p>
                <div class="flex flex-wrap items-center gap-4">
                  <a href="#abonnements" data-i18n="hero.ctaPrimary" class="px-6 py-3.5 rounded-xl bg-gradient-to-r from-[#1769FF] to-[#7957FF] hover:opacity-95 text-sm sm:text-base font-semibold text-white shadow-lg shadow-[#1769FF]/25 transition-opacity whitespace-nowrap">${escapeHtml(tFr.hero.ctaPrimary)}</a>
                  <a href="#support" data-i18n="hero.ctaSecondary" class="px-6 py-3.5 rounded-xl bg-[#101A35] hover:bg-[#101A35]/80 border border-white/12 text-sm sm:text-base font-medium text-white transition-colors whitespace-nowrap">${escapeHtml(tFr.hero.ctaSecondary)}</a>
                </div>
              </div>
              <div class="lg:col-span-6">
                <div class="relative h-full min-h-[280px] sm:min-h-[360px] rounded-2xl overflow-hidden bg-[#101A35] border border-white/12">
                  <img src="${assets.heroCinema}" alt="Salon home cinéma équipé d’un téléviseur OLED diffusant AMINE NOVA en 4K" class="w-full h-full object-cover lg:h-full" />
                  <div aria-hidden="true" class="absolute inset-0 bg-gradient-to-t from-[#080B14]/85 via-[#080B14]/25 to-transparent"></div>
                  <div class="absolute bottom-5 left-5 right-5 flex items-center justify-between gap-4">
                    <div>
                      <p class="text-xs text-[#AAB2C5]">AMINE NOVA · 4K HDR</p>
                      <p class="text-sm sm:text-base font-semibold text-white">Smart TV · Apple TV · Mobile · PC</p>
                    </div>
                    <span class="font-mono-tabular text-xs font-semibold text-white bg-[#080B14]/80 border border-white/15 px-3 py-1.5 rounded-lg whitespace-nowrap">2160p UHD</span>
                  </div>
                </div>
              </div>
            </div>

            <div class="mt-10 lg:mt-14 grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div class="rounded-xl bg-[#101A35]/65 border border-white/10 px-5 py-4 flex items-center gap-3.5">
                <div class="w-10 h-10 rounded-lg bg-[#1769FF]/15 text-[#1769FF] flex items-center justify-center shrink-0">
                  <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="20" height="15" x="2" y="7" rx="2" ry="2"/><polyline points="17 2 12 7 7 2"/></svg>
                </div>
                <span data-i18n="hero.statStreams" class="text-sm font-semibold text-white font-mono-tabular">${escapeHtml(tFr.hero.statStreams)}</span>
              </div>
              <div class="rounded-xl bg-[#101A35]/65 border border-white/10 px-5 py-4 flex items-center gap-3.5">
                <div class="w-10 h-10 rounded-lg bg-[#1769FF]/15 text-[#1769FF] flex items-center justify-center shrink-0">
                  <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/></svg>
                </div>
                <span data-i18n="hero.statQuality" class="text-sm font-semibold text-white font-mono-tabular">${escapeHtml(tFr.hero.statQuality)}</span>
              </div>
              <div class="rounded-xl bg-[#101A35]/65 border border-white/10 px-5 py-4 flex items-center gap-3.5">
                <div class="w-10 h-10 rounded-lg bg-[#1769FF]/15 text-[#1769FF] flex items-center justify-center shrink-0">
                  <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 14h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a9 9 0 0 1 18 0v7a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3"/></svg>
                </div>
                <span data-i18n="hero.statSupport" class="text-sm font-semibold text-white font-mono-tabular">${escapeHtml(tFr.hero.statSupport)}</span>
              </div>
              <div class="rounded-xl bg-[#101A35]/65 border border-white/10 px-5 py-4 flex items-center gap-3.5">
                <div class="w-10 h-10 rounded-lg bg-[#1769FF]/15 text-[#1769FF] flex items-center justify-center shrink-0">
                  <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
                </div>
                <span data-i18n="hero.statActivation" class="text-sm font-semibold text-white font-mono-tabular">${escapeHtml(tFr.hero.statActivation)}</span>
              </div>
            </div>
          </div>
        </section>

        <!-- Pricing Section -->
        <section id="abonnements" class="py-20 lg:py-24 bg-[#080B14] border-b border-white/10">
          <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div class="max-w-2xl mb-12 lg:mb-14">
              <p data-i18n="pricing.kicker" class="text-xs sm:text-sm font-medium text-[#1769FF] mb-2">${escapeHtml(tFr.pricing.kicker)}</p>
              <h2 data-i18n="pricing.title" class="font-display font-bold text-white tracking-tight mb-4" style="font-size: clamp(1.75rem, 3vw, 2.5rem); text-wrap: balance;">${escapeHtml(tFr.pricing.title)}</h2>
              <p data-i18n="pricing.subtitle" class="text-base text-[#AAB2C5] leading-relaxed">${escapeHtml(tFr.pricing.subtitle)}</p>
            </div>
            <div id="pricingGrid" class="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8 items-stretch"></div>
          </div>
        </section>

        <!-- Cinema & VOD 4K -->
        <section id="catalogue" class="py-20 lg:py-24 bg-[#080B14] border-b border-white/10 overflow-hidden">
          <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-12">
              <div class="max-w-2xl">
                <p data-i18n="showcase.kicker" class="text-xs sm:text-sm font-medium text-[#1769FF] mb-2">${escapeHtml(tFr.showcase.kicker)}</p>
                <h2 data-i18n="showcase.title" class="font-display font-bold text-white tracking-tight mb-3" style="font-size: clamp(1.75rem, 3vw, 2.5rem); text-wrap: balance;">${escapeHtml(tFr.showcase.title)}</h2>
                <p data-i18n="showcase.subtitle" class="text-base text-[#AAB2C5] leading-relaxed">${escapeHtml(tFr.showcase.subtitle)}</p>
              </div>
              <button type="button" id="togglePostersAnimBtn" class="self-start sm:self-auto px-4 py-2 rounded-xl bg-[#101A35] hover:bg-[#101A35]/80 border border-white/12 text-xs font-medium text-white inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0">
                <span data-i18n="showcase.pauseAnim" id="postersAnimLabel">${escapeHtml(tFr.showcase.pauseAnim)}</span>
              </button>
            </div>
            <div id="cinemaPostersWrap" dir="ltr" class="relative overflow-hidden py-3 -mx-2 px-2">
              <div aria-hidden="true" class="pointer-events-none absolute inset-y-0 left-0 w-10 sm:w-16 z-10 bg-gradient-to-r from-[#080B14] to-transparent"></div>
              <div aria-hidden="true" class="pointer-events-none absolute inset-y-0 right-0 w-10 sm:w-16 z-10 bg-gradient-to-l from-[#080B14] to-transparent"></div>
              <div id="cinemaPostersGrid" class="nova-marquee-rtl gap-4 sm:gap-5"></div>
            </div>
          </div>
        </section>

        <!-- Live TV Channels Showcase -->
        <section id="chaines" class="py-20 lg:py-24 bg-[#0B1020] border-b border-white/10 overflow-hidden">
          <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div class="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
              <div class="lg:col-span-5">
                <p data-i18n="channels.kicker" class="text-xs sm:text-sm font-medium text-[#7957FF] mb-2">${escapeHtml(tFr.channels.kicker)}</p>
                <h2 data-i18n="channels.title" class="font-display font-bold text-white tracking-tight mb-4" style="font-size: clamp(1.75rem, 3vw, 2.5rem); text-wrap: balance;">${escapeHtml(tFr.channels.title)}</h2>
                <p data-i18n="channels.subtitle" class="text-base text-[#AAB2C5] leading-relaxed mb-5">${escapeHtml(tFr.channels.subtitle)}</p>
                <p data-i18n="channels.categoriesLine" class="text-xs font-medium text-[#1769FF] mb-7">${escapeHtml(tFr.channels.categoriesLine)}</p>
                <div id="channelsHighlights" class="space-y-4 mb-8"></div>
                <a href="#abonnements" data-i18n="channels.cta" class="inline-block px-6 py-3.5 rounded-xl bg-gradient-to-r from-[#1769FF] to-[#7957FF] hover:opacity-95 text-sm font-semibold text-white shadow-lg shadow-[#1769FF]/20 transition-opacity whitespace-nowrap">${escapeHtml(tFr.channels.cta)}</a>
              </div>
              <div class="lg:col-span-7">
                <div id="channelsCardFrame" class="rounded-2xl overflow-hidden bg-[#101A35] border border-white/12 shadow-2xl">
                  <div class="relative aspect-[37/18] overflow-hidden bg-[#080B14]">
                    <img src="${assets.channelsGrid}" alt="Interface TV en direct AMINE NOVA affichant les bouquets internationaux, chaînes françaises et guide des programmes (EPG)" class="nova-channels-zoom w-full h-full object-cover" />
                    <div aria-hidden="true" class="nova-sweep pointer-events-none absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-white/20 to-transparent"></div>
                  </div>
                  <div class="px-4 py-3 bg-[#101A35] border-t border-white/10 flex items-center justify-between gap-3">
                    <p data-i18n="channels.categoriesLine" class="text-xs sm:text-sm font-medium text-[#AAB2C5] truncate">${escapeHtml(tFr.channels.categoriesLine)}</p>
                    <button type="button" id="toggleChannelsAnimBtn" class="px-3 py-1.5 rounded-lg bg-[#080B14]/80 hover:bg-[#080B14] border border-white/15 inline-flex items-center gap-1.5 text-xs font-medium text-white transition-colors shrink-0">
                      <span id="channelsAnimLabel">${escapeHtml(tFr.showcase.pauseAnim)}</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <!-- Advantages & Licensing Section -->
        <section id="avantages" class="py-20 lg:py-24 bg-[#080B14] border-b border-white/10">
          <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div class="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-stretch">
              <div class="lg:col-span-7 flex flex-col justify-between">
                <div>
                  <p data-i18n="advantages.kicker" class="text-xs sm:text-sm font-medium text-[#1769FF] mb-2">${escapeHtml(tFr.advantages.kicker)}</p>
                  <h2 data-i18n="advantages.title" class="font-display font-bold text-white tracking-tight mb-4" style="font-size: clamp(1.75rem, 3vw, 2.5rem); text-wrap: balance;">${escapeHtml(tFr.advantages.title)}</h2>
                  <p data-i18n="advantages.subtitle" class="text-base text-[#AAB2C5] leading-relaxed mb-10 max-w-2xl">${escapeHtml(tFr.advantages.subtitle)}</p>
                  <div id="advantagesGrid" class="grid grid-cols-1 sm:grid-cols-2 gap-6"></div>
                </div>
                <div class="mt-8 rounded-xl bg-[#101A35] border border-[#1769FF]/30 p-5 flex items-start gap-4">
                  <div class="w-10 h-10 rounded-lg bg-[#1769FF]/15 text-[#1769FF] flex items-center justify-center shrink-0">
                    <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/></svg>
                  </div>
                  <p id="licensingNotice" class="text-xs sm:text-sm text-[#AAB2C5] leading-relaxed">${escapeHtml(siteContent.licensingNoticeFr)}</p>
                </div>
              </div>
              <div class="lg:col-span-5">
                <div class="h-full min-h-[320px] rounded-2xl overflow-hidden bg-[#101A35] border border-white/10 relative">
                  <img src="${assets.contentCinema}" alt="Téléviseur OLED grand format affichant cinéma 4K et sport en direct AMINE NOVA" class="w-full h-full object-cover object-center brightness-95 contrast-105 transition-transform duration-500 hover:scale-[1.02]" />
                  <div aria-hidden="true" class="absolute inset-0 bg-gradient-to-t from-[#080B14]/85 via-transparent to-transparent"></div>
                  <div class="absolute bottom-6 left-6 right-6">
                    <p class="text-xs font-medium text-[#1769FF] mb-1">4K Ultra HD · H.265 HEVC</p>
                    <p id="avantagesCaption" class="text-sm font-medium text-white">Flux optimisés pour les téléviseurs grand format et la fibre optique.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <!-- Compatible Devices Section -->
        <section id="appareils" class="py-20 lg:py-24 bg-[#101A35]/35 border-b border-white/10">
          <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div class="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
              <div class="lg:col-span-6 order-2 lg:order-1">
                <div class="h-full min-h-[280px] rounded-2xl overflow-hidden bg-[#080B14] border border-white/10 relative">
                  <img src="${assets.devicesShowcase}" alt="Téléviseur, tablette, smartphone et boîtier streaming compatibles AMINE NOVA" class="w-full h-full object-cover lg:h-full" />
                  <div aria-hidden="true" class="absolute inset-0 bg-gradient-to-t from-[#080B14]/70 via-transparent to-transparent"></div>
                </div>
              </div>
              <div class="lg:col-span-6 order-1 lg:order-2 flex flex-col justify-center">
                <p data-i18n="devices.kicker" class="text-xs sm:text-sm font-medium text-[#7957FF] mb-2">${escapeHtml(tFr.devices.kicker)}</p>
                <h2 data-i18n="devices.title" class="font-display font-bold text-white tracking-tight mb-4" style="font-size: clamp(1.75rem, 3vw, 2.5rem); text-wrap: balance;">${escapeHtml(tFr.devices.title)}</h2>
                <p data-i18n="devices.subtitle" class="text-base text-[#AAB2C5] leading-relaxed mb-8">${escapeHtml(tFr.devices.subtitle)}</p>
                <div id="devicesGrid" class="grid grid-cols-1 sm:grid-cols-2 gap-4"></div>
              </div>
            </div>
          </div>
        </section>

        <!-- Customer Testimonials -->
        <section id="avis" class="py-20 lg:py-24 bg-[#080B14] border-b border-white/10">
          <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div class="max-w-2xl mb-12">
              <p data-i18n="reviews.kicker" class="text-xs sm:text-sm font-medium text-[#1769FF] mb-2">${escapeHtml(tFr.reviews.kicker)}</p>
              <h2 data-i18n="reviews.title" class="font-display font-bold text-white tracking-tight mb-3" style="font-size: clamp(1.75rem, 3vw, 2.5rem); text-wrap: balance;">${escapeHtml(tFr.reviews.title)}</h2>
              <p data-i18n="reviews.subtitle" class="text-base text-[#AAB2C5] leading-relaxed">${escapeHtml(tFr.reviews.subtitle)}</p>
            </div>
            <div id="reviewsGrid" class="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8"></div>
          </div>
        </section>

        <!-- FAQ Section -->
        <section id="faq" class="py-20 lg:py-24 bg-[#101A35]/25 border-b border-white/10">
          <div class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div class="mb-12">
              <p data-i18n="faq.kicker" class="text-xs sm:text-sm font-medium text-[#7957FF] mb-2">${escapeHtml(tFr.faq.kicker)}</p>
              <h2 data-i18n="faq.title" class="font-display font-bold text-white tracking-tight mb-3" style="font-size: clamp(1.75rem, 3vw, 2.5rem); text-wrap: balance;">${escapeHtml(tFr.faq.title)}</h2>
              <p data-i18n="faq.subtitle" class="text-base text-[#AAB2C5] leading-relaxed">${escapeHtml(tFr.faq.subtitle)}</p>
            </div>
            <div id="faqList" class="space-y-3"></div>
          </div>
        </section>

        <!-- Support & WhatsApp Section -->
        <section id="support" class="py-20 lg:py-24 bg-[#080B14] border-b border-white/10">
          <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div class="max-w-2xl mb-12">
              <p data-i18n="support.kicker" class="text-xs sm:text-sm font-medium text-[#1769FF] mb-2">${escapeHtml(tFr.support.kicker)}</p>
              <h2 data-i18n="support.title" class="font-display font-bold text-white tracking-tight mb-3" style="font-size: clamp(1.75rem, 3vw, 2.5rem); text-wrap: balance;">${escapeHtml(tFr.support.title)}</h2>
              <p data-i18n="support.subtitle" class="text-base text-[#AAB2C5] leading-relaxed">${escapeHtml(tFr.support.subtitle)}</p>
            </div>

            <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
              <div class="lg:col-span-5 flex flex-col justify-between rounded-2xl bg-gradient-to-br from-[#101A35] to-[#0c1328] border border-white/10 p-8">
                <div>
                  <div class="w-12 h-12 rounded-xl bg-[#1769FF]/15 text-[#1769FF] flex items-center justify-center mb-6">
                    <svg class="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/></svg>
                  </div>
                  <h3 data-i18n="support.whatsappTitle" class="font-display text-xl font-bold text-white mb-3">${escapeHtml(tFr.support.whatsappTitle)}</h3>
                  <p data-i18n="support.whatsappDesc" class="text-sm text-[#AAB2C5] leading-relaxed mb-8">${escapeHtml(tFr.support.whatsappDesc)}</p>
                  <div class="space-y-3 text-sm text-[#AAB2C5] border-t border-white/10 pt-6 mb-8">
                    <div class="flex items-center justify-between">
                      <span>WhatsApp</span>
                      <span class="font-mono-tabular text-white">${escapeHtml(siteContent.whatsappNumber)}</span>
                    </div>
                    <div class="flex items-center justify-between">
                      <span>E-mail</span>
                      <span class="font-mono-tabular text-white">${escapeHtml(siteContent.supportEmail)}</span>
                    </div>
                  </div>
                </div>
                <a id="supportWhatsappLink" href="${escapeHtml(whatsappHref)}" target="_blank" rel="noopener noreferrer" class="w-full py-3.5 px-5 rounded-xl bg-[#1769FF] hover:bg-[#1769FF]/90 text-sm font-semibold text-white inline-flex items-center justify-center gap-2 transition-colors">
                  <span data-i18n="support.whatsappCta">${escapeHtml(tFr.support.whatsappCta)}</span>
                </a>
              </div>

              <div class="lg:col-span-7 rounded-2xl bg-[#101A35]/70 border border-white/10 p-8">
                <h3 data-i18n="support.formTitle" class="font-display text-xl font-bold text-white mb-6">${escapeHtml(tFr.support.formTitle)}</h3>
                <div id="supportSuccessBox" class="hidden rounded-xl bg-[#080B14]/80 border border-[#1769FF]/35 p-6 text-center my-6">
                  <h4 data-i18n="support.successTitle" class="font-display text-lg font-semibold text-white mb-2">${escapeHtml(tFr.support.successTitle)}</h4>
                  <p data-i18n="support.successDesc" class="text-sm text-[#AAB2C5] mb-5">${escapeHtml(tFr.support.successDesc)}</p>
                  <button type="button" id="supportResetBtn" class="px-4 py-2 rounded-lg bg-[#101A35] border border-white/12 text-xs font-medium text-white hover:bg-white/5">OK</button>
                </div>
                <form id="supportForm" class="space-y-4">
                  <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label data-i18n="support.nameLabel" class="block text-xs font-medium text-[#AAB2C5] mb-1.5">${escapeHtml(tFr.support.nameLabel)}</label>
                      <input type="text" id="supName" required maxlength="120" class="w-full px-4 py-2.5 rounded-xl bg-[#080B14] border border-white/12 text-sm text-white focus:outline-none focus:border-[#1769FF]" />
                    </div>
                    <div>
                      <label data-i18n="support.emailLabel" class="block text-xs font-medium text-[#AAB2C5] mb-1.5">${escapeHtml(tFr.support.emailLabel)}</label>
                      <input type="email" id="supEmail" required maxlength="160" class="w-full px-4 py-2.5 rounded-xl bg-[#080B14] border border-white/12 text-sm text-white focus:outline-none focus:border-[#1769FF]" />
                    </div>
                  </div>
                  <div>
                    <label data-i18n="support.subjectLabel" class="block text-xs font-medium text-[#AAB2C5] mb-1.5">${escapeHtml(tFr.support.subjectLabel)}</label>
                    <input type="text" id="supSubject" required maxlength="160" class="w-full px-4 py-2.5 rounded-xl bg-[#080B14] border border-white/12 text-sm text-white focus:outline-none focus:border-[#1769FF]" />
                  </div>
                  <div>
                    <label data-i18n="support.messageLabel" class="block text-xs font-medium text-[#AAB2C5] mb-1.5">${escapeHtml(tFr.support.messageLabel)}</label>
                    <textarea id="supMessage" rows="4" required maxlength="3000" class="w-full px-4 py-2.5 rounded-xl bg-[#080B14] border border-white/12 text-sm text-white focus:outline-none focus:border-[#1769FF] resize-none"></textarea>
                  </div>
                  <p id="supError" class="hidden text-xs text-rose-400"></p>
                  <button type="submit" data-i18n="support.submitButton" class="px-6 py-3 rounded-xl bg-gradient-to-r from-[#1769FF] to-[#7957FF] hover:opacity-95 text-sm font-semibold text-white transition-opacity">${escapeHtml(tFr.support.submitButton)}</button>
                </form>
              </div>
            </div>
          </div>
        </section>

        <!-- Footer -->
        <footer class="bg-[#080B14] pt-14 pb-10">
          <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div class="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-white/10">
              <div class="md:col-span-5">
                <div class="flex items-center gap-2.5 text-lg font-bold text-white mb-4">
                  <span class="w-8 h-8 rounded-lg bg-gradient-to-br from-[#1769FF] to-[#7957FF] flex items-center justify-center">
                    <svg class="w-4 h-4 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="20" height="15" x="2" y="7" rx="2" ry="2"/><polyline points="17 2 12 7 7 2"/></svg>
                  </span>
                  <span class="font-display">AMINE NOVA</span>
                </div>
                <p data-i18n="footer.tagline" class="text-sm text-[#AAB2C5] leading-relaxed max-w-sm mb-5">${escapeHtml(tFr.footer.tagline)}</p>
                <p data-i18n="footer.complianceTag" class="text-xs text-[#AAB2C5]">${escapeHtml(tFr.footer.complianceTag)}</p>
              </div>
              <div class="md:col-span-3">
                <h4 data-i18n="footer.navigationTitle" class="font-display text-sm font-semibold text-white mb-4">${escapeHtml(tFr.footer.navigationTitle)}</h4>
                <ul class="space-y-2.5 text-sm text-[#AAB2C5]">
                  <li><a href="#abonnements" data-i18n="nav.plans" class="hover:text-white transition-colors">${escapeHtml(tFr.nav.plans)}</a></li>
                  <li><a href="#avantages" data-i18n="nav.advantages" class="hover:text-white transition-colors">${escapeHtml(tFr.nav.advantages)}</a></li>
                  <li><a href="#appareils" data-i18n="nav.devices" class="hover:text-white transition-colors">${escapeHtml(tFr.nav.devices)}</a></li>
                  <li><a href="#faq" data-i18n="nav.faq" class="hover:text-white transition-colors">${escapeHtml(tFr.nav.faq)}</a></li>
                  <li><a href="#support" data-i18n="nav.support" class="hover:text-white transition-colors">${escapeHtml(tFr.nav.support)}</a></li>
                </ul>
              </div>
              <div class="md:col-span-4">
                <h4 data-i18n="footer.legalTitle" class="font-display text-sm font-semibold text-white mb-4">${escapeHtml(tFr.footer.legalTitle)}</h4>
                <ul class="space-y-2.5 text-sm text-[#AAB2C5]">
                  <li><button type="button" data-legal="privacy" data-i18n="footer.privacy" class="hover:text-white transition-colors text-start">${escapeHtml(tFr.footer.privacy)}</button></li>
                  <li><button type="button" data-legal="terms" data-i18n="footer.terms" class="hover:text-white transition-colors text-start">${escapeHtml(tFr.footer.terms)}</button></li>
                  <li><button type="button" data-legal="legal" data-i18n="footer.legalNotice" class="hover:text-white transition-colors text-start">${escapeHtml(tFr.footer.legalNotice)}</button></li>
                  <li><button type="button" data-legal="cookies" data-i18n="footer.cookies" class="hover:text-white transition-colors text-start">${escapeHtml(tFr.footer.cookies)}</button></li>
                </ul>
              </div>
            </div>
            <div class="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#AAB2C5]">
              <p>© 2026 AMINE NOVA. <span data-i18n="footer.rights">${escapeHtml(tFr.footer.rights)}</span></p>
              <div class="flex items-center gap-2">
                <button type="button" data-set-locale="fr" class="footer-lang px-2 py-1 rounded text-white bg-white/10">FR</button>
                <button type="button" data-set-locale="en" class="footer-lang px-2 py-1 rounded hover:text-white">EN</button>
                <button type="button" data-set-locale="ar" class="footer-lang px-2 py-1 rounded hover:text-white">AR</button>
              </div>
            </div>
          </div>
        </footer>
      </main>
    </div>

    <!-- Checkout Modal -->
    <div id="checkoutModal" class="hidden fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto" role="dialog" aria-modal="true">
      <div class="w-full max-w-xl rounded-2xl bg-[#080B14] border border-white/15 shadow-2xl overflow-hidden my-8">
        <div class="px-6 py-4 bg-[#101A35] border-b border-white/10 flex items-center justify-between">
          <h2 data-i18n="checkout.title" class="font-display text-lg font-bold text-white">${escapeHtml(tFr.checkout.title)}</h2>
          <button type="button" id="closeCheckoutBtn" aria-label="Fermer" class="w-9 h-9 rounded-lg hover:bg-white/10 flex items-center justify-center text-[#AAB2C5] hover:text-white">✕</button>
        </div>
        <div class="p-6 sm:p-7 max-h-[80vh] overflow-y-auto">
          <div id="checkoutConfirmed" class="hidden space-y-5">
            <div class="rounded-xl bg-[#101A35] border border-[#1769FF]/40 p-5 text-center">
              <h3 data-i18n="checkout.orderConfirmedTitle" class="font-display text-xl font-bold text-white mb-1">${escapeHtml(tFr.checkout.orderConfirmedTitle)}</h3>
              <p data-i18n="checkout.orderConfirmedSubtitle" class="text-sm text-[#AAB2C5]">${escapeHtml(tFr.checkout.orderConfirmedSubtitle)}</p>
            </div>
            <div class="rounded-xl bg-[#101A35]/60 border border-white/10 p-4 space-y-2.5 text-sm">
              <div class="flex justify-between gap-2"><span data-i18n="checkout.orderNumberLabel" class="text-[#AAB2C5]">${escapeHtml(tFr.checkout.orderNumberLabel)}</span><span id="confOrderNumber" class="font-mono-tabular font-semibold text-white"></span></div>
              <div class="flex justify-between gap-2"><span data-i18n="checkout.paymentRefLabel" class="text-[#AAB2C5]">${escapeHtml(tFr.checkout.paymentRefLabel)}</span><span id="confPaymentRef" class="font-mono-tabular text-white"></span></div>
            </div>
            <p data-i18n="checkout.nextStepsDesc" class="text-xs text-[#AAB2C5] leading-relaxed">${escapeHtml(tFr.checkout.nextStepsDesc)}</p>
            <div class="flex flex-col sm:flex-row gap-3">
              <a id="confWhatsappLink" href="${escapeHtml(whatsappHref)}" target="_blank" rel="noopener noreferrer" data-i18n="checkout.whatsappConfirm" class="flex-1 py-3 px-4 rounded-xl bg-[#1769FF] hover:bg-[#1769FF]/90 text-sm font-semibold text-white text-center">${escapeHtml(tFr.checkout.whatsappConfirm)}</a>
              <button type="button" id="confCloseBtn" data-i18n="checkout.close" class="py-3 px-5 rounded-xl bg-[#101A35] border border-white/12 text-sm font-medium text-white">${escapeHtml(tFr.checkout.close)}</button>
            </div>
          </div>

          <form id="checkoutForm" class="space-y-4">
            <div class="rounded-xl bg-[#101A35]/70 border border-white/10 p-4 flex items-center justify-between gap-4">
              <div>
                <p data-i18n="checkout.selectedPlan" class="text-xs text-[#AAB2C5]">${escapeHtml(tFr.checkout.selectedPlan)}</p>
                <p id="selectedPlanTitle" class="font-display font-semibold text-white"></p>
              </div>
              <span id="selectedPlanPrice" class="font-mono-tabular text-lg font-bold text-[#1769FF]"></span>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label data-i18n="checkout.fullName" class="block text-xs font-medium text-[#AAB2C5] mb-1.5">${escapeHtml(tFr.checkout.fullName)}</label>
                <input type="text" id="chkName" required maxlength="120" class="w-full px-3.5 py-2.5 rounded-xl bg-[#101A35]/50 border border-white/12 text-sm text-white focus:outline-none focus:border-[#1769FF]" />
              </div>
              <div>
                <label data-i18n="checkout.email" class="block text-xs font-medium text-[#AAB2C5] mb-1.5">${escapeHtml(tFr.checkout.email)}</label>
                <input type="email" id="chkEmail" required maxlength="160" class="w-full px-3.5 py-2.5 rounded-xl bg-[#101A35]/50 border border-white/12 text-sm text-white focus:outline-none focus:border-[#1769FF]" />
              </div>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label data-i18n="checkout.phone" class="block text-xs font-medium text-[#AAB2C5] mb-1.5">${escapeHtml(tFr.checkout.phone)}</label>
                <input type="tel" id="chkPhone" required maxlength="40" class="w-full px-3.5 py-2.5 rounded-xl bg-[#101A35]/50 border border-white/12 text-sm text-white focus:outline-none focus:border-[#1769FF]" />
              </div>
              <div>
                <label data-i18n="checkout.deviceLabel" class="block text-xs font-medium text-[#AAB2C5] mb-1.5">${escapeHtml(tFr.checkout.deviceLabel)}</label>
                <select id="chkDevice" class="w-full px-3.5 py-2.5 rounded-xl bg-[#101A35] border border-white/12 text-sm text-white focus:outline-none focus:border-[#1769FF]">
                  <option>Smart TV (Samsung / LG / Android TV)</option>
                  <option>Apple TV 4K</option>
                  <option>Box Android / Fire TV / NVIDIA Shield</option>
                  <option>Smartphone / Tablette (iOS / Android)</option>
                  <option>PC / Mac</option>
                </select>
              </div>
            </div>
            <div>
              <label data-i18n="checkout.paymentMethodLabel" class="block text-xs font-medium text-[#AAB2C5] mb-1.5">${escapeHtml(tFr.checkout.paymentMethodLabel)}</label>
              <select id="chkMethod" class="w-full px-3.5 py-2.5 rounded-xl bg-[#101A35] border border-white/12 text-sm text-white focus:outline-none focus:border-[#1769FF]">
                <option value="card">${escapeHtml(tFr.checkout.cardMethod)}</option>
                <option value="sepa">${escapeHtml(tFr.checkout.sepaMethod)}</option>
                <option value="paypal">${escapeHtml(tFr.checkout.paypalMethod)}</option>
              </select>
            </div>
            <label class="flex items-start gap-2.5 text-xs text-[#AAB2C5] cursor-pointer">
              <input type="checkbox" id="chkGdpr" checked class="mt-0.5 w-4 h-4 rounded text-[#1769FF]" />
              <span data-i18n="checkout.gdprConsent">${escapeHtml(tFr.checkout.gdprConsent)}</span>
            </label>
            <p id="chkError" class="hidden text-xs text-rose-400"></p>
            <button type="submit" data-i18n="checkout.payNow" class="w-full py-3.5 px-5 rounded-xl bg-gradient-to-r from-[#1769FF] to-[#7957FF] hover:opacity-95 text-sm font-semibold text-white">${escapeHtml(tFr.checkout.payNow)}</button>
          </form>
        </div>
      </div>
    </div>

    <!-- Legal Modal -->
    <div id="legalModal" class="hidden fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4" role="dialog" aria-modal="true">
      <div class="w-full max-w-2xl rounded-2xl bg-[#080B14] border border-white/15 shadow-2xl overflow-hidden">
        <div class="px-6 py-4 bg-[#101A35] border-b border-white/10 flex items-center justify-between">
          <h2 id="legalModalTitle" class="font-display text-lg font-bold text-white"></h2>
          <button type="button" id="closeLegalBtn" aria-label="Fermer" class="w-9 h-9 rounded-lg hover:bg-white/10 flex items-center justify-center text-[#AAB2C5] hover:text-white">✕</button>
        </div>
        <div id="legalModalBody" class="p-6 sm:p-8 max-h-[75vh] overflow-y-auto text-sm text-[#AAB2C5] leading-relaxed space-y-4"></div>
      </div>
    </div>

    <!-- Cookie Banner -->
    <div id="cookieBanner" class="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-6 sm:max-w-md z-40 rounded-2xl bg-[#101A35] border border-white/15 p-4 shadow-2xl">
      <p data-i18n="cookies.bannerTitle" class="font-display text-sm font-semibold text-white mb-1">${escapeHtml(tFr.cookies.bannerTitle)}</p>
      <p data-i18n="cookies.bannerDesc" class="text-xs text-[#AAB2C5] leading-relaxed mb-3.5">${escapeHtml(tFr.cookies.bannerDesc)}</p>
      <div class="flex flex-wrap items-center gap-2">
        <button type="button" id="cookieAcceptBtn" data-i18n="cookies.acceptAll" class="px-3.5 py-2 rounded-lg bg-[#1769FF] hover:bg-[#1769FF]/90 text-xs font-semibold text-white">${escapeHtml(tFr.cookies.acceptAll)}</button>
        <button type="button" id="cookieEssentialBtn" data-i18n="cookies.essentialOnly" class="px-3.5 py-2 rounded-lg bg-[#080B14] border border-white/12 text-xs font-medium text-white hover:bg-white/5">${escapeHtml(tFr.cookies.essentialOnly)}</button>
      </div>
    </div>

    <script id="nova-data" type="application/json">${safeInlineJson(payload)}</script>
    <script>
      (function () {
        var DATA = JSON.parse(document.getElementById('nova-data').textContent || '{}');
        var state = {
          locale: 'fr',
          selectedPlanId: (DATA.plans[2] && DATA.plans[2].id) || (DATA.plans[0] && DATA.plans[0].id) || '',
          postersAnimated: true,
          channelsAnimated: true,
          activePosterIndex: 0,
          openFaqIndex: 0
        };

        function esc(str) {
          return String(str == null ? '' : str)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
        }

        function byPath(obj, path) {
          return path.split('.').reduce(function (acc, k) {
            return acc && acc[k] !== undefined ? acc[k] : '';
          }, obj);
        }

        function setLocale(loc) {
          state.locale = loc;
          document.documentElement.lang = loc;
          document.documentElement.dir = loc === 'ar' ? 'rtl' : 'ltr';
          var t = DATA.translations[loc] || DATA.translations.fr;
          document.getElementById('langBadge').textContent = loc.toUpperCase();

          document.querySelectorAll('[data-i18n]').forEach(function (el) {
            var val = byPath(t, el.getAttribute('data-i18n'));
            if (typeof val === 'string' && val) el.textContent = val;
          });

          var sc = DATA.siteContent;
          document.getElementById('heroTitle').textContent = loc === 'fr' ? sc.heroTitleFr : loc === 'en' ? sc.heroTitleEn : sc.heroTitleAr;
          document.getElementById('heroSubtitle').textContent = loc === 'fr' ? sc.heroSubtitleFr : loc === 'en' ? sc.heroSubtitleEn : sc.heroSubtitleAr;
          document.getElementById('licensingNotice').textContent = loc === 'fr' ? sc.licensingNoticeFr : loc === 'en' ? sc.licensingNoticeEn : sc.licensingNoticeAr;
          document.getElementById('avantagesCaption').textContent =
            loc === 'fr'
              ? 'Flux optimisés pour les téléviseurs grand format et la fibre optique.'
              : loc === 'en'
                ? 'Streams calibrated for large-format OLED panels and fiber connections.'
                : 'بث محسن لشاشات OLED الكبيرة واتصالات الألياف البصرية.';

          document.querySelectorAll('.footer-lang').forEach(function (btn) {
            var active = btn.getAttribute('data-set-locale') === loc;
            btn.className = active
              ? 'footer-lang px-2 py-1 rounded text-white bg-white/10'
              : 'footer-lang px-2 py-1 rounded hover:text-white';
          });

          renderPricing();
          renderPosters();
          renderChannelsHighlights();
          renderAdvantages();
          renderDevices();
          renderReviews();
          renderFaq();
          updateAnimLabels();
          updateSelectedPlanSummary();
        }

        function renderPricing() {
          var t = DATA.translations[state.locale];
          var grid = document.getElementById('pricingGrid');
          grid.innerHTML = DATA.plans.map(function (plan) {
            var name = state.locale === 'fr' ? plan.nameFr : state.locale === 'en' ? plan.nameEn : plan.nameAr;
            var feats = state.locale === 'fr' ? plan.featuresFr : state.locale === 'en' ? plan.featuresEn : plan.featuresAr;
            var duration = plan.durationMonths === 1 ? '1 ' + t.pricing.monthUnitSingular : plan.durationMonths + ' ' + t.pricing.monthsUnit;
            var monthly = (plan.priceEur / plan.durationMonths).toFixed(2);
            var kicker = plan.isHighlighted
              ? '<p class="text-xs font-semibold text-[#7957FF]">' + esc(t.pricing.annualHighlight) + '</p>'
              : '<p class="text-xs font-medium text-[#AAB2C5]">' + esc(duration) + '</p>';
            var eq = plan.durationMonths >= 12 ? t.pricing.perMonthEquivalent : monthly + ' € / ' + t.pricing.monthUnitSingular;
            var cardCls = plan.isHighlighted
              ? 'bg-gradient-to-b from-[#101A35] via-[#101A35] to-[#0c1328] border border-[#7957FF]/70 shadow-2xl shadow-[#7957FF]/15'
              : 'bg-[#101A35]/70 border border-white/10';
            var btnCls = plan.isHighlighted
              ? 'bg-gradient-to-r from-[#1769FF] to-[#7957FF] hover:opacity-95 text-white shadow-lg shadow-[#1769FF]/25'
              : 'bg-[#1769FF] hover:bg-[#1769FF]/90 text-white';

            return (
              '<div class="relative rounded-2xl p-7 lg:p-8 flex flex-col justify-between transition-transform duration-200 hover:-translate-y-0.5 ' + cardCls + '">' +
              '<div>' +
              '<div class="min-h-[22px] mb-3">' + kicker + '</div>' +
              '<h3 class="font-display text-xl font-bold text-white mb-4">' + esc(name) + '</h3>' +
              '<div class="flex items-baseline gap-2.5 mb-2">' +
              '<span class="font-display font-bold text-4xl lg:text-5xl text-white font-mono-tabular">' + esc(plan.priceEur) + ' €</span>' +
              '<span class="text-sm text-[#AAB2C5]">/ ' + esc(duration) + '</span>' +
              '</div>' +
              '<p class="text-xs text-[#AAB2C5] font-mono-tabular mb-7">' + esc(eq) + '</p>' +
              '<div class="border-t border-white/10 pt-6 mb-8"><ul class="space-y-3.5">' +
              feats.map(function (f) {
                return '<li class="flex items-start gap-3 text-sm text-[#AAB2C5]"><span class="text-[#1769FF] font-bold">✓</span><span class="text-white/90 leading-snug">' + esc(f) + '</span></li>';
              }).join('') +
              '</ul></div></div>' +
              '<div>' +
              '<button type="button" data-select-plan="' + esc(plan.id) + '" class="w-full py-3.5 px-5 rounded-xl text-sm font-semibold transition-all whitespace-nowrap ' + btnCls + '">' + esc(t.pricing.chooseButton) + '</button>' +
              '<p class="mt-3 text-center text-[11px] text-[#AAB2C5]">' + esc(t.pricing.vatIncluded) + '</p>' +
              '</div></div>'
            );
          }).join('');

          grid.querySelectorAll('[data-select-plan]').forEach(function (btn) {
            btn.addEventListener('click', function () {
              openCheckout(btn.getAttribute('data-select-plan'));
            });
          });
        }

        function renderPosters() {
          var wrap = document.getElementById('cinemaPostersWrap');
          var grid = document.getElementById('cinemaPostersGrid');
          wrap.classList.toggle('nova-paused', !state.postersAnimated);
          var cardDir = state.locale === 'ar' ? 'rtl' : 'ltr';
          var renderGroup = function (dup) {
            return '<div ' + (dup ? 'aria-hidden="true" ' : '') + 'class="flex items-stretch gap-4 sm:gap-5 shrink-0">' +
              DATA.cinemaPosters.map(function (p, idx) {
                var title = state.locale === 'fr' ? p.titleFr : state.locale === 'en' ? p.titleEn : p.titleAr;
                var meta = state.locale === 'fr' ? p.metaFr : state.locale === 'en' ? p.metaEn : p.metaAr;
                var active = idx === state.activePosterIndex;
                var borderCls = active ? 'border-[#1769FF] shadow-xl shadow-[#1769FF]/20 -translate-y-1.5' : 'border-white/10 hover:border-white/30';
                return (
                  '<button type="button" data-poster-idx="' + idx + '" dir="' + cardDir + '" class="group relative w-[165px] sm:w-[190px] lg:w-[205px] shrink-0 text-start rounded-2xl overflow-hidden bg-[#101A35] border transition-all duration-300 ' + borderCls + '">' +
                  '<div class="relative aspect-[3/4] w-full overflow-hidden bg-[#0B1020]">' +
                  '<img src="' + p.src + '" alt="' + (dup ? '' : esc(title)) + '" class="w-full h-full object-cover object-top transition-transform duration-300 ease-out group-hover:scale-105" />' +
                  '</div>' +
                  '<div class="p-3 bg-[#101A35] border-t border-white/10">' +
                  '<p class="font-display text-xs sm:text-sm font-semibold text-white leading-snug truncate">' + esc(title) + '</p>' +
                  '<p class="text-[11px] text-[#AAB2C5] mt-0.5 truncate">' + esc(meta) + '</p>' +
                  '</div></button>'
                );
              }).join('') +
              '</div>';
          };
          grid.innerHTML = renderGroup(false) + renderGroup(true);

          grid.querySelectorAll('[data-poster-idx]').forEach(function (btn) {
            btn.addEventListener('click', function () {
              state.activePosterIndex = Number(btn.getAttribute('data-poster-idx'));
              renderPosters();
            });
          });
        }

        function renderChannelsHighlights() {
          var t = DATA.translations[state.locale];
          document.getElementById('channelsHighlights').innerHTML = t.channels.highlights.map(function (item) {
            return '<div class="rounded-xl bg-[#101A35]/70 border border-white/10 p-4"><h3 class="font-display text-sm font-semibold text-white mb-1">' + esc(item.title) + '</h3><p class="text-xs sm:text-sm text-[#AAB2C5] leading-relaxed">' + esc(item.desc) + '</p></div>';
          }).join('');
        }

        function renderAdvantages() {
          var t = DATA.translations[state.locale];
          document.getElementById('advantagesGrid').innerHTML = t.advantages.items.map(function (item) {
            return '<div class="rounded-xl bg-[#101A35]/60 border border-white/10 p-6"><h3 class="font-display text-base font-semibold text-white mb-2">' + esc(item.title) + '</h3><p class="text-sm text-[#AAB2C5] leading-relaxed">' + esc(item.desc) + '</p></div>';
          }).join('');
        }

        function renderDevices() {
          var t = DATA.translations[state.locale];
          document.getElementById('devicesGrid').innerHTML = t.devices.list.map(function (dev) {
            return '<div class="rounded-xl bg-[#080B14]/80 border border-white/10 p-5 flex items-start gap-4"><div class="w-10 h-10 rounded-lg bg-[#7957FF]/15 text-[#7957FF] flex items-center justify-center shrink-0">📺</div><div><h3 class="font-display text-sm font-semibold text-white mb-1">' + esc(dev.name) + '</h3><p class="text-xs text-[#AAB2C5] leading-relaxed">' + esc(dev.detail) + '</p></div></div>';
          }).join('');
        }

        function renderReviews() {
          document.getElementById('reviewsGrid').innerHTML = DATA.testimonials.map(function (tm) {
            var label = state.locale === 'fr' ? tm.planLabelFr : state.locale === 'en' ? tm.planLabelEn : tm.planLabelAr;
            var quote = state.locale === 'fr' ? tm.quoteFr : state.locale === 'en' ? tm.quoteEn : tm.quoteAr;
            return (
              '<article class="rounded-2xl bg-[#101A35]/70 border border-white/10 p-7 flex flex-col justify-between">' +
              '<div><div class="flex items-center gap-1 mb-5 text-[#1769FF]">★★★★★</div>' +
              '<p class="text-sm sm:text-[15px] text-white/90 leading-relaxed mb-7">“' + esc(quote) + '”</p></div>' +
              '<div class="flex items-center gap-3.5 pt-5 border-t border-white/10">' +
              '<img src="' + tm.avatar + '" alt="' + esc(tm.name) + '" class="w-11 h-11 rounded-full object-cover border border-white/15 shrink-0" />' +
              '<div class="min-w-0"><p class="text-sm font-semibold text-white truncate">' + esc(tm.name) + '</p><p class="text-xs text-[#AAB2C5] truncate">' + esc(tm.city) + ' · ' + esc(label) + '</p></div>' +
              '</div></article>'
            );
          }).join('');
        }

        function renderFaq() {
          var t = DATA.translations[state.locale];
          var list = document.getElementById('faqList');
          list.innerHTML = t.faq.items.map(function (item, idx) {
            var open = state.openFaqIndex === idx;
            return (
              '<div class="rounded-xl bg-[#101A35]/70 border border-white/10 overflow-hidden">' +
              '<button type="button" data-faq-idx="' + idx + '" aria-expanded="' + open + '" class="w-full px-6 py-5 text-start flex items-center justify-between gap-4 hover:bg-white/[0.02] transition-colors">' +
              '<span class="font-display text-base font-semibold text-white">' + esc(item.q) + '</span>' +
              '<span class="text-[#AAB2C5] text-sm transition-transform ' + (open ? 'rotate-180 text-[#1769FF]' : '') + '">▾</span>' +
              '</button>' +
              (open ? '<div class="px-6 pb-5 pt-1 text-sm text-[#AAB2C5] leading-relaxed border-t border-white/5">' + esc(item.a) + '</div>' : '') +
              '</div>'
            );
          }).join('');

          list.querySelectorAll('[data-faq-idx]').forEach(function (btn) {
            btn.addEventListener('click', function () {
              var idx = Number(btn.getAttribute('data-faq-idx'));
              state.openFaqIndex = state.openFaqIndex === idx ? null : idx;
              renderFaq();
            });
          });
        }

        function updateAnimLabels() {
          var t = DATA.translations[state.locale];
          document.getElementById('postersAnimLabel').textContent = state.postersAnimated ? t.showcase.pauseAnim : t.showcase.playAnim;
          document.getElementById('channelsAnimLabel').textContent = state.channelsAnimated ? t.showcase.pauseAnim : t.showcase.playAnim;
          document.getElementById('channelsCardFrame').classList.toggle('nova-paused', !state.channelsAnimated);
        }

        function currentPlan() {
          return DATA.plans.find(function (p) { return p.id === state.selectedPlanId; }) || DATA.plans[0];
        }

        function updateSelectedPlanSummary() {
          var p = currentPlan();
          if (!p) return;
          var name = state.locale === 'fr' ? p.nameFr : state.locale === 'en' ? p.nameEn : p.nameAr;
          document.getElementById('selectedPlanTitle').textContent = name;
          document.getElementById('selectedPlanPrice').textContent = p.priceEur + ' €';
        }

        function openCheckout(planId) {
          if (planId) state.selectedPlanId = planId;
          updateSelectedPlanSummary();
          document.getElementById('checkoutConfirmed').classList.add('hidden');
          document.getElementById('checkoutForm').classList.remove('hidden');
          document.getElementById('chkError').classList.add('hidden');
          document.getElementById('checkoutModal').classList.remove('hidden');
        }

        function closeCheckout() {
          document.getElementById('checkoutModal').classList.add('hidden');
        }

        document.getElementById('langToggleBtn').addEventListener('click', function () {
          document.getElementById('langMenu').classList.toggle('hidden');
        });
        document.querySelectorAll('[data-set-locale]').forEach(function (btn) {
          btn.addEventListener('click', function () {
            setLocale(btn.getAttribute('data-set-locale'));
            document.getElementById('langMenu').classList.add('hidden');
          });
        });

        document.getElementById('mobileMenuBtn').addEventListener('click', function () {
          document.getElementById('mobileMenu').classList.toggle('hidden');
        });
        document.querySelectorAll('.mobile-nav-link').forEach(function (a) {
          a.addEventListener('click', function () {
            document.getElementById('mobileMenu').classList.add('hidden');
          });
        });

        document.getElementById('headerCartBtn').addEventListener('click', function () {
          openCheckout(state.selectedPlanId);
        });
        document.getElementById('closeCheckoutBtn').addEventListener('click', closeCheckout);
        document.getElementById('confCloseBtn').addEventListener('click', closeCheckout);

        document.getElementById('togglePostersAnimBtn').addEventListener('click', function () {
          state.postersAnimated = !state.postersAnimated;
          renderPosters();
          updateAnimLabels();
        });
        document.getElementById('toggleChannelsAnimBtn').addEventListener('click', function () {
          state.channelsAnimated = !state.channelsAnimated;
          updateAnimLabels();
        });

        document.getElementById('checkoutForm').addEventListener('submit', function (e) {
          e.preventDefault();
          var name = document.getElementById('chkName').value.trim();
          var email = document.getElementById('chkEmail').value.trim();
          var phone = document.getElementById('chkPhone').value.trim();
          var gdpr = document.getElementById('chkGdpr').checked;
          var errEl = document.getElementById('chkError');
          if (name.length < 2 || email.indexOf('@') === -1 || phone.length < 6 || !gdpr) {
            errEl.textContent =
              state.locale === 'fr'
                ? 'Veuillez compléter les champs requis et accepter les conditions.'
                : state.locale === 'en'
                  ? 'Please complete the required fields and accept the terms.'
                  : 'يرجى إكمال الحقول المطلوبة والموافقة على الشروط.';
            errEl.classList.remove('hidden');
            return;
          }
          var p = currentPlan();
          var orderNum = 'NOVA-' + Math.floor(100000 + Math.random() * 900000);
          var payRef = 'NVP-' + Date.now().toString(36).toUpperCase();
          document.getElementById('confOrderNumber').textContent = orderNum;
          document.getElementById('confPaymentRef').textContent = payRef;
          var msg = 'Bonjour AMINE NOVA, commande ' + orderNum + ' (' + p.nameFr + ' - ' + p.priceEur + '€) pour ' + name;
          document.getElementById('confWhatsappLink').href = 'https://wa.me/' + DATA.whatsappDigits + '?text=' + encodeURIComponent(msg);
          document.getElementById('checkoutForm').classList.add('hidden');
          document.getElementById('checkoutConfirmed').classList.remove('hidden');
        });

        document.getElementById('supportForm').addEventListener('submit', function (e) {
          e.preventDefault();
          var name = document.getElementById('supName').value.trim();
          var email = document.getElementById('supEmail').value.trim();
          var subj = document.getElementById('supSubject').value.trim();
          var msg = document.getElementById('supMessage').value.trim();
          if (name.length < 2 || email.indexOf('@') === -1 || subj.length < 2 || msg.length < 5) {
            var errEl = document.getElementById('supError');
            errEl.textContent = 'Veuillez remplir tous les champs requis.';
            errEl.classList.remove('hidden');
            return;
          }
          document.getElementById('supError').classList.add('hidden');
          document.getElementById('supportForm').classList.add('hidden');
          document.getElementById('supportSuccessBox').classList.remove('hidden');
          document.getElementById('supportForm').reset();
        });
        document.getElementById('supportResetBtn').addEventListener('click', function () {
          document.getElementById('supportSuccessBox').classList.add('hidden');
          document.getElementById('supportForm').classList.remove('hidden');
        });

        var legalContent = {
          privacy: {
            title: 'Politique de confidentialité & RGPD',
            body: '<p class="text-white font-medium">1. Collecte et protection des données personnelles</p><p>AMINE NOVA collecte uniquement les données strictement nécessaires au traitement des commandes et à l’assistance client.</p><p class="text-white font-medium">2. Vos droits RGPD</p><p>Vous disposez d’un droit d’accès, de rectification et de suppression en écrivant à ' + esc(DATA.siteContent.supportEmail) + '.</p>'
          },
          terms: {
            title: 'Conditions Générales de Vente (CGV)',
            body: '<p class="text-white font-medium">1. Offres d’abonnement</p><p>Formules numériques AMINE NOVA : 1 mois (15 €), 6 mois (50 €), 12 mois (80 € TTC), paiement unique sans renouvellement forcé.</p>'
          },
          legal: {
            title: 'Mentions légales & Licences',
            body: '<p class="text-white font-medium">AMINE NOVA Digital</p><p>' + esc(DATA.siteContent.licensingNoticeFr) + '</p>'
          },
          cookies: {
            title: 'Gestion des cookies',
            body: '<p>Cookies essentiels utilisés localement pour mémoriser vos préférences d’affichage.</p>'
          }
        };

        document.querySelectorAll('[data-legal]').forEach(function (btn) {
          btn.addEventListener('click', function () {
            var key = btn.getAttribute('data-legal');
            var info = legalContent[key] || legalContent.legal;
            document.getElementById('legalModalTitle').textContent = info.title;
            document.getElementById('legalModalBody').innerHTML = info.body;
            document.getElementById('legalModal').classList.remove('hidden');
          });
        });
        document.getElementById('closeLegalBtn').addEventListener('click', function () {
          document.getElementById('legalModal').classList.add('hidden');
        });

        function hideCookies() {
          document.getElementById('cookieBanner').classList.add('hidden');
        }
        document.getElementById('cookieAcceptBtn').addEventListener('click', hideCookies);
        document.getElementById('cookieEssentialBtn').addEventListener('click', hideCookies);

        window.setInterval(function () {
          if (!state.postersAnimated) return;
          state.activePosterIndex = (state.activePosterIndex + 1) % DATA.cinemaPosters.length;
          renderPosters();
        }, 3200);

        setLocale('fr');
      })();
    </script>
  </body>
</html>
`;
}
