import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { formatUGX, formatCurrency } from '../utils/formatters';
import {
  CreditCard,
  Smartphone,
  Shield,
  Eye,
  EyeOff,
  RotateCw,
  Lock,
  Unlock,
  KeyRound,
  CheckCircle2,
  AlertCircle,
  Copy,
} from 'lucide-react';

export const SimCardsHubView: React.FC = () => {
  const {
    simCards,
    displayCurrency,
    toggleCardFrozen,
    userProfile,
    updatePin,
    toggleTwoFactor,
    toggleBiometric,
    requestSecureAuth,
  } = useApp();

  const [activeCardIndex, setActiveCardIndex] = useState<number>(0);
  const [isFlipped, setIsFlipped] = useState<boolean>(false);
  const [showFullDetails, setShowFullDetails] = useState<boolean>(false);
  const [copiedText, setCopiedText] = useState<string | null>(null);

  // Security settings state
  const [currentPinInput, setCurrentPinInput] = useState<string>('');
  const [newPinInput, setNewPinInput] = useState<string>('');
  const [pinChangeMsg, setPinChangeMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Active SIM & Mastercard
  const currentSim = simCards[activeCardIndex] || simCards[0];
  const card = currentSim.mastercard;

  const handleFlipCard = () => {
    setIsFlipped(!isFlipped);
  };

  const handleToggleShowDetails = () => {
    if (!showFullDetails) {
      // Require security check to show raw card numbers
      requestSecureAuth('Reveal Full Mastercard Numbers & Security CVV', () => {
        setShowFullDetails(true);
      });
    } else {
      setShowFullDetails(false);
    }
  };

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopiedText(label);
    setTimeout(() => setCopiedText(null), 2000);
  };

  const handleSaveNewPin = (e: React.FormEvent) => {
    e.preventDefault();
    if (currentPinInput !== userProfile.pinCode) {
      setPinChangeMsg({ type: 'error', text: 'Current PIN is incorrect.' });
      return;
    }
    if (newPinInput.length !== 4 || !/^\d{4}$/.test(newPinInput)) {
      setPinChangeMsg({ type: 'error', text: 'New PIN must be exactly 4 digits.' });
      return;
    }

    updatePin(newPinInput);
    setPinChangeMsg({ type: 'success', text: 'Security PIN updated successfully!' });
    setCurrentPinInput('');
    setNewPinInput('');
    setTimeout(() => setPinChangeMsg(null), 4000);
  };

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="pb-3 border-b border-neutral-800">
        <h1 className="text-xl font-bold tracking-tight text-white">
          SIM Cards & Mastercard Hub
        </h1>
        <p className="text-xs text-neutral-400 mt-0.5">
          Manage your MTN & Airtel telecom SIM cards and linked virtual Mastercards with biometric access control
        </p>
      </div>

      {copiedText && (
        <div className="p-2.5 bg-neutral-800 border border-neutral-700 rounded-lg text-amber-400 text-xs flex items-center justify-between">
          <span>Copied {copiedText} to clipboard!</span>
        </div>
      )}

      {/* Grid: Mastercard 3D Interactive Display & SIM Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        {/* Left Col: Interactive Mastercard */}
        <div className="p-6 rounded-2xl bg-neutral-900 border border-neutral-800 space-y-5">
          <div className="flex items-center justify-between pb-3 border-b border-neutral-800">
            <div>
              <span className="text-[10px] font-mono text-amber-400 uppercase tracking-widest font-semibold">
                Universal Payment Rail
              </span>
              <h2 className="text-sm font-bold text-white">
                Mastercard SIM Card ({currentSim.carrier} Linked)
              </h2>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={handleFlipCard}
                className="p-1.5 rounded-lg bg-neutral-800 hover:bg-neutral-750 text-neutral-300 hover:text-white transition-colors"
                title="Flip card to back"
              >
                <RotateCw className="w-4 h-4" />
              </button>
              <button
                onClick={handleToggleShowDetails}
                className="p-1.5 rounded-lg bg-neutral-800 hover:bg-neutral-750 text-neutral-300 hover:text-white transition-colors"
                title={showFullDetails ? 'Hide Details' : 'Show Full Card Numbers'}
              >
                {showFullDetails ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4 text-amber-400" />}
              </button>
            </div>
          </div>

          {/* Physical / Realistic Mastercard Visual Card */}
          <div className="relative w-full aspect-[1.586/1] rounded-2xl overflow-hidden shadow-2xl p-6 text-white border border-neutral-700/60 select-none group transition-transform duration-300">
            {/* Background Image / Texture */}
            <img
              src="/src/assets/images/kdx_cash_card_bg_1792897008961.jpg"
              alt="Mastercard background"
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover brightness-90 group-hover:scale-105 transition-transform duration-500"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-black/20" />

            {/* Front of Card */}
            {!isFlipped ? (
              <div className="relative z-10 h-full flex flex-col justify-between">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-extrabold tracking-wider font-mono text-amber-400">
                      KDX CASH
                    </span>
                    <span className="text-[10px] text-neutral-400 font-mono">
                      · {currentSim.carrier} SIM
                    </span>
                  </div>

                  {/* Mastercard interlocking circles */}
                  <div className="flex items-center -space-x-2">
                    <div className="w-6 h-6 rounded-full bg-rose-600/90" />
                    <div className="w-6 h-6 rounded-full bg-amber-500/90" />
                  </div>
                </div>

                {/* EMV Microchip & Contactless symbol */}
                <div className="flex items-center gap-3">
                  <div className="w-9 h-7 rounded bg-gradient-to-br from-amber-200 via-amber-400 to-amber-600 border border-amber-300/40 shadow-inner" />
                  <svg className="w-4 h-4 text-neutral-300 opacity-80" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8.5 14.5A2.5 2.5 0 0011 12a2.5 2.5 0 00-2.5-2.5m5 7a6 6 0 000-9m5 11a10 10 0 000-13" />
                  </svg>
                </div>

                {/* Card Number */}
                <div className="font-mono text-lg sm:text-xl font-bold tracking-widest text-neutral-100 drop-shadow">
                  {showFullDetails
                    ? card?.cardNumber || '5316922691876539'
                    : card?.maskedNumber || '5316 •••• •••• 6539'}
                </div>

                {/* Cardholder & Expiry */}
                <div className="flex items-end justify-between text-xs">
                  <div>
                    <div className="text-[9px] uppercase tracking-wider text-neutral-400">
                      Card Holder
                    </div>
                    <div className="font-semibold tracking-wide uppercase font-sans text-neutral-100">
                      {card?.cardHolder || userProfile.name}
                    </div>
                  </div>

                  <div className="text-right">
                    <div className="text-[9px] uppercase tracking-wider text-neutral-400">
                      Expires
                    </div>
                    <div className="font-mono font-bold text-neutral-100">
                      {card?.expiry || '10/29'}
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              /* Back of Card */
              <div className="relative z-10 h-full flex flex-col justify-between">
                {/* Magnetic Strip */}
                <div className="w-full h-8 bg-neutral-950 -mx-6 mt-2" />

                {/* Signature & CVV Strip */}
                <div className="bg-neutral-800/80 p-2 rounded flex items-center justify-between">
                  <div className="text-[10px] font-mono text-neutral-400 italic">
                    Authorized Signature
                  </div>
                  <div className="bg-white text-neutral-950 font-mono font-bold px-2 py-0.5 rounded text-xs">
                    CVV: {showFullDetails ? card?.cvv : '•••'}
                  </div>
                </div>

                <div className="text-[10px] text-neutral-400 space-y-1">
                  <p>Linked to SIM: {currentSim.simNumber}</p>
                  <p>Support USSD: {currentSim.ussdCode} · 3D-Secure Protected</p>
                </div>
              </div>
            )}
          </div>

          {/* Quick Card Controls */}
          <div className="grid grid-cols-2 gap-3 pt-2">
            <button
              onClick={() => toggleCardFrozen(currentSim.id)}
              className={`py-2 px-3 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors ${
                card?.status === 'frozen'
                  ? 'bg-rose-500/10 border-rose-500 text-rose-400'
                  : 'bg-neutral-800 hover:bg-neutral-750 border-neutral-700 text-white'
              }`}
            >
              {card?.status === 'frozen' ? (
                <>
                  <Unlock className="w-3.5 h-3.5" />
                  <span>Unfreeze Mastercard</span>
                </>
              ) : (
                <>
                  <Lock className="w-3.5 h-3.5" />
                  <span>Freeze Mastercard</span>
                </>
              )}
            </button>

            <button
              onClick={() =>
                copyToClipboard(
                  card?.cardNumber || '5316922691876539',
                  'Mastercard Number'
                )
              }
              className="py-2 px-3 rounded-xl bg-neutral-800 hover:bg-neutral-750 border border-neutral-700 text-white text-xs font-medium flex items-center justify-center gap-1.5 transition-colors"
            >
              <Copy className="w-3.5 h-3.5 text-amber-400" />
              <span>Copy Card Info</span>
            </button>
          </div>
        </div>

        {/* Right Col: SIM Cards Management & Security Settings */}
        <div className="space-y-6">
          {/* Linked SIM Accounts */}
          <div className="p-5 rounded-xl bg-neutral-900 border border-neutral-800 space-y-4">
            <h2 className="text-sm font-semibold text-white">
              Linked Mobile Money SIM Cards
            </h2>

            <div className="space-y-3">
              {simCards.map((sim, idx) => (
                <div
                  key={sim.id}
                  onClick={() => setActiveCardIndex(idx)}
                  className={`p-4 rounded-xl border cursor-pointer transition-all ${
                    activeCardIndex === idx
                      ? 'bg-neutral-850 border-amber-400/80 shadow-xs'
                      : 'bg-neutral-950 border-neutral-800 hover:border-neutral-750'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <div
                        className={`w-6 h-6 rounded text-xs font-bold flex items-center justify-center ${
                          sim.carrier === 'MTN'
                            ? 'bg-amber-400 text-neutral-950'
                            : 'bg-rose-600 text-white'
                        }`}
                      >
                        {sim.carrier === 'MTN' ? 'M' : 'A'}
                      </div>
                      <span className="text-xs font-bold text-white">
                        {sim.carrier} Mobile Money SIM
                      </span>
                    </div>

                    <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded">
                      Active Rail
                    </span>
                  </div>

                  <div className="flex justify-between items-center text-xs">
                    <div>
                      <div className="font-mono text-neutral-200">{sim.simNumber}</div>
                      <div className="text-[10px] text-neutral-400">USSD Gateway: {sim.ussdCode}</div>
                    </div>
                    <div className="text-right">
                      <div className="font-mono font-bold text-white tabular-nums">
                        {formatCurrency(sim.balanceUGX, displayCurrency)}
                      </div>
                      <div className="text-[10px] font-mono text-neutral-400">
                        {formatUGX(sim.balanceUGX)}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Security & Authentication Configuration */}
          <div className="p-5 rounded-xl bg-neutral-900 border border-neutral-800 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-neutral-800">
              <h2 className="text-sm font-semibold text-white">
                Terminal Security & Authentication
              </h2>
              <Shield className="w-4 h-4 text-emerald-400" />
            </div>

            {pinChangeMsg && (
              <div
                className={`p-2.5 rounded-lg text-xs flex items-center gap-2 ${
                  pinChangeMsg.type === 'success'
                    ? 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-400'
                    : 'bg-rose-500/10 border border-rose-500/30 text-rose-400'
                }`}
              >
                {pinChangeMsg.type === 'success' ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                ) : (
                  <AlertCircle className="w-4 h-4 shrink-0" />
                )}
                <span>{pinChangeMsg.text}</span>
              </div>
            )}

            {/* Toggle 2FA and Biometric */}
            <div className="space-y-3 text-xs">
              <div className="flex items-center justify-between p-3 rounded-lg bg-neutral-950 border border-neutral-800">
                <div>
                  <div className="font-medium text-white">
                    2-Factor Authentication (SIM OTP)
                  </div>
                  <div className="text-[11px] text-neutral-400">
                    Require SMS confirmation token for deposits & profit withdrawals
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={userProfile.twoFactorEnabled}
                  onChange={(e) => toggleTwoFactor(e.target.checked)}
                  className="w-4 h-4 accent-amber-400 cursor-pointer"
                />
              </div>

              <div className="flex items-center justify-between p-3 rounded-lg bg-neutral-950 border border-neutral-800">
                <div>
                  <div className="font-medium text-white">
                    Biometric Sensor Integration
                  </div>
                  <div className="text-[11px] text-neutral-400">
                    Allow Touch ID / Face recognition quick login
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={userProfile.biometricEnabled}
                  onChange={(e) => toggleBiometric(e.target.checked)}
                  className="w-4 h-4 accent-amber-400 cursor-pointer"
                />
              </div>
            </div>

            {/* Change PIN Form */}
            <form onSubmit={handleSaveNewPin} className="pt-2 space-y-3">
              <div className="text-xs font-semibold text-neutral-300">
                Change 4-Digit Security PIN
              </div>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="password"
                  maxLength={4}
                  placeholder="Current PIN (1234)"
                  value={currentPinInput}
                  onChange={(e) => setCurrentPinInput(e.target.value)}
                  className="w-full px-3 py-2 bg-neutral-950 border border-neutral-800 rounded-lg text-xs font-mono text-white text-center focus:outline-none focus:border-amber-400"
                />
                <input
                  type="password"
                  maxLength={4}
                  placeholder="New 4-Digit PIN"
                  value={newPinInput}
                  onChange={(e) => setNewPinInput(e.target.value)}
                  className="w-full px-3 py-2 bg-neutral-950 border border-neutral-800 rounded-lg text-xs font-mono text-white text-center focus:outline-none focus:border-amber-400"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2 px-3 rounded-lg bg-neutral-800 hover:bg-neutral-750 text-neutral-200 text-xs font-semibold border border-neutral-700 transition-colors"
              >
                Update Security PIN
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};
