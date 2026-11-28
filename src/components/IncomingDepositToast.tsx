import React from 'react';
import { useApp } from '../context/AppContext';
import { formatUGX } from '../utils/formatters';
import { ArrowUpRight, CheckCircle2, Smartphone, CreditCard, X } from 'lucide-react';

export const IncomingDepositToast: React.FC = () => {
  const {
    incomingDepositNotification,
    dismissIncomingDepositNotification,
    setActiveTab,
  } = useApp();

  if (!incomingDepositNotification) return null;

  const { userName, amountUSD, amountUGX, channel } = incomingDepositNotification;

  const getChannelBadge = () => {
    switch (channel) {
      case 'MTN_MOMO':
        return {
          label: 'MTN MoMo (0780432933)',
          badgeClass: 'bg-amber-400/10 text-amber-400 border-amber-400/20',
          icon: <Smartphone className="w-3.5 h-3.5 text-amber-400" />,
        };
      case 'AIRTEL_MONEY':
        return {
          label: 'Airtel Money (0705715833)',
          badgeClass: 'bg-red-500/10 text-red-400 border-red-500/20',
          icon: <Smartphone className="w-3.5 h-3.5 text-red-400" />,
        };
      case 'MASTERCARD':
        return {
          label: 'Mastercard (5316922691876539)',
          badgeClass: 'bg-purple-500/10 text-purple-400 border-purple-500/20',
          icon: <CreditCard className="w-3.5 h-3.5 text-purple-400" />,
        };
      default:
        return {
          label: channel,
          badgeClass: 'bg-neutral-800 text-neutral-300 border-neutral-700',
          icon: <CreditCard className="w-3.5 h-3.5" />,
        };
    }
  };

  const channelInfo = getChannelBadge();

  return (
    <div className="fixed bottom-5 right-5 z-50 max-w-sm w-full p-4 rounded-2xl bg-neutral-900/98 border border-amber-500/50 shadow-2xl shadow-amber-500/10 backdrop-blur-xl animate-in slide-in-from-bottom-5 fade-in duration-200">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="relative flex h-2.5 w-2.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500" />
          </span>
          <span className="text-[11px] font-mono font-bold text-amber-400 uppercase tracking-wider">
            Deposit Received to Virtual Account
          </span>
        </div>
        <button
          onClick={dismissIncomingDepositNotification}
          className="text-neutral-400 hover:text-white p-1 rounded-lg transition-colors"
          title="Dismiss alert"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="mt-2.5">
        <div className="text-sm font-bold text-white">
          {userName} deposited <span className="text-amber-400 font-mono">${amountUSD.toFixed(2)}</span>
        </div>
        <div className="text-xs font-mono text-emerald-400 font-semibold mt-0.5">
          +{formatUGX(amountUGX)} credited to Virtual Account
        </div>
      </div>

      <div className="mt-2 flex items-center gap-1.5 text-[11px]">
        <span
          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded border font-mono font-semibold ${channelInfo.badgeClass}`}
        >
          {channelInfo.icon}
          {channelInfo.label}
        </span>
      </div>

      <div className="mt-3 pt-2.5 border-t border-neutral-800 flex items-center justify-between gap-2">
        <span className="text-[10px] text-neutral-400 font-mono">
          Target: 0780432933 (Personal)
        </span>
        <button
          onClick={() => {
            dismissIncomingDepositNotification();
            setActiveTab('virtual_account');
          }}
          className="px-2.5 py-1 rounded-lg bg-amber-400 hover:bg-amber-300 text-neutral-950 font-bold text-[11px] transition-colors flex items-center gap-1 shadow-xs"
        >
          <span>View Treasury</span>
          <ArrowUpRight className="w-3 h-3 stroke-[2.5]" />
        </button>
      </div>
    </div>
  );
};
