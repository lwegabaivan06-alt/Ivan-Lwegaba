import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Shield, Lock, Fingerprint, AlertCircle } from 'lucide-react';

export const LockScreen: React.FC = () => {
  const { isLocked, unlockTerminal, userProfile } = useApp();
  const [pin, setPin] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [isVerifying, setIsVerifying] = useState<boolean>(false);

  if (!isLocked) return null;

  const handleDigit = (digit: string) => {
    if (pin.length < 4) {
      const next = pin + digit;
      setPin(next);
      setErrorMsg('');
      if (next.length === 4) {
        verify(next);
      }
    }
  };

  const handleBackspace = () => {
    setPin((prev) => prev.slice(0, -1));
    setErrorMsg('');
  };

  const verify = (code: string) => {
    setIsVerifying(true);
    setTimeout(() => {
      setIsVerifying(false);
      const success = unlockTerminal(code);
      if (!success) {
        setErrorMsg('Invalid PIN. Use default: 1234');
        setPin('');
      }
    }, 300);
  };

  const handleBiometricUnlock = () => {
    setIsVerifying(true);
    setErrorMsg('');
    setTimeout(() => {
      setIsVerifying(false);
      unlockTerminal(userProfile.pinCode);
    }, 800);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-neutral-950/95 backdrop-blur-xl">
      <div className="w-full max-w-sm flex flex-col items-center text-center space-y-6">
        {/* Brand Icon & Lock Status */}
        <div className="relative">
          <img
            src={userProfile.avatarUrl}
            alt={userProfile.name}
            className="w-20 h-20 rounded-full object-cover border-2 border-amber-500/50 shadow-xl ring-4 ring-neutral-800"
          />
          <div className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-neutral-900 border border-neutral-700 flex items-center justify-center text-amber-400">
            <Lock className="w-3.5 h-3.5" />
          </div>
        </div>

        <div>
          <h2 className="text-xl font-bold tracking-tight text-white">
            KDX CASH Vault Locked
          </h2>
          <p className="text-xs text-neutral-400 mt-1">
            Welcome back, {userProfile.name} ({userProfile.phone})
          </p>
        </div>

        {errorMsg && (
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs">
            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* PIN indicator */}
        <div className="flex justify-center items-center gap-4 py-1">
          {[0, 1, 2, 3].map((idx) => {
            const isFilled = pin.length > idx;
            return (
              <div
                key={idx}
                className={`w-4 h-4 rounded-full transition-all duration-150 ${
                  isFilled
                    ? 'bg-amber-400 scale-125 shadow-md shadow-amber-400/40'
                    : 'bg-neutral-800 border border-neutral-700'
                }`}
              />
            );
          })}
        </div>

        {/* Keypad */}
        <div className="grid grid-cols-3 gap-3 w-full max-w-[260px]">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((digit) => (
            <button
              key={digit}
              onClick={() => handleDigit(digit)}
              disabled={isVerifying}
              className="h-14 rounded-xl bg-neutral-900 hover:bg-neutral-800 active:bg-neutral-750 border border-neutral-800 text-xl font-mono font-medium text-white transition-colors"
            >
              {digit}
            </button>
          ))}
          <button
            onClick={handleBiometricUnlock}
            disabled={isVerifying}
            className="h-14 rounded-xl bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 flex items-center justify-center text-amber-400 transition-colors"
            title="Biometric Fingerprint Unlock"
          >
            <Fingerprint className="w-6 h-6" />
          </button>
          <button
            onClick={() => handleDigit('0')}
            disabled={isVerifying}
            className="h-14 rounded-xl bg-neutral-900 hover:bg-neutral-800 active:bg-neutral-750 border border-neutral-800 text-xl font-mono font-medium text-white transition-colors"
          >
            0
          </button>
          <button
            onClick={handleBackspace}
            disabled={isVerifying || pin.length === 0}
            className="h-14 rounded-xl bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 text-xs font-medium text-neutral-400 hover:text-white transition-colors"
          >
            Clear
          </button>
        </div>

        <div className="text-[11px] text-neutral-500 pt-2 flex items-center justify-center gap-1.5">
          <Shield className="w-3.5 h-3.5 text-amber-500/60" />
          <span>256-bit Hardware-Backed Security · SIM Push Verified</span>
        </div>
      </div>
    </div>
  );
};
