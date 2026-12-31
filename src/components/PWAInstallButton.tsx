import { Download, Share, X } from 'lucide-react';
import { useState } from 'react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export function PWAInstallButton({ compact = false }: { compact?: boolean }) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) return null;

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className={`inline-flex items-center gap-2 border border-[#D4AF37]/40 text-[#E5C76B] hover:bg-[#D4AF37]/10 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
          compact ? 'px-3 py-1.5 text-xs' : 'px-4 py-2 text-xs tracking-wide'
        }`}
      >
        <Download className="w-3.5 h-3.5" />
        Install App
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className={`inline-flex items-center gap-2 border border-[#D4AF37]/40 text-[#E5C76B] hover:bg-[#D4AF37]/10 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            compact ? 'px-3 py-1.5 text-xs' : 'px-4 py-2 text-xs tracking-wide'
          }`}
        >
          <Share className="w-3.5 h-3.5" />
          Add to Home
        </button>

        {showIOSGuide && (
          <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm animate-fade-in">
            <div className="w-full max-w-sm bg-[#16161A] border border-[#D4AF37]/35 p-6 relative">
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="absolute right-4 top-4 text-[#A1A1AA] hover:text-[#F8F8F8] cursor-pointer"
                aria-label="Close install guide"
              >
                <X className="w-4 h-4" />
              </button>
              <h3 className="font-editorial text-2xl text-[#F8F8F8]">Install on iPhone</h3>
              <p className="mt-3 text-sm leading-relaxed text-[#A1A1AA]">
                1. Tap the <span className="text-[#F8F8F8] font-medium">Share</span> icon in your
                Safari toolbar.
                <br />
                2. Scroll down and select{' '}
                <span className="text-[#E5C76B] font-medium">Add to Home Screen</span> for the full
                app experience.
              </p>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-6 w-full bg-[#D4AF37] text-[#0B0B0C] py-2.5 text-xs font-semibold tracking-wider hover:bg-[#E5C76B] transition-colors cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
}
