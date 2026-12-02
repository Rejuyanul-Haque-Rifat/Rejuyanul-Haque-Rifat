"use client";

import { useState, useEffect } from 'react';
import { AlertCircle, XCircle } from 'lucide-react';
import Modal from '../ui/Modal';
import Button from '../ui/Button';
import { hapticFeedback } from '../../utils/haptics';
import { PAYMENT_REJECTION_REASONS } from '../../services/paymentService';

interface PaymentRejectModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (reason: string) => Promise<void>;
  isVerifiedRevert?: boolean;
  orderRef?: string;
  trxId?: string;
}

export default function PaymentRejectModal({
  isOpen,
  onClose,
  onConfirm,
  isVerifiedRevert = false,
  orderRef,
  trxId
}: PaymentRejectModalProps) {
  const [selectedPresetReason, setSelectedPresetReason] = useState<string>(PAYMENT_REJECTION_REASONS[0]);
  const [customReason, setCustomReason] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  useEffect(() => {
    if (isOpen) {
      setSelectedPresetReason(
        isVerifiedRevert ? PAYMENT_REJECTION_REASONS[1] : PAYMENT_REJECTION_REASONS[0]
      );
      setCustomReason('');
      setIsSubmitting(false);
    }
  }, [isOpen, isVerifiedRevert]);

  const handleConfirm = async () => {
    const finalReason =
      selectedPresetReason === 'অন্যান্য কারণ'
        ? customReason.trim() || 'প্রদত্ত TrxID অনুযায়ী টাকা পাওয়া যায়নি'
        : selectedPresetReason;

    hapticFeedback.medium();
    setIsSubmitting(true);
    try {
      await onConfirm(finalReason);
      onClose();
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={() => {
        if (!isSubmitting) onClose();
      }}
      title={isVerifiedRevert ? 'অনুমোদিত পেমেন্ট বাতিল / ফ্রড প্রত্যাখ্যান' : 'পেমেন্ট প্রত্যাখ্যান নিশ্চিতকরণ'}
      maxWidth="max-w-md"
    >
      <div className="campus-payment-scope space-y-4 font-anek">
        <div
          className={`p-3 rounded-2xl border text-xs flex items-start gap-2 ${
            isVerifiedRevert
              ? 'bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-900/40 text-rose-800 dark:text-rose-200'
              : 'bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-900/40 text-amber-800 dark:text-amber-300'
          }`}
        >
          <AlertCircle className={`w-4 h-4 shrink-0 mt-0.5 ${isVerifiedRevert ? 'text-rose-600' : 'text-amber-600'}`} />
          <div className="space-y-1 text-left">
            <p className="font-bold m-0">
              {isVerifiedRevert
                ? 'এই অনুমোদিত পেমেন্টটি বাতিল করলে পেমেন্ট স্ট্যাটাস প্রত্যাখ্যাত (Rejected) হবে।'
                : 'পেমেন্ট প্রত্যাখ্যান করলে ক্লায়েন্ট স্ক্রিনে প্রত্যাখ্যানের কারণ দেখতে পাবেন।'}
            </p>
            {(orderRef || trxId) && (
              <p className="text-[11px] font-mono opacity-85 m-0 break-all">
                {orderRef ? `Ref #${orderRef.slice(0, 12)}` : ''}
                {orderRef && trxId ? ' • ' : ''}
                {trxId ? `TrxID: ${trxId}` : ''}
              </p>
            )}
          </div>
        </div>

        <div className="space-y-1.5 text-left">
          <label className="text-xs font-bold text-gray-700 dark:text-gray-300">
            প্রত্যাখ্যানের কারণ নির্বাচন করুন
          </label>
          <div className="space-y-2">
            {PAYMENT_REJECTION_REASONS.map((r) => (
              <label
                key={r}
                onClick={() => {
                  hapticFeedback.selection();
                  setSelectedPresetReason(r);
                }}
                className={`p-3 rounded-xl border text-xs font-medium flex items-center gap-2.5 cursor-pointer transition-all ${
                  selectedPresetReason === r
                    ? 'border-blue-500 bg-blue-50/70 dark:bg-blue-950/40 text-blue-900 dark:text-blue-200 font-bold'
                    : 'border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300'
                }`}
              >
                <input
                  type="radio"
                  name="rejectReason"
                  checked={selectedPresetReason === r}
                  onChange={() => setSelectedPresetReason(r)}
                  className="accent-blue-600"
                />
                <span>{r}</span>
              </label>
            ))}
          </div>
        </div>

        {selectedPresetReason === 'অন্যান্য কারণ' && (
          <div className="space-y-1 text-left">
            <label className="text-xs font-bold text-gray-700 dark:text-gray-300">
              নির্দিষ্ট কারণ লিখুন
            </label>
            <textarea
              value={customReason}
              onChange={(e) => setCustomReason(e.target.value)}
              placeholder="গ্রাহককে জানানোর জন্য স্পষ্ট কারণ লিখুন..."
              rows={3}
              className="w-full p-3 rounded-xl text-xs bg-gray-50 dark:bg-white/[0.04] border border-gray-200 dark:border-white/[0.08] focus:outline-hidden focus:ring-2 focus:ring-blue-500/30 text-gray-900 dark:text-gray-100"
            />
          </div>
        )}

        <div className="pt-2 flex items-center justify-end gap-2.5 sm:gap-2">
          <Button
            variant="secondary"
            size="medium"
            disabled={isSubmitting}
            onClick={onClose}
            className="flex-1 sm:flex-initial sm:px-5 cursor-pointer"
          >
            ফিরে যান
          </Button>
          <Button
            variant="danger"
            size="medium"
            disabled={isSubmitting}
            isLoading={isSubmitting}
            loadingText="বাতিল হচ্ছে..."
            onClick={handleConfirm}
            className="flex-1 sm:flex-initial sm:px-5 flex items-center justify-center gap-2 cursor-pointer"
          >
            <XCircle className="w-4 h-4" />
            <span>{isVerifiedRevert ? 'বাতিল নিশ্চিত করুন' : 'প্রত্যাখ্যান নিশ্চিত করুন'}</span>
          </Button>
        </div>
      </div>
    </Modal>
  );
}
