import React from 'react';
import { CheckCircle } from 'lucide-react';
import { IPPON_FEATURED_PHOTOS } from '../data/defaults';
import type { Locale, Plan } from '../types';
import type { TranslationBundle } from '../i18n/translations';

interface PricingSectionProps {
  locale: Locale;
  plans: Plan[];
  t: TranslationBundle;
  onSelectPlan: (plan: Plan) => void;
}

export const PricingSection: React.FC<PricingSectionProps> = ({
  locale,
  plans,
  t,
  onSelectPlan,
}) => {
  const visiblePlans = plans
    .filter((p) => p.isActive)
    .sort((a, b) => a.sortOrder - b.sortOrder);

  return (
    <section id="abonnements" className="py-20 lg:py-24 bg-[#080B14] border-b border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-12 lg:mb-14">
          <p className="text-xs sm:text-sm font-medium text-[#1769FF] mb-2">
            {t.pricing.kicker}
          </p>
          <h2
            className="font-display font-bold text-white tracking-tight mb-4"
            style={{ fontSize: 'clamp(1.75rem, 3vw, 2.5rem)', textWrap: 'balance' }}
          >
            {t.pricing.title}
          </h2>
          <p className="text-base text-[#AAB2C5] leading-relaxed">{t.pricing.subtitle}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8 items-stretch">
          {visiblePlans.map((plan) => {
            const name =
              locale === 'fr' ? plan.nameFr : locale === 'en' ? plan.nameEn : plan.nameAr;
            const features =
              locale === 'fr'
                ? plan.featuresFr
                : locale === 'en'
                  ? plan.featuresEn
                  : plan.featuresAr;
            const durationText =
              plan.durationMonths === 1
                ? `1 ${t.pricing.monthUnitSingular}`
                : `${plan.durationMonths} ${t.pricing.monthsUnit}`;
            const monthlyEquivalent = (plan.priceEur / plan.durationMonths).toFixed(2);

            return (
              <div
                key={plan.id}
                className={`relative rounded-2xl p-7 lg:p-8 flex flex-col justify-between transition-transform duration-200 hover:-translate-y-0.5 ${
                  plan.isHighlighted
                    ? 'bg-gradient-to-b from-[#101A35] via-[#101A35] to-[#0c1328] border border-[#7957FF]/70 shadow-2xl shadow-[#7957FF]/15'
                    : 'bg-[#101A35]/70 border border-white/10'
                }`}
              >
                <div>
                  {/* Quiet text kicker without pill enclosure */}
                  <div className="min-h-[22px] mb-3">
                    {plan.isHighlighted ? (
                      <p className="text-xs font-semibold text-[#7957FF]">
                        {t.pricing.annualHighlight}
                      </p>
                    ) : (
                      <p className="text-xs font-medium text-[#AAB2C5]">{durationText}</p>
                    )}
                  </div>

                  <h3 className="font-display text-xl font-bold text-white mb-4">{name}</h3>

                  <div className="flex items-baseline gap-2.5 mb-2">
                    <span className="font-display font-bold text-4xl lg:text-5xl text-white font-mono-tabular">
                      {plan.priceEur} €
                    </span>
                    <span className="text-sm text-[#AAB2C5]">/ {durationText}</span>
                  </div>

                  <p className="text-xs text-[#AAB2C5] font-mono-tabular mb-7">
                    {plan.durationMonths >= 12
                      ? t.pricing.perMonthEquivalent
                      : `${monthlyEquivalent} € / ${t.pricing.monthUnitSingular}`}
                  </p>

                  <div className="border-t border-white/10 pt-6 mb-8">
                    <ul className="space-y-3.5">
                      {features.map((feat, idx) => (
                        <li key={idx} className="flex items-start gap-3 text-sm text-[#AAB2C5]">
                          <CheckCircle
                            className={`w-4 h-4 mt-0.5 shrink-0 ${
                              plan.isHighlighted ? 'text-[#7957FF]' : 'text-[#1769FF]'
                            }`}
                            aria-hidden="true"
                          />
                          <span className="text-white/90 leading-snug">{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div>
                  <button
                    type="button"
                    onClick={() => onSelectPlan(plan)}
                    className={`w-full py-3.5 px-5 rounded-xl text-sm font-semibold transition-all whitespace-nowrap ${
                      plan.isHighlighted
                        ? 'bg-gradient-to-r from-[#1769FF] to-[#7957FF] hover:opacity-95 text-white shadow-lg shadow-[#1769FF]/25'
                        : 'bg-[#1769FF] hover:bg-[#1769FF]/90 text-white'
                    }`}
                  >
                    {t.pricing.chooseButton}
                  </button>
                  <p className="mt-3 text-center text-[11px] text-[#AAB2C5]">
                    {t.pricing.vatIncluded}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Visual Showcase of Uploaded IPTV Offers & Hardware */}
        <div className="mt-14 pt-12 border-t border-white/10">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {IPPON_FEATURED_PHOTOS.map((photo) => {
              const title =
                locale === 'fr' ? photo.titleFr : locale === 'en' ? photo.titleEn : photo.titleAr;
              const desc =
                locale === 'fr' ? photo.descFr : locale === 'en' ? photo.descEn : photo.descAr;
              return (
                <div
                  key={photo.id}
                  className="rounded-2xl overflow-hidden bg-[#101A35]/70 border border-white/10 flex flex-col"
                >
                  <div
                    className={`h-64 w-full flex items-center justify-center p-3 ${
                      photo.lightBackdrop ? 'bg-white' : 'bg-[#080B14]'
                    }`}
                  >
                    <img
                      src={photo.src}
                      alt={title}
                      loading="lazy"
                      className="max-h-full max-w-full w-auto h-auto object-contain"
                    />
                  </div>
                  <div className="p-5 flex-1">
                    <h3 className="font-display text-base font-semibold text-white mb-1.5">
                      {title}
                    </h3>
                    <p className="text-xs sm:text-sm text-[#AAB2C5] leading-relaxed">{desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
