"use client";

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { getAuth } from 'firebase/auth';
import { ref, onValue, off } from 'firebase/database';
import {
  Link2,
  Copy,
  Check,
  ExternalLink,
  Share2,
  Clock,
  CheckCircle2,
  XCircle,
  RotateCcw,
  Trash2,
  Search,
  Settings,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Wallet
} from 'lucide-react';
import { app, db } from '../../lib/firebase';
import { useAlert } from '../../contexts/AlertContext';
import { paymentService } from '../../services/paymentService';
import type { PaymentLinkRecord } from '../../types/payment';
import { toBn, formatBengaliDateTime } from '../../utils/helpers';
import { hapticFeedback } from '../../utils/haptics';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Badge from '../../components/ui/Badge';
import SegmentedControl from '../../components/ui/SegmentedControl';
import Skeleton from '../../components/ui/Skeleton';
import PaymentConfigSettings from '../../components/admin/PaymentConfigSettings';
import PaymentRejectModal from '../../components/admin/PaymentRejectModal';

type AdminTab = 'links' | 'settings';
type FilterStatus = 'all' | 'pending_verification' | 'pending' | 'verified' | 'rejected' | 'expired';

const DURATION_PRESETS: Array<{ label: string; value: number; unit: 'minutes' | 'hours' | 'days' }> = [
  { label: '৩০ মিনিট', value: 30, unit: 'minutes' },
  { label: '১ ঘণ্টা', value: 1, unit: 'hours' },
  { label: '৬ ঘণ্টা', value: 6, unit: 'hours' },
  { label: '১২ ঘণ্টা', value: 12, unit: 'hours' },
  { label: '১ দিন', value: 1, unit: 'days' },
  { label: '৩ দিন', value: 3, unit: 'days' },
  { label: '৭ দিন', value: 7, unit: 'days' }
];

const UNIT_MULTIPLIER_MS: Record<'minutes' | 'hours' | 'days', number> = {
  minutes: 60 * 1000,
  hours: 60 * 60 * 1000,
  days: 24 * 60 * 60 * 1000
};

