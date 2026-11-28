export type CurrencyCode =
  | 'USD'
  | 'EUR'
  | 'GBP'
  | 'UGX'
  | 'KES'
  | 'TZS'
  | 'RWF'
  | 'NGN'
  | 'ZAR'
  | 'AED'
  | 'CAD'
  | 'CNY';

export interface Currency {
  code: CurrencyCode;
  name: string;
  symbol: string;
  rateToUGX: number; // 1 unit in UGX
  flag: string;
}

export type PaymentChannel = 'MTN_MOMO' | 'AIRTEL_MONEY' | 'MASTERCARD';

export interface VirtualMastercard {
  cardNumber: string;
  maskedNumber: string;
  expiry: string;
  cvv: string;
  cardHolder: string;
  cardType: 'Virtual Business Mastercard' | 'World Elite Platinum';
  dailyLimitUGX: number;
  status: 'active' | 'frozen';
  linkedSimNumber: string;
}

export interface SimCardAccount {
  id: string;
  carrier: 'MTN' | 'Airtel';
  simNumber: string;
  holderName: string;
  country: string;
  status: 'active' | 'pending';
  balanceUGX: number;
  ussdCode: string;
  mastercard?: VirtualMastercard;
}

export interface InvestmentPlan {
  id: string;
  title: string;
  tagline: string;
  category: 'Telecom & FinTech Liquidity' | 'Wholesale Merchant Sales' | 'Agri-Commodities Export' | 'Cross-Border FX Pool';
  minDepositUSD: number;
  expectedAnnualROI: number; // percentage, e.g. 520
  weeklyInterestRatePct: number; // 10% per week
  durationDays: number;
  durationWeeks: number;
  payoutCadence: 'Weekly Payout' | 'At Maturity' | 'Custom Interval';
  riskRating: 'Low' | 'Moderate' | 'Growth';
  totalPoolFundedUSD: number;
  targetPoolUSD: number;
  activeInvestors: number;
}

export interface ActiveInvestment {
  id: string;
  planId: string;
  planTitle: string;
  category: string;
  principalAmount: number;
  principalCurrency: CurrencyCode;
  principalUGX: number;
  paymentMethod: PaymentChannel;
  simCardUsed: string;
  startDate: string;
  maturityDate: string;
  durationDays: number;
  dailyReturnRate: number; // e.g. 0.00065 (approx 24% p.a.)
  currentSalesVolumeUGX: number;
  totalGrossProfitUGX: number;
  withdrawableProfitUGX: number;
  status: 'active' | 'matured' | 'withdrawn';
  salesCount: number;
}

export interface SaleRecord {
  id: string;
  investmentId: string;
  investmentTitle: string;
  itemSold: string;
  units: number;
  unitPriceUGX: number;
  grossSalesUGX: number;
  costBasisUGX: number;
  netProfitUGX: number;
  profitMarginPct: number;
  salesChannel: 'MTN MoMo Merchant POS' | 'Airtel Pay SIM' | 'Mastercard B2B Gateway' | 'Regional Trade Clearing';
  customerRegion: string;
  timestamp: string;
  referenceNo: string;
  settlementStatus: 'settled' | 'processing';
}

export type TransactionType = 'DEPOSIT' | 'PROFIT_WITHDRAWAL' | 'REINVESTMENT' | 'SALE_SETTLEMENT';

export interface Transaction {
  id: string;
  type: TransactionType;
  title: string;
  amountUGX: number;
  originalAmount?: number;
  originalCurrency?: CurrencyCode;
  channel: PaymentChannel;
  destinationDetails: string;
  status: 'completed' | 'processing' | 'failed';
  timestamp: string;
  referenceCode: string;
  receiptNumber: string;
  feeUGX: number;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  avatarUrl: string;
  twoFactorEnabled: boolean;
  biometricEnabled: boolean;
  pinCode: string; // 4-digit PIN for transactions
  defaultCurrency: CurrencyCode;
  registeredDate: string;
  tier: 'Diamond Merchant Investor' | 'Verified Partner';
  activeSimCards: SimCardAccount[];
}

export type MilestoneCategory =
  | 'SALES_VOLUME'
  | 'PROFIT_RETURN'
  | 'ROI_TARGET'
  | 'MATURITY_APPROACH';

export type MilestoneTier = 'Bronze' | 'Silver' | 'Gold' | 'Platinum' | 'Diamond';

export interface MilestoneNotification {
  id: string;
  category: MilestoneCategory;
  title: string;
  description: string;
  metricValueUGX: number;
  thresholdUGX: number;
  tier: MilestoneTier;
  portfolioName?: string;
  timestamp: string;
  isRead: boolean;
  isDismissed: boolean;
  ctaText?: string;
  ctaTab?: string;
}

export interface MilestoneSettings {
  salesThresholdsUGX: number[];
  profitThresholdsUGX: number[];
  enableSoundAlerts: boolean;
  enableBannerInOverview: boolean;
}

export type CryptoSymbol = 'BTC' | 'ETH' | 'SOL' | 'USDT' | 'XRP' | 'BNB';

export interface CryptoAsset {
  symbol: CryptoSymbol;
  name: string;
  balance: number;
  currentPriceUSD: number;
  change24hPct: number;
  iconColor: string;
  sparkline: number[];
}

export interface AiTradePosition {
  id: string;
  pair: string;
  type: 'LONG' | 'SHORT';
  entryPrice: number;
  currentPrice: number;
  pnlPercent: number;
  pnlUSD: number;
  leverage: number;
  sizeUSD: number;
  aiConfidence: number;
  strategy: string;
  status: 'OPEN' | 'CLOSED';
  timestamp: string;
}

export interface AiTradingEngineState {
  isRunning: boolean;
  botModel: string;
  winRatePct: number;
  totalTrades: number;
  dailyPnlUSD: number;
  riskProfile: 'Conservative' | 'Balanced' | 'High Frequency Scalp';
}

export interface MonitoredUserDeposit {
  id: string;
  userName: string;
  userPhone: string;
  channel: PaymentChannel;
  destinationAccount: string;
  amountUSD: number;
  amountUGX: number;
  interestPeriod: string;
  weeklyInterestRatePct: number;
  timestamp: string;
  referenceCode: string;
  status: 'SETTLED_TO_VIRTUAL' | 'PROCESSING';
}

export interface CreatorVirtualAccount {
  accountId: string;
  accountName: string;
  creatorName: string;
  personalMomoNumber: string; // '0780432933'
  personalCarrier: 'MTN';
  virtualBalanceUGX: number;
  virtualBalanceUSD: number;
  totalDepositsMonitoredUGX: number;
  totalWithdrawnToPersonalUGX: number;
  activeDepositorsCount: number;
  lastPayoutTimestamp?: string;
  status: 'ACTIVE_ONLINE';
}
