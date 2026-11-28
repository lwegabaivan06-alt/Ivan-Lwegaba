import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { SUPPORTED_CURRENCIES } from '../data/mockData';
import { CurrencyCode } from '../types';
import { formatCurrency, formatUGX } from '../utils/formatters';
import {
  Lock,
  Bell,
  ChevronDown,
  Wallet,
  TrendingUp,
  Coins,
  ArrowDownLeft,
  ArrowUpRight,
  Sparkles,
  Smartphone,
  Check,
} from 'lucide-react';

export const Header: React.FC = () => {
  const {
    activeTab,
    setActiveTab,
    displayCurrency,
    setDisplayCurrency,
    lockTerminal,
    userProfile,
    unreadMilestonesCount,
    totalLiquidCashUGX,
    totalInvestedPrincipalUGX,
    totalAccruedProfitUGX,
    totalCryptoValueUSD,
    totalCryptoValueUGX,
    totalNetWorthUGX,
    startDepositFlow,
  } = useApp();

  const [isBalanceExpanded, setIsBalanceExpanded] = useState<boolean>(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const activeCurrencyMeta =
    SUPPORTED_CURRENCIES.find((c) => c.code === displayCurrency) || SUPPORTED_CURRENCIES[0];

  const navItems = [
    { id: 'overview', label: 'Overview' },
    { id: 'investments', label: 'Investments' },
    { id: 'sales', label: 'Sales Tracker' },
    { id: 'deposit', label: 'Deposit' },
    { id: 'profits', label: 'Profits & Payouts' },
    { id: 'trading', label: 'AI Crypto Trading' },
    { id: 'virtual_account', label: 'Creator Treasury' },
    { id: 'cards', label: 'SIM & Cards' },
  ];

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsBalanceExpanded(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header className="sticky top-0 z-40 flex items-center justify-between gap-6 px-6 py-3 bg-neutral-900/95 backdrop-blur-md border-b border-neutral-800">
      {/* Zone 1: Brand title, one line */}
      <div className="flex items-center gap-3 shrink-0">
        <button
          onClick={() => setActiveTab('overview')}
          className="flex items-center gap-2.5 text-left group focus:outline-none"
        >
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center text-neutral-950 font-black text-sm tracking-tighter shadow-sm group-hover:scale-105 transition-transform">
            KDX
          </div>
          <div className="flex flex-col">
            <span className="text-base font-extrabold tracking-tight text-white whitespace-nowrap">
              KDX CASH
            </span>
          </div>
        </button>
      </div>

      {/* Zone 2: Navigation links */}
      <nav className="hidden lg:flex items-center gap-5 text-sm font-medium">
        {navItems.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => {
                if (item.id === 'deposit') {
                  startDepositFlow();
                } else {
                  setActiveTab(item.id);
                }
              }}
              className={`whitespace-nowrap shrink-0 transition-colors py-1 relative ${
                isActive
                  ? 'text-amber-400 font-semibold border-b-2 border-amber-400'
                  : 'text-neutral-400 hover:text-white'
              }`}
            >
              <span className="flex items-center gap-1.5">
                {item.label}
                {item.id === 'trading' && (
                  <span className="px-1.5 py-0.2 rounded bg-emerald-500/20 text-emerald-400 text-[10px] font-mono font-bold animate-pulse">
                    LIVE
                  </span>
                )}
                {item.id === 'virtual_account' && (
                  <span className="px-1.5 py-0.2 rounded bg-amber-400/20 text-amber-300 text-[10px] font-mono font-bold">
                    CREATOR
                  </span>
                )}
              </span>
            </button>
          );
        })}
      </nav>

      {/* Zone 3: Primary action / Controls (Expandable Currency & Balance Hub + Alerts + Lock + Profile) */}
      <div className="flex items-center gap-2.5 shrink-0">
        {/* Expandable Currency & Remaining Balance Hub */}
        <div className="relative" ref={dropdownRef}>
          <button
            onClick={() => setIsBalanceExpanded(!isBalanceExpanded)}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs font-mono font-semibold transition-all ${
              isBalanceExpanded
                ? 'bg-neutral-800 border-amber-400/80 text-white shadow-md shadow-amber-400/10'
                : 'bg-neutral-850 hover:bg-neutral-800 border-neutral-700 text-neutral-200'
            }`}
            title="Click to expand remaining balance & select currency"
          >
            <span className="text-sm">{activeCurrencyMeta.flag}</span>
            <span className="font-bold text-amber-400">
              {formatCurrency(totalLiquidCashUGX, displayCurrency)}
            </span>
            <span className="text-[10px] text-neutral-400 font-medium hidden sm:inline">
              ({activeCurrencyMeta.code})
            </span>
            <ChevronDown
              className={`w-3.5 h-3.5 text-neutral-400 transition-transform duration-200 ${
                isBalanceExpanded ? 'rotate-180 text-amber-400' : ''
              }`}
            />
          </button>

          {/* Expanded Balance & Currency Dropdown Panel */}
          {isBalanceExpanded && (
            <div className="absolute right-0 mt-2 w-80 sm:w-96 p-4 bg-neutral-900/98 backdrop-blur-xl border border-neutral-750 rounded-2xl shadow-2xl z-50 space-y-4 animate-in fade-in zoom-in-95 duration-150">
              {/* Header: Total Net Worth */}
              <div className="p-3.5 rounded-xl bg-neutral-950 border border-neutral-800/90">
                <div className="text-[11px] font-mono uppercase tracking-wider text-neutral-400 flex items-center justify-between">
                  <span>Total Net Worth (All Rails)</span>
                  <span className="text-amber-400 font-semibold">{activeCurrencyMeta.code}</span>
                </div>
                <div className="text-2xl font-extrabold font-mono text-white tabular-nums mt-1">
                  {formatCurrency(totalNetWorthUGX, displayCurrency)}
                </div>
                <div className="text-[11px] font-mono text-neutral-400 mt-0.5">
                  Native Clearing: {formatUGX(totalNetWorthUGX)}
                </div>
              </div>

              {/* Sub-balances breakdown */}
              <div className="space-y-2 text-xs">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-neutral-400 block px-1">
                  Remaining Balances Breakdown
                </span>

                {/* 1. Liquid SIM float */}
                <div className="p-2.5 rounded-lg bg-neutral-950/70 border border-neutral-800 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Wallet className="w-4 h-4 text-emerald-400" />
                    <div>
                      <div className="font-semibold text-white">Liquid Cash (SIM Float)</div>
                      <div className="text-[10px] text-neutral-400 font-mono">MTN & Airtel Float</div>
                    </div>
                  </div>
                  <div className="text-right font-mono">
                    <div className="font-bold text-emerald-400">
                      {formatCurrency(totalLiquidCashUGX, displayCurrency)}
                    </div>
                    <div className="text-[10px] text-neutral-400">{formatUGX(totalLiquidCashUGX)}</div>
                  </div>
                </div>

                {/* 2. Active Investments */}
                <div className="p-2.5 rounded-lg bg-neutral-950/70 border border-neutral-800 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <TrendingUp className="w-4 h-4 text-amber-400" />
                    <div>
                      <div className="font-semibold text-white">Active Invested Principal</div>
                      <div className="text-[10px] text-neutral-400 font-mono">10% Weekly Cycles</div>
                    </div>
                  </div>
                  <div className="text-right font-mono">
                    <div className="font-bold text-amber-400">
                      {formatCurrency(totalInvestedPrincipalUGX, displayCurrency)}
                    </div>
                    <div className="text-[10px] text-neutral-400">{formatUGX(totalInvestedPrincipalUGX)}</div>
                  </div>
                </div>

                {/* 3. Accrued 10% Profit */}
                <div className="p-2.5 rounded-lg bg-neutral-950/70 border border-neutral-800 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <ArrowUpRight className="w-4 h-4 text-cyan-400" />
                    <div>
                      <div className="font-semibold text-white">Accrued 10% Profit</div>
                      <div className="text-[10px] text-neutral-400 font-mono">Ready to Withdraw</div>
                    </div>
                  </div>
                  <div className="text-right font-mono">
                    <div className="font-bold text-cyan-400">
                      {formatCurrency(totalAccruedProfitUGX, displayCurrency)}
                    </div>
                    <div className="text-[10px] text-neutral-400">{formatUGX(totalAccruedProfitUGX)}</div>
                  </div>
                </div>

                {/* 4. AI Crypto Portfolio */}
                <div className="p-2.5 rounded-lg bg-neutral-950/70 border border-neutral-800 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Coins className="w-4 h-4 text-purple-400" />
                    <div>
                      <div className="font-semibold text-white">AI Crypto Vault</div>
                      <div className="text-[10px] text-neutral-400 font-mono">BTC, ETH, SOL, BNB</div>
                    </div>
                  </div>
                  <div className="text-right font-mono">
                    <div className="font-bold text-purple-400">
                      {formatCurrency(totalCryptoValueUGX, displayCurrency)}
                    </div>
                    <div className="text-[10px] text-neutral-400">${totalCryptoValueUSD.toFixed(2)} USD</div>
                  </div>
                </div>
              </div>

              {/* Currency Selector Grid */}
              <div className="space-y-1.5 pt-1 border-t border-neutral-800">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-neutral-400 block px-1">
                  Switch Display Currency
                </span>
                <div className="grid grid-cols-4 gap-1.5 max-h-36 overflow-y-auto pr-1 no-scrollbar">
                  {SUPPORTED_CURRENCIES.map((curr) => {
                    const isSelected = displayCurrency === curr.code;
                    return (
                      <button
                        key={curr.code}
                        onClick={() => {
                          setDisplayCurrency(curr.code);
                          setIsBalanceExpanded(false);
                        }}
                        className={`p-1.5 rounded-lg text-left text-xs font-mono transition-colors flex items-center justify-between ${
                          isSelected
                            ? 'bg-amber-400 text-neutral-950 font-bold'
                            : 'bg-neutral-950 hover:bg-neutral-800 text-neutral-300'
                        }`}
                      >
                        <span className="flex items-center gap-1 truncate">
                          <span>{curr.flag}</span>
                          <span className="text-[11px]">{curr.code}</span>
                        </span>
                        {isSelected && <Check className="w-3 h-3 shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Quick Actions Shortcuts */}
              <div className="pt-2 border-t border-neutral-800 grid grid-cols-3 gap-2 text-xs">
                <button
                  onClick={() => {
                    setIsBalanceExpanded(false);
                    startDepositFlow();
                  }}
                  className="p-2 rounded-lg bg-neutral-950 hover:bg-neutral-800 border border-neutral-800 text-center font-medium text-amber-400 transition-colors"
                >
                  <ArrowDownLeft className="w-3.5 h-3.5 mx-auto mb-0.5" />
                  <span>Deposit $5+</span>
                </button>
                <button
                  onClick={() => {
                    setActiveTab('trading');
                    setIsBalanceExpanded(false);
                  }}
                  className="p-2 rounded-lg bg-neutral-950 hover:bg-neutral-800 border border-neutral-800 text-center font-medium text-emerald-400 transition-colors"
                >
                  <Coins className="w-3.5 h-3.5 mx-auto mb-0.5" />
                  <span>AI Trading</span>
                </button>
                <button
                  onClick={() => {
                    setActiveTab('profits');
                    setIsBalanceExpanded(false);
                  }}
                  className="p-2 rounded-lg bg-neutral-950 hover:bg-neutral-800 border border-neutral-800 text-center font-medium text-cyan-400 transition-colors"
                >
                  <ArrowUpRight className="w-3.5 h-3.5 mx-auto mb-0.5" />
                  <span>Cash Out</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* 1-Tap Deposit Button with Direct PIN Transition */}
        <button
          onClick={startDepositFlow}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-neutral-950 bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 rounded-lg shadow-sm shadow-amber-500/10 transition-all active:scale-95"
          title="Verify PIN & Deposit Funds"
        >
          <ArrowDownLeft className="w-3.5 h-3.5 stroke-[2.5]" />
          <span className="hidden sm:inline">Deposit</span>
        </button>

        {/* Milestone Alerts Button */}
        <button
          onClick={() => setActiveTab('overview')}
          className="relative p-1.5 text-neutral-400 hover:text-white bg-neutral-800 hover:bg-neutral-750 border border-neutral-700 rounded-md transition-colors"
          title="View Milestone Alerts"
        >
          <Bell className="w-3.5 h-3.5" />
          {unreadMilestonesCount > 0 && (
            <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-amber-400 text-neutral-950 font-bold font-mono text-[9px] flex items-center justify-center">
              {unreadMilestonesCount}
            </span>
          )}
        </button>

        {/* Lock Terminal CTA */}
        <button
          onClick={lockTerminal}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-neutral-300 hover:text-white bg-neutral-800 hover:bg-neutral-700 border border-neutral-700 rounded-md transition-colors whitespace-nowrap shrink-0"
          title="Lock secure terminal with PIN"
        >
          <Lock className="w-3.5 h-3.5 text-amber-400" />
          <span className="hidden sm:inline">Lock</span>
        </button>

        {/* User Avatar with Secure Badge */}
        <button
          onClick={() => setActiveTab('cards')}
          className="flex items-center gap-2 pl-1 pr-1 py-1 rounded-md hover:bg-neutral-800 transition-colors focus:outline-none"
          title="User security & SIM cards"
        >
          <img
            src={userProfile.avatarUrl}
            alt={userProfile.name}
            referrerPolicy="no-referrer"
            className="w-7 h-7 rounded-full object-cover ring-1 ring-amber-500/40"
          />
          <div className="hidden sm:flex flex-col text-left">
            <span className="text-xs font-medium text-neutral-200 whitespace-nowrap max-w-[80px] truncate">
              {userProfile.name.split(' ')[0]}
            </span>
          </div>
        </button>
      </div>
    </header>
  );
};
