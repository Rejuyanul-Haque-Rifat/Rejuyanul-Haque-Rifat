"use client";

import { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useAlert } from '../../contexts/AlertContext';
import { hapticFeedback } from '../../utils/haptics';
import {
  DEFAULT_PAYMENT_METHODS,
  DEFAULT_BANK_ACCOUNTS,
  paymentService
} from '../../services/paymentService';
import type { BankId, FullPaymentSettings, PaymentLinkRecord } from '../../types/payment';

export const DEFAULT_BRAND_THEMES: Record<string, { bg: string; btn: string; helpline: string }> = {
  bkash: { bg: 'bg-[#D81A60]', btn: '!bg-[#D81A60] hover:!bg-[#C2185B]', helpline: '16247' },
  nagad: { bg: 'bg-[#EA580C]', btn: '!bg-[#EA580C] hover:!bg-[#C2410C]', helpline: '16167' },
  rocket: { bg: 'bg-[#7E22CE]', btn: '!bg-[#7E22CE] hover:!bg-[#6B21A8]', helpline: '16216' },
  upay: { bg: 'bg-[#005CA9]', btn: '!bg-[#005CA9] hover:!bg-[#004A87]', helpline: '16268' },
  cellfin: { bg: 'bg-[#008542]', btn: '!bg-[#008542] hover:!bg-[#006E37]', helpline: '16259' },
  mcash: { bg: 'bg-[#0A7339]', btn: '!bg-[#0A7339] hover:!bg-[#085C2E]', helpline: '16259' },
  nexus_pay: { bg: 'bg-[#006241]', btn: '!bg-[#006241] hover:!bg-[#004D33]', helpline: '16216' },
  dbbl: { bg: 'bg-[#006241]', btn: '!bg-[#006241] hover:!bg-[#004D33]', helpline: '16216' },
  ibbl: { bg: 'bg-[#008542]', btn: '!bg-[#008542] hover:!bg-[#006E37]', helpline: '16259' },
  agrani: { bg: 'bg-[#005A36]', btn: '!bg-[#005A36] hover:!bg-[#00472B]', helpline: '16922' },
  bangla_qr: { bg: 'bg-[#008542]', btn: '!bg-[#008542] hover:!bg-[#006E37]', helpline: '16216' },
  'bangla-qr': { bg: 'bg-[#008542]', btn: '!bg-[#008542] hover:!bg-[#006E37]', helpline: '16216' }
};

export interface UsePaymentGatewayOptions {
  refId?: string;
  routeCategory?: string;
  routeMethodId?: string;
  routeStep?: 'gateway' | 'pay' | 'trxn' | 'pending';
  baseRoute?: string;
  brandThemes?: Record<string, { bg: string; btn: string; helpline: string }>;
  onCancel?: () => void;
}

const SESSION_KEY_PREFIX = 'portfolio_pay_session_';
const INTENT_KEY_PREFIX = 'portfolio_pay_intent_';
const COPY_KEY_PREFIX = 'portfolio_pay_copy_';

