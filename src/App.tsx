/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Header } from './components/Header';
import { OverviewView } from './components/OverviewView';
import { SalesTrackerView } from './components/SalesTrackerView';
import { DepositExchangeView } from './components/DepositExchangeView';
import { InvestmentsView } from './components/InvestmentsView';
import { ProfitsPayoutView } from './components/ProfitsPayoutView';
import { SimCardsHubView } from './components/SimCardsHubView';
import { AiCryptoTradingView } from './components/AiCryptoTradingView';
import { CreatorVirtualAccountView } from './components/CreatorVirtualAccountView';
import { SecurityChallengeModal } from './components/SecurityChallengeModal';
import { LockScreen } from './components/LockScreen';
import { ReceiptModal } from './components/ReceiptModal';
import { MilestoneToast } from './components/MilestoneToast';
import { IncomingDepositToast } from './components/IncomingDepositToast';
import { ShieldCheck, Smartphone, CreditCard, Sparkles } from 'lucide-react';

const MainContent: React.FC = () => {
  const { activeTab, setActiveTab, startDepositFlow } = useApp();

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100 flex flex-col font-sans">
      {/* Top Bar Header */}
      <Header />

      {/* Mobile Navigation Strip */}
      <div className="lg:hidden flex items-center overflow-x-auto gap-2 px-4 py-2.5 bg-neutral-900 border-b border-neutral-800 text-xs no-scrollbar">
        {[
          { id: 'overview', label: 'Overview' },
          { id: 'investments', label: 'Investments' },
          { id: 'sales', label: 'Sales Tracker' },
          { id: 'deposit', label: 'Deposit' },
          { id: 'profits', label: 'Profits' },
          { id: 'trading', label: 'AI Crypto' },
          { id: 'virtual_account', label: 'Creator Treasury' },
          { id: 'cards', label: 'SIM & Cards' },
        ].map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => {
                if (tab.id === 'deposit') {
                  startDepositFlow();
                } else {
                  setActiveTab(tab.id);
                }
              }}
              className={`px-3 py-1.5 rounded-lg whitespace-nowrap font-medium transition-colors shrink-0 ${
                isActive
                  ? 'bg-amber-400 text-neutral-950 font-bold'
                  : 'bg-neutral-800 text-neutral-300 hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Main Content Viewport */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8">
        {activeTab === 'overview' && <OverviewView />}
        {activeTab === 'investments' && <InvestmentsView />}
        {activeTab === 'sales' && <SalesTrackerView />}
        {activeTab === 'deposit' && <DepositExchangeView />}
        {activeTab === 'profits' && <ProfitsPayoutView />}
        {activeTab === 'trading' && <AiCryptoTradingView />}
        {activeTab === 'virtual_account' && <CreatorVirtualAccountView />}
        {activeTab === 'cards' && <SimCardsHubView />}
      </main>

      {/* Quiet, Human Editorial Footer */}
      <footer className="border-t border-neutral-900 py-6 px-6 text-xs text-neutral-400">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="font-bold text-neutral-300">KDX CASH</span>
            <span aria-hidden="true">·</span>
            <span>Investment & Commercial Sales Settlement Platform</span>
          </div>

          <div className="flex items-center gap-4 text-[11px] text-neutral-400 font-mono">
            <span className="flex items-center gap-1">
              <Smartphone className="w-3 h-3 text-amber-400" />
              MTN & Airtel SIM Rails
            </span>
            <span aria-hidden="true">·</span>
            <span className="flex items-center gap-1">
              <CreditCard className="w-3 h-3 text-amber-400" />
              Mastercard Clearing
            </span>
            <span aria-hidden="true">·</span>
            <span className="flex items-center gap-1">
              <ShieldCheck className="w-3 h-3 text-emerald-400" />
              Biometric / PIN Authenticated
            </span>
          </div>
        </div>
      </footer>

      {/* Global Interactive Security & Receipt Modals */}
      <SecurityChallengeModal />
      <LockScreen />
      <ReceiptModal />
      <MilestoneToast />
      <IncomingDepositToast />
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <MainContent />
    </AppProvider>
  );
}
