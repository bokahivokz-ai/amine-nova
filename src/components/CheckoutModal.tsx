import React, { useState } from 'react';
import { X, CreditCard, ShieldCheck, CheckCircle, MessageCircle, Lock } from 'lucide-react';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { auth, authFetch, db, handleFirestoreError, OperationType } from '../firebase';
import type { Locale, Order, PaymentMethod, Plan, SiteContent } from '../types';
import type { TranslationBundle } from '../i18n/translations';

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  locale: Locale;
  t: TranslationBundle;
  plans: Plan[];
  selectedPlan: Plan | null;
  onSelectPlan: (plan: Plan) => void;
  content: SiteContent;
  onOrderCreated: (order: Order) => void;
}

export const CheckoutModal: React.FC<CheckoutModalProps> = ({
  isOpen,
  onClose,
  locale,
  t,
  plans,
  selectedPlan,
  onSelectPlan,
  content,
  onOrderCreated,
}) => {
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [deviceType, setDeviceType] = useState('Smart TV (Samsung / LG / Android TV)');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('card');
  const [cardLast4, setCardLast4] = useState('4242');
  const [cardExpiry, setCardExpiry] = useState('12/28');
  const [cardCvc, setCardCvc] = useState('842');
  const [gdprAccepted, setGdprAccepted] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);

  if (!isOpen) return null;

  const activePlans = plans.filter((p) => p.isActive).sort((a, b) => a.sortOrder - b.sortOrder);
  const currentPlan = selectedPlan || activePlans[0] || null;

  const resetAndClose = () => {
    setConfirmedOrder(null);
    setErrorMsg('');
    onClose();
  };

  const handleCheckoutSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPlan) return;
    setErrorMsg('');

    const cleanName = customerName.trim().slice(0, 120);
    const cleanEmail = customerEmail.trim().slice(0, 160);
    const cleanPhone = customerPhone.trim().slice(0, 40);

    if (cleanName.length < 2 || !cleanEmail.includes('@') || cleanPhone.length < 6) {
      setErrorMsg(
        locale === 'fr'
          ? 'Veuillez renseigner un nom, un e-mail et un numéro de téléphone valides.'
          : locale === 'en'
            ? 'Please enter a valid name, email address, and phone number.'
            : 'يرجى إدخال اسم وبريد إلكتروني ورقم هاتف صحيح.',
      );
      return;
    }

    if (!gdprAccepted) {
      setErrorMsg(
        locale === 'fr'
          ? 'Veuillez accepter les CGV et la politique de confidentialité.'
          : locale === 'en'
            ? 'Please accept the Terms of Sale and Privacy Policy.'
            : 'يرجى الموافقة على شروط البيع وسياسة الخصوصية.',
      );
      return;
    }

    setProcessing(true);

    try {
      // Step 1: Verify payment via backend compatible payment processor
      const payResp = await fetch('/api/payments/process', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          planId: currentPlan.id,
          amountEur: currentPlan.priceEur,
          customerEmail: cleanEmail,
          paymentMethod,
          cardLast4: paymentMethod === 'card' ? cardLast4.replace(/\D/g, '').slice(-4) : undefined,
          cardExpiry: paymentMethod === 'card' ? cardExpiry.trim() : undefined,
        }),
      });

      const payData = (await payResp.json()) as {
        success?: boolean;
        error?: string;
        paymentReference?: string;
        cardLast4?: string;
      };

      if (!payResp.ok || !payData.success || !payData.paymentReference) {
        setErrorMsg(payData.error || 'Paiement refusé.');
        setProcessing(false);
        return;
      }

      // Step 2: Persist order to Firestore
      const orderId = `ord_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
      const orderNumber = `NOVA-${Math.floor(100000 + Math.random() * 900000)}`;
      const user = auth.currentUser;
      const userId = user && user.emailVerified ? user.uid : 'guest';
      const planName =
        locale === 'fr'
          ? currentPlan.nameFr
          : locale === 'en'
            ? currentPlan.nameEn
            : currentPlan.nameAr;

      const firestoreOrderPayload: Record<string, unknown> = {
        orderNumber,
        userId,
        customerName: cleanName,
        customerEmail: cleanEmail,
        customerPhone: cleanPhone,
        deviceType,
        planId: currentPlan.id,
        planName,
        durationMonths: currentPlan.durationMonths,
        amountEur: currentPlan.priceEur,
        paymentMethod,
        paymentStatus: 'paid',
        paymentReference: payData.paymentReference,
        status: 'active',
        locale,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };

      if (paymentMethod === 'card' && payData.cardLast4) {
        firestoreOrderPayload.cardLast4 = payData.cardLast4;
      }

      await setDoc(doc(db, 'orders', orderId), firestoreOrderPayload);

      const sqlPayload = JSON.stringify({
        orderNumber,
        customerName: cleanName,
        customerEmail: cleanEmail,
        customerPhone: cleanPhone,
        deviceType,
        planId: currentPlan.id,
        planName,
        durationMonths: currentPlan.durationMonths,
        amountEur: currentPlan.priceEur,
        paymentMethod,
        paymentReference: payData.paymentReference,
        locale,
      });
      if (user && user.emailVerified) {
        void authFetch('/api/sql/orders', { method: 'POST', body: sqlPayload }).catch(() => {});
      } else {
        void fetch('/api/sql/orders', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: sqlPayload,
        }).catch(() => {});
      }

      const localOrder: Order = {
        id: orderId,
        orderNumber,
        userId,
        customerName: cleanName,
        customerEmail: cleanEmail,
        customerPhone: cleanPhone,
        deviceType,
        planId: currentPlan.id,
        planName,
        durationMonths: currentPlan.durationMonths,
        amountEur: currentPlan.priceEur,
        paymentMethod,
        paymentStatus: 'paid',
        paymentReference: payData.paymentReference,
        cardLast4: payData.cardLast4,
        status: 'active',
        locale,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      setConfirmedOrder(localOrder);
      onOrderCreated(localOrder);
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.CREATE, 'orders');
      } catch {
        setErrorMsg(
          locale === 'fr'
            ? 'Erreur lors de l’enregistrement de la commande.'
            : locale === 'en'
              ? 'Unable to save order. Please try again.'
              : 'تعذر حفظ الطلب، يرجى المحاولة مرة أخرى.',
        );
      }
    } finally {
      setProcessing(false);
    }
  };

  const whatsappDigits = content.whatsappNumber.replace(/[^\d]/g, '').replace(/^00/, '');

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-2xl rounded-2xl bg-[#080B14] border border-white/15 shadow-2xl overflow-hidden my-8">
        <div className="px-6 py-4 bg-[#101A35] border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Lock className="w-4 h-4 text-[#1769FF]" aria-hidden="true" />
            <h2 className="font-display text-lg font-bold text-white">{t.checkout.title}</h2>
          </div>
          <button
            type="button"
            onClick={resetAndClose}
            aria-label={t.checkout.close}
            className="w-9 h-9 rounded-lg hover:bg-white/10 flex items-center justify-center text-[#AAB2C5] hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 sm:p-8 max-h-[82vh] overflow-y-auto">
          {confirmedOrder ? (
            <div className="text-center py-4">
              <div className="w-14 h-14 rounded-2xl bg-[#1769FF]/15 text-[#1769FF] flex items-center justify-center mx-auto mb-5">
                <CheckCircle className="w-8 h-8" />
              </div>
              <h3 className="font-display text-2xl font-bold text-white mb-2">
                {t.checkout.orderConfirmedTitle}
              </h3>
              <p className="text-sm text-[#AAB2C5] mb-7">{t.checkout.orderConfirmedSubtitle}</p>

              <div className="rounded-xl bg-[#101A35]/80 border border-white/10 p-5 text-start space-y-3 mb-6">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-[#AAB2C5]">{t.checkout.orderNumberLabel}</span>
                  <span className="font-mono-tabular font-semibold text-white">
                    {confirmedOrder.orderNumber}
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-[#AAB2C5]">{t.checkout.selectedPlan}</span>
                  <span className="font-semibold text-white">{confirmedOrder.planName}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-[#AAB2C5]">{t.checkout.paymentRefLabel}</span>
                  <span className="font-mono-tabular text-xs text-[#1769FF]">
                    {confirmedOrder.paymentReference}
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm pt-2 border-t border-white/10">
                  <span className="text-[#AAB2C5]">{t.checkout.totalLabel}</span>
                  <span className="font-mono-tabular font-bold text-white">
                    {confirmedOrder.amountEur} €
                  </span>
                </div>
              </div>

              <div className="rounded-xl bg-[#101A35]/40 border border-white/10 p-4 text-start mb-7">
                <p className="text-xs font-semibold text-white mb-1">{t.checkout.nextStepsTitle}</p>
                <p className="text-xs text-[#AAB2C5] leading-relaxed">{t.checkout.nextStepsDesc}</p>
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <a
                  href={`https://wa.me/${whatsappDigits}?text=${encodeURIComponent(
                    `Bonjour AMINE NOVA, commande ${confirmedOrder.orderNumber} (${confirmedOrder.planName}) confirmée pour ${confirmedOrder.deviceType}.`,
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 py-3 px-4 rounded-xl bg-[#1769FF] hover:bg-[#1769FF]/90 text-sm font-semibold text-white inline-flex items-center justify-center gap-2"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>{t.checkout.whatsappConfirm}</span>
                </a>
                <button
                  type="button"
                  onClick={resetAndClose}
                  className="py-3 px-5 rounded-xl bg-[#101A35] border border-white/12 text-sm font-medium text-white hover:bg-white/5"
                >
                  {t.checkout.close}
                </button>
              </div>
            </div>
          ) : !currentPlan ? (
            <p className="text-sm text-[#AAB2C5] py-8 text-center">{t.checkout.cartEmpty}</p>
          ) : (
            <form onSubmit={handleCheckoutSubmit} className="space-y-6">
              {/* Plan Selector Bar */}
              <div className="rounded-xl bg-[#101A35]/80 border border-white/10 p-4">
                <div className="flex items-center justify-between gap-4 mb-3">
                  <span className="text-xs font-medium text-[#AAB2C5]">
                    {t.checkout.selectedPlan}
                  </span>
                  <span className="font-mono-tabular text-lg font-bold text-white">
                    {currentPlan.priceEur} €
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {activePlans.map((p) => {
                    const label =
                      locale === 'fr' ? p.nameFr : locale === 'en' ? p.nameEn : p.nameAr;
                    const active = p.id === currentPlan.id;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => onSelectPlan(p)}
                        className={`px-3 py-2 rounded-lg text-xs font-medium text-start border transition-colors ${
                          active
                            ? 'bg-[#1769FF]/20 border-[#1769FF] text-white'
                            : 'bg-[#080B14]/70 border-white/10 text-[#AAB2C5] hover:text-white'
                        }`}
                      >
                        <div className="truncate">{label}</div>
                        <div className="font-mono-tabular font-semibold text-white mt-0.5">
                          {p.priceEur} €
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Customer Details */}
              <div className="space-y-4">
                <h3 className="font-display text-sm font-semibold text-white">
                  1. {t.checkout.stepCustomer}
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-[#AAB2C5] mb-1.5">
                      {t.checkout.fullName}
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={120}
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#101A35]/60 border border-white/12 text-sm text-white focus:outline-none focus:border-[#1769FF]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#AAB2C5] mb-1.5">
                      {t.checkout.email}
                    </label>
                    <input
                      type="email"
                      required
                      maxLength={160}
                      value={customerEmail}
                      onChange={(e) => setCustomerEmail(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#101A35]/60 border border-white/12 text-sm text-white focus:outline-none focus:border-[#1769FF]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#AAB2C5] mb-1.5">
                      {t.checkout.phone}
                    </label>
                    <input
                      type="tel"
                      required
                      maxLength={40}
                      placeholder="+33 6 12 34 56 78"
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#101A35]/60 border border-white/12 text-sm text-white focus:outline-none focus:border-[#1769FF]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#AAB2C5] mb-1.5">
                      {t.checkout.deviceLabel}
                    </label>
                    <select
                      value={deviceType}
                      onChange={(e) => setDeviceType(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#101A35] border border-white/12 text-sm text-white focus:outline-none focus:border-[#1769FF]"
                    >
                      <option value="Smart TV (Samsung / LG / Android TV)">
                        Smart TV (Samsung / LG / Android TV)
                      </option>
                      <option value="Apple TV / iPhone / iPad">Apple TV / iPhone / iPad</option>
                      <option value="Boîtier Android / Fire TV">Boîtier Android / Fire TV</option>
                      <option value="Ordinateur Windows / macOS">Ordinateur Windows / macOS</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Secure Payment Method */}
              <div className="space-y-4">
                <h3 className="font-display text-sm font-semibold text-white">
                  2. {t.checkout.stepPayment}
                </h3>

                <div className="grid grid-cols-3 gap-2.5">
                  {(
                    [
                      { id: 'card', label: t.checkout.cardMethod },
                      { id: 'sepa', label: t.checkout.sepaMethod },
                      { id: 'paypal', label: t.checkout.paypalMethod },
                    ] as const
                  ).map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setPaymentMethod(m.id)}
                      className={`py-2.5 px-3 rounded-xl border text-xs font-medium flex items-center justify-center gap-1.5 transition-colors ${
                        paymentMethod === m.id
                          ? 'bg-[#1769FF]/20 border-[#1769FF] text-white'
                          : 'bg-[#101A35]/40 border-white/10 text-[#AAB2C5] hover:text-white'
                      }`}
                    >
                      <CreditCard className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">{m.label}</span>
                    </button>
                  ))}
                </div>

                {paymentMethod === 'card' && (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 rounded-xl bg-[#101A35]/45 border border-white/10 p-4">
                    <div className="sm:col-span-1">
                      <label className="block text-[11px] text-[#AAB2C5] mb-1">
                        {t.checkout.cardNumberLabel}
                      </label>
                      <input
                        type="text"
                        maxLength={4}
                        required
                        value={cardLast4}
                        onChange={(e) => setCardLast4(e.target.value.replace(/\D/g, '').slice(0, 4))}
                        className="w-full px-3 py-2 rounded-lg bg-[#080B14] border border-white/12 text-sm text-white font-mono-tabular focus:outline-none focus:border-[#1769FF]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-[#AAB2C5] mb-1">
                        {t.checkout.cardExpiryLabel}
                      </label>
                      <input
                        type="text"
                        maxLength={5}
                        required
                        value={cardExpiry}
                        onChange={(e) => setCardExpiry(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg bg-[#080B14] border border-white/12 text-sm text-white font-mono-tabular focus:outline-none focus:border-[#1769FF]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-[#AAB2C5] mb-1">
                        {t.checkout.cardCvcLabel}
                      </label>
                      <input
                        type="password"
                        maxLength={4}
                        required
                        value={cardCvc}
                        onChange={(e) => setCardCvc(e.target.value.replace(/\D/g, '').slice(0, 4))}
                        className="w-full px-3 py-2 rounded-lg bg-[#080B14] border border-white/12 text-sm text-white font-mono-tabular focus:outline-none focus:border-[#1769FF]"
                      />
                    </div>
                  </div>
                )}

                {paymentMethod === 'sepa' && (
                  <p className="text-xs text-[#AAB2C5] rounded-xl bg-[#101A35]/45 border border-white/10 p-4">
                    {t.checkout.sepaInfo}
                  </p>
                )}

                {paymentMethod === 'paypal' && (
                  <p className="text-xs text-[#AAB2C5] rounded-xl bg-[#101A35]/45 border border-white/10 p-4">
                    {t.checkout.paypalInfo}
                  </p>
                )}
              </div>

              <label className="flex items-start gap-3 text-xs text-[#AAB2C5] cursor-pointer">
                <input
                  type="checkbox"
                  checked={gdprAccepted}
                  onChange={(e) => setGdprAccepted(e.target.checked)}
                  className="mt-0.5 rounded border-white/20 bg-[#080B14] text-[#1769FF]"
                />
                <span>{t.checkout.gdprConsent}</span>
              </label>

              {errorMsg && <p className="text-xs text-rose-400">{errorMsg}</p>}

              <div className="pt-2 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-2 text-xs text-[#AAB2C5]">
                  <ShieldCheck className="w-4 h-4 text-[#1769FF]" />
                  <span>
                    {t.checkout.totalLabel} :{' '}
                    <strong className="text-white font-mono-tabular text-sm">
                      {currentPlan.priceEur} €
                    </strong>
                  </span>
                </div>
                <button
                  type="submit"
                  disabled={processing}
                  className="w-full sm:w-auto px-6 py-3 rounded-xl bg-gradient-to-r from-[#1769FF] to-[#7957FF] hover:opacity-95 disabled:opacity-60 text-sm font-semibold text-white transition-opacity"
                >
                  {processing ? t.checkout.processing : `${t.checkout.payNow} · ${currentPlan.priceEur} €`}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