export function usePaymentGateway(options: UsePaymentGatewayOptions = {}) {
  const {
    refId = '',
    routeCategory,
    routeMethodId,
    routeStep = 'gateway',
    baseRoute = '/payment',
    brandThemes = DEFAULT_BRAND_THEMES,
    onCancel
  } = options;

  const router = useRouter();
  const { showCustomAlert } = useAlert();

  const isPayStep = routeStep === 'pay';
  const isTrxnStep = routeStep === 'trxn';
  const isPendingStep = routeStep === 'pending';

  const [settings, setSettings] = useState<FullPaymentSettings>(() => paymentService.getCachedSettings());
  const [isSettingsLoaded, setIsSettingsLoaded] = useState<boolean>(true);

  const initialTab: 'mobile' | 'bank' | 'bangla_qr' =
    routeCategory === 'bank'
      ? 'bank'
      : routeCategory === 'bangla-qr'
      ? 'bangla_qr'
      : 'mobile';

  const initialChannelId =
    routeCategory === 'bangla-qr'
      ? 'bangla_qr'
      : routeMethodId || '';

  const [activeTab, setActiveTab] = useState<'mobile' | 'bank' | 'bangla_qr'>(initialTab);
  const [selectedChannelId, setSelectedChannelId] = useState<string>(initialChannelId);
  const [trxId, setTrxId] = useState<string>('');
  const [trxError, setTrxError] = useState<string>('');
  const [channelError, setChannelError] = useState<string>('');
  const [isChannelShaking, setIsChannelShaking] = useState<boolean>(false);
  const [timeLeft, setTimeLeft] = useState<number>(600);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [hasCopiedNumber, setHasCopiedNumber] = useState<boolean>(false);
  const [hasCopiedAmount, setHasCopiedAmount] = useState<boolean>(false);
  const [isPayShaking, setIsPayShaking] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [isGeneratingIntent, setIsGeneratingIntent] = useState<boolean>(false);
  const [isSubmitted, setIsSubmitted] = useState<boolean>(false);
  const [serverOrder, setServerOrder] = useState<PaymentLinkRecord | null>(null);
  const [livePaymentStatus, setLivePaymentStatus] = useState<'pending' | 'verified' | 'rejected'>('pending');
  const [liveRejectReason, setLiveRejectReason] = useState<string>('');
  const [isOrderValidating, setIsOrderValidating] = useState<boolean>(true);
  const [orderValidity, setOrderValidity] = useState<'valid' | 'invalid' | 'expired' | 'verified' | 'pending_verification' | null>(null);
  const [expiredReason, setExpiredReason] = useState<'link_expired' | 'session_expired'>('session_expired');
  const [sessionToken, setSessionToken] = useState<string>('');
  const [intentToken, setIntentToken] = useState<string>('');
  const [sessionExpiresAt, setSessionExpiresAt] = useState<number>(0);
  const clockSkewRef = useRef<number>(0);
  const loadedRefIdRef = useRef<string>('');

  useEffect(() => {
    const unsub = paymentService.subscribeSettings((fetched) => {
      if (fetched) {
        setSettings(fetched);
        setIsSettingsLoaded(true);
      }
    });
    return () => {
      unsub();
    };
  }, []);

  useEffect(() => {
    if (routeCategory === 'bank') {
      setActiveTab('bank');
      setSelectedChannelId(routeMethodId || '');
    } else if (routeCategory === 'bangla-qr') {
      setActiveTab('bangla_qr');
      setSelectedChannelId('bangla_qr');
    } else if (routeCategory === 'mobile-banking') {
      setActiveTab('mobile');
      setSelectedChannelId(routeMethodId || '');
    } else {
      setSelectedChannelId('');
    }
  }, [routeCategory, routeMethodId]);

  useEffect(() => {
    if (!refId || !isSettingsLoaded) return;
    if (!isPayStep && !isTrxnStep) return;

    if (routeCategory === 'mobile-banking' && routeMethodId) {
      const methodCfg = settings.methods?.[routeMethodId];
      if (!methodCfg || methodCfg.isActive !== true) {
        showCustomAlert(`${methodCfg?.name || 'পেমেন্ট মাধ্যম'} বর্তমানে সক্রিয় নেই`, 'warning');
        router.replace(`${baseRoute}/${encodeURIComponent(refId)}`);
      }
    } else if (routeCategory === 'bank' && routeMethodId) {
      const bankCfg = settings.banks?.[routeMethodId as BankId];
      if (!bankCfg || bankCfg.isActive !== true || !String(bankCfg.accountNumber || '').trim()) {
        showCustomAlert(`${bankCfg?.name || 'ব্যাংক একাউন্ট'} বর্তমানে সক্রিয় নেই`, 'warning');
        router.replace(`${baseRoute}/${encodeURIComponent(refId)}`);
      }
    } else if (routeCategory === 'bangla-qr') {
      if (!settings.banglaQrUrl) {
        showCustomAlert('বাংলা কিউআর বর্তমানে সক্রিয় নেই', 'warning');
        router.replace(`${baseRoute}/${encodeURIComponent(refId)}`);
      }
    } else {
      router.replace(`${baseRoute}/${encodeURIComponent(refId)}`);
    }
  }, [refId, isSettingsLoaded, isPayStep, isTrxnStep, routeCategory, routeMethodId, settings, baseRoute, router, showCustomAlert]);

  useEffect(() => {
    if (!refId || !isPayStep) return;
    try {
      const savedCopy = sessionStorage.getItem(`${COPY_KEY_PREFIX}${refId}`);
      if (savedCopy) {
        const parsed = JSON.parse(savedCopy);
        if (parsed?.methodId === (routeCategory === 'bangla-qr' ? 'bangla-qr' : routeMethodId)) {
          setHasCopiedNumber(Boolean(parsed.hasCopiedNumber));
          setHasCopiedAmount(Boolean(parsed.hasCopiedAmount));
          return;
        }
      }
    } catch {}
    setHasCopiedNumber(false);
    setHasCopiedAmount(false);
  }, [refId, isPayStep, routeCategory, routeMethodId]);

  const validateLinkSession = useCallback(async (forceNewSession = false) => {
    if (!refId) {
      setOrderValidity('invalid');
      setIsOrderValidating(false);
      return;
    }

    setIsOrderValidating(true);
    try {
      const res = await paymentService.fetchPaymentLink(refId);
      if (res.settings) {
        setSettings(res.settings);
        setIsSettingsLoaded(true);
      }

      if (res.serverNow) {
        clockSkewRef.current = res.serverNow - Date.now();
      }

      if (!res.link || res.validity === 'invalid') {
        setOrderValidity('invalid');
        setServerOrder(null);
        setIsOrderValidating(false);
        return;
      }

      setServerOrder(res.link);
      if (res.link.trxId) setTrxId(res.link.trxId);

      if (res.validity === 'verified' || res.link.status === 'verified') {
        setOrderValidity('verified');
        setLivePaymentStatus('verified');
        setLiveRejectReason('');
        setIsSubmitted(true);
        setIsOrderValidating(false);
        return;
      }

      if (res.validity === 'pending_verification' || res.link.status === 'pending_verification' || res.link.status === 'rejected') {
        setOrderValidity('pending_verification');
        setLivePaymentStatus(res.link.status === 'rejected' ? 'rejected' : 'pending');
        setLiveRejectReason(res.link.rejectionReason || '');
        setIsSubmitted(true);
        setIsOrderValidating(false);
        return;
      }

      if (res.validity === 'expired') {
        setOrderValidity('expired');
        setExpiredReason('link_expired');
        setIsOrderValidating(false);
        return;
      }

      let activeSessionToken = res.sessionToken || '';
      let activeSessionExp = res.sessionExpiresAt || (Date.now() + 10 * 60 * 1000);

      if (!forceNewSession) {
        try {
          const cachedRaw = sessionStorage.getItem(`${SESSION_KEY_PREFIX}${refId}`);
          if (cachedRaw) {
            const cached = JSON.parse(cachedRaw);
            const skewedNow = Date.now() + clockSkewRef.current;
            if (cached?.sessionToken && typeof cached?.sessionExpiresAt === 'number' && cached.sessionExpiresAt > skewedNow + 2000) {
              activeSessionToken = cached.sessionToken;
              activeSessionExp = cached.sessionExpiresAt;
            }
          }
        } catch {}
      }

      try {
        sessionStorage.setItem(
          `${SESSION_KEY_PREFIX}${refId}`,
          JSON.stringify({ sessionToken: activeSessionToken, sessionExpiresAt: activeSessionExp })
        );
      } catch {}

      setSessionToken(activeSessionToken);
      setSessionExpiresAt(activeSessionExp);

      const skewedNow = Date.now() + clockSkewRef.current;
      const remaining = Math.min(600, Math.max(0, Math.floor((activeSessionExp - skewedNow) / 1000)));
      setTimeLeft(remaining);
      setOrderValidity('valid');
      setIsSubmitted(false);

      if (isPendingStep) {
        router.replace(`${baseRoute}/${encodeURIComponent(refId)}`);
      } else if (isTrxnStep) {
        let validIntent = '';
        try {
          const savedIntent = sessionStorage.getItem(`${INTENT_KEY_PREFIX}${refId}`);
          if (savedIntent) {
            const parsed = JSON.parse(savedIntent);
            if (
              parsed?.intentToken &&
              parsed?.category === routeCategory &&
              parsed?.methodId === (routeMethodId || (routeCategory === 'bangla-qr' ? 'bangla-qr' : ''))
            ) {
              validIntent = parsed.intentToken;
            }
          }
        } catch {}

        if (validIntent) {
          setIntentToken(validIntent);
        } else {
          if (routeCategory && routeMethodId) {
            router.replace(`${baseRoute}/${routeCategory}/${routeMethodId}/pay/${encodeURIComponent(refId)}`);
          } else {
            router.replace(`${baseRoute}/${encodeURIComponent(refId)}`);
          }
        }
      }
    } catch {
      setOrderValidity('invalid');
    } finally {
      setIsOrderValidating(false);
    }
  }, [refId, isPendingStep, isTrxnStep, routeCategory, routeMethodId, baseRoute, router]);

  useEffect(() => {
    if (!refId) {
      setOrderValidity('invalid');
      setIsOrderValidating(false);
      return;
    }

    if (loadedRefIdRef.current !== refId) {
      loadedRefIdRef.current = refId;
      validateLinkSession(false);
      return;
    }

    if (isPendingStep && orderValidity === 'valid' && !isSubmitted) {
      router.replace(`${baseRoute}/${encodeURIComponent(refId)}`);
    } else if (isTrxnStep && orderValidity === 'valid') {
      let currentIntent = intentToken;
      if (!currentIntent) {
        try {
          const savedIntent = sessionStorage.getItem(`${INTENT_KEY_PREFIX}${refId}`);
          if (savedIntent) {
            const parsed = JSON.parse(savedIntent);
            if (
              parsed?.intentToken &&
              parsed?.category === routeCategory &&
              parsed?.methodId === (routeMethodId || (routeCategory === 'bangla-qr' ? 'bangla-qr' : ''))
            ) {
              currentIntent = parsed.intentToken;
              setIntentToken(currentIntent);
            }
          }
        } catch {}
      }
      if (!currentIntent) {
        if (routeCategory && routeMethodId) {
          router.replace(`${baseRoute}/${routeCategory}/${routeMethodId}/pay/${encodeURIComponent(refId)}`);
        } else {
          router.replace(`${baseRoute}/${encodeURIComponent(refId)}`);
        }
      }
    }
  }, [refId, routeStep, isPendingStep, isTrxnStep, orderValidity, isSubmitted, intentToken, routeCategory, routeMethodId, baseRoute, router, validateLinkSession]);

  useEffect(() => {
    if (!refId) return;
    const unsub = paymentService.subscribePaymentLink(refId, (liveLink) => {
      if (!liveLink) {
        if (loadedRefIdRef.current === refId && !isOrderValidating) {
          setOrderValidity('invalid');
        }
        return;
      }
      setServerOrder(liveLink);
      if (liveLink.status === 'verified') {
        setLivePaymentStatus('verified');
        setLiveRejectReason('');
        setOrderValidity('verified');
        setIsSubmitted(true);
      } else if (liveLink.status === 'rejected') {
        setLivePaymentStatus('rejected');
        setLiveRejectReason(liveLink.rejectionReason || '');
        setOrderValidity('pending_verification');
        setIsSubmitted(true);
      } else if (liveLink.status === 'pending_verification') {
        setLivePaymentStatus('pending');
        setLiveRejectReason('');
        setOrderValidity('pending_verification');
        setIsSubmitted(true);
      } else if (liveLink.status === 'pending' && isSubmitted) {
        setIsSubmitted(false);
        validateLinkSession(true);
      }
    });
    return () => unsub();
  }, [refId, isOrderValidating, isSubmitted, validateLinkSession]);

  useEffect(() => {
    if (orderValidity !== 'valid' || !sessionExpiresAt) return;

    const tick = () => {
      const skewedNow = Date.now() + clockSkewRef.current;
      const remaining = Math.max(0, Math.floor((sessionExpiresAt - skewedNow) / 1000));
      setTimeLeft(remaining);
      if (remaining <= 0) {
        if (serverOrder?.expiresAt && skewedNow >= serverOrder.expiresAt) {
          setExpiredReason('link_expired');
        } else {
          setExpiredReason('session_expired');
        }
        setOrderValidity('expired');
      }
    };

    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [orderValidity, sessionExpiresAt, serverOrder?.expiresAt]);

  const timerMinutes = Math.floor(timeLeft / 60);
  const timerSeconds = timeLeft % 60;
  const formattedTimer = `${String(timerMinutes).padStart(2, '0')}:${String(timerSeconds).padStart(2, '0')}`;

  const planPrice = serverOrder?.amount !== undefined ? Number(serverOrder.amount) : 0;
  const invoiceRef = refId;

  const methodsMap = settings?.methods || DEFAULT_PAYMENT_METHODS;
  const banksMap = settings?.banks || DEFAULT_BANK_ACCOUNTS;

  const isBanglaQr = routeCategory === 'bangla-qr' || activeTab === 'bangla_qr';
  const isBank = routeCategory === 'bank' || activeTab === 'bank';

  const currentChannelId = (routeMethodId || selectedChannelId) || '';
  const currentMethodConfig = currentChannelId
    ? methodsMap[currentChannelId] || DEFAULT_PAYMENT_METHODS[currentChannelId]
    : undefined;
  const currentBankConfig = currentChannelId
    ? banksMap[currentChannelId as BankId] || DEFAULT_BANK_ACCOUNTS[currentChannelId as BankId]
    : undefined;

  const normalizedChannelId = isBanglaQr ? 'bangla_qr' : currentChannelId;
  const currentTheme =
    brandThemes[normalizedChannelId] ||
    brandThemes[currentChannelId] ||
    DEFAULT_BRAND_THEMES[normalizedChannelId] ||
    DEFAULT_BRAND_THEMES[currentChannelId] || {
      bg: isBank ? 'bg-[#006241]' : isBanglaQr ? 'bg-[#008542]' : 'bg-[#0070E0]',
      btn: isBank ? '!bg-[#006241] hover:!bg-[#004D33]' : isBanglaQr ? '!bg-[#008542] hover:!bg-[#006E37]' : '!bg-[#0070E0] hover:!bg-[#005CA9]',
      helpline: isBank ? '16216' : isBanglaQr ? '16216' : '16247'
    };

  const currentChannelTitle = isBanglaQr
    ? 'বাংলা কিউআর'
    : isBank
    ? currentBankConfig?.name || 'নেট ব্যাংকিং'
    : currentMethodConfig?.name || 'মোবাইল ব্যাংকিং';

  const isPayReady = isBanglaQr
    ? hasCopiedAmount
    : hasCopiedNumber && hasCopiedAmount;

  const handleCopyText = useCallback(async (text: string, key: string, label: string) => {
    if (!text) return;
    hapticFeedback.selection();
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      showCustomAlert(`${label} কপি করা হয়েছে`, 'success');
      setTimeout(() => setCopiedKey(null), 2000);

      let nextNum = hasCopiedNumber;
      let nextAmt = hasCopiedAmount;
      if (key === 'mfs_num' || key === 'bank_acc') {
        nextNum = true;
        setHasCopiedNumber(true);
      }
      if (key === 'amount') {
        nextAmt = true;
        setHasCopiedAmount(true);
      }
      if ((key === 'mfs_num' || key === 'bank_acc' || key === 'amount') && refId) {
        try {
          const methodSlug = routeCategory === 'bangla-qr' ? 'bangla-qr' : (routeMethodId || selectedChannelId);
          sessionStorage.setItem(
            `${COPY_KEY_PREFIX}${refId}`,
            JSON.stringify({ methodId: methodSlug, hasCopiedNumber: nextNum, hasCopiedAmount: nextAmt })
          );
        } catch {}
      }
    } catch {
      showCustomAlert('কপি করা সম্ভব হয়নি', 'error');
    }
  }, [showCustomAlert, hasCopiedNumber, hasCopiedAmount, refId, routeCategory, routeMethodId, selectedChannelId]);

  const handleSelectChannel = useCallback((id: string) => {
    hapticFeedback.selection();
    setSelectedChannelId((prev) => (prev === id ? '' : id));
    setTrxError('');
    setChannelError('');
  }, []);

  const handleProceedToPayStep = useCallback(() => {
    const effectiveChannelId = activeTab === 'bangla_qr' ? 'bangla-qr' : selectedChannelId;
    if (!effectiveChannelId) {
      hapticFeedback.error();
      const msg = 'অনুগ্রহ করে একটি পেমেন্ট মাধ্যম নির্বাচন করুন';
      setChannelError(msg);
      showCustomAlert(msg, 'error');
      setIsPayShaking(true);
      setIsChannelShaking(true);
      setTimeout(() => {
        setIsPayShaking(false);
        setIsChannelShaking(false);
      }, 450);
      return;
    }

    if (activeTab === 'mobile' && settings?.methods?.[effectiveChannelId]?.isActive !== true) {
      hapticFeedback.warning();
      const msg = 'এই পেমেন্ট মাধ্যমটি বর্তমানে সক্রিয় নেই';
      setChannelError(msg);
      showCustomAlert(msg, 'warning');
      setIsPayShaking(true);
      setIsChannelShaking(true);
      setTimeout(() => {
        setIsPayShaking(false);
        setIsChannelShaking(false);
      }, 450);
      return;
    }

    if (activeTab === 'bank') {
      const bankCfg = settings?.banks?.[effectiveChannelId as BankId];
      if (!bankCfg || bankCfg.isActive !== true || !String(bankCfg.accountNumber || '').trim()) {
        hapticFeedback.warning();
        const msg = 'এই ব্যাংক একাউন্টটি বর্তমানে সক্রিয় নেই';
        setChannelError(msg);
        showCustomAlert(msg, 'warning');
        setIsPayShaking(true);
        setIsChannelShaking(true);
        setTimeout(() => {
          setIsPayShaking(false);
          setIsChannelShaking(false);
        }, 450);
        return;
      }
    }

    if (activeTab === 'bangla_qr' && !settings?.banglaQrUrl) {
      hapticFeedback.warning();
      const msg = 'বাংলা কিউআর পেমেন্ট বর্তমানে সক্রিয় নেই';
      setChannelError(msg);
      showCustomAlert(msg, 'warning');
      setIsPayShaking(true);
      setIsChannelShaking(true);
      setTimeout(() => {
        setIsPayShaking(false);
        setIsChannelShaking(false);
      }, 450);
      return;
    }

    setChannelError('');
    hapticFeedback.medium();
    const categorySlug =
      activeTab === 'mobile'
        ? 'mobile-banking'
        : activeTab === 'bank'
        ? 'bank'
        : 'bangla-qr';

    router.push(`${baseRoute}/${categorySlug}/${effectiveChannelId}/pay/${encodeURIComponent(invoiceRef)}`);
  }, [activeTab, selectedChannelId, settings, showCustomAlert, router, baseRoute, invoiceRef]);

  const handleConfirmPay = useCallback(async () => {
    if (!isPayReady) {
      hapticFeedback.warning();
      setIsPayShaking(true);
      setTimeout(() => setIsPayShaking(false), 450);

      if (isBanglaQr) {
        if (!hasCopiedAmount) {
          showCustomAlert('পরবর্তী ধাপে যেতে অনুগ্রহ করে টাকার পরিমাণ কপি করুন', 'warning');
        }
      } else if (!hasCopiedNumber && !hasCopiedAmount) {
        const numLabel = isBank ? 'একাউন্ট নম্বর' : 'নম্বর';
        showCustomAlert(`পরবর্তী ধাপে যেতে অনুগ্রহ করে ${numLabel} ও টাকার পরিমাণ কপি করুন`, 'warning');
      } else if (!hasCopiedNumber) {
        const typeStr = isBank ? 'ব্যাংক একাউন্ট নম্বরটি' : `${currentMethodConfig?.name || ''} নম্বরটি`;
        showCustomAlert(`পরবর্তী ধাপে যেতে অনুগ্রহ করে ${typeStr} কপি করুন`, 'warning');
      } else if (!hasCopiedAmount) {
        showCustomAlert('পরবর্তী ধাপে যেতে অনুগ্রহ করে টাকার পরিমাণ কপি করুন', 'warning');
      }
      return;
    }

    const categorySlug =
      routeCategory ||
      (activeTab === 'mobile' ? 'mobile-banking' : activeTab === 'bank' ? 'bank' : 'bangla-qr');
    const methodSlug = routeMethodId || (categorySlug === 'bangla-qr' ? 'bangla-qr' : selectedChannelId);

    setIsGeneratingIntent(true);
    hapticFeedback.medium();
    try {
      const res = await paymentService.createPaymentIntent({
        id: refId,
        sessionToken,
        category: categorySlug,
        methodId: methodSlug,
        copiedNumber: hasCopiedNumber,
        copiedAmount: hasCopiedAmount
      });

      setIntentToken(res.intentToken);
      try {
        sessionStorage.setItem(
          `${INTENT_KEY_PREFIX}${refId}`,
          JSON.stringify({
            intentToken: res.intentToken,
            category: categorySlug,
            methodId: methodSlug
          })
        );
      } catch {}

      router.push(`${baseRoute}/${categorySlug}/${methodSlug}/pay/trxn/${encodeURIComponent(invoiceRef)}`);
    } catch (err: any) {
      showCustomAlert(err?.message || 'পরবর্তী ধাপে যেতে সমস্যা হয়েছে', 'error');
      if (err?.message?.includes('সময়')) {
        validateLinkSession(false);
      }
    } finally {
      setIsGeneratingIntent(false);
    }
  }, [
    isPayReady,
    isBanglaQr,
    hasCopiedAmount,
    hasCopiedNumber,
    routeCategory,
    activeTab,
    routeMethodId,
    selectedChannelId,
    refId,
    sessionToken,
    showCustomAlert,
    currentMethodConfig?.name,
    router,
    baseRoute,
    invoiceRef,
    isBank,
    validateLinkSession
  ]);

  const handleCancelToGateway = useCallback(() => {
    hapticFeedback.light();
    router.push(`${baseRoute}/${encodeURIComponent(invoiceRef)}`);
  }, [router, baseRoute, invoiceRef]);

  const handleBackToPayStep = useCallback(() => {
    hapticFeedback.light();
    const categorySlug = routeCategory || (activeTab === 'bank' ? 'bank' : activeTab === 'bangla_qr' ? 'bangla-qr' : 'mobile-banking');
    const methodSlug = routeMethodId || (categorySlug === 'bangla-qr' ? 'bangla-qr' : selectedChannelId);
    router.push(`${baseRoute}/${categorySlug}/${methodSlug}/pay/${encodeURIComponent(invoiceRef)}`);
  }, [routeCategory, activeTab, routeMethodId, selectedChannelId, router, baseRoute, invoiceRef]);

  const handleSubmitPayment = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    hapticFeedback.medium();

    if (orderValidity === 'invalid' || orderValidity === 'expired') {
      showCustomAlert('অকার্যকর বা মেয়াদোত্তীর্ণ পেমেন্ট লিংক!', 'error');
      return;
    }

    const cleanTrx = trxId.trim().toUpperCase();
    if (!cleanTrx) {
      setTrxError('অনুগ্রহ করে TRXN ID প্রদান করুন');
      showCustomAlert('অনুগ্রহ করে TRXN ID প্রদান করুন', 'error');
      hapticFeedback.error();
      const inputEl = document.getElementById('trxIdInput');
      if (inputEl) inputEl.focus();
      return;
    }
    if (!/^[A-Z0-9._-]{4,64}$/.test(cleanTrx)) {
      setTrxError('সঠিক ও পূর্ণাঙ্গ TRXN ID প্রদান করুন (কমপক্ষে ৪ অক্ষর)');
      showCustomAlert('সঠিক TRXN ID প্রদান করুন', 'error');
      hapticFeedback.error();
      const inputEl = document.getElementById('trxIdInput');
      if (inputEl) inputEl.focus();
      return;
    }

    setTrxError('');
    setIsSubmitting(true);

    try {
      await paymentService.submitPayment({
        id: refId,
        sessionToken,
        intentToken,
        trxId: cleanTrx
      });

      try {
        sessionStorage.removeItem(`${SESSION_KEY_PREFIX}${refId}`);
        sessionStorage.removeItem(`${INTENT_KEY_PREFIX}${refId}`);
        sessionStorage.removeItem(`${COPY_KEY_PREFIX}${refId}`);
      } catch {}

      hapticFeedback.success();
      setIsSubmitted(true);
      setOrderValidity('pending_verification');
      setLivePaymentStatus('pending');

      const categorySlug = routeCategory || (activeTab === 'mobile' ? 'mobile-banking' : activeTab === 'bank' ? 'bank' : 'bangla-qr');
      const methodSlug = routeMethodId || (categorySlug === 'bangla-qr' ? 'bangla-qr' : selectedChannelId);
      router.replace(`${baseRoute}/${categorySlug}/${methodSlug}/pay/pending/${encodeURIComponent(invoiceRef)}`);
    } catch (err: any) {
      hapticFeedback.error();
      showCustomAlert(err?.message || 'পেমেন্ট সম্পন্ন করতে সমস্যা হয়েছে', 'error');
    } finally {
      setIsSubmitting(false);
    }
  }, [
    trxId,
    orderValidity,
    showCustomAlert,
    refId,
    sessionToken,
    intentToken,
    routeCategory,
    activeTab,
    routeMethodId,
    selectedChannelId,
    router,
    baseRoute,
    invoiceRef
  ]);

  const handleRestartSession = useCallback(() => {
    hapticFeedback.light();
    try {
      sessionStorage.removeItem(`${SESSION_KEY_PREFIX}${refId}`);
      sessionStorage.removeItem(`${INTENT_KEY_PREFIX}${refId}`);
      sessionStorage.removeItem(`${COPY_KEY_PREFIX}${refId}`);
    } catch {}
    validateLinkSession(true);
    router.replace(`${baseRoute}/${encodeURIComponent(refId)}`);
  }, [refId, validateLinkSession, router, baseRoute]);

  return {
    isPayStep,
    isTrxnStep,
    isPendingStep,
    isOrderValidating,
    orderValidity,
    expiredReason,
    isSubmitted: isSubmitted || isPendingStep,
    livePaymentStatus,
    liveRejectReason,
    serverOrder,
    settings,
    isSettingsLoaded,
    activeTab,
    setActiveTab,
    selectedChannelId,
    setSelectedChannelId,
    planPrice,
    invoiceRef,
    currentChannelId,
    currentChannelTitle,
    currentMethodConfig,
    currentBankConfig,
    currentTheme,
    isBanglaQr,
    isBank,
    isPayReady,
    isPayShaking,
    isGeneratingIntent,
    copiedKey,
    hasCopiedNumber,
    hasCopiedAmount,
    handleCopyText,
    timeLeft,
    formattedTimer,
    trxId,
    setTrxId,
    trxError,
    setTrxError,
    isSubmitting,
    handleSelectChannel,
    handleProceedToPayStep,
    handleConfirmPay,
    handleCancelToGateway,
    handleBackToPayStep,
    handleSubmitPayment,
    handleRestartSession,
    channelError,
    isChannelShaking,
    onCancel
  };
}
