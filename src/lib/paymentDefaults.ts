import type {
  BankAccountConfig,
  BankId,
  FullPaymentSettings,
  PaymentMethodConfig
} from '../types/payment';

export const PAYMENT_REJECTION_REASONS: string[] = [
  'প্রদত্ত TrxID অনুযায়ী টাকা পাওয়া যায়নি',
  'ভুয়া / ফ্রড পেমেন্ট তথ্য প্রদান করা হয়েছে',
  'ভুল ট্রানজেকশন আইডি (TrxID) প্রদান করা হয়েছে',
  'টাকার পরিমাণ কম এসেছে (আংশিক পরিশোধ)',
  'ভুল নম্বরে টাকা পাঠানো হয়েছে',
  'অন্যান্য কারণ'
];

export const DEFAULT_PAYMENT_METHODS: Record<string, PaymentMethodConfig> = {
  bkash: {
    id: 'bkash',
    name: 'bKash (বিকাশ)',
    number: '01522138626',
    type: 'Personal',
    instruction: 'বিকাশ অ্যাপ অথবা *247# ডায়াল করে Send Money করুন।',
    color: '#D81A60',
    bgLight: 'bg-[#D81A60]/10',
    isActive: true
  },
  nagad: {
    id: 'nagad',
    name: 'Nagad (নগদ)',
    number: '01522138626',
    type: 'Personal',
    instruction: 'নগদ অ্যাপ অথবা *167# ডায়াল করে Send Money করুন।',
    color: '#EA580C',
    bgLight: 'bg-[#EA580C]/10',
    isActive: true
  },
  rocket: {
    id: 'rocket',
    name: 'Rocket (রকেট)',
    number: '01522138626',
    type: 'Personal',
    instruction: 'রকেট অ্যাপ অথবা *322# ডায়াল করে Send Money করুন।',
    color: '#7E22CE',
    bgLight: 'bg-[#7E22CE]/10',
    isActive: true
  },
  upay: {
    id: 'upay',
    name: 'Upay (উপায়)',
    number: '01522138626',
    type: 'Personal',
    instruction: 'উপায় অ্যাপ অথবা *268# ডায়াল করে Send Money করুন।',
    color: '#005CA9',
    bgLight: 'bg-[#005CA9]/10',
    isActive: true
  },
  cellfin: {
    id: 'cellfin',
    name: 'Cellfin (সেলফিন)',
    number: '01522138626',
    type: 'Wallet',
    instruction: 'সেলফিন অ্যাপের মাধ্যমে সরাসরি ফান্ড ট্রান্সফার করুন।',
    color: '#008542',
    bgLight: 'bg-[#008542]/10',
    isActive: true
  },
  mcash: {
    id: 'mcash',
    name: 'mCash',
    number: '01522138626',
    type: 'Personal',
    instruction: 'ইসলামী ব্যাংকের এমক্যাশ একাউন্ট থেকে পার্সোনাল নম্বরে সেন্ড মানি করুন।',
    color: '#0A7339',
    bgLight: 'bg-[#0A7339]/10',
    isActive: true
  },
  nexus_pay: {
    id: 'nexus_pay',
    name: 'NexusPay',
    number: '01522138626',
    type: 'Wallet',
    instruction: 'NexusPay অ্যাপ থেকে নম্বরে মানি ট্রান্সফার করুন।',
    color: '#006241',
    bgLight: 'bg-[#006241]/10',
    isActive: true
  }
};

export const DEFAULT_BANK_ACCOUNTS: Record<BankId, BankAccountConfig> = {
  dbbl: {
    id: 'dbbl',
    name: 'Dutch-Bangla Bank PLC',
    accountName: 'MD REJUYANUL HAQUE RIFAT',
    accountNumber: '',
    branch: 'Bogura Branch',
    routingNumber: '',
    instruction: 'ডাচ-বাংলা ব্যাংকের যেকোনো ব্রাঞ্চ, ইন্টারনেট ব্যাংকিং বা নেক্সাস অ্যাপ থেকে ফান্ড ট্রান্সফার করুন।',
    isActive: false
  },
  ibbl: {
    id: 'ibbl',
    name: 'Islami Bank Bangladesh PLC',
    accountName: 'MD REJUYANUL HAQUE RIFAT',
    accountNumber: '20507776706188488',
    branch: 'Agent Banking',
    routingNumber: '125270607',
    instruction: 'আইবিবিএল আই-ব্যাংকিং, সেলফিন অথবা সরাসরি ব্রাঞ্চে জমা দিন।',
    isActive: true
  },
  agrani: {
    id: 'agrani',
    name: 'Agrani Bank PLC',
    accountName: 'MD REJUYANUL HAQUE RIFAT',
    accountNumber: '0200026166852',
    branch: 'BAGBARI',
    routingNumber: '010100190',
    instruction: 'অনলাইন ট্রান্সফার অথবা ডিপোজিট স্লিপের মাধ্যমে জমা দিন।',
    isActive: true
  }
};

export const DEFAULT_BANGLA_QR_INSTRUCTION = 'যেকোনো ব্যাংক বা এমএফএস অ্যাপ থেকে বাংলা কিউআর স্ক্যান করে পেমেন্ট করুন।';

function sanitizeInstruction(value: unknown, fallback: string): string {
  if (typeof value !== 'string') return fallback;
  const trimmed = value.trim();
  if (!trimmed || /\?{3,}/.test(trimmed)) {
    return fallback;
  }
  return trimmed;
}

export function normalizePaymentSettings(raw: any): FullPaymentSettings {
  const source = raw && typeof raw === 'object' ? raw : {};
  const methods: Record<string, PaymentMethodConfig> = {};
  for (const key of Object.keys(DEFAULT_PAYMENT_METHODS)) {
    const def = DEFAULT_PAYMENT_METHODS[key];
    const incoming = source.methods?.[key] || {};
    methods[key] = {
      ...def,
      ...incoming,
      id: def.id,
      instruction: sanitizeInstruction(incoming.instruction, def.instruction),
      isActive: incoming.isActive !== undefined ? Boolean(incoming.isActive) : def.isActive
    };
  }

  const banks = {} as Record<BankId, BankAccountConfig>;
  for (const key of Object.keys(DEFAULT_BANK_ACCOUNTS) as BankId[]) {
    const def = DEFAULT_BANK_ACCOUNTS[key];
    const incoming = source.banks?.[key] || {};
    const hasAccountNumber = Boolean(String(incoming.accountNumber ?? def.accountNumber).trim());
    banks[key] = {
      ...def,
      ...incoming,
      id: def.id,
      instruction: sanitizeInstruction(incoming.instruction, def.instruction || ''),
      isActive: incoming.isActive !== undefined ? (Boolean(incoming.isActive) && hasAccountNumber) : def.isActive
    };
  }

  return {
    methods,
    banks,
    banglaQrUrl: typeof source.banglaQrUrl === 'string' ? source.banglaQrUrl : '',
    banglaQrInstruction: sanitizeInstruction(source.banglaQrInstruction, DEFAULT_BANGLA_QR_INSTRUCTION),
    updatedAt: source.updatedAt
  };
}
