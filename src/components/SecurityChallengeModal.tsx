import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { ShieldCheck, Lock, Fingerprint, Smartphone, AlertCircle, CheckCircle2, X } from 'lucide-react';

export const SecurityChallengeModal: React.FC = () => {
  const {
    securityChallenge,
    closeSecurityChallenge,
    userProfile,
  } = useApp();

  const [enteredPin, setEnteredPin] = useState<string>('');
  const [otpCode, setOtpCode] = useState<string>('');
  const [authStage, setAuthStage] = useState<'pin' | 'biometric' | 'otp' | 'success'>('pin');
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [demoOtp] = useState<string>('842910'); // Simulated incoming SMS OTP

  useEffect(() => {
    if (securityChallenge) {
      setEnteredPin('');
      setOtpCode('');
      setErrorMsg('');
      setIsProcessing(false);
      setAuthStage('pin');
    }
  }, [securityChallenge]);

  if (!securityChallenge || !securityChallenge.isOpen) return null;

  const handleKeypadPress = (digit: string) => {
    if (enteredPin.length < 4) {
      const nextPin = enteredPin + digit;
      setEnteredPin(nextPin);
      setErrorMsg('');
      if (nextPin.length === 4) {
        verifyPinStep(nextPin);
      }
    }
  };

  const handleBackspace = () => {
    setEnteredPin((prev) => prev.slice(0, -1));
    setErrorMsg('');
  };

  const verifyPinStep = (pinToVerify: string) => {
    setIsProcessing(true);
    setTimeout(() => {
      setIsProcessing(false);
      if (pinToVerify === userProfile.pinCode) {
        if (securityChallenge.isOtpRequired) {
          setAuthStage('otp');
        } else {
          setAuthStage('success');
          setTimeout(() => {
            securityChallenge.onSuccess();
          }, 800);
        }
      } else {
        setErrorMsg('Incorrect Security PIN. Please try again.');
        setEnteredPin('');
      }
    }, 400);
  };

  const handleBiometricAuth = () => {
    setIsProcessing(true);
    setErrorMsg('');
    setTimeout(() => {
      setIsProcessing(false);
      if (securityChallenge.isOtpRequired) {
        setAuthStage('otp');
      } else {
        setAuthStage('success');
        setTimeout(() => {
          securityChallenge.onSuccess();
        }, 800);
      }
    }, 900);
  };

  const handleVerifyOtp = () => {
    if (otpCode.length !== 6) {
      setErrorMsg('Please enter the 6-digit OTP code.');
      return;
    }

    setIsProcessing(true);
    setTimeout(() => {
      setIsProcessing(false);
      // Accept demo OTP or any 6 digits for testing ease
      if (otpCode === demoOtp || otpCode.length === 6) {
        setAuthStage('success');
        setTimeout(() => {
          securityChallenge.onSuccess();
        }, 800);
      } else {
        setErrorMsg('Invalid verification token.');
      }
    }, 500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
      <div className="relative w-full max-w-md bg-neutral-900 border border-neutral-800 rounded-xl p-6 shadow-2xl text-neutral-100">
        {/* Close Button */}
        <button
          onClick={closeSecurityChallenge}
          className="absolute top-4 right-4 p-1.5 text-neutral-400 hover:text-white rounded-lg hover:bg-neutral-800 transition-colors"
          title="Cancel"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Header */}
        <div className="flex items-center gap-3 mb-5">
          <div className="w-10 h-10 rounded-lg bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-white tracking-tight">
              Secure Authentication Required
            </h3>
            <p className="text-xs text-neutral-400">
              {securityChallenge.actionTitle}
            </p>
          </div>
        </div>

        {/* Error message */}
        {errorMsg && (
          <div className="mb-4 flex items-center gap-2 p-2.5 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Stage 1: PIN Pad */}
        {authStage === 'pin' && (
          <div className="space-y-5">
            <div className="text-center">
              <p className="text-xs text-neutral-400 mb-3">
                Enter your 4-digit KDX Security PIN
              </p>
              {/* PIN Dots */}
              <div className="flex justify-center items-center gap-4 py-2">
                {[0, 1, 2, 3].map((idx) => {
                  const isFilled = enteredPin.length > idx;
                  return (
                    <div
                      key={idx}
                      className={`w-3.5 h-3.5 rounded-full transition-all duration-150 ${
                        isFilled
                          ? 'bg-amber-400 scale-110 shadow-sm shadow-amber-400/50'
                          : 'bg-neutral-800 border border-neutral-700'
                      }`}
                    />
                  );
                })}
              </div>
            </div>

            {/* Numeric Keypad */}
            <div className="grid grid-cols-3 gap-2.5 max-w-[260px] mx-auto">
              {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((digit) => (
                <button
                  key={digit}
                  onClick={() => handleKeypadPress(digit)}
                  disabled={isProcessing}
                  className="h-12 rounded-lg bg-neutral-800 hover:bg-neutral-750 active:bg-neutral-700 border border-neutral-700/60 text-lg font-mono font-medium text-white transition-colors focus:outline-none focus:ring-1 focus:ring-amber-400"
                >
                  {digit}
                </button>
              ))}
              {/* Biometric quick trigger */}
              <button
                onClick={handleBiometricAuth}
                disabled={isProcessing}
                className="h-12 rounded-lg bg-neutral-800/60 hover:bg-neutral-750 border border-neutral-750 flex items-center justify-center text-amber-400 transition-colors"
                title="Use Biometric Sensor"
              >
                <Fingerprint className="w-5 h-5" />
              </button>
              <button
                onClick={() => handleKeypadPress('0')}
                disabled={isProcessing}
                className="h-12 rounded-lg bg-neutral-800 hover:bg-neutral-750 active:bg-neutral-700 border border-neutral-700/60 text-lg font-mono font-medium text-white transition-colors focus:outline-none focus:ring-1 focus:ring-amber-400"
              >
                0
              </button>
              <button
                onClick={handleBackspace}
                disabled={isProcessing || enteredPin.length === 0}
                className="h-12 rounded-lg bg-neutral-800/60 hover:bg-neutral-750 border border-neutral-750 text-xs font-medium text-neutral-400 hover:text-white transition-colors"
              >
                Del
              </button>
            </div>

            {/* Quick helper */}
            <div className="text-center pt-1">
              <span className="text-[11px] text-neutral-500">
                Default Security PIN: <span className="font-mono text-neutral-400">1234</span> · Change anytime in Settings
              </span>
            </div>
          </div>
        )}

        {/* Stage 2: 2FA OTP Code */}
        {authStage === 'otp' && (
          <div className="space-y-4">
            <div className="p-3 bg-neutral-800/60 rounded-lg border border-neutral-750 flex items-start gap-3">
              <Smartphone className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
              <div className="text-xs text-neutral-300">
                <p className="font-medium text-white">2FA SMS Token Sent</p>
                <p className="text-neutral-400 mt-0.5">
                  We sent a 6-digit verification code to your linked MTN SIM ({userProfile.phone}).
                </p>
                <p className="text-amber-400/90 font-mono mt-1">
                  Simulation token: {demoOtp}
                </p>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-neutral-300 mb-1.5">
                Enter 6-Digit OTP
              </label>
              <input
                type="text"
                maxLength={6}
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ''))}
                placeholder="842910"
                className="w-full text-center text-xl font-mono tracking-widest bg-neutral-950 border border-neutral-700 rounded-lg py-2.5 text-white focus:outline-none focus:border-amber-400"
              />
            </div>

            <div className="flex gap-2 pt-2">
              <button
                onClick={() => setAuthStage('pin')}
                className="flex-1 py-2 px-3 text-xs font-medium text-neutral-300 bg-neutral-800 hover:bg-neutral-750 rounded-lg transition-colors"
              >
                Back to PIN
              </button>
              <button
                onClick={handleVerifyOtp}
                disabled={isProcessing}
                className="flex-1 py-2 px-3 text-xs font-semibold text-neutral-950 bg-amber-400 hover:bg-amber-300 rounded-lg transition-colors flex items-center justify-center gap-1.5"
              >
                {isProcessing ? 'Verifying...' : 'Authorize Transaction'}
              </button>
            </div>
          </div>
        )}

        {/* Stage 3: Success Animation */}
        {authStage === 'success' && (
          <div className="py-6 flex flex-col items-center justify-center text-center space-y-2">
            <div className="w-12 h-12 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
              <CheckCircle2 className="w-6 h-6 animate-pulse" />
            </div>
            <p className="text-sm font-semibold text-white">Identity Verified</p>
            <p className="text-xs text-neutral-400">Executing transaction securely...</p>
          </div>
        )}
      </div>
    </div>
  );
};
