import { ArrowRight, ShieldCheck, Volume2, VolumeX } from 'lucide-react';
import { HERO_BANNER_IMAGE } from '../data/seed';
import { MonogramLogo } from './MonogramLogo';
import { PWAInstallButton } from './PWAInstallButton';

interface LandingGateProps {
  onEnterStore: () => void;
  onEnterAdmin: () => void;
  audioMuted: boolean;
  onToggleMute: () => void;
}

export function LandingGate({
  onEnterStore,
  onEnterAdmin,
  audioMuted,
  onToggleMute,
}: LandingGateProps) {
  return (
    <div className="relative min-h-screen w-full bg-[#0B0B0C] flex flex-col justify-between overflow-hidden">
      {/* Atmospheric subtle backdrop photograph */}
      <div className="absolute inset-0 pointer-events-none">
        <img
          src={HERO_BANNER_IMAGE}
          alt="ALSYED Atelier"
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover opacity-20 scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#0B0B0C]/90 via-[#0B0B0C]/80 to-[#0B0B0C]" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0B0B0C] via-transparent to-[#0B0B0C]/90" />
      </div>

      {/* Top quiet utility bar */}
      <header className="relative z-10 flex items-center justify-between px-6 sm:px-10 py-6">
        <div className="text-xs tracking-[0.22em] text-[#A1A1AA]">
          Lahore · Bahawalnagar · Karachi
        </div>
        <div className="flex items-center gap-3">
          <PWAInstallButton compact />
          <button
            type="button"
            onClick={onToggleMute}
            className="inline-flex items-center gap-1.5 text-xs text-[#A1A1AA] hover:text-[#E5C76B] transition-colors px-2 py-1.5 cursor-pointer"
            aria-label={audioMuted ? 'Enable sound effects' : 'Mute sound effects'}
          >
            {audioMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            <span className="hidden sm:inline">{audioMuted ? 'Sound Off' : 'Sound On'}</span>
          </button>
        </div>
      </header>

      {/* Center focal showcase */}
      <main className="relative z-10 flex-1 flex flex-col items-center justify-center px-6 py-10 text-center">
        <div className="animate-fade-in-up flex flex-col items-center max-w-3xl">
          <div className="p-2 transition-transform duration-500 hover:scale-105">
            <MonogramLogo size={76} />
          </div>

          <p className="mt-7 text-xs tracking-[0.34em] text-[#D4AF37] uppercase font-medium">
            Maison de Couture & Footwear
          </p>

          <h1 className="mt-4 font-editorial text-4xl sm:text-6xl lg:text-7xl font-medium tracking-wide text-[#F8F8F8] leading-[1.05] text-balance">
            ALSYED COLLECTION
          </h1>

          <p className="mt-2 font-editorial italic text-xl sm:text-2xl gold-shimmer-text tracking-wider">
            by Syed Zia Hussain Bukhari
          </p>

          <div className="mt-7 h-px w-48 gold-shimmer-line" />

          <p className="mt-7 text-sm sm:text-base text-[#C4C4CC] max-w-xl leading-relaxed">
            Craftsmanship redefined for the modern Pakistani wardrobe. Explore bespoke Eastern
            attire, hand-lasted leather footwear, and curated cedar care essentials.
          </p>

          {/* Dual Role Entry Buttons */}
          <div className="mt-10 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-4 w-full max-w-xl">
            <button
              type="button"
              onClick={onEnterStore}
              className="group flex-1 inline-flex items-center justify-center gap-3 bg-[#D4AF37] hover:bg-[#E5C76B] text-[#0B0B0C] px-7 py-4 text-sm font-semibold tracking-wide transition-all duration-200 cursor-pointer whitespace-nowrap"
            >
              <span>Enter Store (Customer)</span>
              <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
            </button>

            <button
              type="button"
              onClick={onEnterAdmin}
              className="group flex-1 inline-flex items-center justify-center gap-2.5 bg-[#16161A]/90 hover:bg-[#1E1E24] border border-[#D4AF37]/40 hover:border-[#D4AF37] text-[#F8F8F8] px-7 py-4 text-sm font-medium tracking-wide transition-all duration-200 cursor-pointer whitespace-nowrap"
            >
              <ShieldCheck className="w-4 h-4 text-[#D4AF37]" />
              <span>Brand Command Center (Admin)</span>
            </button>
          </div>
        </div>
      </main>

      {/* Quiet Footer */}
      <footer className="relative z-10 px-6 sm:px-10 py-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#71717A] border-t border-white/[0.06]">
        <span>© 2026 ALSYED COLLECTION by Syed Zia. All rights reserved.</span>
        <span>Staging Mockup · Local Browser Persistence</span>
      </footer>
    </div>
  );
}
