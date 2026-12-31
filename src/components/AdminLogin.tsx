import { ArrowLeft, CheckCircle2, Eye, EyeOff, KeyRound, Lock } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { playAdminLoginChime, playErrorTone } from '../utils/audio';
import { MonogramLogo } from './MonogramLogo';

const VALID_USER = 'SYED ZIA HUSSAIN BUKHARI';
const VALID_PASS = 'Zia@1983';

interface AdminLoginProps {
  onSuccess: () => void;
  onBack: () => void;
  audioMuted: boolean;
}

export function AdminLogin({ onSuccess, onBack, audioMuted }: AdminLoginProps) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [shakeKey, setShakeKey] = useState(0);
  const [verified, setVerified] = useState(false);
  const [showHint, setShowHint] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (verified) return;

    const normalizedUser = username.trim().toUpperCase();
    if (normalizedUser === VALID_USER && password === VALID_PASS) {
      setError('');
      setVerified(true);
      playAdminLoginChime(audioMuted);
      window.setTimeout(() => {
        onSuccess();
      }, 1150);
    } else {
      playErrorTone(audioMuted);
      setError('Invalid executive credentials. Please verify username and password.');
      setShakeKey((k) => k + 1);
    }
  };

  const fillTestCredentials = () => {
    setUsername(VALID_USER);
    setPassword(VALID_PASS);
    setError('');
  };

  return (
    <div className="min-h-screen w-full bg-[#0B0B0C] flex flex-col justify-between px-6 py-8">
      <div>
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-xs text-[#A1A1AA] hover:text-[#E5C76B] transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Welcome Gate
        </button>
      </div>

      <div className="flex-1 flex items-center justify-center py-8">
        <div
          key={shakeKey}
          className={`w-full max-w-md bg-[#16161A] border p-8 sm:p-10 transition-all ${
            verified
              ? 'animate-gold-glow border-[#D4AF37]'
              : error
              ? 'animate-shake border-red-500/60'
              : 'border-[#D4AF37]/30'
          }`}
        >
          <div className="flex flex-col items-center text-center">
            <MonogramLogo size={54} />
            <p className="mt-5 text-[11px] uppercase tracking-[0.26em] text-[#D4AF37]">
              Executive Access
            </p>
            <h1 className="mt-2 font-editorial text-3xl text-[#F8F8F8]">
              Brand Command Center
            </h1>
            <p className="mt-1.5 text-xs text-[#A1A1AA]">
              Authorized administration for ALSYED COLLECTION
            </p>
          </div>

          {verified ? (
            <div className="mt-8 py-8 flex flex-col items-center text-center animate-fade-in-up">
              <CheckCircle2 className="w-12 h-12 text-[#10B981]" />
              <p className="mt-4 font-editorial text-2xl gold-shimmer-text">
                Welcome, Syed Zia Hussain Bukhari
              </p>
              <p className="mt-2 text-xs text-[#A1A1AA]">
                Opening live storefront command dashboard…
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-8 space-y-5">
              <div>
                <label
                  htmlFor="admin-username"
                  className="block text-xs text-[#C4C4CC] mb-2"
                >
                  Executive Username
                </label>
                <div className="relative">
                  <input
                    id="admin-username"
                    type="text"
                    autoComplete="username"
                    value={username}
                    onChange={(e) => {
                      setUsername(e.target.value);
                      if (error) setError('');
                    }}
                    placeholder="SYED ZIA HUSSAIN BUKHARI"
                    className="w-full bg-[#0B0B0C] border border-white/10 focus:border-[#D4AF37] px-4 py-3 text-sm text-[#F8F8F8] placeholder:text-[#52525B] outline-none transition-colors"
                    required
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="admin-password"
                  className="block text-xs text-[#C4C4CC] mb-2"
                >
                  Password
                </label>
                <div className="relative">
                  <input
                    id="admin-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (error) setError('');
                    }}
                    placeholder="Enter executive password"
                    className="w-full bg-[#0B0B0C] border border-white/10 focus:border-[#D4AF37] pl-4 pr-11 py-3 text-sm text-[#F8F8F8] placeholder:text-[#52525B] outline-none transition-colors"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#A1A1AA] hover:text-[#D4AF37] transition-colors cursor-pointer"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {error && (
                <p
                  role="alert"
                  className="text-xs text-red-400 bg-red-500/10 border border-red-500/30 px-3.5 py-2.5"
                >
                  {error}
                </p>
              )}

              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-2 bg-[#D4AF37] hover:bg-[#E5C76B] text-[#0B0B0C] py-3.5 text-sm font-semibold tracking-wide transition-colors cursor-pointer"
              >
                <Lock className="w-4 h-4" />
                Verify & Enter Command Center
              </button>

              <div className="pt-4 border-t border-white/[0.06] text-center">
                <button
                  type="button"
                  onClick={() => setShowHint((h) => !h)}
                  className="inline-flex items-center gap-1.5 text-xs text-[#71717A] hover:text-[#D4AF37] transition-colors cursor-pointer"
                >
                  <KeyRound className="w-3.5 h-3.5" />
                  {showHint ? 'Hide mockup credentials' : 'View mockup test credentials'}
                </button>
                {showHint && (
                  <div className="mt-3 p-3 bg-[#0B0B0C] border border-white/[0.08] text-left text-xs space-y-1.5">
                    <div className="text-[#A1A1AA]">
                      User: <span className="font-mono text-[#F8F8F8]">{VALID_USER}</span>
                    </div>
                    <div className="text-[#A1A1AA]">
                      Pass: <span className="font-mono text-[#F8F8F8]">{VALID_PASS}</span>
                    </div>
                    <button
                      type="button"
                      onClick={fillTestCredentials}
                      className="mt-1 text-[#D4AF37] hover:underline font-medium cursor-pointer"
                    >
                      Auto-fill credentials
                    </button>
                  </div>
                )}
              </div>
            </form>
          )}
        </div>
      </div>

      <div className="text-center text-xs text-[#52525B]">
        ALSYED COLLECTION · Protected Staging Session
      </div>
    </div>
  );
}
