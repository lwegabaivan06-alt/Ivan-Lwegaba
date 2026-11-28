import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { SUPPORTED_CURRENCIES } from '../data/mockData';
import { CurrencyCode, PaymentChannel } from '../types';
import {
  convertFromCurrencyToUGX,
  formatUGX,
  formatCurrency,
} from '../utils/formatters';
import {
  ArrowRight,
  ShieldCheck,
  Smartphone,
  CreditCard,
  RefreshCw,
  CheckCircle2,
  Clock,
  Zap,
  Info,
  AlertCircle,
  Lock,
} from 'lucide-react';

export const DepositExchangeView: React.FC = () => {
  const {
    simCards,
    displayCurrency,
    processDeposit,
    requestSecureAuth,
    openReceipt,
    isDepositPinVerified,
    setDepositPinVerified,
  } = useApp();

  // Requirements: Minimum deposit is $5; authorized target accounts: Mastercard (5316922691876539), MTN (0780432933), Airtel (0705715833)
  const MIN_DEPOSIT_USD = 5;

  const [depositAmount, setDepositAmount] = useState<number>(5);
  const [selectedCurrency, setSelectedCurrency] = useState<CurrencyCode>('USD');
  const [selectedChannel, setSelectedChannel] = useState<PaymentChannel>('MTN_MOMO');
  const [selectedSimId, setSelectedSimId] = useState<string>(simCards[0]?.id || 'sim_mtn_01');
  const [customPhone, setCustomPhone] = useState<string>('0780432933');
  const [copiedNumber, setCopiedNumber] = useState<string | null>(null);
  
  // Interactive USSD push simulation state
  const [isPushingUssd, setIsPushingUssd] = useState<boolean>(false);
  const [ussdStep, setUssdStep] = useState<string>('');
  const [statusFeedback, setStatusFeedback] = useState<string | null>(null);

  const activeCurrencyMeta = SUPPORTED_CURRENCIES.find((c) => c.code === selectedCurrency);
  const convertedUGX = convertFromCurrencyToUGX(depositAmount || 0, selectedCurrency);
  
  // Calculate equivalent USD amount to validate min $5
  const rateToUGX = activeCurrencyMeta?.rateToUGX || 1;
  const usdRateToUGX = SUPPORTED_CURRENCIES.find((c) => c.code === 'USD')?.rateToUGX || 3740;
  const equivalentUSD = (convertedUGX / usdRateToUGX);
  const isBelowMinimum = equivalentUSD < (MIN_DEPOSIT_USD - 0.05);

  const copyNumber = (num: string, label: string) => {
    navigator.clipboard.writeText(num);
    setCopiedNumber(label);
    setTimeout(() => setCopiedNumber(null), 2500);
  };

  // When switching channel, update default target accounts per requirement
  const handleChannelSelect = (ch: PaymentChannel) => {
    setSelectedChannel(ch);
    if (ch === 'MTN_MOMO') {
      const mtnSim = simCards.find((s) => s.carrier === 'MTN') || simCards[0];
      setSelectedSimId(mtnSim.id);
      setCustomPhone('0780432933');
    } else if (ch === 'MASTERCARD') {
      const mtnSim = simCards.find((s) => s.carrier === 'MTN') || simCards[0];
      setSelectedSimId(mtnSim.id);
      setCustomPhone('5316922691876539');
    } else {
      const airtelSim = simCards.find((s) => s.carrier === 'Airtel') || simCards[1] || simCards[0];
      setSelectedSimId(airtelSim.id);
      setCustomPhone('0705715833');
    }
  };

  const handleInitiateDeposit = () => {
    if (!depositAmount || isBelowMinimum) {
      alert(`Minimum deposit is $5 (approx ${formatUGX(MIN_DEPOSIT_USD * usdRateToUGX)}). Please enter at least $5.`);
      return;
    }

    const channelLabel =
      selectedChannel === 'MASTERCARD'
        ? 'Mastercard (5316922691876539)'
        : selectedChannel === 'MTN_MOMO'
        ? 'MTN SIM (0780432933)'
        : 'Airtel Money SIM (0705715833)';

    // Seamless PIN verification: If already verified, directly push carrier USSD, otherwise prompt PIN
    if (isDepositPinVerified) {
      executeSimCarrierPush();
    } else {
      requestSecureAuth(
        `Verify PIN Code to Authorize Deposit of ${selectedCurrency} ${depositAmount.toLocaleString()} to ${channelLabel}`,
        () => {
          setDepositPinVerified(true);
          executeSimCarrierPush();
        },
        false
      );
    }
  };

  const executeSimCarrierPush = () => {
    setIsPushingUssd(true);
    if (selectedChannel === 'MASTERCARD') {
      setUssdStep('Directing deposit to Mastercard (5316922691876539)...');
      setTimeout(() => {
        setUssdStep('Mastercard 3D-Secure 10% weekly yield clearing authorization verified...');
        setTimeout(async () => {
          setIsPushingUssd(false);
          const res = await processDeposit(
            depositAmount,
            selectedCurrency,
            selectedChannel,
            selectedSimId,
            '5316922691876539'
          );
          setStatusFeedback('Deposit successfully credited to Virtual Account pool via Mastercard (5316922691876539)! Weekly 10% interest cycle active in Creator Virtual Treasury.');
          openReceipt(res.tx);
        }, 1200);
      }, 1200);
    } else {
      // Telecom SIM push
      const targetPhone = selectedChannel === 'MTN_MOMO' ? '0780432933' : '0705715833';
      const carrier = selectedChannel === 'MTN_MOMO' ? 'MTN' : 'Airtel';
      setUssdStep(`Transmitting direct push request to ${carrier} (${targetPhone})...`);
      setTimeout(() => {
        setUssdStep(`Carrier USSD verification (*${carrier === 'MTN' ? '165' : '185'}#) confirmed...`);
        setTimeout(async () => {
          setIsPushingUssd(false);
          const res = await processDeposit(
            depositAmount,
            selectedCurrency,
            selectedChannel,
            selectedSimId,
            targetPhone
          );
          setStatusFeedback(`Deposit credited directly to Virtual Account pool via ${carrier} (${targetPhone})! Weekly 10% interest cycle active in Creator Virtual Treasury.`);
          openReceipt(res.tx);
        }, 1300);
      }, 1200);
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-neutral-800">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-white">
            Direct Multi-Currency Deposit Gateway
          </h1>
          <p className="text-xs text-neutral-400 mt-0.5">
            Deposits route directly to authorized accounts: MTN <strong className="text-amber-400 font-mono">0780432933</strong>, Airtel <strong className="text-amber-400 font-mono">0705715833</strong>, and Mastercard <strong className="text-amber-400 font-mono">5316922691876539</strong> with 10% weekly interest accrual
          </p>
        </div>

        <button
          onClick={() =>
            requestSecureAuth(
              'Verify Account PIN Code',
              () => setDepositPinVerified(true),
              false
            )
          }
          className={`px-3 py-1.5 rounded-lg font-bold text-xs transition-colors shrink-0 flex items-center gap-1.5 ${
            isDepositPinVerified
              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
              : 'bg-amber-400 text-neutral-950 hover:bg-amber-300 shadow-sm'
          }`}
        >
          {isDepositPinVerified ? (
            <>
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>PIN Verified</span>
            </>
          ) : (
            <>
              <Lock className="w-3.5 h-3.5" />
              <span>Verify PIN Code</span>
            </>
          )}
        </button>
      </div>

      {/* 1-Tap PIN Verification Gateway Status Banner */}
      <div
        className={`p-4 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs transition-all ${
          isDepositPinVerified
            ? 'bg-emerald-950/40 border-emerald-500/30 text-emerald-200'
            : 'bg-amber-950/40 border-amber-500/30 text-amber-200'
        }`}
      >
        <div className="flex items-center gap-3">
          <div
            className={`w-9 h-9 rounded-lg flex items-center justify-center font-bold shrink-0 ${
              isDepositPinVerified
                ? 'bg-emerald-500/20 text-emerald-400'
                : 'bg-amber-500/20 text-amber-400'
            }`}
          >
            {isDepositPinVerified ? <CheckCircle2 className="w-5 h-5" /> : <Lock className="w-5 h-5" />}
          </div>
          <div>
            <div className="font-bold text-sm text-white">
              {isDepositPinVerified
                ? 'Account PIN Code Verified · Direct Authorization Active'
                : 'Account PIN Code Verification Ready'}
            </div>
            <div className="text-[11px] text-neutral-400 mt-0.5">
              {isDepositPinVerified
                ? 'Your 4-digit security PIN is verified. Direct carrier clearing to MTN, Airtel & Mastercard is unlocked.'
                : 'Tapping deposit immediately directs you to verify your PIN code for authorized instant deposit.'}
            </div>
          </div>
        </div>

        <button
          onClick={() =>
            requestSecureAuth(
              'Verify Account Security PIN',
              () => setDepositPinVerified(true),
              false
            )
          }
          className={`px-3 py-1.5 rounded-lg font-bold text-xs transition-colors shrink-0 ${
            isDepositPinVerified
              ? 'bg-neutral-800 text-neutral-300 hover:text-white'
              : 'bg-amber-400 text-neutral-950 hover:bg-amber-300 shadow-sm'
          }`}
        >
          {isDepositPinVerified ? 'Re-verify PIN' : 'Verify PIN Code (1-Tap)'}
        </button>
      </div>

      {copiedNumber && (
        <div className="p-2.5 bg-neutral-800 border border-neutral-700 rounded-lg text-amber-400 text-xs flex items-center justify-between">
          <span>Copied {copiedNumber} to clipboard!</span>
        </div>
      )}

      {statusFeedback && (
        <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-emerald-400 text-xs flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span className="font-semibold">{statusFeedback}</span>
          </div>
          <button
            onClick={() => setStatusFeedback(null)}
            className="text-[11px] underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Free Dashboard Access & Minimum Deposit Notice */}
      <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-start gap-3 text-xs text-neutral-200">
        <Info className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <p className="font-bold text-amber-300">
            Open Dashboard Access · Minimum Deposit: $5
          </p>
          <p className="text-neutral-300 leading-relaxed">
            You are free to explore the full dashboard, monitor sales, and audit AI trading right away. When you are ready to invest and start earning, the minimum required deposit is only <strong>$5</strong> (approx {formatUGX(MIN_DEPOSIT_USD * usdRateToUGX)}). Deposits earn a guaranteed <strong>10% weekly interest</strong> based on your chosen duration.
          </p>
        </div>
      </div>

      {/* Main 2-Column Deposit Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Interactive Deposit Builder */}
        <div className="lg:col-span-2 space-y-6">
          {/* Card 1: Currency & Amount Selection */}
          <div className="p-5 rounded-xl bg-neutral-900 border border-neutral-800 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-neutral-800">
              <span className="text-xs font-semibold uppercase tracking-wider text-neutral-400">
                1. Select Origin Currency & Amount (Min. $5)
              </span>
              <span className="text-xs text-amber-400 font-mono font-semibold">
                Min. $5 Required
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-neutral-300 mb-1">
                  Amount to Deposit ({activeCurrencyMeta?.name})
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400 font-mono font-medium text-sm">
                    {activeCurrencyMeta?.symbol}
                  </span>
                  <input
                    type="number"
                    min="1"
                    value={depositAmount || ''}
                    onChange={(e) => setDepositAmount(Number(e.target.value))}
                    placeholder="5"
                    className={`w-full pl-9 pr-4 py-2.5 bg-neutral-950 border rounded-lg text-lg font-mono font-semibold text-white focus:outline-none transition-colors ${
                      isBelowMinimum
                        ? 'border-rose-500 focus:border-rose-400'
                        : 'border-neutral-800 focus:border-amber-400'
                    }`}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-neutral-300 mb-1">
                  Origin Currency
                </label>
                <select
                  value={selectedCurrency}
                  onChange={(e) => {
                    const newCurr = e.target.value as CurrencyCode;
                    setSelectedCurrency(newCurr);
                    const meta = SUPPORTED_CURRENCIES.find((c) => c.code === newCurr);
                    if (meta && meta.rateToUGX < 10) {
                      setDepositAmount(Math.max(depositAmount, Math.ceil((MIN_DEPOSIT_USD * usdRateToUGX) / meta.rateToUGX)));
                    }
                  }}
                  className="w-full py-3 px-3 bg-neutral-950 border border-neutral-800 rounded-lg text-xs font-mono font-semibold text-white focus:outline-none focus:border-amber-400 cursor-pointer"
                >
                  {SUPPORTED_CURRENCIES.map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.flag} {c.code} ({c.name})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Validation Warning if below $5 */}
            {isBelowMinimum && (
              <div className="flex items-center gap-2 p-2.5 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>
                  Deposit amount is below the <strong>$5 minimum</strong> requirement (Current: ~${equivalentUSD.toFixed(2)} USD).
                </span>
              </div>
            )}

            {/* Quick preset amount chips starting from $5 */}
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span className="text-[11px] text-neutral-400">Quick amounts:</span>
              {[5, 15, 25, 50, 100, 250, 500].map((preset) => {
                const adjustedPreset =
                  selectedCurrency === 'USD'
                    ? preset
                    : Math.round((preset * usdRateToUGX) / rateToUGX);

                return (
                  <button
                    key={preset}
                    onClick={() => setDepositAmount(adjustedPreset)}
                    className={`px-2.5 py-1 text-xs font-mono rounded-md border transition-colors ${
                      depositAmount === adjustedPreset
                        ? 'bg-neutral-800 text-amber-400 border-amber-400/50 font-bold'
                        : 'bg-neutral-950 text-neutral-400 border-neutral-800 hover:text-white'
                    }`}
                  >
                    {activeCurrencyMeta?.symbol}
                    {adjustedPreset.toLocaleString()}
                    {preset === 5 && ' (Min)'}
                  </button>
                );
              })}
            </div>

            {/* Real-time Exchange Calculator Banner */}
            <div className="p-3.5 rounded-lg bg-neutral-950 border border-neutral-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
              <div>
                <div className="text-neutral-400 text-[11px]">Real-Time Conversion Yield</div>
                <div className="text-base font-bold font-mono text-amber-400 tabular-nums">
                  {formatUGX(convertedUGX)}
                </div>
              </div>
              <div className="text-right sm:text-right font-mono text-[11px] text-neutral-400">
                1 {selectedCurrency} = {formatUGX(rateToUGX)}
                <div className="text-[10px] text-emerald-400 font-semibold">
                  Accrues 10% Weekly Interest
                </div>
              </div>
            </div>
          </div>

          {/* Card 2: Authorized Recipient SIM / Mastercard Channels */}
          <div className="p-5 rounded-xl bg-neutral-900 border border-neutral-800 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-neutral-800">
              <span className="text-xs font-semibold uppercase tracking-wider text-neutral-400">
                2. Authorized Direct Payment Methods
              </span>
              <span className="text-xs text-neutral-400 font-mono">
                3 Verified Direct Rails
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {/* Destination 1: MTN SIM (0780432933) */}
              <div
                onClick={() => handleChannelSelect('MTN_MOMO')}
                className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
                  selectedChannel === 'MTN_MOMO'
                    ? 'bg-amber-400/10 border-amber-400 text-white shadow-xs'
                    : 'bg-neutral-950 border-neutral-800 hover:border-neutral-700 text-neutral-300'
                }`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <div className="w-7 h-7 rounded-lg bg-amber-400 text-neutral-950 font-bold text-xs flex items-center justify-center">
                    MTN
                  </div>
                  {selectedChannel === 'MTN_MOMO' && (
                    <span className="text-[9px] font-mono text-amber-400 font-bold">
                      SELECTED
                    </span>
                  )}
                </div>
                <h3 className="text-xs font-bold text-white">MTN Mobile Money</h3>
                <div className="flex items-center justify-between mt-1">
                  <p className="text-sm font-mono font-bold text-amber-400 tracking-wider">
                    0780432933
                  </p>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      copyNumber('0780432933', 'MTN Number 0780432933');
                    }}
                    className="text-[10px] text-neutral-400 hover:text-white underline font-mono"
                    title="Copy MTN number"
                  >
                    Copy
                  </button>
                </div>
                <p className="text-[10px] text-neutral-400 mt-0.5">
                  USSD *165# instant direct push
                </p>
              </div>

              {/* Destination 2: Airtel Money (0705715833) */}
              <div
                onClick={() => handleChannelSelect('AIRTEL_MONEY')}
                className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
                  selectedChannel === 'AIRTEL_MONEY'
                    ? 'bg-red-500/10 border-red-400 text-white shadow-xs'
                    : 'bg-neutral-950 border-neutral-800 hover:border-neutral-700 text-neutral-300'
                }`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <div className="w-7 h-7 rounded-lg bg-red-600 text-white font-bold text-xs flex items-center justify-center">
                    AIR
                  </div>
                  {selectedChannel === 'AIRTEL_MONEY' && (
                    <span className="text-[9px] font-mono text-red-400 font-bold">
                      SELECTED
                    </span>
                  )}
                </div>
                <h3 className="text-xs font-bold text-white">Airtel Money SIM</h3>
                <div className="flex items-center justify-between mt-1">
                  <p className="text-sm font-mono font-bold text-amber-400 tracking-wider">
                    0705715833
                  </p>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      copyNumber('0705715833', 'Airtel Number 0705715833');
                    }}
                    className="text-[10px] text-neutral-400 hover:text-white underline font-mono"
                    title="Copy Airtel number"
                  >
                    Copy
                  </button>
                </div>
                <p className="text-[10px] text-neutral-400 mt-0.5">
                  USSD *185# authorized carrier rail
                </p>
              </div>

              {/* Destination 3: Mastercard (5316922691876539) */}
              <div
                onClick={() => handleChannelSelect('MASTERCARD')}
                className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
                  selectedChannel === 'MASTERCARD'
                    ? 'bg-purple-500/10 border-purple-400 text-white shadow-xs'
                    : 'bg-neutral-950 border-neutral-800 hover:border-neutral-700 text-neutral-300'
                }`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <div className="w-7 h-7 rounded-lg bg-purple-600 text-white font-bold text-xs flex items-center justify-center">
                    MC
                  </div>
                  {selectedChannel === 'MASTERCARD' && (
                    <span className="text-[9px] font-mono text-purple-400 font-bold">
                      SELECTED
                    </span>
                  )}
                </div>
                <h3 className="text-xs font-bold text-white">Virtual Mastercard</h3>
                <div className="flex items-center justify-between mt-1">
                  <p className="text-xs font-mono font-bold text-amber-400 tracking-wider truncate">
                    5316922691876539
                  </p>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      copyNumber('5316922691876539', 'Mastercard 5316922691876539');
                    }}
                    className="text-[10px] text-neutral-400 hover:text-white underline font-mono shrink-0 ml-1"
                    title="Copy Mastercard number"
                  >
                    Copy
                  </button>
                </div>
                <p className="text-[10px] text-neutral-400 mt-0.5">
                  Global 3D-Secure clearing
                </p>
              </div>
            </div>

            {/* Recipient Account Details Confirm */}
            <div className="space-y-2 pt-2">
              <div className="flex items-center justify-between text-xs">
                <label className="font-medium text-neutral-300">
                  Confirmed Destination Account & Routing
                </label>
                <span className="text-[11px] font-mono text-amber-400 font-semibold">
                  Routes to Virtual Account Pool
                </span>
              </div>
              <div className="p-3 bg-neutral-950 border border-neutral-800 rounded-lg flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <span className="font-mono text-sm font-bold text-amber-400 tracking-wider">
                    {selectedChannel === 'MASTERCARD'
                      ? '5316922691876539 (Mastercard)'
                      : selectedChannel === 'MTN_MOMO'
                      ? '0780432933 (MTN MoMo Number)'
                      : '0705715833 (Airtel Money Number)'}
                  </span>
                  <div className="text-[11px] text-neutral-400 mt-0.5">
                    Settles directly to Creator Virtual Account Float (10% Weekly ROI)
                  </div>
                </div>
                <span className="text-[11px] font-mono text-emerald-400 shrink-0">
                  Verified Authorized Route
                </span>
              </div>
            </div>

            {/* Interactive USSD simulation progress */}
            {isPushingUssd && (
              <div className="p-4 rounded-xl bg-neutral-950 border border-amber-500/40 text-neutral-200 text-xs space-y-2 animate-pulse">
                <div className="flex items-center gap-2 text-amber-400 font-semibold">
                  <Smartphone className="w-4 h-4 animate-bounce" />
                  <span>Carrier Network Processing</span>
                </div>
                <p className="font-mono text-neutral-300">{ussdStep}</p>
                <div className="w-full bg-neutral-800 rounded-full h-1.5 overflow-hidden">
                  <div className="bg-amber-400 h-1.5 rounded-full w-2/3 animate-pulse" />
                </div>
              </div>
            )}

            {/* Deposit Submit CTA */}
            <div className="pt-2">
              <button
                onClick={handleInitiateDeposit}
                disabled={isPushingUssd || isBelowMinimum}
                className="w-full py-3.5 px-4 rounded-xl font-bold text-neutral-950 bg-amber-400 hover:bg-amber-300 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2 shadow-sm text-sm"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>
                  Authorize & Deposit {activeCurrencyMeta?.symbol}
                  {depositAmount?.toLocaleString()} ({formatUGX(convertedUGX)})
                </span>
              </button>
              <p className="text-center text-[11px] text-neutral-500 mt-2">
                Requires 4-Digit Security PIN or 2FA verification. Minimum deposit is $5.
              </p>
            </div>
          </div>
        </div>

        {/* Right Col: Weekly 10% Interest & Account Info Box */}
        <div className="space-y-6">
          {/* Weekly 10% Interest Calculator Widget */}
          <div className="p-5 rounded-xl bg-neutral-900 border border-neutral-800 space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-neutral-800">
              <span className="text-xs font-semibold text-white">
                10% Weekly Interest Projection
              </span>
              <Zap className="w-3.5 h-3.5 text-amber-400" />
            </div>

            <p className="text-xs text-neutral-400">
              Your deposit of {activeCurrencyMeta?.symbol}{depositAmount} ({formatUGX(convertedUGX)}) earns 10% interest each week:
            </p>

            <div className="space-y-2 text-xs">
              <div className="p-2.5 rounded-lg bg-neutral-950 border border-neutral-850 flex justify-between items-center">
                <span className="text-neutral-400">1 Week (+10%):</span>
                <span className="font-mono font-bold text-emerald-400">
                  +{formatUGX(Math.round(convertedUGX * 0.10))}
                </span>
              </div>
              <div className="p-2.5 rounded-lg bg-neutral-950 border border-neutral-850 flex justify-between items-center">
                <span className="text-neutral-400">2 Weeks (+20%):</span>
                <span className="font-mono font-bold text-emerald-400">
                  +{formatUGX(Math.round(convertedUGX * 0.20))}
                </span>
              </div>
              <div className="p-2.5 rounded-lg bg-neutral-950 border border-neutral-850 flex justify-between items-center">
                <span className="text-neutral-400">4 Weeks (+40%):</span>
                <span className="font-mono font-bold text-amber-400">
                  +{formatUGX(Math.round(convertedUGX * 0.40))}
                </span>
              </div>
              <div className="p-2.5 rounded-lg bg-neutral-950 border border-neutral-850 flex justify-between items-center">
                <span className="text-neutral-400">8 Weeks (+80%):</span>
                <span className="font-mono font-bold text-amber-300">
                  +{formatUGX(Math.round(convertedUGX * 0.80))}
                </span>
              </div>
            </div>
          </div>

          {/* Direct Destination Accounts Box */}
          <div className="p-5 rounded-xl bg-neutral-900 border border-neutral-800 space-y-3">
            <h3 className="text-xs font-semibold text-white">
              Designated Reception Channels
            </h3>
            <p className="text-[11px] text-neutral-400">
              All deposits are routed strictly to your configured accounts:
            </p>

            <div className="p-3 bg-neutral-950 rounded-lg border border-neutral-850 space-y-2 text-xs">
              <div className="flex justify-between items-center">
                <span className="text-neutral-400">Mastercard:</span>
                <span className="font-mono text-amber-400 font-bold">5316922691876539</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-neutral-400">MTN SIM:</span>
                <span className="font-mono text-amber-400 font-bold">0780432933</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-neutral-400">Airtel SIM:</span>
                <span className="font-mono text-amber-400 font-bold">0705715833</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-neutral-400">Min. Deposit:</span>
                <span className="font-mono text-emerald-400 font-bold">$5.00 USD</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-neutral-400">Weekly Interest:</span>
                <span className="font-mono text-emerald-400 font-bold">10% / week</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
