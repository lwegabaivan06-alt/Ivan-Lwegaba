import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { formatCurrency, formatUGX } from '../utils/formatters';
import { PaymentChannel } from '../types';
import {
  ArrowUpRight,
  ShieldCheck,
  Smartphone,
  CreditCard,
  Coins,
  CheckCircle2,
  Clock,
  TrendingUp,
  Receipt,
  AlertCircle,
  Calendar,
  Zap,
} from 'lucide-react';

export const ProfitsPayoutView: React.FC = () => {
  const {
    investments,
    simCards,
    displayCurrency,
    withdrawProfits,
    reinvestProfits,
    requestSecureAuth,
    openReceipt,
  } = useApp();

  // Total principal in active investments
  const totalPrincipalUGX = investments.reduce((acc, curr) => acc + curr.principalUGX, 0);
  const totalWithdrawableProfitUGX = investments.reduce(
    (acc, curr) => acc + curr.withdrawableProfitUGX,
    0
  );

  // Time period selected by user for 10% weekly interest calculation
  const [selectedWeeks, setSelectedWeeks] = useState<number>(3); // default 3 weeks (30% interest)
  const weeklyRatePct = 10; // 10% per week
  const interestAccruedPct = selectedWeeks * weeklyRatePct; // e.g. 3 * 10 = 30%

  // Total potential yield based on chosen timeframe
  const computedInterestEarnedUGX = Math.round(totalPrincipalUGX * (interestAccruedPct / 100));
  const effectiveAvailableUGX = Math.max(totalWithdrawableProfitUGX, computedInterestEarnedUGX);
  const totalBalanceWithInterestUGX = totalPrincipalUGX + effectiveAvailableUGX;

  // User's chosen withdrawal amount (can withdraw their own amount)
  const [withdrawAmountUGX, setWithdrawAmountUGX] = useState<number>(
    Math.min(2500000, effectiveAvailableUGX || 500000)
  );
  const [selectedChannel, setSelectedChannel] = useState<PaymentChannel>('MTN_MOMO');
  const [destinationDetail, setDestinationDetail] = useState<string>('0780432933 (MTN SIM)');
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [successBanner, setSuccessBanner] = useState<string | null>(null);

  // Quick percentage allocation
  const handleQuickPercent = (pct: number) => {
    const val = Math.round((effectiveAvailableUGX * pct) / 100);
    setWithdrawAmountUGX(val);
  };

  const handleChannelChange = (ch: PaymentChannel) => {
    setSelectedChannel(ch);
    if (ch === 'MTN_MOMO') {
      setDestinationDetail('0780432933 (MTN SIM)');
    } else if (ch === 'MASTERCARD') {
      setDestinationDetail('5316922691876539 (Mastercard)');
    } else {
      setDestinationDetail('0705715833 (Airtel SIM)');
    }
  };

  const handleWithdrawalSubmit = () => {
    if (withdrawAmountUGX <= 0) {
      alert('Please enter a valid withdrawal amount.');
      return;
    }
    if (withdrawAmountUGX > totalBalanceWithInterestUGX) {
      alert(`Withdrawal amount exceeds your total withdrawable balance with accrued interest (${formatUGX(totalBalanceWithInterestUGX)}).`);
      return;
    }

    // High-security 2FA required for cash out per user request!
    requestSecureAuth(
      `Authorize Payout of ${formatUGX(withdrawAmountUGX)} with ${interestAccruedPct}% Accrued Interest (${selectedWeeks} Weeks) to ${destinationDetail}`,
      async () => {
        setIsProcessing(true);
        const res = await withdrawProfits(
          null,
          withdrawAmountUGX,
          selectedChannel,
          destinationDetail
        );
        setIsProcessing(false);
        setSuccessBanner(`Payout of ${formatUGX(withdrawAmountUGX)} approved & transferred to ${destinationDetail}!`);
        openReceipt(res.tx);
        setTimeout(() => setSuccessBanner(null), 5000);
      },
      true // Require 2FA OTP verification for cashing out profits!
    );
  };

  const weekOptions = [
    { weeks: 1, label: '1 Week (+10%)' },
    { weeks: 2, label: '2 Weeks (+20%)' },
    { weeks: 3, label: '3 Weeks (+30%)' },
    { weeks: 4, label: '4 Weeks / 1 Mo (+40%)' },
    { weeks: 6, label: '6 Weeks (+60%)' },
    { weeks: 8, label: '8 Weeks / 2 Mo (+80%)' },
    { weeks: 12, label: '12 Weeks / 3 Mo (+120%)' },
  ];

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="pb-3 border-b border-neutral-800">
        <h1 className="text-xl font-bold tracking-tight text-white">
          Profit & Interest Cash Out Terminal
        </h1>
        <p className="text-xs text-neutral-400 mt-0.5">
          Withdraw your own chosen amount with a <strong>weekly interest of 10%</strong> based on your selected time period directly to MTN <strong className="text-white font-mono">0780432933</strong> or Mastercard <strong className="text-white font-mono">5316922691876539</strong>
        </p>
      </div>

      {successBanner && (
        <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-emerald-400 text-xs flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span className="font-semibold">{successBanner}</span>
          </div>
          <button onClick={() => setSuccessBanner(null)} className="text-[11px] underline">
            Dismiss
          </button>
        </div>
      )}

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Cash Out Flow */}
        <div className="lg:col-span-2 space-y-6">
          {/* Card 1: Time Period & 10% Weekly Interest Selector */}
          <div className="p-5 rounded-xl bg-neutral-900 border border-neutral-800 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-neutral-800">
              <span className="text-xs font-semibold uppercase tracking-wider text-neutral-400">
                1. Select Investment Time Period (10% Interest / Week)
              </span>
              <span className="text-xs font-mono text-emerald-400 font-bold">
                +{interestAccruedPct}% Accrued Return
              </span>
            </div>

            <p className="text-xs text-neutral-300">
              Select the maturity period of your funds to apply the 10% weekly interest multiplier:
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {weekOptions.map((opt) => {
                const isSelected = selectedWeeks === opt.weeks;
                return (
                  <button
                    key={opt.weeks}
                    onClick={() => setSelectedWeeks(opt.weeks)}
                    className={`p-2.5 rounded-lg border text-xs font-medium transition-all ${
                      isSelected
                        ? 'bg-amber-400/10 border-amber-400 text-amber-300 font-bold shadow-xs'
                        : 'bg-neutral-950 border-neutral-800 text-neutral-400 hover:text-white hover:border-neutral-700'
                    }`}
                  >
                    <div>{opt.label}</div>
                    <div className="text-[10px] font-mono text-emerald-400 mt-0.5">
                      +{opt.weeks * 10}% Yield
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Interest accrual summary banner */}
            <div className="p-4 rounded-xl bg-neutral-950 border border-neutral-850 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <span className="text-[11px] text-neutral-400">
                  Accrued Interest for {selectedWeeks} Weeks ({interestAccruedPct}%):
                </span>
                <div className="text-2xl font-extrabold font-mono text-emerald-400 tabular-nums">
                  {formatCurrency(effectiveAvailableUGX, displayCurrency)}
                </div>
                <div className="text-xs font-mono text-neutral-400 mt-0.5">
                  {formatUGX(effectiveAvailableUGX)} profit yield
                </div>
              </div>

              <div className="text-left sm:text-right border-t sm:border-t-0 pt-2 sm:pt-0 border-neutral-800">
                <span className="text-[11px] text-neutral-400">Total Account Balance:</span>
                <div className="text-base font-bold font-mono text-white">
                  {formatCurrency(totalBalanceWithInterestUGX, displayCurrency)}
                </div>
                <div className="text-[11px] font-mono text-neutral-500">
                  Principal + {interestAccruedPct}% Interest
                </div>
              </div>
            </div>
          </div>

          {/* Card 2: Custom Amount to Withdraw */}
          <div className="p-5 rounded-xl bg-neutral-900 border border-neutral-800 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-neutral-800">
              <span className="text-xs font-semibold uppercase tracking-wider text-neutral-400">
                2. Enter Your Desired Withdrawal Amount
              </span>
              <span className="text-xs text-neutral-400 font-mono">
                Withdraw Any Amount
              </span>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs text-neutral-300">
                <span>Withdrawal Amount (UGX)</span>
                <span className="text-neutral-400 font-mono text-[11px]">
                  Max Available: {formatUGX(totalBalanceWithInterestUGX)}
                </span>
              </div>

              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400 font-mono font-medium text-xs">
                  UGX
                </span>
                <input
                  type="number"
                  min="10000"
                  max={totalBalanceWithInterestUGX}
                  value={withdrawAmountUGX || ''}
                  onChange={(e) => setWithdrawAmountUGX(Number(e.target.value))}
                  className="w-full pl-12 pr-4 py-2.5 bg-neutral-950 border border-neutral-800 rounded-lg text-lg font-mono font-bold text-white focus:outline-none focus:border-amber-400"
                />
              </div>

              <div className="flex items-center gap-2 pt-1">
                {[25, 50, 75, 100].map((pct) => (
                  <button
                    key={pct}
                    onClick={() => handleQuickPercent(pct)}
                    className="flex-1 py-1.5 text-xs font-mono rounded-lg bg-neutral-800 hover:bg-neutral-750 text-neutral-300 hover:text-white border border-neutral-700 transition-colors"
                  >
                    {pct}%
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Card 3: Destination Account Selection */}
          <div className="p-5 rounded-xl bg-neutral-900 border border-neutral-800 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-neutral-800">
              <span className="text-xs font-semibold uppercase tracking-wider text-neutral-400">
                3. Choose Payout Destination Account
              </span>
              <span className="text-xs text-emerald-400 font-mono">
                Verified Direct Accounts
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {/* Option 1: MTN MoMo SIM (0780432933) */}
              <div
                onClick={() => handleChannelChange('MTN_MOMO')}
                className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
                  selectedChannel === 'MTN_MOMO'
                    ? 'bg-amber-400/10 border-amber-400 text-white shadow-xs'
                    : 'bg-neutral-950 border-neutral-800 hover:border-neutral-700 text-neutral-300'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="w-7 h-7 rounded-md bg-amber-400 text-neutral-950 font-bold text-xs flex items-center justify-center">
                    MTN
                  </div>
                  {selectedChannel === 'MTN_MOMO' && (
                    <span className="text-[10px] font-mono text-amber-400 font-semibold">
                      Selected
                    </span>
                  )}
                </div>
                <h3 className="text-xs font-bold text-white">Direct to MTN MoMo</h3>
                <p className="text-sm font-mono font-bold text-amber-400 mt-0.5">
                  0780432933
                </p>
                <p className="text-[11px] text-neutral-400 mt-0.5">
                  Instant mobile money transfer to SIM
                </p>
              </div>

              {/* Option 2: Airtel Money SIM (0705715833) */}
              <div
                onClick={() => handleChannelChange('AIRTEL_MONEY')}
                className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
                  selectedChannel === 'AIRTEL_MONEY'
                    ? 'bg-red-500/10 border-red-400 text-white shadow-xs'
                    : 'bg-neutral-950 border-neutral-800 hover:border-neutral-700 text-neutral-300'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="w-7 h-7 rounded-md bg-red-600 text-white font-bold text-xs flex items-center justify-center">
                    AIR
                  </div>
                  {selectedChannel === 'AIRTEL_MONEY' && (
                    <span className="text-[10px] font-mono text-red-400 font-semibold">
                      Selected
                    </span>
                  )}
                </div>
                <h3 className="text-xs font-bold text-white">Direct to Airtel Money</h3>
                <p className="text-sm font-mono font-bold text-amber-400 mt-0.5">
                  0705715833
                </p>
                <p className="text-[11px] text-neutral-400 mt-0.5">
                  Instant transfer to Airtel line
                </p>
              </div>

              {/* Option 3: Mastercard (5316922691876539) */}
              <div
                onClick={() => handleChannelChange('MASTERCARD')}
                className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
                  selectedChannel === 'MASTERCARD'
                    ? 'bg-purple-500/10 border-purple-400 text-white shadow-xs'
                    : 'bg-neutral-950 border-neutral-800 hover:border-neutral-700 text-neutral-300'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="w-7 h-7 rounded-md bg-purple-600 text-white font-bold text-xs flex items-center justify-center">
                    MC
                  </div>
                  {selectedChannel === 'MASTERCARD' && (
                    <span className="text-[10px] font-mono text-purple-400 font-semibold">
                      Selected
                    </span>
                  )}
                </div>
                <h3 className="text-xs font-bold text-white">Direct to Mastercard</h3>
                <p className="text-xs font-mono font-bold text-purple-300 mt-0.5 truncate">
                  5316922691876539
                </p>
                <p className="text-[11px] text-neutral-400 mt-0.5">
                  Credit virtual card balance
                </p>
              </div>
            </div>

            <div className="pt-2">
              <label className="block text-xs font-medium text-neutral-300 mb-1">
                Recipient Target Account
              </label>
              <div className="p-3 bg-neutral-950 border border-neutral-800 rounded-lg font-mono text-sm font-bold text-amber-400">
                {destinationDetail}
              </div>
            </div>

            {/* Payout CTA */}
            <div className="pt-2">
              <button
                onClick={handleWithdrawalSubmit}
                disabled={isProcessing || withdrawAmountUGX <= 0}
                className="w-full py-3.5 px-4 rounded-xl font-bold text-neutral-950 bg-amber-400 hover:bg-amber-300 disabled:opacity-50 transition-colors flex items-center justify-center gap-2 text-sm shadow-sm"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>
                  Authorize & Withdraw {formatUGX(withdrawAmountUGX)} ({interestAccruedPct}% Interest Included)
                </span>
              </button>
              <p className="text-center text-[11px] text-neutral-500 mt-2">
                Protected by 2-Factor Authentication (OTP sent to your verified SIM 0780432933).
              </p>
            </div>
          </div>
        </div>

        {/* Right Col: Performance & Compounding Simulator */}
        <div className="space-y-6">
          {/* Weekly 10% Accrual Matrix */}
          <div className="p-5 rounded-xl bg-neutral-900 border border-neutral-800 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-neutral-800">
              <h3 className="text-xs font-semibold text-white">
                10% Weekly Interest Schedule
              </h3>
              <Calendar className="w-4 h-4 text-amber-400" />
            </div>

            <p className="text-xs text-neutral-400">
              Calculated return for selected period of <strong>{selectedWeeks} weeks</strong> (+{interestAccruedPct}%):
            </p>

            <div className="space-y-2 text-xs">
              <div className="p-2.5 rounded-lg bg-neutral-950 border border-neutral-850 flex justify-between items-center">
                <span className="text-neutral-400">1 Week:</span>
                <span className="font-mono font-bold text-white">
                  +10% ({formatUGX(Math.round(totalPrincipalUGX * 0.10))})
                </span>
              </div>
              <div className="p-2.5 rounded-lg bg-neutral-950 border border-neutral-850 flex justify-between items-center">
                <span className="text-neutral-400">2 Weeks:</span>
                <span className="font-mono font-bold text-white">
                  +20% ({formatUGX(Math.round(totalPrincipalUGX * 0.20))})
                </span>
              </div>
              <div className="p-2.5 rounded-lg bg-neutral-950 border border-neutral-850 flex justify-between items-center">
                <span className="text-neutral-400">4 Weeks (1 Mo):</span>
                <span className="font-mono font-bold text-amber-400">
                  +40% ({formatUGX(Math.round(totalPrincipalUGX * 0.40))})
                </span>
              </div>
              <div className="p-2.5 rounded-lg bg-neutral-950 border border-neutral-850 flex justify-between items-center">
                <span className="text-neutral-400">8 Weeks (2 Mo):</span>
                <span className="font-mono font-bold text-emerald-400">
                  +80% ({formatUGX(Math.round(totalPrincipalUGX * 0.80))})
                </span>
              </div>
            </div>

            <button
              onClick={() => {
                if (investments[0] && effectiveAvailableUGX > 0) {
                  requestSecureAuth(
                    `Compound all available profits (${formatUGX(effectiveAvailableUGX)}) into ${investments[0].planTitle}`,
                    () => {
                      reinvestProfits(investments[0].id, effectiveAvailableUGX);
                      setSuccessBanner('All profits successfully compounded into principal!');
                    }
                  );
                } else {
                  alert('No active profits to reinvest.');
                }
              }}
              className="w-full py-2.5 px-3 rounded-lg bg-neutral-800 hover:bg-neutral-750 text-neutral-200 border border-neutral-700 text-xs font-semibold transition-colors flex items-center justify-center gap-1.5"
            >
              <TrendingUp className="w-3.5 h-3.5 text-amber-400" />
              <span>Compound Full Profit into Active Pool</span>
            </button>
          </div>

          {/* Account Verification Badge */}
          <div className="p-4 rounded-xl bg-neutral-900 border border-neutral-800 space-y-2 text-xs text-neutral-400">
            <div className="flex items-center gap-2 text-white font-medium">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>Direct Bank & SIM Settlement</span>
            </div>
            <p className="text-[11px] leading-relaxed">
              Withdrawals transfer directly to MTN <strong className="text-neutral-200">0780432933</strong> or Mastercard <strong className="text-neutral-200">5316922691876539</strong>. Every transaction requires your 4-digit PIN and 2FA SMS code.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
