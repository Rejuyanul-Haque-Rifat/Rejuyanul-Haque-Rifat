"use client";

import { useState, useEffect } from 'react';
import { useAlert } from '../../contexts/AlertContext';
import { hapticFeedback } from '../../utils/haptics';
import Button from '../ui/Button';
import Input from '../ui/Input';
import Toggle from '../ui/Toggle';
import Badge from '../ui/Badge';
import SegmentedControl from '../ui/SegmentedControl';
import PaymentChannelCard from '../ui/PaymentChannelCard';
import { Smartphone, Building2, QrCode, Upload, Trash2 } from 'lucide-react';
import type { BankId, FullPaymentSettings } from '../../types/payment';
import {
  DEFAULT_PAYMENT_METHODS,
  DEFAULT_BANK_ACCOUNTS,
  paymentService
} from '../../services/paymentService';
import {
  BKashLogo,
  NagadLogo,
  RocketLogo,
  UpayLogo,
  CellfinLogo,
  MCashLogo,
  NexusPayLogo,
  DBBLLogo,
  IBBLLogo,
  AgraniBankLogo,
  BanglaQRLogo
} from '../payment/PaymentLogos';

export default function PaymentConfigSettings({
  getIdToken,
  isOpen = true,
  onToggle
}: {
  getIdToken: () => Promise<string>;
  isOpen?: boolean;
  onToggle?: () => void;
}) {
  const { showCustomAlert } = useAlert();
  const cachedSettings = paymentService.getCachedSettings();
  const [methods, setMethods] = useState(cachedSettings.methods || DEFAULT_PAYMENT_METHODS);
  const [banks, setBanks] = useState(cachedSettings.banks || DEFAULT_BANK_ACCOUNTS);
  const [banglaQrUrl, setBanglaQrUrl] = useState(cachedSettings.banglaQrUrl || '');
  const [loading, setLoading] = useState(false);
  const [categoryTab, setCategoryTab] = useState<'mobile' | 'bank' | 'bangla_qr'>('mobile');
  const [activeMobile, setActiveMobile] = useState('bkash');
  const [activeBank, setActiveBank] = useState<BankId>('ibbl');

  useEffect(() => {
    let active = true;
    const loadSettings = async () => {
      try {
        const token = await getIdToken();
        const res = await paymentService.getAdminPaymentSettings(token);
        if (!active) return;
        setMethods(res.methods);
        setBanks(res.banks);
        setBanglaQrUrl(res.banglaQrUrl || '');
      } catch {
        const local = await paymentService.getSettings();
        if (!active) return;
        setMethods(local.methods);
        setBanks(local.banks);
        setBanglaQrUrl(local.banglaQrUrl || '');
      }
    };
    loadSettings();
    return () => {
      active = false;
    };
  }, [getIdToken]);

  const persistSettings = async (next: Partial<FullPaymentSettings>) => {
    const token = await getIdToken();
    const saved = await paymentService.saveAdminPaymentSettings(token, next);
    setMethods(saved.methods);
    setBanks(saved.banks);
    setBanglaQrUrl(saved.banglaQrUrl || '');
    return saved;
  };

  const handleToggleMobileActive = async (id: string, newActive: boolean) => {
    const updatedMethods = {
      ...methods,
      [id]: {
        ...methods[id],
        isActive: newActive
      }
    };
    setMethods(updatedMethods);
    try {
      await persistSettings({ methods: updatedMethods });
      showCustomAlert(`${methods[id]?.name || id} ${newActive ? 'সক্রিয়' : 'নিষ্ক্রিয়'} করা হয়েছে`, 'success');
    } catch {
      showCustomAlert('আপডেট করা সম্ভব হয়নি', 'error');
    }
  };

  const handleToggleBankActive = async (id: BankId, newActive: boolean) => {
    const bankItem = banks[id];
    if (newActive && !String(bankItem?.accountNumber || '').trim()) {
      showCustomAlert('ব্যাংকটি সক্রিয় করতে আগে একাউন্ট নম্বর প্রদান করুন', 'warning');
      return;
    }
    const updatedBanks = {
      ...banks,
      [id]: {
        ...banks[id],
        isActive: newActive
      }
    };
    setBanks(updatedBanks);
    try {
      await persistSettings({ banks: updatedBanks });
      showCustomAlert(`${banks[id]?.name || id} ${newActive ? 'সক্রিয়' : 'নিষ্ক্রিয়'} করা হয়েছে`, 'success');
    } catch {
      showCustomAlert('আপডেট করা সম্ভব হয়নি', 'error');
    }
  };

  const handleQrFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 350 * 1024) {
      showCustomAlert('অনুগ্রহ করে ৩৫০ KB-এর ছোট কিউআর ছবি নির্বাচন করুন অথবা URL পেস্ট করুন', 'warning');
      return;
    }
    const reader = new FileReader();
    reader.onload = async () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      if (!result) return;
      setBanglaQrUrl(result);
      try {
        await persistSettings({ banglaQrUrl: result });
        showCustomAlert('বাংলা কিউআর কোড সফলভাবে সংরক্ষিত হয়েছে', 'success');
      } catch {
        showCustomAlert('সংরক্ষণ করা যায়নি', 'error');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await persistSettings({
        methods,
        banks,
        banglaQrUrl
      });
      hapticFeedback.success();
      showCustomAlert('পেমেন্ট গেটওয়ে সেটিংস সফলভাবে সংরক্ষিত হয়েছে', 'success');
    } catch {
      hapticFeedback.error();
      showCustomAlert('সংরক্ষণ করা যায়নি', 'error');
    } finally {
      setLoading(false);
    }
  };

  const currentMobile = methods[activeMobile] || DEFAULT_PAYMENT_METHODS[activeMobile];
  const currentBank = banks[activeBank] || DEFAULT_BANK_ACCOUNTS[activeBank];

  const updateMobile = (field: string, value: any) => {
    setMethods((prev) => ({
      ...prev,
      [activeMobile]: {
        ...prev[activeMobile],
        [field]: value
      }
    }));
  };

  const updateBank = (field: string, value: any) => {
    setBanks((prev) => ({
      ...prev,
      [activeBank]: {
        ...prev[activeBank],
        [field]: value
      }
    }));
  };

  const renderMobileLogo = (id: string) => {
    switch (id) {
      case 'bkash': return <BKashLogo className="max-h-7 max-w-full object-contain" />;
      case 'nagad': return <NagadLogo className="max-h-7 max-w-full object-contain" />;
      case 'rocket': return <RocketLogo className="max-h-7 max-w-full object-contain" />;
      case 'upay': return <UpayLogo className="max-h-7 max-w-full object-contain" />;
      case 'cellfin': return <CellfinLogo className="max-h-7 max-w-full object-contain" />;
      case 'mcash': return <MCashLogo className="max-h-7 max-w-full object-contain" />;
      case 'nexus_pay': return <NexusPayLogo className="max-h-7 max-w-full object-contain rounded-md" />;
      default: return null;
    }
  };

  const renderBankLogo = (id: string, sizeClass = 'h-8 sm:h-9') => {
    switch (id) {
      case 'dbbl': return <DBBLLogo className={`${sizeClass} w-auto max-w-full object-contain`} />;
      case 'ibbl': return <IBBLLogo className={`${sizeClass} w-auto max-w-full object-contain`} />;
      case 'agrani': return <AgraniBankLogo className={`${sizeClass} w-auto max-w-full object-contain`} />;
      default: return null;
    }
  };

  return (
    <div className="bg-white dark:bg-[#1C1C1E] rounded-2xl shadow-xs border border-gray-100 dark:border-white/[0.08] overflow-hidden transition-all duration-300">
      <div
        onClick={onToggle}
        className={`p-4 flex items-center justify-between ${onToggle ? 'cursor-pointer hover:bg-gray-50/50 dark:hover:bg-white/[0.03]' : ''} select-none transition-colors`}
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/40 text-[#0070E0] dark:text-blue-400 flex items-center justify-center text-lg">
            <i className="fa-solid fa-money-bill-transfer"></i>
          </div>
          <div>
            <h3 className="font-bold text-sm text-gray-800 dark:text-gray-100">পেমেন্ট গেটওয়ে সেটিংস</h3>
            <p className="text-xs text-gray-500 dark:text-gray-400">মোবাইল ব্যাংকিং, ব্যাংক ও বাংলা কিউআর</p>
          </div>
        </div>
        {onToggle && <i className={`fa-solid fa-chevron-down text-gray-400 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`}></i>}
      </div>

      {isOpen && (
        <div className="p-4 pt-0 border-t border-gray-100 dark:border-white/[0.08] mt-2">
          <form onSubmit={handleSave} className="space-y-4 pt-3">
            <SegmentedControl
              options={[
                { id: 'mobile', label: 'মোবাইল ব্যাংকিং', icon: <Smartphone className="w-3.5 h-3.5" /> },
                { id: 'bank', label: 'ব্যাংক একাউন্ট', icon: <Building2 className="w-3.5 h-3.5" /> },
                { id: 'bangla_qr', label: 'বাংলা কিউআর', icon: <QrCode className="w-3.5 h-3.5" /> }
              ]}
              activeId={categoryTab}
              onChange={(id) => {
                hapticFeedback.selection();
                setCategoryTab(id as 'mobile' | 'bank' | 'bangla_qr');
              }}
              color="blue"
              size="sm"
              scrollable={false}
              fullWidth={true}
            />

            {categoryTab === 'mobile' && (
              <div className="space-y-3.5 animate-fade-in">
                <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1 px-0.5 -mx-1">
                  {Object.keys(DEFAULT_PAYMENT_METHODS).map((id) => {
                    const isSelected = activeMobile === id;
                    const m = methods[id] || DEFAULT_PAYMENT_METHODS[id];
                    return (
                      <PaymentChannelCard
                        key={id}
                        id={id}
                        logo={renderMobileLogo(id)}
                        isSelected={isSelected}
                        isActive={m.isActive === true}
                        showStatusBadge={true}
                        onClick={() => setActiveMobile(id)}
                        className="flex-shrink-0 min-w-[80px] sm:min-w-[88px] h-[72px] sm:h-[78px] p-2"
                      />
                    );
                  })}
                </div>

                <div className="p-4 rounded-2xl bg-gray-50/80 dark:bg-white/[0.03] border border-gray-200/80 dark:border-white/[0.08] space-y-4 shadow-2xs">
                  <div className="flex items-center justify-between pb-3 border-b border-gray-200/70 dark:border-white/[0.08]">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-xl bg-white dark:bg-gray-800 p-1 flex items-center justify-center shadow-2xs border border-gray-200/60 dark:border-white/10">
                        {renderMobileLogo(activeMobile)}
                      </div>
                      <div>
                        <h4 className="font-bold text-xs text-gray-800 dark:text-gray-100">
                          {currentMobile.name} কনফিগারেশন
                        </h4>
                        <p className="text-[10px] text-gray-400">
                          পেমেন্ট গ্রহণ এবং প্রদর্শন নিয়ন্ত্রণ
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant={currentMobile.isActive === true ? 'success' : 'default'} size="sm">
                        {currentMobile.isActive === true ? 'সক্রিয়' : 'নিষ্ক্রিয়'}
                      </Badge>
                      <Toggle
                        id={`toggle_mobile_${activeMobile}`}
                        checked={currentMobile.isActive === true}
                        onChange={(e) => handleToggleMobileActive(activeMobile, e.target.checked)}
                      />
                    </div>
                  </div>

                  <div className="space-y-3">
                    <Input
                      id={`adminPay_${activeMobile}_num`}
                      label={`${currentMobile.name} নম্বর *`}
                      icon="fa-mobile-screen"
                      type="tel"
                      value={currentMobile.number || ''}
                      onChange={(e) => updateMobile('number', e.target.value)}
                    />

                    <div className="space-y-1">
                      <label className="text-[11px] font-semibold text-gray-500 dark:text-gray-400 pl-1 block">
                        একাউন্ট টাইপ
                      </label>
                      <SegmentedControl
                        options={[
                          { id: 'Personal', label: 'Personal' },
                          { id: 'Merchant', label: 'Merchant' },
                          { id: 'Agent', label: 'Agent' },
                          { id: 'Wallet', label: 'Wallet' }
                        ]}
                        activeId={currentMobile.type || 'Personal'}
                        onChange={(type) => {
                          hapticFeedback.selection();
                          updateMobile('type', type);
                        }}
                        size="sm"
                        color="blue"
                        scrollable={false}
                        fullWidth={true}
                      />
                    </div>

                    <Input
                      id={`adminPay_${activeMobile}_inst`}
                      label="টাকা পাঠানোর নিয়ম ও নির্দেশনা"
                      icon="fa-circle-info"
                      type="text"
                      value={currentMobile.instruction || ''}
                      onChange={(e) => updateMobile('instruction', e.target.value)}
                    />
                  </div>
                </div>
              </div>
            )}

            {categoryTab === 'bank' && (
              <div className="space-y-3.5 animate-fade-in">
                <div className="grid grid-cols-3 gap-2 sm:gap-2.5 py-1 px-0.5">
                  {(Object.keys(DEFAULT_BANK_ACCOUNTS) as BankId[]).map((id) => {
                    const isSelected = activeBank === id;
                    const b = banks[id] || DEFAULT_BANK_ACCOUNTS[id];
                    const displayName = id === 'ibbl' ? 'Islami Bank' : id === 'dbbl' ? 'Dutch-Bangla' : b.name;
                    return (
                      <PaymentChannelCard
                        key={id}
                        id={id}
                        name={displayName}
                        logo={renderBankLogo(id, 'h-8 sm:h-9')}
                        isSelected={isSelected}
                        isActive={b.isActive === true}
                        showStatusBadge={true}
                        onClick={() => setActiveBank(id)}
                        className="min-h-[100px] sm:min-h-[108px] py-2.5 px-1.5"
                      />
                    );
                  })}
                </div>

                <div className="p-4 rounded-2xl bg-gray-50/80 dark:bg-white/[0.03] border border-gray-200/80 dark:border-white/[0.08] space-y-4 shadow-2xs">
                  <div className="flex items-center justify-between pb-3 border-b border-gray-200/70 dark:border-white/[0.08]">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-xl bg-white dark:bg-gray-800 p-1 flex items-center justify-center shadow-2xs border border-gray-200/60 dark:border-white/10">
                        {renderBankLogo(activeBank, 'h-6 w-auto')}
                      </div>
                      <div>
                        <h4 className="font-bold text-xs text-gray-800 dark:text-gray-100">
                          {currentBank.name} তথ্য
                        </h4>
                        <p className="text-[10px] text-gray-400">
                          ব্যাংক ডিপোজিট অ্যাকাউন্ট কনফিগারেশন
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant={currentBank.isActive === true ? 'success' : 'default'} size="sm">
                        {currentBank.isActive === true ? 'সক্রিয়' : 'নিষ্ক্রিয়'}
                      </Badge>
                      <Toggle
                        id={`toggle_bank_${activeBank}`}
                        checked={currentBank.isActive === true}
                        onChange={(e) => handleToggleBankActive(activeBank, e.target.checked)}
                      />
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <Input
                        id={`adminBank_${activeBank}_name`}
                        label="Account Name (একাউন্টের নাম) *"
                        icon="fa-user-tie"
                        type="text"
                        value={currentBank.accountName || ''}
                        onChange={(e) => updateBank('accountName', e.target.value)}
                      />
                      <Input
                        id={`adminBank_${activeBank}_num`}
                        label="Account Number (একাউন্ট নম্বর) *"
                        icon="fa-hashtag"
                        type="text"
                        value={currentBank.accountNumber || ''}
                        onChange={(e) => updateBank('accountNumber', e.target.value)}
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <Input
                        id={`adminBank_${activeBank}_branch`}
                        label="Branch (শাখা) *"
                        icon="fa-building"
                        type="text"
                        value={currentBank.branch || ''}
                        onChange={(e) => updateBank('branch', e.target.value)}
                      />
                      <Input
                        id={`adminBank_${activeBank}_routing`}
                        label="Routing Number (রাউটিং নম্বর)"
                        icon="fa-code-branch"
                        type="text"
                        value={currentBank.routingNumber || ''}
                        onChange={(e) => updateBank('routingNumber', e.target.value)}
                      />
                    </div>

                    <Input
                      id={`adminBank_${activeBank}_inst`}
                      label="ডিপোজিট বা ট্রান্সফার নির্দেশনা"
                      icon="fa-circle-info"
                      type="text"
                      value={currentBank.instruction || ''}
                      onChange={(e) => updateBank('instruction', e.target.value)}
                    />
                  </div>
                </div>
              </div>
            )}

            {categoryTab === 'bangla_qr' && (
              <div className="space-y-3.5 animate-fade-in">
                <div className="p-4 rounded-2xl bg-gray-50/80 dark:bg-white/[0.03] border border-gray-200/80 dark:border-white/[0.08] space-y-4 shadow-2xs">
                  <div className="text-left pb-3 border-b border-gray-200/70 dark:border-white/[0.08] flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-xl bg-blue-50 dark:bg-blue-950/40 text-[#0070E0] p-1.5 flex items-center justify-center shadow-2xs border border-blue-200/60 dark:border-blue-800/40">
                        <QrCode className="w-5 h-5" />
                      </div>
                      <div>
                        <h4 className="font-bold text-xs text-gray-800 dark:text-gray-100">
                          বাংলা কিউআর কোড কনফিগারেশন
                        </h4>
                        <p className="text-[10px] text-gray-400">
                          যেকোনো ব্যাংক বা এমএফএস অ্যাপ থেকে স্ক্যানযোগ্য
                        </p>
                      </div>
                    </div>
                    <Badge variant={banglaQrUrl ? 'success' : 'default'} size="sm">
                      {banglaQrUrl ? 'সক্রিয়' : 'নিষ্ক্রিয়'}
                    </Badge>
                  </div>

                  <div className="flex flex-col items-center justify-center gap-3 py-2">
                    <div className="w-44 h-44 rounded-2xl bg-white p-3 border border-gray-200 shadow-sm flex items-center justify-center overflow-hidden">
                      {banglaQrUrl ? (
                        <img src={banglaQrUrl} alt="Bangla QR" className="w-full h-full object-contain rounded-xl" />
                      ) : (
                        <BanglaQRLogo className="w-28 h-auto" />
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <label className="px-3.5 py-2 rounded-xl bg-blue-50 dark:bg-blue-950/40 text-[#0070E0] dark:text-blue-300 border border-blue-200 dark:border-blue-800/40 text-xs font-bold flex items-center gap-1.5 cursor-pointer hover:bg-blue-100 transition">
                        <Upload className="w-3.5 h-3.5" />
                        <span>ছবি আপলোড করুন</span>
                        <input type="file" accept="image/*" onChange={handleQrFileChange} className="hidden" />
                      </label>
                      {banglaQrUrl && (
                        <button
                          type="button"
                          onClick={() => setBanglaQrUrl('')}
                          className="px-3 py-2 rounded-xl bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-900/40 text-xs font-bold flex items-center gap-1 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>মুছুন</span>
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="pt-1">
                    <Input
                      id="adminPay_banglaQrUrl"
                      label="অথবা বাংলা কিউআর সরাসরি ইমেজ URL পেস্ট করুন"
                      icon="fa-link"
                      type="url"
                      value={banglaQrUrl}
                      onChange={(e) => setBanglaQrUrl(e.target.value)}
                    />
                  </div>
                </div>
              </div>
            )}

            <Button
              type="submit"
              variant="primary"
              isLoading={loading}
              loadingText="সংরক্ষণ হচ্ছে..."
              className="w-full !py-3 !bg-[#0070E0] hover:!bg-[#005CA9] text-white rounded-xl font-bold shadow-xs active:scale-98 transition-all text-xs"
            >
              পেমেন্ট সেটিংস সংরক্ষণ করুন
            </Button>
          </form>
        </div>
      )}
    </div>
  );
}
