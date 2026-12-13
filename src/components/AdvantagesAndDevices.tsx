import React from 'react';
import { ShieldCheck, Tv, Monitor, Smartphone, Home } from 'lucide-react';
import { ASSETS } from '../data/defaults';
import type { Locale, SiteContent } from '../types';
import type { TranslationBundle } from '../i18n/translations';

interface AdvantagesAndDevicesProps {
  locale: Locale;
  content: SiteContent;
  t: TranslationBundle;
}

export const AdvantagesAndDevices: React.FC<AdvantagesAndDevicesProps> = ({
  locale,
  content,
  t,
}) => {
  const licensingNotice =
    locale === 'fr'
      ? content.licensingNoticeFr
      : locale === 'en'
        ? content.licensingNoticeEn
        : content.licensingNoticeAr;

  const deviceIcons = [Tv, Monitor, Smartphone, Home];

  return (
    <>
      {/* Advantages & Licensing Section */}
      <section id="avantages" className="py-20 lg:py-24 bg-[#080B14] border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-stretch">
            <div className="lg:col-span-7 flex flex-col justify-between">
              <div>
                <p className="text-xs sm:text-sm font-medium text-[#1769FF] mb-2">
                  {t.advantages.kicker}
                </p>
                <h2
                  className="font-display font-bold text-white tracking-tight mb-4"
                  style={{ fontSize: 'clamp(1.75rem, 3vw, 2.5rem)', textWrap: 'balance' }}
                >
                  {t.advantages.title}
                </h2>
                <p className="text-base text-[#AAB2C5] leading-relaxed mb-10 max-w-2xl">
                  {t.advantages.subtitle}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  {t.advantages.items.map((item) => (
                    <div
                      key={item.title}
                      className="rounded-xl bg-[#101A35]/60 border border-white/10 p-6"
                    >
                      <h3 className="font-display text-base font-semibold text-white mb-2">
                        {item.title}
                      </h3>
                      <p className="text-sm text-[#AAB2C5] leading-relaxed">{item.desc}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Licensing & Compliance Banner */}
              <div className="mt-8 rounded-xl bg-[#101A35] border border-[#1769FF]/30 p-5 flex items-start gap-4">
                <div className="w-10 h-10 rounded-lg bg-[#1769FF]/15 text-[#1769FF] flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-5 h-5" aria-hidden="true" />
                </div>
                <p className="text-xs sm:text-sm text-[#AAB2C5] leading-relaxed">
                  {licensingNotice}
                </p>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="h-full min-h-[320px] rounded-2xl overflow-hidden bg-[#101A35] border border-white/10 relative">
                <img
                  src={ASSETS.contentCinema}
                  alt="Optique cinéma 4K symbolisant les programmes sous licence AMINE NOVA"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover lg:h-full"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#080B14]/85 via-transparent to-transparent"
                />
                <div className="absolute bottom-6 left-6 right-6">
                  <p className="text-xs font-medium text-[#1769FF] mb-1">
                    4K Ultra HD · H.265 HEVC
                  </p>
                  <p className="text-sm font-medium text-white">
                    {locale === 'fr'
                      ? 'Flux optimisés pour les téléviseurs grand format et la fibre optique.'
                      : locale === 'en'
                        ? 'Streams calibrated for large-format OLED panels and fiber connections.'
                        : 'بث محسن لشاشات OLED الكبيرة واتصالات الألياف البصرية.'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Compatible Devices Section */}
      <section id="appareils" className="py-20 lg:py-24 bg-[#101A35]/35 border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 order-2 lg:order-1">
              <div className="h-full min-h-[280px] rounded-2xl overflow-hidden bg-[#080B14] border border-white/10 relative">
                <img
                  src={ASSETS.devicesShowcase}
                  alt="Téléviseur, tablette, smartphone et boîtier streaming compatibles AMINE NOVA"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover lg:h-full"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#080B14]/70 via-transparent to-transparent"
                />
              </div>
            </div>

            <div className="lg:col-span-6 order-1 lg:order-2 flex flex-col justify-center">
              <p className="text-xs sm:text-sm font-medium text-[#7957FF] mb-2">
                {t.devices.kicker}
              </p>
              <h2
                className="font-display font-bold text-white tracking-tight mb-4"
                style={{ fontSize: 'clamp(1.75rem, 3vw, 2.5rem)', textWrap: 'balance' }}
              >
                {t.devices.title}
              </h2>
              <p className="text-base text-[#AAB2C5] leading-relaxed mb-8">
                {t.devices.subtitle}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {t.devices.list.map((device, index) => {
                  const Icon = deviceIcons[index % deviceIcons.length];
                  return (
                    <div
                      key={device.name}
                      className="rounded-xl bg-[#080B14]/80 border border-white/10 p-5 flex items-start gap-4"
                    >
                      <div className="w-10 h-10 rounded-lg bg-[#7957FF]/15 text-[#7957FF] flex items-center justify-center shrink-0">
                        <Icon className="w-5 h-5" aria-hidden="true" />
                      </div>
                      <div>
                        <h3 className="font-display text-sm font-semibold text-white mb-1">
                          {device.name}
                        </h3>
                        <p className="text-xs text-[#AAB2C5] leading-relaxed">{device.detail}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};
