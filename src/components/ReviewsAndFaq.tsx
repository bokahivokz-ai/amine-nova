import React, { useState } from 'react';
import { Star, ChevronDown } from 'lucide-react';
import { TESTIMONIALS } from '../data/defaults';
import type { Locale } from '../types';
import type { TranslationBundle } from '../i18n/translations';

interface ReviewsAndFaqProps {
  locale: Locale;
  t: TranslationBundle;
}

export const ReviewsAndFaq: React.FC<ReviewsAndFaqProps> = ({ locale, t }) => {
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  return (
    <>
      {/* Customer Testimonials */}
      <section id="avis" className="py-20 lg:py-24 bg-[#080B14] border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-12">
            <p className="text-xs sm:text-sm font-medium text-[#1769FF] mb-2">
              {t.reviews.kicker}
            </p>
            <h2
              className="font-display font-bold text-white tracking-tight mb-3"
              style={{ fontSize: 'clamp(1.75rem, 3vw, 2.5rem)', textWrap: 'balance' }}
            >
              {t.reviews.title}
            </h2>
            <p className="text-base text-[#AAB2C5] leading-relaxed">{t.reviews.subtitle}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
            {TESTIMONIALS.map((item) => {
              const planLabel =
                locale === 'fr'
                  ? item.planLabelFr
                  : locale === 'en'
                    ? item.planLabelEn
                    : item.planLabelAr;
              const quote =
                locale === 'fr' ? item.quoteFr : locale === 'en' ? item.quoteEn : item.quoteAr;

              return (
                <article
                  key={item.id}
                  className="rounded-2xl bg-[#101A35]/70 border border-white/10 p-7 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center gap-1 mb-5" aria-label="5 sur 5">
                      {Array.from({ length: item.rating }).map((_, idx) => (
                        <Star
                          key={idx}
                          className="w-4 h-4 text-[#1769FF] fill-[#1769FF]"
                          aria-hidden="true"
                        />
                      ))}
                    </div>
                    <p className="text-sm sm:text-[15px] text-white/90 leading-relaxed mb-7">
                      “{quote}”
                    </p>
                  </div>

                  <div className="flex items-center gap-3.5 pt-5 border-t border-white/10">
                    <img
                      src={item.avatar}
                      alt={item.name}
                      referrerPolicy="no-referrer"
                      className="w-11 h-11 rounded-full object-cover border border-white/15 shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-white truncate">{item.name}</p>
                      <p className="text-xs text-[#AAB2C5] truncate">
                        {item.city} · {planLabel}
                      </p>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Interactive FAQ */}
      <section id="faq" className="py-20 lg:py-24 bg-[#101A35]/25 border-b border-white/10">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-12">
            <p className="text-xs sm:text-sm font-medium text-[#7957FF] mb-2">{t.faq.kicker}</p>
            <h2
              className="font-display font-bold text-white tracking-tight mb-3"
              style={{ fontSize: 'clamp(1.75rem, 3vw, 2.5rem)', textWrap: 'balance' }}
            >
              {t.faq.title}
            </h2>
            <p className="text-base text-[#AAB2C5] leading-relaxed">{t.faq.subtitle}</p>
          </div>

          <div className="space-y-3">
            {t.faq.items.map((item, idx) => {
              const isOpen = openFaqIndex === idx;
              return (
                <div
                  key={idx}
                  className="rounded-xl bg-[#101A35]/70 border border-white/10 overflow-hidden"
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                    className="w-full px-6 py-5 text-start flex items-center justify-between gap-4 hover:bg-white/[0.02] transition-colors"
                  >
                    <span className="font-display text-base font-semibold text-white">
                      {item.q}
                    </span>
                    <ChevronDown
                      className={`w-5 h-5 text-[#AAB2C5] shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180 text-[#1769FF]' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                  {isOpen && (
                    <div className="px-6 pb-5 pt-1 text-sm text-[#AAB2C5] leading-relaxed border-t border-white/5">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
};