export default function AdminPage() {
  const { showCustomAlert, showPopUpAlert } = useAlert();
  const auth = getAuth(app);

  const [activeTab, setActiveTab] = useState<AdminTab>('links');
  const [links, setLinks] = useState<PaymentLinkRecord[]>([]);
  const [loadingLinks, setLoadingLinks] = useState<boolean>(true);
  const [nowMs, setNowMs] = useState<number>(() => Date.now());

  const [headline, setHeadline] = useState<string>('');
  const [tagline, setTagline] = useState<string>('');
  const [clientName, setClientName] = useState<string>('');
  const [amount, setAmount] = useState<string>('');
  const [durationValue, setDurationValue] = useState<string>('24');
  const [durationUnit, setDurationUnit] = useState<'minutes' | 'hours' | 'days'>('hours');
  const [isCreating, setIsCreating] = useState<boolean>(false);
  const [generatedResult, setGeneratedResult] = useState<{ url: string; hash: string; expiresAt: number; amount: number; headline: string } | null>(null);

  const [searchQuery, setSearchQuery] = useState<string>('');
  const [filterStatus, setFilterStatus] = useState<FilterStatus>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);
  const [rejectModalLink, setRejectModalLink] = useState<PaymentLinkRecord | null>(null);

  const getIdToken = useCallback(async () => {
    const current = auth.currentUser;
    if (!current) {
      throw new Error('অ্যাডমিন সেশন পাওয়া যায়নি');
    }
    return current.getIdToken();
  }, [auth]);

  const fetchLinksFromApi = useCallback(async () => {
    try {
      const token = await getIdToken();
      const fetched = await paymentService.getAdminPaymentLinks(token);
      setLinks(fetched);
    } catch {} finally {
      setLoadingLinks(false);
    }
  }, [getIdToken]);

  useEffect(() => {
    fetchLinksFromApi();
    const linksRef = ref(db, 'payment_links');
    const listener = (snap: any) => {
      if (snap.exists()) {
        const val = snap.val();
        const list: PaymentLinkRecord[] = [];
        for (const [id, item] of Object.entries<any>(val)) {
          if (!item || item.deleted === true || !/^[a-f0-9]{32}$/.test(id)) continue;
          list.push({
            id,
            headline: String(item.headline || ''),
            tagline: String(item.tagline || ''),
            clientName: String(item.clientName || ''),
            amount: Number(item.amount || 0),
            durationValue: Number(item.durationValue || 0),
            durationUnit: item.durationUnit || 'hours',
            status: item.status || 'pending',
            paymentStatus: item.paymentStatus || item.status || 'pending',
            trxId: item.trxId || '',
            paymentMethod: item.paymentMethod || '',
            paidAmount: item.paidAmount !== undefined ? Number(item.paidAmount) : undefined,
            rejectionReason: item.rejectionReason || '',
            createdAt: Number(item.createdAt || 0),
            expiresAt: Number(item.expiresAt || 0),
            submittedAt: item.submittedAt,
            verifiedAt: item.verifiedAt,
            rejectedAt: item.rejectedAt
          });
        }
        list.sort((a, b) => b.createdAt - a.createdAt);
        setLinks(list);
      } else {
        setLinks([]);
      }
      setLoadingLinks(false);
    };

    onValue(linksRef, listener, () => {
      fetchLinksFromApi();
    });

    return () => {
      off(linksRef, 'value', listener);
    };
  }, [fetchLinksFromApi]);

  useEffect(() => {
    const timer = setInterval(() => {
      setNowMs(Date.now());
    }, 30000);
    return () => clearInterval(timer);
  }, []);

  const previewExpiresAt = useMemo(() => {
    const num = Number(durationValue);
    if (!Number.isFinite(num) || num <= 0) return null;
    const ms = Math.round(num * UNIT_MULTIPLIER_MS[durationUnit]);
    if (ms < 60 * 1000) return null;
    return nowMs + ms;
  }, [durationValue, durationUnit, nowMs]);

  const handleCopy = useCallback(async (text: string, key: string, label: string) => {
    if (!text) return;
    hapticFeedback.selection();
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(key);
      showCustomAlert(`${label} কপি করা হয়েছে`, 'success');
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      showCustomAlert('কপি করা সম্ভব হয়নি', 'error');
    }
  }, [showCustomAlert]);

  const handleShareLink = useCallback(async (url: string, titleText: string) => {
    hapticFeedback.light();
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({
          title: titleText,
          text: `${titleText} — অনলাইন পেমেন্ট লিংক`,
          url
        });
        return;
      } catch {}
    }
    handleCopy(url, 'generated', 'পেমেন্ট লিংক');
  }, [handleCopy]);

  const handleGenerateLink = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanHeadline = headline.trim();
    const cleanTagline = tagline.trim();
    const cleanClient = clientName.trim();
    const numAmount = Number(amount);
    const numDuration = Number(durationValue);

    if (cleanHeadline.length < 2) {
      hapticFeedback.warning();
      showCustomAlert('অনুগ্রহ করে পেমেন্টের হেডলাইন লিখুন', 'warning');
      return;
    }
    if (!Number.isFinite(numAmount) || numAmount < 1) {
      hapticFeedback.warning();
      showCustomAlert('সঠিক টাকার পরিমাণ দিন (সর্বনিম্ন ৳১)', 'warning');
      return;
    }
    if (!Number.isFinite(numDuration) || numDuration < 1) {
      hapticFeedback.warning();
      showCustomAlert('লিংকের সঠিক মেয়াদ নির্ধারণ করুন', 'warning');
      return;
    }

    hapticFeedback.medium();
    setIsCreating(true);
    try {
      const token = await getIdToken();
      const res = await paymentService.createAdminPaymentLink(token, {
        headline: cleanHeadline,
        tagline: cleanTagline,
        clientName: cleanClient,
        amount: numAmount,
        durationValue: numDuration,
        durationUnit
      });

      const fullUrl = `${window.location.origin}/payment/${res.hash}`;
      setGeneratedResult({
        url: fullUrl,
        hash: res.hash,
        expiresAt: res.link.expiresAt,
        amount: res.link.amount,
        headline: res.link.headline
      });
      setHeadline('');
      setTagline('');
      setClientName('');
      setAmount('');
      hapticFeedback.success();
      showCustomAlert('নিরাপদ পেমেন্ট লিংক তৈরি হয়েছে', 'success');
      fetchLinksFromApi();
    } catch (err: any) {
      hapticFeedback.error();
      showCustomAlert(err?.message || 'লিংক তৈরি করতে সমস্যা হয়েছে', 'error');
    } finally {
      setIsCreating(false);
    }
  };

  const getEffectiveStatus = useCallback((item: PaymentLinkRecord): FilterStatus => {
    if (item.status === 'verified') return 'verified';
    if (item.status === 'rejected') return 'rejected';
    if (item.status === 'pending_verification') return 'pending_verification';
    if (item.expiresAt && nowMs > item.expiresAt) return 'expired';
    return 'pending';
  }, [nowMs]);

  const stats = useMemo(() => {
    let pendingVerify = 0;
    let verifiedCount = 0;
    let totalVerifiedAmount = 0;
    for (const item of links) {
      if (item.status === 'pending_verification') pendingVerify++;
      if (item.status === 'verified') {
        verifiedCount++;
        totalVerifiedAmount += Number(item.paidAmount || item.amount || 0);
      }
    }
    return {
      total: links.length,
      pendingVerify,
      verifiedCount,
      totalVerifiedAmount
    };
  }, [links]);

  const filteredLinks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return links.filter((item) => {
      const effStatus = getEffectiveStatus(item);
      if (filterStatus !== 'all' && effStatus !== filterStatus) return false;
      if (!q) return true;
      return (
        item.headline.toLowerCase().includes(q) ||
        item.tagline.toLowerCase().includes(q) ||
        (item.clientName || '').toLowerCase().includes(q) ||
        item.id.toLowerCase().includes(q) ||
        (item.trxId || '').toLowerCase().includes(q)
      );
    });
  }, [links, filterStatus, searchQuery, getEffectiveStatus]);

  const handleVerifyLink = (item: PaymentLinkRecord) => {
    hapticFeedback.light();
    showPopUpAlert({
      title: 'পেমেন্ট অনুমোদন করবেন?',
      message: `শিরোনাম: <strong>${item.headline}</strong><br />পরিমাণ: <strong>৳${toBn(item.amount)}</strong><br />TrxID: <strong>${item.trxId || 'N/A'}</strong><br />টাকা পাওয়া নিশ্চিত হয়ে অনুমোদন করুন।`,
      icon: 'fa-circle-check',
      iconColor: 'text-emerald-500',
      confirmText: 'হ্যাঁ, অনুমোদন করুন',
      cancelText: 'বাতিল',
      onConfirm: async () => {
        setActionLoadingId(item.id);
        try {
          const token = await getIdToken();
          await paymentService.updateAdminPaymentLink(token, item.id, { action: 'verify' });
          hapticFeedback.success();
          showCustomAlert('পেমেন্ট অনুমোদিত হয়েছে', 'success');
          fetchLinksFromApi();
        } catch (err: any) {
          showCustomAlert(err?.message || 'অনুমোদন করা যায়নি', 'error');
        } finally {
          setActionLoadingId(null);
        }
      }
    });
  };

  const handleRejectConfirm = async (reason: string) => {
    if (!rejectModalLink) return;
    setActionLoadingId(rejectModalLink.id);
    try {
      const token = await getIdToken();
      await paymentService.updateAdminPaymentLink(token, rejectModalLink.id, {
        action: 'reject',
        reason
      });
      hapticFeedback.success();
      showCustomAlert('পেমেন্ট প্রত্যাখ্যান করা হয়েছে', 'info');
      fetchLinksFromApi();
    } catch (err: any) {
      showCustomAlert(err?.message || 'প্রত্যাখ্যান করা যায়নি', 'error');
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleRevertLink = async (item: PaymentLinkRecord, action: 'revert' | 'reopen') => {
    hapticFeedback.light();
    setActionLoadingId(item.id);
    try {
      const token = await getIdToken();
      await paymentService.updateAdminPaymentLink(token, item.id, { action });
      showCustomAlert(
        action === 'reopen' ? 'লিংকটি পুনরায় পেমেন্টের জন্য সক্রিয় করা হয়েছে' : 'স্ট্যাটাস অপেক্ষমাণে ফেরত নেওয়া হয়েছে',
        'success'
      );
      fetchLinksFromApi();
    } catch (err: any) {
      showCustomAlert(err?.message || 'আপডেট করা যায়নি', 'error');
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleDeleteLink = (item: PaymentLinkRecord) => {
    hapticFeedback.warning();
    showPopUpAlert({
      title: 'পেমেন্ট লিংক মুছে ফেলবেন?',
      message: `<strong>${item.headline}</strong> (৳${toBn(item.amount)}) লিংকটি স্থায়ীভাবে মুছে ফেলা হবে এবং এই লিংক দিয়ে আর কেউ পেমেন্ট করতে পারবে না।`,
      icon: 'fa-trash',
      iconColor: 'text-red-500',
      confirmText: 'হ্যাঁ, মুছুন',
      cancelText: 'বাতিল',
      onConfirm: async () => {
        setActionLoadingId(item.id);
        try {
          const token = await getIdToken();
          await paymentService.deleteAdminPaymentLink(token, item.id);
          hapticFeedback.success();
          showCustomAlert('পেমেন্ট লিংক মুছে ফেলা হয়েছে', 'success');
          fetchLinksFromApi();
        } catch (err: any) {
          showCustomAlert(err?.message || 'মুছে ফেলা যায়নি', 'error');
        } finally {
          setActionLoadingId(null);
        }
      }
    });
  };

  return (
    <div className="space-y-5 font-anek">
      <div className="max-w-md">
        <SegmentedControl
          options={[
            {
              id: 'links',
              label: 'পেমেন্ট লিংক ও যাচাই',
              icon: <Link2 className="w-3.5 h-3.5" />,
              badge: stats.pendingVerify > 0 ? (
                <span className="ml-1 px-1.5 py-0.5 text-[10px] font-black rounded-full bg-amber-500 text-white">
                  {toBn(stats.pendingVerify)}
                </span>
              ) : undefined
            },
            {
              id: 'settings',
              label: 'গেটওয়ে সেটিংস',
              icon: <Settings className="w-3.5 h-3.5" />
            }
          ]}
          activeId={activeTab}
          onChange={(id) => setActiveTab(id as AdminTab)}
          color="blue"
          size="md"
        />
      </div>

      {activeTab === 'settings' ? (
        <PaymentConfigSettings getIdToken={getIdToken} isOpen={true} />
      ) : (
        <div className="space-y-5">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="bg-white dark:bg-[#1C1C1E] rounded-2xl p-3.5 border border-black/[0.04] dark:border-white/[0.08] shadow-xs">
              <span className="text-[11px] font-semibold text-gray-500 dark:text-gray-400 block">মোট লিংক</span>
              <span className="text-xl font-black text-gray-900 dark:text-white mt-0.5 block">{toBn(stats.total)} টি</span>
            </div>
            <div className="bg-white dark:bg-[#1C1C1E] rounded-2xl p-3.5 border border-amber-200/70 dark:border-amber-900/40 shadow-xs">
              <span className="text-[11px] font-semibold text-amber-600 dark:text-amber-400 block">যাচাই বাকি</span>
              <span className="text-xl font-black text-amber-600 dark:text-amber-400 mt-0.5 block">{toBn(stats.pendingVerify)} টি</span>
            </div>
            <div className="bg-white dark:bg-[#1C1C1E] rounded-2xl p-3.5 border border-emerald-200/70 dark:border-emerald-900/40 shadow-xs">
              <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 block">অনুমোদিত</span>
              <span className="text-xl font-black text-emerald-600 dark:text-emerald-400 mt-0.5 block">{toBn(stats.verifiedCount)} টি</span>
            </div>
            <div className="bg-white dark:bg-[#1C1C1E] rounded-2xl p-3.5 border border-blue-200/70 dark:border-blue-900/40 shadow-xs">
              <span className="text-[11px] font-semibold text-[#0070E0] dark:text-blue-400 block">মোট প্রাপ্ত অর্থ</span>
              <span className="text-xl font-black text-[#0070E0] dark:text-blue-400 mt-0.5 block">৳{toBn(stats.totalVerifiedAmount)}</span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <div className="lg:col-span-5 bg-white dark:bg-[#1C1C1E] rounded-3xl border border-black/[0.04] dark:border-white/[0.08] shadow-xs p-5 space-y-4">
              <div className="flex items-center gap-3 pb-3 border-b border-gray-100 dark:border-white/[0.08]">
                <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/40 text-[#0070E0] dark:text-blue-400 flex items-center justify-center">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-base font-black text-gray-900 dark:text-white leading-tight">
                    নতুন পেমেন্ট লিংক তৈরি
                  </h2>
                  <p className="text-[11px] text-gray-500 dark:text-gray-400 font-medium">
                    ব্যাকএন্ড ইউনিক হ্যাশ সহ নিরাপদ লিংক জেনারেট করুন
                  </p>
                </div>
              </div>

              <form onSubmit={handleGenerateLink} className="space-y-3.5">
                <Input
                  id="adminLinkHeadline"
                  label="হেডলাইন / পেমেন্টের শিরোনাম *"
                  icon="fa-heading"
                  type="text"
                  value={headline}
                  onChange={(e) => setHeadline(e.target.value)}
                  maxLength={120}
                  required
                />

                <Input
                  id="adminLinkTagline"
                  label="ট্যাগলাইন / বিস্তারিত বিবরণ"
                  icon="fa-align-left"
                  type="text"
                  value={tagline}
                  onChange={(e) => setTagline(e.target.value)}
                  maxLength={220}
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <Input
                    id="adminLinkAmount"
                    label="টাকার পরিমাণ (BDT) *"
                    prefixText="৳"
                    type="number"
                    min="1"
                    step="any"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    required
                  />
                  <Input
                    id="adminLinkClient"
                    label="ক্লায়েন্টের নাম (ঐচ্ছিক)"
                    icon="fa-user"
                    type="text"
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    maxLength={80}
                  />
                </div>

                <div className="p-3.5 rounded-2xl bg-gray-50/90 dark:bg-white/[0.03] border border-gray-200/80 dark:border-white/[0.08] space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-gray-700 dark:text-gray-200 flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-[#0070E0]" />
                      লিংকের মেয়াদ (কতক্ষণ/কতদিন)
                    </span>
                    {previewExpiresAt && (
                      <span className="text-[10px] font-semibold text-emerald-600 dark:text-emerald-400">
                        সক্রিয় থাকবে
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {DURATION_PRESETS.map((preset) => {
                      const active = Number(durationValue) === preset.value && durationUnit === preset.unit;
                      return (
                        <button
                          key={preset.label}
                          type="button"
                          onClick={() => {
                            hapticFeedback.selection();
                            setDurationValue(String(preset.value));
                            setDurationUnit(preset.unit);
                          }}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition cursor-pointer ${
                            active
                              ? 'bg-[#0070E0] text-white border-[#0070E0] shadow-2xs'
                              : 'bg-white dark:bg-[#242526] text-gray-600 dark:text-gray-300 border-gray-200 dark:border-white/10 hover:border-blue-300'
                          }`}
                        >
                          {preset.label}
                        </button>
                      );
                    })}
                  </div>

                  <div className="grid grid-cols-12 gap-2.5 items-center pt-1">
                    <div className="col-span-4">
                      <Input
                        id="adminDurationValue"
                        label="সময়"
                        type="number"
                        min="1"
                        value={durationValue}
                        onChange={(e) => setDurationValue(e.target.value)}
                      />
                    </div>
                    <div className="col-span-8">
                      <SegmentedControl
                        options={[
                          { id: 'minutes', label: 'মিনিট' },
                          { id: 'hours', label: 'ঘণ্টা' },
                          { id: 'days', label: 'দিন' }
                        ]}
                        activeId={durationUnit}
                        onChange={(u) => setDurationUnit(u as 'minutes' | 'hours' | 'days')}
                        size="sm"
                        color="blue"
                      />
                    </div>
                  </div>

                  {previewExpiresAt && (
                    <p className="text-[11px] text-gray-500 dark:text-gray-400 m-0 font-medium">
                      মেয়াদ শেষ হবে: <strong className="font-bold text-gray-700 dark:text-gray-200">{formatBengaliDateTime(previewExpiresAt)}</strong>
                    </p>
                  )}
                </div>

                <Button
                  type="submit"
                  variant="primary"
                  size="large"
                  isLoading={isCreating}
                  loadingText="তৈরি হচ্ছে..."
                  className="w-full !bg-[#0070E0] hover:!bg-[#005CA9] text-white font-black text-sm shadow-md cursor-pointer"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>লিংক তৈরি করুন</span>
                </Button>
              </form>

              {generatedResult && (
                <div className="p-4 rounded-2xl bg-emerald-50/80 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/40 space-y-3 animate-fade-in">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-black text-emerald-700 dark:text-emerald-300 flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4" />
                      নিরাপদ লিংক প্রস্তুত!
                    </span>
                    <span className="text-[11px] font-black text-emerald-700 dark:text-emerald-300">
                      ৳{toBn(generatedResult.amount)}
                    </span>
                  </div>
                  <div className="text-[11px] font-mono bg-white dark:bg-black/30 border border-emerald-200/80 dark:border-emerald-800/40 rounded-xl p-2.5 text-gray-800 dark:text-gray-200 break-all select-all">
                    {generatedResult.url}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => handleCopy(generatedResult.url, 'generated_url', 'পেমেন্ট লিংক')}
                      className="flex-1 py-2 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer transition active:scale-95"
                    >
                      {copiedId === 'generated_url' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copiedId === 'generated_url' ? 'কপি হয়েছে' : 'লিংক কপি'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleShareLink(generatedResult.url, generatedResult.headline)}
                      className="py-2 px-3 rounded-xl bg-white dark:bg-white/10 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/40 font-bold text-xs flex items-center gap-1.5 cursor-pointer transition"
                    >
                      <Share2 className="w-3.5 h-3.5" />
                      <span>শেয়ার</span>
                    </button>
                    <a
                      href={generatedResult.url}
                      target="_blank"
                      rel="noreferrer"
                      className="py-2 px-3 rounded-xl bg-white dark:bg-white/10 text-gray-700 dark:text-gray-200 border border-gray-200 dark:border-white/10 font-bold text-xs flex items-center gap-1.5 transition"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>দেখুন</span>
                    </a>
                  </div>
                </div>
              )}
            </div>

            <div className="lg:col-span-7 bg-white dark:bg-[#1C1C1E] rounded-3xl border border-black/[0.04] dark:border-white/[0.08] shadow-xs p-4 sm:p-5 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-gray-100 dark:border-white/[0.08]">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-blue-50 dark:bg-blue-950/40 text-[#0070E0] dark:text-blue-400 flex items-center justify-center">
                    <Wallet className="w-4 h-4" />
                  </div>
                  <div>
                    <h2 className="text-base font-black text-gray-900 dark:text-white leading-tight">
                      পেমেন্ট লিংক ও যাচাই তালিকা
                    </h2>
                    <p className="text-[11px] text-gray-500 dark:text-gray-400 font-medium">
                      মোট {toBn(filteredLinks.length)} টি লিংক প্রদর্শিত হচ্ছে
                    </p>
                  </div>
                </div>

                <div className="relative w-full sm:w-56">
                  <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="খুঁজুন (শিরোনাম / TrxID)..."
                    className="w-full pl-8 pr-3 py-2 rounded-xl bg-gray-100 dark:bg-white/[0.06] border border-transparent focus:border-[#0070E0] text-xs font-semibold text-gray-800 dark:text-gray-100 outline-none"
                  />
                </div>
              </div>

              <SegmentedControl
                options={[
                  { id: 'all', label: 'সবগুলো' },
                  { id: 'pending_verification', label: 'যাচাই বাকি' },
                  { id: 'pending', label: 'অপেক্ষমাণ' },
                  { id: 'verified', label: 'অনুমোদিত' },
                  { id: 'rejected', label: 'প্রত্যাখ্যাত' },
                  { id: 'expired', label: 'মেয়াদোত্তীর্ণ' }
                ]}
                activeId={filterStatus}
                onChange={(val) => setFilterStatus(val as FilterStatus)}
                size="xs"
                scrollable={true}
                color="blue"
              />

              {loadingLinks ? (
                <div className="space-y-3">
                  {[1, 2, 3].map((n) => (
                    <Skeleton key={n} type="paymentCard" />
                  ))}
                </div>
              ) : filteredLinks.length === 0 ? (
                <div className="py-12 px-4 text-center rounded-2xl bg-gray-50 dark:bg-white/[0.02] border border-dashed border-gray-200 dark:border-white/10 space-y-2">
                  <Link2 className="w-8 h-8 text-gray-400 mx-auto" />
                  <p className="text-sm font-bold text-gray-700 dark:text-gray-300 m-0">
                    কোনো পেমেন্ট লিংক পাওয়া যায়নি
                  </p>
                  <p className="text-xs text-gray-400 m-0 font-medium">
                    বাম পাশের ফর্ম থেকে নতুন পেমেন্ট লিংক তৈরি করুন।
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {filteredLinks.map((item) => {
                    const effStatus = getEffectiveStatus(item);
                    const isBusy = actionLoadingId === item.id;
                    const linkUrl = typeof window !== 'undefined' ? `${window.location.origin}/payment/${item.id}` : `/payment/${item.id}`;

                    const badgeMap: Record<FilterStatus, { label: string; variant: 'warning' | 'success' | 'error' | 'info' | 'default' }> = {
                      pending_verification: { label: 'যাচাই অপেক্ষমাণ', variant: 'warning' },
                      verified: { label: 'অনুমোদিত', variant: 'success' },
                      rejected: { label: 'প্রত্যাখ্যাত', variant: 'error' },
                      pending: { label: 'পেমেন্ট অপেক্ষমাণ', variant: 'info' },
                      expired: { label: 'মেয়াদোত্তীর্ণ', variant: 'default' },
                      all: { label: 'অপেক্ষমাণ', variant: 'default' }
                    };

                    const badgeInfo = badgeMap[effStatus];

                    return (
                      <div
                        key={item.id}
                        className="p-4 rounded-2xl bg-gray-50/80 dark:bg-white/[0.03] border border-gray-200/80 dark:border-white/[0.08] space-y-3 transition-all"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0 space-y-0.5">
                            <div className="flex items-center gap-2 flex-wrap">
                              <h3 className="text-sm font-black text-gray-900 dark:text-white truncate m-0">
                                {item.headline}
                              </h3>
                              <Badge variant={badgeInfo.variant} size="sm">
                                {badgeInfo.label}
                              </Badge>
                            </div>
                            {item.tagline && (
                              <p className="text-xs text-gray-600 dark:text-gray-300 font-medium m-0">
                                {item.tagline}
                              </p>
                            )}
                            <div className="flex items-center flex-wrap gap-x-3 gap-y-1 text-[11px] text-gray-500 dark:text-gray-400 pt-1">
                              {item.clientName && (
                                <span className="font-semibold text-gray-700 dark:text-gray-300">
                                  ক্লায়েন্ট: {item.clientName}
                                </span>
                              )}
                              <span className="font-mono text-[10px]">Hash: {item.id.slice(0, 12)}...</span>
                              <span>মেয়াদ: {formatBengaliDateTime(item.expiresAt)}</span>
                            </div>
                          </div>

                          <div className="text-right shrink-0">
                            <span className="text-lg font-black text-emerald-600 dark:text-emerald-400 block">
                              ৳{toBn(item.amount)}
                            </span>
                            <span className="text-[10px] text-gray-400 font-medium">
                              {toBn(item.durationValue)}{' '}
                              {item.durationUnit === 'minutes' ? 'মিনিট' : item.durationUnit === 'days' ? 'দিন' : 'ঘণ্টা'}
                            </span>
                          </div>
                        </div>

                        {(item.trxId || item.paymentMethod) && (
                          <div className="p-3 rounded-xl bg-white dark:bg-[#1C1C1E] border border-gray-200/70 dark:border-white/[0.08] flex flex-wrap items-center justify-between gap-2 text-xs">
                            <div className="space-y-0.5">
                              <div className="flex items-center gap-2">
                                <span className="text-gray-500 font-medium">TrxID:</span>
                                <span className="font-mono font-black text-gray-900 dark:text-white">{item.trxId}</span>
                                <button
                                  type="button"
                                  onClick={() => handleCopy(item.trxId || '', `trx_${item.id}`, 'TrxID')}
                                  className="text-gray-400 hover:text-gray-600 cursor-pointer bg-transparent border-0 p-0.5"
                                >
                                  {copiedId === `trx_${item.id}` ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
                                </button>
                              </div>
                              <div className="text-[11px] text-gray-500 font-medium">
                                মাধ্যম: <strong className="font-bold text-gray-700 dark:text-gray-200">{item.paymentMethod}</strong>
                                {item.submittedAt ? ` • ${formatBengaliDateTime(item.submittedAt)}` : ''}
                              </div>
                              {item.status === 'rejected' && item.rejectionReason && (
                                <p className="text-[11px] text-rose-600 dark:text-rose-400 font-semibold m-0 pt-0.5">
                                  কারণ: {item.rejectionReason}
                                </p>
                              )}
                            </div>

                            <div className="flex items-center gap-1.5 flex-wrap">
                              {item.status !== 'verified' && (
                                <Button
                                  variant="success"
                                  size="small"
                                  disabled={isBusy}
                                  isLoading={isBusy}
                                  onClick={() => handleVerifyLink(item)}
                                  className="!text-[11px] !px-2.5 !py-1.5 cursor-pointer"
                                >
                                  <CheckCircle2 className="w-3.5 h-3.5" />
                                  <span>অনুমোদন</span>
                                </Button>
                              )}
                              {item.status !== 'rejected' && (
                                <Button
                                  variant="danger"
                                  size="small"
                                  disabled={isBusy}
                                  onClick={() => setRejectModalLink(item)}
                                  className="!text-[11px] !px-2.5 !py-1.5 cursor-pointer"
                                >
                                  <XCircle className="w-3.5 h-3.5" />
                                  <span>{item.status === 'verified' ? 'বাতিল করুন' : 'প্রত্যাখ্যান'}</span>
                                </Button>
                              )}
                              {(item.status === 'verified' || item.status === 'rejected') && (
                                <Button
                                  variant="secondary"
                                  size="small"
                                  disabled={isBusy}
                                  onClick={() => handleRevertLink(item, 'revert')}
                                  className="!text-[11px] !px-2.5 !py-1.5 cursor-pointer"
                                >
                                  <RotateCcw className="w-3.5 h-3.5" />
                                  <span>পেন্ডিং</span>
                                </Button>
                              )}
                            </div>
                          </div>
                        )}

                        <div className="flex items-center justify-between gap-2 pt-1 border-t border-gray-200/60 dark:border-white/[0.06]">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <button
                              type="button"
                              onClick={() => handleCopy(linkUrl, `url_${item.id}`, 'পেমেন্ট লিংক')}
                              className="px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#242526] border border-gray-200 dark:border-white/10 text-[11px] font-bold text-gray-700 dark:text-gray-200 flex items-center gap-1 hover:border-blue-400 cursor-pointer transition"
                            >
                              {copiedId === `url_${item.id}` ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
                              <span>{copiedId === `url_${item.id}` ? 'কপিড' : 'লিংক কপি'}</span>
                            </button>
                            <a
                              href={linkUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#242526] border border-gray-200 dark:border-white/10 text-[11px] font-bold text-blue-600 dark:text-blue-400 flex items-center gap-1 hover:border-blue-400 transition"
                            >
                              <ExternalLink className="w-3 h-3" />
                              <span>প্রিভিউ</span>
                            </a>
                            {item.status === 'rejected' && nowMs <= item.expiresAt && (
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => handleRevertLink(item, 'reopen')}
                                className="px-2.5 py-1.5 rounded-lg bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/40 text-[11px] font-bold text-amber-700 dark:text-amber-300 flex items-center gap-1 cursor-pointer transition"
                              >
                                <RefreshCw className="w-3 h-3" />
                                <span>পুনরায় চালু</span>
                              </button>
                            )}
                          </div>

                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleDeleteLink(item)}
                            className="px-2.5 py-1.5 rounded-lg bg-rose-50 dark:bg-rose-950/30 border border-rose-200/70 dark:border-rose-900/40 text-[11px] font-bold text-rose-600 dark:text-rose-400 flex items-center gap-1 hover:bg-rose-100 cursor-pointer transition disabled:opacity-50"
                          >
                            <Trash2 className="w-3 h-3" />
                            <span>মুছুন</span>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <PaymentRejectModal
        isOpen={Boolean(rejectModalLink)}
        onClose={() => setRejectModalLink(null)}
        onConfirm={handleRejectConfirm}
        isVerifiedRevert={rejectModalLink?.status === 'verified'}
        orderRef={rejectModalLink?.id}
        trxId={rejectModalLink?.trxId}
      />
    </div>
  );
}
