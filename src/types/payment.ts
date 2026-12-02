export type PaymentMethodId =
  | 'bkash'
  | 'nagad'
  | 'rocket'
  | 'upay'
  | 'cellfin'
  | 'mcash'
  | 'nexus_pay'
  | 'dbbl'
  | 'ibbl'
  | 'agrani'
  | 'bangla_qr';

export type BankId = 'dbbl' | 'ibbl' | 'agrani';

export interface PaymentMethodConfig {
  id: PaymentMethodId | string;
  name: string;
  number: string;
  type: 'Personal' | 'Merchant' | 'Agent' | 'Wallet';
  instruction: string;
  color: string;
  bgLight: string;
  isActive: boolean;
}

export interface BankAccountConfig {
  id: BankId;
  name: string;
  accountName: string;
  accountNumber: string;
  branch: string;
  routingNumber: string;
  instruction?: string;
  isActive: boolean;
}

export interface PaymentPlan {
  id: string;
  durationMonths: number;
  price: number;
  originalPrice?: number;
  label: string;
  durationLabel: string;
  badge?: string;
  popular?: boolean;
  isActive?: boolean;
}

export interface FullPaymentSettings {
  methods: Record<string, PaymentMethodConfig>;
  banks: Record<BankId, BankAccountConfig>;
  banglaQrUrl?: string;
  banglaQrInstruction?: string;
  plans?: PaymentPlan[];
  updatedAt?: number;
}

export type PaymentLinkStatus = 'pending' | 'pending_verification' | 'verified' | 'rejected';

export interface PaymentLinkRecord {
  id: string;
  headline: string;
  tagline: string;
  clientName?: string;
  amount: number;
  durationValue: number;
  durationUnit: 'minutes' | 'hours' | 'days';
  status: PaymentLinkStatus;
  paymentStatus?: PaymentLinkStatus;
  trxId?: string;
  paymentMethod?: string;
  paymentCategory?: string;
  paymentMethodId?: string;
  paidAmount?: number;
  rejectionReason?: string;
  createdAt: number;
  expiresAt: number;
  submittedAt?: number;
  verifiedAt?: number;
  rejectedAt?: number;
  updatedAt?: number;
}
