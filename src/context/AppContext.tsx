import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import {
  UserProfile,
  ActiveInvestment,
  SaleRecord,
  Transaction,
  SimCardAccount,
  CurrencyCode,
  PaymentChannel,
  MilestoneNotification,
  MilestoneSettings,
  MilestoneTier,
  CryptoAsset,
  AiTradePosition,
  AiTradingEngineState,
  CryptoSymbol,
  CreatorVirtualAccount,
  MonitoredUserDeposit,
} from '../types';
import {
  INITIAL_USER_PROFILE,
  INITIAL_INVESTMENTS,
  INITIAL_SALES_RECORDS,
  INITIAL_TRANSACTIONS,
  INITIAL_SIM_CARDS,
  INVESTMENT_PLANS,
  SUPPORTED_CURRENCIES,
  INITIAL_MILESTONES,
  DEFAULT_MILESTONE_SETTINGS,
  INITIAL_CRYPTO_ASSETS,
  INITIAL_AI_TRADES,
  INITIAL_AI_ENGINE,
  INITIAL_CREATOR_VIRTUAL_ACCOUNT,
  INITIAL_MONITORED_DEPOSITS,
} from '../data/mockData';
import { convertFromCurrencyToUGX, formatUGX } from '../utils/formatters';

export type TimePeriodFilter = 'today' | '7d' | '30d' | '90d' | '1y' | 'all';

interface SecurityChallenge {
  isOpen: boolean;
  actionTitle: string;
  isOtpRequired: boolean;
  onSuccess: () => void;
  onCancel: () => void;
}

interface AppContextType {
  userProfile: UserProfile;
  investments: ActiveInvestment[];
  salesRecords: SaleRecord[];
  transactions: Transaction[];
  simCards: SimCardAccount[];
  displayCurrency: CurrencyCode;
  setDisplayCurrency: (c: CurrencyCode) => void;
  activeTab: string;
  setActiveTab: (t: string) => void;
  timePeriod: TimePeriodFilter;
  setTimePeriod: (p: TimePeriodFilter) => void;
  
  // Security
  isAuthenticated: boolean;
  isLocked: boolean;
  lockTerminal: () => void;
  unlockTerminal: (pin: string) => boolean;
  updatePin: (newPin: string) => boolean;
  toggleTwoFactor: (val: boolean) => void;
  toggleBiometric: (val: boolean) => void;
  requestSecureAuth: (title: string, onApproved: () => void, require2FA?: boolean) => void;
  securityChallenge: SecurityChallenge | null;
  closeSecurityChallenge: () => void;
  
  // Milestone Notifications
  milestones: MilestoneNotification[];
  milestoneSettings: MilestoneSettings;
  unreadMilestonesCount: number;
  markMilestoneRead: (id: string) => void;
  dismissMilestone: (id: string) => void;
  markAllMilestonesRead: () => void;
  updateMilestoneSettings: (settings: Partial<MilestoneSettings>) => void;
  triggerManualMilestoneCheck: () => void;
  activeMilestoneToast: MilestoneNotification | null;
  dismissMilestoneToast: () => void;

  // AI Simulator & Crypto Trading
  cryptoAssets: CryptoAsset[];
  aiPositions: AiTradePosition[];
  aiEngineState: AiTradingEngineState;
  lastCryptoTick: { symbol: string; changePct: number; isUp: boolean; timestamp: string } | null;
  toggleAiEngine: () => void;
  setAiRiskProfile: (risk: 'Conservative' | 'Balanced' | 'High Frequency Scalp') => void;
  executeManualAiTrade: (pair?: string) => void;
  allocateToCrypto: (symbol: CryptoSymbol, amountUSD: number) => Promise<boolean>;
  totalCryptoValueUSD: number;
  totalCryptoValueUGX: number;
  totalLiquidCashUGX: number;
  totalInvestedPrincipalUGX: number;
  totalAccruedProfitUGX: number;
  totalNetWorthUGX: number;

  // Actions
  processDeposit: (
    amount: number,
    currency: CurrencyCode,
    channel: PaymentChannel,
    simId: string,
    simNumber: string
  ) => Promise<{ success: boolean; tx: Transaction }>;
  
  processInvestment: (
    planId: string,
    amount: number,
    currency: CurrencyCode,
    channel: PaymentChannel,
    simId: string
  ) => Promise<boolean>;
  
  withdrawProfits: (
    investmentId: string | null,
    amountUGX: number,
    channel: PaymentChannel,
    destinationSimOrCard: string
  ) => Promise<{ success: boolean; tx: Transaction }>;
  
  reinvestProfits: (investmentId: string, amountUGX: number) => Promise<boolean>;
  simulateNewSale: () => void;
  
  // Card & SIM
  toggleCardFrozen: (simId: string) => void;
  
  // Creator Virtual Account & Deposits Monitoring
  creatorVirtualAccount: CreatorVirtualAccount;
  monitoredDeposits: MonitoredUserDeposit[];
  withdrawFromVirtualAccount: (amountUGX: number) => Promise<{ success: boolean; tx: Transaction }>;
  simulateIncomingUserDeposit: (customDeposit?: {
    name?: string;
    phone?: string;
    ch?: PaymentChannel;
    amountUSD?: number;
  }) => void;
  isLiveDepositFeedActive: boolean;
  setIsLiveDepositFeedActive: (active: boolean) => void;
  incomingDepositNotification: {
    userName: string;
    amountUSD: number;
    amountUGX: number;
    channel: PaymentChannel;
    id: string;
  } | null;
  dismissIncomingDepositNotification: () => void;

  // Seamless Deposit PIN flow
  isDepositPinVerified: boolean;
  setDepositPinVerified: (v: boolean) => void;
  startDepositFlow: () => void;

  // Receipt
  activeReceipt: Transaction | null;
  openReceipt: (tx: Transaction) => void;
  closeReceipt: () => void;
}

const AppContext = createContext<AppContextType | null>(null);

