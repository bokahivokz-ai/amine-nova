import React, { useEffect, useState } from 'react';
import { Film, Pause, Play, Tv } from 'lucide-react';
import { MotionConfig, motion } from 'motion/react';
import { ASSETS, CINEMA_POSTERS } from '../data/defaults';
import type { Locale } from '../types';
import type { TranslationBundle } from '../i18n/translations';

interface MediaShowcaseSectionsProps {
  locale: Locale;
  t: TranslationBundle;
  onExplorePlans: () => void;
}

export const MediaShowcaseSections: React.FC<MediaShowcaseSectionsProps> = ({
  locale,
  t,
  onExplorePlans,
}) => {
  const [postersAnimated, setPostersAnimated] = useState(true);
  const [channelsAnimated, setChannelsAnimated] = useState(true);
  const [activePosterIndex, setActivePosterIndex] = useState(0);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (!postersAnimated) return;
    const timer = window.setInterval(() => {
      setActivePosterIndex((prev) => (prev + 1) % CINEMA_POSTERS.length);
    }, 3200);
    return () => window.clearInterval(timer);
  }, [postersAnimated]);

  const markFailed = (id: string) => {
    setFailedImages((prev) => ({ ...prev, [id]: true }));
  };

  return (
    <MotionConfig reducedMotion="user">
      {/* 1. Cinema & VOD 4K Animated Posters Gallery */}
      <section
        id="catalogue"
        className="py-20 lg:py-24 bg-[#080B14] border-b border-white/10 overflow-hidden"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-12">
            <div className="max-w-2xl">
              <p className="text-xs sm:text-sm font-medium text-[#1769FF] mb-2">
                {t.showcase.kicker}
              </p>
              <h2
                className="font-display font-bold text-white tracking-tight mb-3"
                style={{ fontSize: 'clamp(1.75rem, 3vw, 2.5rem)', textWrap: 'balance' }}
              >
                {t.showcase.title}
              </h2>
              <p className="text-base text-[#AAB2C5] leading-relaxed">{t.showcase.subtitle}</p>
            </div>

            <button
              type="button"
              onClick={() => setPostersAnimated((v) => !v)}
              aria-pressed={!postersAnimated}
              className="self-start sm:self-auto px-4 py-2 rounded-xl bg-[#101A35] hover:bg-[#101A35]/80 border border-white/12 text-xs font-medium text-white inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0"
            >
              {postersAnimated ? (
                <>
                  <Pause className="w-3.5 h-3.5 text-[#1769FF]" aria-hidden="true" />
                  <span>{t.showcase.pauseAnim}</span>
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5 text-[#1769FF]" aria-hidden="true" />
                  <span>{t.showcase.playAnim}</span>
                </>
              )}
            </button>
          </div>

          <div
            data-testid="cinema-posters-grid"
            className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 sm:gap-5"
          >
            {CINEMA_POSTERS.map((poster, index) => {
              const title =
                locale === 'fr'
                  ? poster.titleFr
                  : locale === 'en'
                    ? poster.titleEn
                    : poster.titleAr;
              const meta =
                locale === 'fr'
                  ? poster.metaFr
                  : locale === 'en'
                    ? poster.metaEn
                    : poster.metaAr;
              const isSpotlight = index === activePosterIndex;
              const isFailed = Boolean(failedImages[poster.id]);

              return (
                <motion.div
                  key={poster.id}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{
                    duration: 0.45,
                    delay: index * 0.06,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                >
                  <motion.button
                    type="button"
                    onClick={() => setActivePosterIndex(index)}
                    animate={
                      postersAnimated
                        ? {
                            y: isSpotlight ? -10 : [0, -6, 0],
                            scale: isSpotlight ? 1.02 : 1,
                          }
                        : { y: 0, scale: isSpotlight ? 1.02 : 1 }
                    }
                    transition={
                      postersAnimated && !isSpotlight
                        ? {
                            duration: 4.2,
                            repeat: Infinity,
                            ease: 'easeInOut',
                            delay: index * 0.35,
                          }
                        : { duration: 0.35, ease: [0.16, 1, 0.3, 1] }
                    }
                    className={`group relative w-full text-start rounded-2xl overflow-hidden bg-[#101A35] border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1769FF] ${
                      isSpotlight
                        ? 'border-[#1769FF] shadow-xl shadow-[#1769FF]/20'
                        : 'border-white/10 hover:border-white/30'
                    }`}
                  >
                    <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#0B1020]">
                      {isFailed ? (
                        <div className="w-full h-full flex flex-col items-center justify-center p-4 text-center bg-gradient-to-br from-[#101A35] to-[#080B14]">
                          <Film className="w-8 h-8 text-[#1769FF] mb-2" aria-hidden="true" />
                          <span className="text-xs font-semibold text-white">{title}</span>
                        </div>
                      ) : (
                        <img
                          src={poster.src}
                          alt={title}
                          loading="lazy"
                          referrerPolicy="no-referrer"
                          onError={() => markFailed(poster.id)}
                          className="w-full h-full object-cover object-top transition-transform duration-300 ease-out group-hover:scale-105"
                        />
                      )}

                      {/* Animated highlight sweep on spotlight poster */}
                      {postersAnimated && isSpotlight && (
                        <motion.div
                          aria-hidden="true"
                          initial={{ x: '-120%' }}
                          animate={{ x: '220%' }}
                          transition={{ duration: 1.6, ease: 'easeInOut' }}
                          className="pointer-events-none absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-white/20 to-transparent -skew-x-12"
                        />
                      )}
                    </div>

                    <div className="p-3 bg-[#101A35] border-t border-white/10">
                      <p className="font-display text-xs sm:text-sm font-semibold text-white leading-snug truncate">
                        {title}
                      </p>
                      <p className="text-[11px] text-[#AAB2C5] mt-0.5 truncate">{meta}</p>
                    </div>
                  </motion.button>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 2. Separate Animated TV Channels Bouquet Section */}
      <section
        id="chaines"
        className="py-20 lg:py-24 bg-[#0B1020] border-b border-white/10 overflow-hidden"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-5"
            >
              <p className="text-xs sm:text-sm font-medium text-[#7957FF] mb-2">
                {t.channels.kicker}
              </p>
              <h2
                className="font-display font-bold text-white tracking-tight mb-4"
                style={{ fontSize: 'clamp(1.75rem, 3vw, 2.5rem)', textWrap: 'balance' }}
              >
                {t.channels.title}
              </h2>
              <p className="text-base text-[#AAB2C5] leading-relaxed mb-5">
                {t.channels.subtitle}
              </p>
              <p className="text-xs font-medium text-[#1769FF] mb-7">
                {t.channels.categoriesLine}
              </p>

              <div className="space-y-4 mb-8">
                {t.channels.highlights.map((item) => (
                  <div
                    key={item.title}
                    className="rounded-xl bg-[#101A35]/70 border border-white/10 p-4"
                  >
                    <h3 className="font-display text-sm font-semibold text-white mb-1">
                      {item.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-[#AAB2C5] leading-relaxed">
                      {item.desc}
                    </p>
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={onExplorePlans}
                className="px-6 py-3.5 rounded-xl bg-gradient-to-r from-[#1769FF] to-[#7957FF] hover:opacity-95 text-sm font-semibold text-white shadow-lg shadow-[#1769FF]/20 transition-opacity whitespace-nowrap"
              >
                {t.channels.cta}
              </button>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-7"
            >
              <div className="rounded-2xl overflow-hidden bg-[#101A35] border border-white/12 shadow-2xl">
                {failedImages['channelsGrid'] ? (
                  <div className="aspect-[8/7] flex flex-col items-center justify-center p-8 text-center bg-gradient-to-br from-[#101A35] to-[#080B14]">
                    <Tv className="w-10 h-10 text-[#1769FF] mb-3" aria-hidden="true" />
                    <p className="font-display text-lg font-semibold text-white">
                      {t.channels.title}
                    </p>
                  </div>
                ) : (
                  <div
                    data-testid="channels-showcase-frame"
                    className="relative aspect-[8/7] overflow-hidden bg-[#0E3A8A]"
                  >
                    <motion.img
                      src={ASSETS.channelsGrid}
                      alt="Bouquet complet des chaînes TV francophones, sportives, documentaires et jeunesse AMINE NOVA"
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      onError={() => markFailed('channelsGrid')}
                      animate={
                        channelsAnimated
                          ? {
                              scale: [1, 1.035, 1],
                              y: [0, -5, 0],
                            }
                          : { scale: 1, y: 0 }
                      }
                      transition={
                        channelsAnimated
                          ? {
                              duration: 7,
                              repeat: Infinity,
                              ease: 'easeInOut',
                            }
                          : { duration: 0.25 }
                      }
                      className="w-full h-full object-contain"
                    />

                    {/* Continuous gentle light sweep across the channels grid */}
                    {channelsAnimated && (
                      <motion.div
                        aria-hidden="true"
                        animate={{ x: ['-130%', '230%'] }}
                        transition={{
                          duration: 4.5,
                          repeat: Infinity,
                          repeatDelay: 2.5,
                          ease: 'easeInOut',
                        }}
                        className="pointer-events-none absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-white/20 to-transparent -skew-x-12"
                      />
                    )}
                  </div>
                )}

                <div className="px-4 py-3 bg-[#101A35] border-t border-white/10 flex items-center justify-between gap-3">
                  <p className="text-xs sm:text-sm font-medium text-[#AAB2C5] truncate">
                    {t.channels.categoriesLine}
                  </p>
                  <button
                    type="button"
                    onClick={() => setChannelsAnimated((v) => !v)}
                    aria-pressed={!channelsAnimated}
                    aria-label={channelsAnimated ? t.showcase.pauseAnim : t.showcase.playAnim}
                    className="px-3 py-1.5 rounded-lg bg-[#080B14]/80 hover:bg-[#080B14] border border-white/15 inline-flex items-center gap-1.5 text-xs font-medium text-white transition-colors shrink-0"
                  >
                    {channelsAnimated ? (
                      <>
                        <Pause className="w-3.5 h-3.5 text-[#1769FF]" aria-hidden="true" />
                        <span>{t.showcase.pauseAnim}</span>
                      </>
                    ) : (
                      <>
                        <Play className="w-3.5 h-3.5 text-[#1769FF]" aria-hidden="true" />
                        <span>{t.showcase.playAnim}</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>
    </MotionConfig>
  );
};