const STORAGE_KEYS = {
  PROFILE: 'kdx_cash_profile_v1',
  INVESTMENTS: 'kdx_cash_investments_v1',
  SALES: 'kdx_cash_sales_v1',
  TRANSACTIONS: 'kdx_cash_tx_v1',
  SIM_CARDS: 'kdx_cash_sims_v1',
  DISPLAY_CURRENCY: 'kdx_cash_curr_v1',
  MILESTONES: 'kdx_cash_milestones_v1',
  MILESTONE_SETTINGS: 'kdx_cash_milestone_settings_v1',
  CRYPTO_ASSETS: 'kdx_cash_crypto_v1',
  AI_POSITIONS: 'kdx_cash_ai_positions_v1',
  AI_ENGINE: 'kdx_cash_ai_engine_v1',
  CREATOR_VA: 'kdx_cash_creator_va_v1',
  MONITORED_DEPOSITS: 'kdx_cash_monitored_deposits_v1',
};

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [userProfile, setUserProfile] = useState<UserProfile>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.PROFILE);
      return saved ? JSON.parse(saved) : INITIAL_USER_PROFILE;
    } catch {
      return INITIAL_USER_PROFILE;
    }
  });

  const [investments, setInvestments] = useState<ActiveInvestment[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.INVESTMENTS);
      return saved ? JSON.parse(saved) : INITIAL_INVESTMENTS;
    } catch {
      return INITIAL_INVESTMENTS;
    }
  });

  const [salesRecords, setSalesRecords] = useState<SaleRecord[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.SALES);
      return saved ? JSON.parse(saved) : INITIAL_SALES_RECORDS;
    } catch {
      return INITIAL_SALES_RECORDS;
    }
  });

  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.TRANSACTIONS);
      return saved ? JSON.parse(saved) : INITIAL_TRANSACTIONS;
    } catch {
      return INITIAL_TRANSACTIONS;
    }
  });

  const [simCards, setSimCards] = useState<SimCardAccount[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.SIM_CARDS);
      if (saved) {
        const parsed: SimCardAccount[] = JSON.parse(saved);
        return parsed.map((s) => (s.carrier === 'Airtel' ? { ...s, simNumber: '0705715833' } : s));
      }
      return INITIAL_SIM_CARDS;
    } catch {
      return INITIAL_SIM_CARDS;
    }
  });

  const [milestones, setMilestones] = useState<MilestoneNotification[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.MILESTONES);
      return saved ? JSON.parse(saved) : INITIAL_MILESTONES;
    } catch {
      return INITIAL_MILESTONES;
    }
  });

  const [milestoneSettings, setMilestoneSettings] = useState<MilestoneSettings>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.MILESTONE_SETTINGS);
      return saved ? JSON.parse(saved) : DEFAULT_MILESTONE_SETTINGS;
    } catch {
      return DEFAULT_MILESTONE_SETTINGS;
    }
  });

  const [activeMilestoneToast, setActiveMilestoneToast] = useState<MilestoneNotification | null>(null);

  const [displayCurrency, setDisplayCurrency] = useState<CurrencyCode>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.DISPLAY_CURRENCY) as CurrencyCode;
      return saved || 'USD';
    } catch {
      return 'USD';
    }
  });

  // Crypto & AI Trading Engine State
  const [cryptoAssets, setCryptoAssets] = useState<CryptoAsset[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.CRYPTO_ASSETS);
      return saved ? JSON.parse(saved) : INITIAL_CRYPTO_ASSETS;
    } catch {
      return INITIAL_CRYPTO_ASSETS;
    }
  });

  const [aiPositions, setAiPositions] = useState<AiTradePosition[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.AI_POSITIONS);
      return saved ? JSON.parse(saved) : INITIAL_AI_TRADES;
    } catch {
      return INITIAL_AI_TRADES;
    }
  });

  const [aiEngineState, setAiEngineState] = useState<AiTradingEngineState>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.AI_ENGINE);
      return saved ? JSON.parse(saved) : INITIAL_AI_ENGINE;
    } catch {
      return INITIAL_AI_ENGINE;
    }
  });

  const [lastCryptoTick, setLastCryptoTick] = useState<{
    symbol: string;
    changePct: number;
    isUp: boolean;
    timestamp: string;
  } | null>(null);

  // Creator Virtual Account State
  const [creatorVirtualAccount, setCreatorVirtualAccount] = useState<CreatorVirtualAccount>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.CREATOR_VA);
      return saved ? JSON.parse(saved) : INITIAL_CREATOR_VIRTUAL_ACCOUNT;
    } catch {
      return INITIAL_CREATOR_VIRTUAL_ACCOUNT;
    }
  });

  // Monitored Other Users Deposits Feed
  const [monitoredDeposits, setMonitoredDeposits] = useState<MonitoredUserDeposit[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.MONITORED_DEPOSITS);
      return saved ? JSON.parse(saved) : INITIAL_MONITORED_DEPOSITS;
    } catch {
      return INITIAL_MONITORED_DEPOSITS;
    }
  });

  // Seamless Deposit PIN verification state
  const [isDepositPinVerified, setIsDepositPinVerified] = useState<boolean>(false);

  // Live incoming deposit feed toggle & active notification
  const [isLiveDepositFeedActive, setIsLiveDepositFeedActive] = useState<boolean>(true);
  const [incomingDepositNotification, setIncomingDepositNotification] = useState<{
    userName: string;
    amountUSD: number;
    amountUGX: number;
    channel: PaymentChannel;
    id: string;
  } | null>(null);

  const [activeTab, setActiveTab] = useState<string>('overview');
  const [timePeriod, setTimePeriod] = useState<TimePeriodFilter>('30d');
  const [isAuthenticated] = useState<boolean>(true);
  const [isLocked, setIsLocked] = useState<boolean>(false);
  
  const [securityChallenge, setSecurityChallenge] = useState<SecurityChallenge | null>(null);
  const [activeReceipt, setActiveReceipt] = useState<Transaction | null>(null);

  // Sync state to localStorage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(userProfile));
  }, [userProfile]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.INVESTMENTS, JSON.stringify(investments));
  }, [investments]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.SALES, JSON.stringify(salesRecords));
  }, [salesRecords]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.TRANSACTIONS, JSON.stringify(transactions));
  }, [transactions]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.SIM_CARDS, JSON.stringify(simCards));
  }, [simCards]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.MILESTONES, JSON.stringify(milestones));
  }, [milestones]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.MILESTONE_SETTINGS, JSON.stringify(milestoneSettings));
  }, [milestoneSettings]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.DISPLAY_CURRENCY, displayCurrency);
  }, [displayCurrency]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.CRYPTO_ASSETS, JSON.stringify(cryptoAssets));
  }, [cryptoAssets]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.AI_POSITIONS, JSON.stringify(aiPositions));
  }, [aiPositions]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.AI_ENGINE, JSON.stringify(aiEngineState));
  }, [aiEngineState]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.CREATOR_VA, JSON.stringify(creatorVirtualAccount));
  }, [creatorVirtualAccount]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.MONITORED_DEPOSITS, JSON.stringify(monitoredDeposits));
  }, [monitoredDeposits]);

  // Aggregate balance calculations
  const usdRateToUGX = SUPPORTED_CURRENCIES.find((c) => c.code === 'USD')?.rateToUGX || 3740;
  const totalCryptoValueUSD = cryptoAssets.reduce(
    (acc, curr) => acc + curr.balance * curr.currentPriceUSD,
    0
  );
  const totalCryptoValueUGX = Math.round(totalCryptoValueUSD * usdRateToUGX);
  const totalLiquidCashUGX = simCards.reduce((acc, curr) => acc + curr.balanceUGX, 0);
  const totalInvestedPrincipalUGX = investments.reduce((acc, curr) => acc + curr.principalUGX, 0);
  const totalAccruedProfitUGX = investments.reduce((acc, curr) => acc + curr.withdrawableProfitUGX, 0);
  const totalNetWorthUGX =
    totalLiquidCashUGX + totalInvestedPrincipalUGX + totalAccruedProfitUGX + totalCryptoValueUGX;

  // Real-time Live Trading Simulator & Proof Ticker
  const tickCounterRef = useRef(0);

  useEffect(() => {
    if (!aiEngineState.isRunning) return;

    const interval = setInterval(() => {
      tickCounterRef.current += 1;
      const count = tickCounterRef.current;

      // Select 1 or 2 volatile cryptos to oscillate
      const targetSymbols: CryptoSymbol[] = ['BTC', 'ETH', 'SOL', 'BNB', 'XRP'];
      const chosenSymbol = targetSymbols[Math.floor(Math.random() * targetSymbols.length)];
      
      // Determine delta (-0.35% to +0.40%)
      const isUp = Math.random() > 0.45; // slight bullish bias
      const deltaPercent = (isUp ? 1 : -1) * (0.05 + Math.random() * 0.35);

      setCryptoAssets((prev) =>
        prev.map((asset) => {
          if (asset.symbol === chosenSymbol) {
            const priceChange = asset.currentPriceUSD * (deltaPercent / 100);
            const newPrice = Math.max(0.01, +(asset.currentPriceUSD + priceChange).toFixed(chosenSymbol === 'XRP' ? 4 : 2));
            const newSparkline = [...asset.sparkline.slice(1), newPrice];
            const new24h = +(asset.change24hPct + deltaPercent * 0.2).toFixed(2);
            return {
              ...asset,
              currentPriceUSD: newPrice,
              change24hPct: new24h,
              sparkline: newSparkline,
            };
          }
          return asset;
        })
      );

      // Record tick for live indicator badge
      setLastCryptoTick({
        symbol: chosenSymbol,
        changePct: +deltaPercent.toFixed(2),
        isUp,
        timestamp: new Date().toLocaleTimeString(),
      });

      // Update active AI positions on that symbol to prove live value increase/reduction!
      setAiPositions((prev) =>
        prev.map((pos) => {
          if (pos.status === 'OPEN' && pos.pair.startsWith(chosenSymbol)) {
            // Price tracking
            const priceChange = pos.currentPrice * (deltaPercent / 100);
            const updatedCurrentPrice = +(pos.currentPrice + priceChange).toFixed(chosenSymbol === 'XRP' ? 4 : 2);
            const priceRatio = (updatedCurrentPrice - pos.entryPrice) / pos.entryPrice;
            const newPnlPercent = +(priceRatio * 100 * (pos.type === 'LONG' ? 1 : -1) * pos.leverage).toFixed(2);
            const newPnlUSD = +((pos.sizeUSD * (newPnlPercent / 100))).toFixed(2);
            return {
              ...pos,
              currentPrice: updatedCurrentPrice,
              pnlPercent: newPnlPercent,
              pnlUSD: newPnlUSD,
            };
          }
          return pos;
        })
      );

      // Every 6 ticks, perform an automated AI trade closing/opening to simulate live high-frequency scalp execution
      if (count % 6 === 0) {
        setAiPositions((prev) => {
          const openPositions = prev.filter((p) => p.status === 'OPEN');
          if (openPositions.length === 0) return prev;

          // Pick position with highest profit (or lowest) to lock in
          const toClose = openPositions[Math.floor(Math.random() * openPositions.length)];
          const closedPos: AiTradePosition = {
            ...toClose,
            status: 'CLOSED',
            timestamp: 'Just now (Closed by AI)',
          };

          // Generate dynamic next trade
          const symbols: CryptoSymbol[] = ['BTC', 'ETH', 'SOL', 'BNB'];
          const newSym = symbols[Math.floor(Math.random() * symbols.length)];
          const tradeType = Math.random() > 0.4 ? 'LONG' : 'SHORT';
          const lev = Math.floor(2 + Math.random() * 4);
          const size = Math.floor(1200 + Math.random() * 2500);

          const basePrices: Record<string, number> = { BTC: 68400, ETH: 3540, SOL: 176, BNB: 588 };
          const entry = +(basePrices[newSym] * (1 + (Math.random() - 0.5) * 0.01)).toFixed(2);

          const strategies = [
            'Deep Alpha Micro-Trend Scalper',
            'Mean Reversion Liquidity Sweep',
            'Momentum Breakout Quantitative Engine',
            'Order Flow Imbalance Arbitrage',
          ];

          const newTrade: AiTradePosition = {
            id: `ai_auto_${Date.now()}`,
            pair: `${newSym}/USDT`,
            type: tradeType,
            entryPrice: entry,
            currentPrice: entry,
            pnlPercent: +(Math.random() * 0.4 - 0.1).toFixed(2),
            pnlUSD: +(size * 0.002).toFixed(2),
            leverage: lev,
            sizeUSD: size,
            aiConfidence: +(88 + Math.random() * 9).toFixed(1),
            strategy: strategies[Math.floor(Math.random() * strategies.length)],
            status: 'OPEN',
            timestamp: 'Just now (AI Signal)',
          };

          // Update AI Engine daily PnL
          setAiEngineState((enginePrev) => ({
            ...enginePrev,
            dailyPnlUSD: +(enginePrev.dailyPnlUSD + (toClose.pnlUSD || 15.4)).toFixed(2),
            totalTrades: enginePrev.totalTrades + 1,
          }));

          return [newTrade, ...prev.map((p) => (p.id === toClose.id ? closedPos : p))];
        });
      }
    }, 2800);

    return () => clearInterval(interval);
  }, [aiEngineState.isRunning]);

  const toggleAiEngine = () => {
    setAiEngineState((prev) => ({
      ...prev,
      isRunning: !prev.isRunning,
    }));
  };

  const setAiRiskProfile = (risk: 'Conservative' | 'Balanced' | 'High Frequency Scalp') => {
    setAiEngineState((prev) => ({
      ...prev,
      riskProfile: risk,
    }));
  };

  const executeManualAiTrade = (targetPair = 'BTC/USDT') => {
    const sym = targetPair.split('/')[0] as CryptoSymbol;
    const basePrices: Record<string, number> = { BTC: 68420, ETH: 3540, SOL: 176, BNB: 588, XRP: 0.58 };
    const entry = basePrices[sym] || 100;
    const type = Math.random() > 0.5 ? 'LONG' : 'SHORT';
    const lev = 5;
    const size = 3000;

    const manualTrade: AiTradePosition = {
      id: `ai_manual_${Date.now()}`,
      pair: targetPair,
      type,
      entryPrice: entry,
      currentPrice: entry,
      pnlPercent: 0.15,
      pnlUSD: 4.5,
      leverage: lev,
      sizeUSD: size,
      aiConfidence: 96.5,
      strategy: 'Manual Prompted AI Momentum Execution',
      status: 'OPEN',
      timestamp: 'Just now (Instant AI Execution)',
    };

    setAiPositions((prev) => [manualTrade, ...prev]);
    setAiEngineState((prev) => ({
      ...prev,
      totalTrades: prev.totalTrades + 1,
    }));
  };

  const allocateToCrypto = async (symbol: CryptoSymbol, amountUSD: number): Promise<boolean> => {
    const requiredUGX = amountUSD * usdRateToUGX;
    if (totalLiquidCashUGX < requiredUGX) {
      alert(`Insufficient liquid SIM float to allocate $${amountUSD}. Please deposit first.`);
      return false;
    }

    // Deduct from primary SIM
    setSimCards((prev) =>
      prev.map((s, idx) => {
        if (idx === 0) {
          return { ...s, balanceUGX: Math.max(0, s.balanceUGX - requiredUGX) };
        }
        return s;
      })
    );

    // Credit crypto balance
    setCryptoAssets((prev) =>
      prev.map((c) => {
        if (c.symbol === symbol) {
          const addedTokens = amountUSD / c.currentPriceUSD;
          return { ...c, balance: +(c.balance + addedTokens).toFixed(4) };
        }
        return c;
      })
    );

    const newTx: Transaction = {
      id: `tx_crypto_${Date.now()}`,
      type: 'DEPOSIT',
      title: `Allocated $${amountUSD} Float into ${symbol} Vault`,
      amountUGX: requiredUGX,
      originalAmount: amountUSD,
      originalCurrency: 'USD',
      channel: 'MTN_MOMO',
      destinationDetails: `KDX AI Crypto Vault (${symbol})`,
      status: 'completed',
      timestamp: new Date().toISOString(),
      referenceCode: `KDX-CRYPTO-${Math.floor(100000 + Math.random() * 900000)}`,
      receiptNumber: `RCP-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
      feeUGX: 0,
    };

    setTransactions((prev) => [newTx, ...prev]);
    return true;
  };

  const lockTerminal = () => {
    setIsLocked(true);
  };

  const unlockTerminal = (pin: string): boolean => {
    if (pin === userProfile.pinCode) {
      setIsLocked(false);
      return true;
    }
    return false;
  };

  const updatePin = (newPin: string): boolean => {
    if (newPin && newPin.length === 4) {
      setUserProfile((prev) => ({ ...prev, pinCode: newPin }));
      return true;
    }
    return false;
  };

  const toggleTwoFactor = (val: boolean) => {
    setUserProfile((prev) => ({ ...prev, twoFactorEnabled: val }));
  };

  const toggleBiometric = (val: boolean) => {
    setUserProfile((prev) => ({ ...prev, biometricEnabled: val }));
  };

  const requestSecureAuth = (
    title: string,
    onApproved: () => void,
    require2FA = false
  ) => {
    setSecurityChallenge({
      isOpen: true,
      actionTitle: title,
      isOtpRequired: require2FA || userProfile.twoFactorEnabled,
      onSuccess: () => {
        setSecurityChallenge(null);
        onApproved();
      },
      onCancel: () => {
        setSecurityChallenge(null);
      },
    });
  };

  const closeSecurityChallenge = () => {
    setSecurityChallenge(null);
  };

  const openReceipt = (tx: Transaction) => {
    setActiveReceipt(tx);
  };

  const closeReceipt = () => {
    setActiveReceipt(null);
  };

  const toggleCardFrozen = (simId: string) => {
    setSimCards((prev) =>
      prev.map((sim) => {
        if (sim.id === simId && sim.mastercard) {
          const newStatus = sim.mastercard.status === 'active' ? 'frozen' : 'active';
          return {
            ...sim,
            mastercard: {
              ...sim.mastercard,
              status: newStatus,
            },
          };
        }
        return sim;
      })
    );
  };

  const processDeposit = async (
    amount: number,
    currency: CurrencyCode,
    channel: PaymentChannel,
    simId: string,
    simNumber: string
  ): Promise<{ success: boolean; tx: Transaction }> => {
    const amountUGX = convertFromCurrencyToUGX(amount, currency);
    const refCode = `KDX-DEP-${Math.floor(100000 + Math.random() * 900000)}`;
    const rcpNo = `RCP-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;

    const channelNameMap: Record<PaymentChannel, string> = {
      MTN_MOMO: 'MTN Mobile Money SIM',
      AIRTEL_MONEY: 'Airtel Money SIM',
      MASTERCARD: 'Mastercard SIM Card',
    };

    const newTx: Transaction = {
      id: `tx_${Date.now()}`,
      type: 'DEPOSIT',
      title: `Deposit via ${channelNameMap[channel]}`,
      amountUGX,
      originalAmount: amount,
      originalCurrency: currency,
      channel,
      destinationDetails: `Creator Virtual Account Pool · ${channelNameMap[channel]} (${simNumber})`,
      status: 'completed',
      timestamp: new Date().toISOString(),
      referenceCode: refCode,
      receiptNumber: rcpNo,
      feeUGX: 0,
    };

    // Credit SIM account
    setSimCards((prev) =>
      prev.map((s) => {
        if (s.id === simId || s.simNumber === simNumber) {
          return { ...s, balanceUGX: s.balanceUGX + amountUGX };
        }
        return s;
      })
    );

    // Other user's deposits go directly on the Creator Virtual Account
    const monitoredDep: MonitoredUserDeposit = {
      id: `dep_usr_${Date.now()}`,
      userName: userProfile.name || 'Platform Depositor',
      userPhone: simNumber,
      channel,
      destinationAccount: `${channelNameMap[channel]} (Virtual Pool)`,
      amountUSD: amountUGX / 3740,
      amountUGX,
      interestPeriod: '1 Week (10% Weekly Interest Cycle)',
      weeklyInterestRatePct: 10,
      timestamp: 'Just now',
      referenceCode: refCode,
      status: 'SETTLED_TO_VIRTUAL',
    };
    setMonitoredDeposits((prev) => [monitoredDep, ...prev]);
    setCreatorVirtualAccount((prev) => ({
      ...prev,
      virtualBalanceUGX: prev.virtualBalanceUGX + amountUGX,
      virtualBalanceUSD: (prev.virtualBalanceUGX + amountUGX) / 3740,
      totalDepositsMonitoredUGX: prev.totalDepositsMonitoredUGX + amountUGX,
      activeDepositorsCount: prev.activeDepositorsCount + 1,
    }));

    setIncomingDepositNotification({
      id: monitoredDep.id,
      userName: monitoredDep.userName,
      amountUSD: monitoredDep.amountUSD,
      amountUGX,
      channel,
    });

    setTransactions((prev) => [newTx, ...prev]);

    return { success: true, tx: newTx };
  };

  // Withdraw cash directly from Creator Virtual Account to personal MTN account (0780432933)
  const withdrawFromVirtualAccount = async (
    amountUGX: number
  ): Promise<{ success: boolean; tx: Transaction }> => {
    const safeAmountUGX = Math.min(amountUGX, creatorVirtualAccount.virtualBalanceUGX);
    if (safeAmountUGX <= 0) {
      throw new Error('Insufficient virtual account balance.');
    }

    const usdRate = 3740;
    const now = new Date();
    const timeString = `${now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}, Today`;

    // 1. Deduct from virtual account
    setCreatorVirtualAccount((prev) => {
      const nextBal = Math.max(0, prev.virtualBalanceUGX - safeAmountUGX);
      return {
        ...prev,
        virtualBalanceUGX: nextBal,
        virtualBalanceUSD: nextBal / usdRate,
        totalWithdrawnToPersonalUGX: prev.totalWithdrawnToPersonalUGX + safeAmountUGX,
        lastPayoutTimestamp: timeString,
      };
    });

    // 2. Direct cash to creator's personal MTN mobile money SIM (0780432933)
    setSimCards((prev) =>
      prev.map((s) => {
        if (s.simNumber === '0780432933') {
          return { ...s, balanceUGX: s.balanceUGX + safeAmountUGX };
        }
        return s;
      })
    );

    // 3. Create verified transaction receipt
    const refCode = `KDX-VA-MM-0780432933-${Math.floor(100000 + Math.random() * 900000)}`;
    const rcpNo = `RCP-VA-${now.getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;

    const newTx: Transaction = {
      id: `tx_va_${Date.now()}`,
      type: 'PROFIT_WITHDRAWAL',
      title: 'Virtual Treasury Cash Out to Personal MoMo (0780432933)',
      amountUGX: safeAmountUGX,
      originalAmount: safeAmountUGX / usdRate,
      originalCurrency: 'USD',
      channel: 'MTN_MOMO',
      destinationDetails: 'Personal MTN MoMo Account (0780432933)',
      status: 'completed',
      timestamp: now.toISOString(),
      referenceCode: refCode,
      receiptNumber: rcpNo,
      feeUGX: 0,
    };

    setTransactions((prev) => [newTx, ...prev]);
    return { success: true, tx: newTx };
  };

  // Simulate new incoming deposits from other users into the creator's virtual account
  const simulateIncomingUserDeposit = (customDeposit?: {
    name?: string;
    phone?: string;
    ch?: PaymentChannel;
    amountUSD?: number;
  }) => {
    const mockUsers = [
      { name: 'Kato Ronald', phone: '+256 772 ••• 419', ch: 'MTN_MOMO' as PaymentChannel, target: '0780432933 (MTN Master)', usd: 50 },
      { name: 'Sarah Nalubega', phone: '+256 705 ••• 881', ch: 'AIRTEL_MONEY' as PaymentChannel, target: '0705715833 (Airtel SIM)', usd: 100 },
      { name: 'David Mukasa', phone: '+256 782 ••• 394', ch: 'MASTERCARD' as PaymentChannel, target: '5316922691876539 (Mastercard)', usd: 250 },
      { name: 'Emmanuel Bwambale', phone: '+256 779 ••• 330', ch: 'MTN_MOMO' as PaymentChannel, target: '0780432933 (MTN Master)', usd: 75 },
      { name: 'Grace Namatovu', phone: '+256 701 ••• 618', ch: 'AIRTEL_MONEY' as PaymentChannel, target: '0705715833 (Airtel SIM)', usd: 120 },
      { name: 'Joan Kyomugisha', phone: '+256 786 ••• 921', ch: 'MASTERCARD' as PaymentChannel, target: '5316922691876539 (Mastercard)', usd: 350 },
      { name: 'Kenneth Ochieng', phone: '+256 775 ••• 502', ch: 'MTN_MOMO' as PaymentChannel, target: '0780432933 (MTN Master)', usd: 180 },
      { name: 'Rebecca Nabukenya', phone: '+256 708 ••• 144', ch: 'AIRTEL_MONEY' as PaymentChannel, target: '0705715833 (Airtel SIM)', usd: 90 },
      { name: 'Samuel Kasule', phone: '+256 784 ••• 731', ch: 'MASTERCARD' as PaymentChannel, target: '5316922691876539 (Mastercard)', usd: 400 },
    ];
    const pick = mockUsers[Math.floor(Math.random() * mockUsers.length)];
    const chosenName = customDeposit?.name || pick.name;
    const chosenPhone = customDeposit?.phone || pick.phone;
    const chosenCh = customDeposit?.ch || pick.ch;
    const chosenUSD = customDeposit?.amountUSD || pick.usd;
    const chosenTarget =
      chosenCh === 'MTN_MOMO'
        ? '0780432933 (MTN Master)'
        : chosenCh === 'AIRTEL_MONEY'
        ? '0705715833 (Airtel SIM)'
        : '5316922691876539 (Mastercard)';
    const periods = [
      '1 Week (10% Total Interest)',
      '2 Weeks (20% Total Interest)',
      '4 Weeks (40% Total Interest)',
      '8 Weeks (80% Total Interest)',
    ];
    const period = periods[Math.floor(Math.random() * periods.length)];
    const ugx = chosenUSD * 3740;
    const refCode = `DEP-VA-${Math.floor(1000000 + Math.random() * 9000000)}`;

    const newDep: MonitoredUserDeposit = {
      id: `dep_sim_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
      userName: chosenName,
      userPhone: chosenPhone,
      channel: chosenCh,
      destinationAccount: chosenTarget,
      amountUSD: chosenUSD,
      amountUGX: ugx,
      interestPeriod: period,
      weeklyInterestRatePct: 10,
      timestamp: 'Just now',
      referenceCode: refCode,
      status: 'SETTLED_TO_VIRTUAL',
    };

    setMonitoredDeposits((prev) => [newDep, ...prev.slice(0, 29)]);
    setCreatorVirtualAccount((prev) => ({
      ...prev,
      virtualBalanceUGX: prev.virtualBalanceUGX + ugx,
      virtualBalanceUSD: (prev.virtualBalanceUGX + ugx) / 3740,
      totalDepositsMonitoredUGX: prev.totalDepositsMonitoredUGX + ugx,
      activeDepositorsCount: prev.activeDepositorsCount + 1,
    }));

    setIncomingDepositNotification({
      id: newDep.id,
      userName: chosenName,
      amountUSD: chosenUSD,
      amountUGX: ugx,
      channel: chosenCh,
    });
  };

  // Background auto-stream: periodically deposits from other users land in Creator Virtual Account
  useEffect(() => {
    if (!isLiveDepositFeedActive) return;
    const timer = setInterval(() => {
      simulateIncomingUserDeposit();
    }, 25000);
    return () => clearInterval(timer);
  }, [isLiveDepositFeedActive]);

  // Auto-dismiss incoming deposit banner after 6 seconds
  useEffect(() => {
    if (!incomingDepositNotification) return;
    const timer = setTimeout(() => {
      setIncomingDepositNotification(null);
    }, 6000);
    return () => clearTimeout(timer);
  }, [incomingDepositNotification]);

  // 1-tap PIN verification flow: directly opens PIN verification modal then takes user to their deposit account
  const startDepositFlow = () => {
    requestSecureAuth(
      'Verify Security PIN to Access Deposit & Funding Account',
      () => {
        setIsDepositPinVerified(true);
        setActiveTab('deposit');
      },
      false
    );
  };

  const processInvestment = async (
    planId: string,
    amount: number,
    currency: CurrencyCode,
    channel: PaymentChannel,
    simId: string
  ): Promise<boolean> => {
    const plan = INVESTMENT_PLANS.find((p) => p.id === planId);
    if (!plan) return false;

    const amountUGX = convertFromCurrencyToUGX(amount, currency);
    const targetSim = simCards.find((s) => s.id === simId) || simCards[0];

    const startDate = new Date();
    const maturityDate = new Date();
    maturityDate.setDate(maturityDate.getDate() + plan.durationDays);

    const newInv: ActiveInvestment = {
      id: `inv_kdx_${Date.now()}`,
      planId: plan.id,
      planTitle: plan.title,
      category: plan.category,
      principalAmount: amount,
      principalCurrency: currency,
      principalUGX: amountUGX,
      paymentMethod: channel,
      simCardUsed: `${targetSim.carrier} SIM (${targetSim.simNumber})`,
      startDate: startDate.toISOString(),
      maturityDate: maturityDate.toISOString(),
      durationDays: plan.durationDays,
      dailyReturnRate: plan.expectedAnnualROI / 365 / 100,
      currentSalesVolumeUGX: 0,
      totalGrossProfitUGX: 0,
      withdrawableProfitUGX: 0,
      status: 'active',
      salesCount: 0,
    };

    // Create a transaction
    const newTx: Transaction = {
      id: `tx_${Date.now()}`,
      type: 'DEPOSIT',
      title: `Invested in ${plan.title}`,
      amountUGX,
      originalAmount: amount,
      originalCurrency: currency,
      channel,
      destinationDetails: `${targetSim.carrier} SIM (${targetSim.simNumber})`,
      status: 'completed',
      timestamp: new Date().toISOString(),
      referenceCode: `KDX-INV-${Math.floor(100000 + Math.random() * 900000)}`,
      receiptNumber: `RCP-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
      feeUGX: 0,
    };

    setInvestments((prev) => [newInv, ...prev]);
    setTransactions((prev) => [newTx, ...prev]);

    return true;
  };

  const withdrawProfits = async (
    investmentId: string | null,
    amountUGX: number,
    channel: PaymentChannel,
    destinationSimOrCard: string
  ): Promise<{ success: boolean; tx: Transaction }> => {
    // Deduct withdrawable profit from specified investment or across available
    if (investmentId) {
      setInvestments((prev) =>
        prev.map((inv) => {
          if (inv.id === investmentId) {
            return {
              ...inv,
              withdrawableProfitUGX: Math.max(0, inv.withdrawableProfitUGX - amountUGX),
            };
          }
          return inv;
        })
      );
    } else {
      // Deduct from pool proportionally
      let remainingToDeduct = amountUGX;
      setInvestments((prev) =>
        prev.map((inv) => {
          if (remainingToDeduct <= 0) return inv;
          const deductible = Math.min(inv.withdrawableProfitUGX, remainingToDeduct);
          remainingToDeduct -= deductible;
          return {
            ...inv,
            withdrawableProfitUGX: inv.withdrawableProfitUGX - deductible,
          };
        })
      );
    }

    const refCode = `KDX-WD-${Math.floor(100000 + Math.random() * 900000)}`;
    const rcpNo = `RCP-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;

    const newTx: Transaction = {
      id: `tx_${Date.now()}`,
      type: 'PROFIT_WITHDRAWAL',
      title: `Profit Payout to ${destinationSimOrCard}`,
      amountUGX,
      channel,
      destinationDetails: destinationSimOrCard,
      status: 'completed',
      timestamp: new Date().toISOString(),
      referenceCode: refCode,
      receiptNumber: rcpNo,
      feeUGX: 0,
    };

    // Credit recipient SIM account if it matches
    setSimCards((prev) =>
      prev.map((s) => {
        if (destinationSimOrCard.includes(s.simNumber)) {
          return { ...s, balanceUGX: s.balanceUGX + amountUGX };
        }
        return s;
      })
    );

    setTransactions((prev) => [newTx, ...prev]);

    return { success: true, tx: newTx };
  };

  const reinvestProfits = async (
    investmentId: string,
    amountUGX: number
  ): Promise<boolean> => {
    setInvestments((prev) =>
      prev.map((inv) => {
        if (inv.id === investmentId) {
          const newPrincipalUGX = inv.principalUGX + amountUGX;
          return {
            ...inv,
            principalUGX: newPrincipalUGX,
            withdrawableProfitUGX: Math.max(0, inv.withdrawableProfitUGX - amountUGX),
          };
        }
        return inv;
      })
    );

    const newTx: Transaction = {
      id: `tx_${Date.now()}`,
      type: 'REINVESTMENT',
      title: `Compounded Profits Reinvested`,
      amountUGX,
      channel: 'MTN_MOMO',
      destinationDetails: 'Compounded Portfolio Balance',
      status: 'completed',
      timestamp: new Date().toISOString(),
      referenceCode: `KDX-REINV-${Math.floor(100000 + Math.random() * 900000)}`,
      receiptNumber: `RCP-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
      feeUGX: 0,
    };

    setTransactions((prev) => [newTx, ...prev]);
    return true;
  };

  const simulateNewSale = () => {
    if (investments.length === 0) return;
    const randomInv = investments[Math.floor(Math.random() * investments.length)];

    const sampleItems = [
      { name: 'MTN 4G Data Gigabyte Reseller Float', base: 450000, margin: 0.12, ch: 'MTN MoMo Merchant POS' as const },
      { name: 'Airtel Money Agent Cash Float Settlement', base: 750000, margin: 0.14, ch: 'Airtel Pay SIM' as const },
      { name: 'Export Coffee Lot Bag Arabica AA Grade', base: 2100000, margin: 0.16, ch: 'Mastercard B2B Gateway' as const },
      { name: 'Regional Merchant POS Card Terminal Bundle', base: 920000, margin: 0.15, ch: 'Mastercard B2B Gateway' as const },
      { name: 'Wholesale FMCG Cooking Oil Bulk Crate', base: 360000, margin: 0.13, ch: 'Regional Trade Clearing' as const },
    ];

    const pick = sampleItems[Math.floor(Math.random() * sampleItems.length)];
    const units = Math.floor(1 + Math.random() * 6);
    const grossSalesUGX = pick.base * units;
    const netProfitUGX = Math.round(grossSalesUGX * pick.margin);
    const costBasisUGX = grossSalesUGX - netProfitUGX;

    const newSale: SaleRecord = {
      id: `sale_${Date.now()}`,
      investmentId: randomInv.id,
      investmentTitle: randomInv.planTitle,
      itemSold: pick.name,
      units,
      unitPriceUGX: pick.base,
      grossSalesUGX,
      costBasisUGX,
      netProfitUGX,
      profitMarginPct: Math.round(pick.margin * 100),
      salesChannel: pick.ch,
      customerRegion: 'Kampala Hub / Regional Merchant POS',
      timestamp: new Date().toISOString(),
      referenceNo: `POS-${Math.floor(100000 + Math.random() * 900000)}`,
      settlementStatus: 'settled',
    };

    setSalesRecords((prev) => [newSale, ...prev]);

    // Update investment sales volume and profits
    let updatedTotalSales = 0;
    let updatedTotalProfit = 0;

    setInvestments((prev) => {
      const updated = prev.map((inv) => {
        if (inv.id === randomInv.id) {
          const newSalesVol = inv.currentSalesVolumeUGX + grossSalesUGX;
          const newGrossProf = inv.totalGrossProfitUGX + netProfitUGX;
          const newWithdrawable = inv.withdrawableProfitUGX + netProfitUGX;
          return {
            ...inv,
            currentSalesVolumeUGX: newSalesVol,
            totalGrossProfitUGX: newGrossProf,
            withdrawableProfitUGX: newWithdrawable,
            salesCount: inv.salesCount + 1,
          };
        }
        return inv;
      });

      updatedTotalSales = salesRecords.reduce((a, b) => a + b.grossSalesUGX, 0) + grossSalesUGX;
      updatedTotalProfit = updated.reduce((a, b) => a + b.withdrawableProfitUGX, 0);

      // Check milestones
      checkThresholdMilestones(updatedTotalSales, updatedTotalProfit, randomInv.planTitle);

      return updated;
    });
  };

  const unreadMilestonesCount = milestones.filter((m) => !m.isRead && !m.isDismissed).length;

  const markMilestoneRead = (id: string) => {
    setMilestones((prev) =>
      prev.map((m) => (m.id === id ? { ...m, isRead: true } : m))
    );
  };

  const dismissMilestone = (id: string) => {
    setMilestones((prev) =>
      prev.map((m) => (m.id === id ? { ...m, isDismissed: true } : m))
    );
    if (activeMilestoneToast?.id === id) {
      setActiveMilestoneToast(null);
    }
  };

  const markAllMilestonesRead = () => {
    setMilestones((prev) => prev.map((m) => ({ ...m, isRead: true })));
  };

  const dismissMilestoneToast = () => {
    setActiveMilestoneToast(null);
  };

  const updateMilestoneSettings = (settings: Partial<MilestoneSettings>) => {
    setMilestoneSettings((prev) => ({ ...prev, ...settings }));
  };

  const checkThresholdMilestones = (
    currentSalesUGX: number,
    currentProfitUGX: number,
    portfolioTitle?: string
  ) => {
    // Check sales thresholds
    for (const threshold of milestoneSettings.salesThresholdsUGX) {
      if (currentSalesUGX >= threshold) {
        const alreadyNotified = milestones.some(
          (m) => m.category === 'SALES_VOLUME' && m.thresholdUGX === threshold
        );
        if (!alreadyNotified) {
          const tier: MilestoneTier =
            threshold >= 250000000
              ? 'Diamond'
              : threshold >= 100000000
              ? 'Platinum'
              : threshold >= 50000000
              ? 'Gold'
              : threshold >= 25000000
              ? 'Silver'
              : 'Bronze';

          const newMilestone: MilestoneNotification = {
            id: `ms_sales_${threshold}_${Date.now()}`,
            category: 'SALES_VOLUME',
            title: `${formatUGX(threshold)} Commercial Sales Record!`,
            description: `Total commercial sales turnover generated across your portfolio network has crossed the ${formatUGX(threshold)} threshold milestone.`,
            metricValueUGX: currentSalesUGX,
            thresholdUGX: threshold,
            tier,
            portfolioName: portfolioTitle,
            timestamp: new Date().toISOString(),
            isRead: false,
            isDismissed: false,
            ctaText: 'View Sales Log',
            ctaTab: 'sales',
          };

          setMilestones((prev) => [newMilestone, ...prev]);
          if (milestoneSettings.enableBannerInOverview) {
            setActiveMilestoneToast(newMilestone);
          }
          break;
        }
      }
    }

    // Check profit thresholds
    for (const threshold of milestoneSettings.profitThresholdsUGX) {
      if (currentProfitUGX >= threshold) {
        const alreadyNotified = milestones.some(
          (m) => m.category === 'PROFIT_RETURN' && m.thresholdUGX === threshold
        );
        if (!alreadyNotified) {
          const tier: MilestoneTier =
            threshold >= 20000000
              ? 'Diamond'
              : threshold >= 10000000
              ? 'Platinum'
              : threshold >= 5000000
              ? 'Gold'
              : threshold >= 3000000
              ? 'Silver'
              : 'Bronze';

          const newMilestone: MilestoneNotification = {
            id: `ms_profit_${threshold}_${Date.now()}`,
            category: 'PROFIT_RETURN',
            title: `${formatUGX(threshold)} Net Profit Milestone!`,
            description: `Net profits ready for cash-out has reached the ${formatUGX(threshold)} milestone. Securely withdraw to your MTN or Airtel SIM cards now.`,
            metricValueUGX: currentProfitUGX,
            thresholdUGX: threshold,
            tier,
            portfolioName: portfolioTitle,
            timestamp: new Date().toISOString(),
            isRead: false,
            isDismissed: false,
            ctaText: 'Cash Out to SIM',
            ctaTab: 'profits',
          };

          setMilestones((prev) => [newMilestone, ...prev]);
          if (milestoneSettings.enableBannerInOverview) {
            setActiveMilestoneToast(newMilestone);
          }
          break;
        }
      }
    }
  };

  const triggerManualMilestoneCheck = () => {
    const totalProfits = investments.reduce((acc, curr) => acc + curr.withdrawableProfitUGX, 0);

    const testMilestone: MilestoneNotification = {
      id: `ms_custom_${Date.now()}`,
      category: 'ROI_TARGET',
      title: 'Performance Benchmark: 30% ROI Velocity Surpassed',
      description: 'Active investment yield achieved an annualized rate of 31.2%, exceeding the baseline benchmark for the current trade cycle.',
      metricValueUGX: totalProfits,
      thresholdUGX: 5000000,
      tier: 'Diamond',
      timestamp: new Date().toISOString(),
      isRead: false,
      isDismissed: false,
      ctaText: 'Audit Investments',
      ctaTab: 'investments',
    };

    setMilestones((prev) => [testMilestone, ...prev]);
    setActiveMilestoneToast(testMilestone);
  };

  return (
    <AppContext.Provider
      value={{
        userProfile,
        investments,
        salesRecords,
        transactions,
        simCards,
        displayCurrency,
        setDisplayCurrency,
        activeTab,
        setActiveTab,
        timePeriod,
        setTimePeriod,
        isAuthenticated,
        isLocked,
        lockTerminal,
        unlockTerminal,
        updatePin,
        toggleTwoFactor,
        toggleBiometric,
        requestSecureAuth,
        securityChallenge,
        closeSecurityChallenge,
        milestones,
        milestoneSettings,
        unreadMilestonesCount,
        markMilestoneRead,
        dismissMilestone,
        markAllMilestonesRead,
        updateMilestoneSettings,
        triggerManualMilestoneCheck,
        activeMilestoneToast,
        dismissMilestoneToast,
        cryptoAssets,
        aiPositions,
        aiEngineState,
        lastCryptoTick,
        toggleAiEngine,
        setAiRiskProfile,
        executeManualAiTrade,
        allocateToCrypto,
        totalCryptoValueUSD,
        totalCryptoValueUGX,
        totalLiquidCashUGX,
        totalInvestedPrincipalUGX,
        totalAccruedProfitUGX,
        totalNetWorthUGX,
        processDeposit,
        processInvestment,
        withdrawProfits,
        reinvestProfits,
        simulateNewSale,
        toggleCardFrozen,
        creatorVirtualAccount,
        monitoredDeposits,
        withdrawFromVirtualAccount,
        simulateIncomingUserDeposit,
        isLiveDepositFeedActive,
        setIsLiveDepositFeedActive,
        incomingDepositNotification,
        dismissIncomingDepositNotification: () => setIncomingDepositNotification(null),
        isDepositPinVerified,
        setDepositPinVerified: setIsDepositPinVerified,
        startDepositFlow,
        activeReceipt,
        openReceipt,
        closeReceipt,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
