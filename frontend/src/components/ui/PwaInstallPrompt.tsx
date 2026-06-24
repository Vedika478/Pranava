import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Download } from 'lucide-react';

// Extend Window interface for beforeinstallprompt
declare global {
  interface WindowEventMap {
    'beforeinstallprompt': BeforeInstallPromptEvent;
  }
}

interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
  prompt(): Promise<void>;
}

export default function PwaInstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [showPrompt, setShowPrompt] = useState(false);

  useEffect(() => {
    // Check if user has dismissed or already installed
    const isDismissed = localStorage.getItem('pranava_install_dismissed') === 'true';

    if (isDismissed) return;

    // Track visit count
    const visitCount = parseInt(localStorage.getItem('pranava_visit_count') || '0', 10);
    const newCount = visitCount + 1;
    localStorage.setItem('pranava_visit_count', newCount.toString());

    // Only show after 2nd visit
    if (newCount < 2) return;

    // Listen for beforeinstallprompt
    const handleBeforeInstallPrompt = (e: BeforeInstallPromptEvent) => {
      // Prevent the mini-infobar from appearing on mobile
      e.preventDefault();
      // Store the event for later use
      setDeferredPrompt(e);
      // Show our custom prompt
      setShowPrompt(true);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    // Check if already installed (appinstalled event)
    const handleAppInstalled = () => {
      setDeferredPrompt(null);
      setShowPrompt(false);
      localStorage.setItem('pranava_install_dismissed', 'true');
    };

    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  const handleInstall = async () => {
    if (!deferredPrompt) return;

    // Show the install prompt
    deferredPrompt.prompt();

    // Wait for the user to respond
    const { outcome } = await deferredPrompt.userChoice;

    if (outcome === 'accepted') {
      console.log('User accepted the install prompt');
      localStorage.setItem('pranava_install_dismissed', 'true');
    } else {
      console.log('User dismissed the install prompt');
    }

    setDeferredPrompt(null);
    setShowPrompt(false);
  };

  const handleDismiss = () => {
    localStorage.setItem('pranava_install_dismissed', 'true');
    setShowPrompt(false);
  };

  return (
    <AnimatePresence>
      {showPrompt && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleDismiss}
            className="fixed inset-0 bg-black/20 z-40"
          />

          {/* Bottom sheet */}
          <motion.div
            initial={{ y: 300, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 300, opacity: 0 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="fixed bottom-0 left-0 right-0 z-50 rounded-t-3xl p-6"
            style={{
              backgroundColor: '#FFFFFF',
              boxShadow: '0 -4px 24px rgba(0,0,0,0.1)',
              height: '240px',
            }}
          >
            <div className="flex flex-col h-full">
              {/* Handle bar */}
              <div className="w-12 h-1 rounded-full bg-gray-300 mx-auto mb-6" />

              <div className="flex-1">
                <h3
                  className="text-lg font-bold mb-3"
                  style={{ fontFamily: 'Sora, sans-serif', color: '#1A1A1A' }}
                >
                  Add Pranava to your home screen
                </h3>
                <p className="text-sm mb-6" style={{ color: '#6B7280' }}>
                  Get instant air quality updates and traffic alerts right from your home screen.
                </p>

                <div className="flex gap-3">
                  <button
                    onClick={handleInstall}
                    className="flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-xl font-semibold text-white min-h-[44px]"
                    style={{ backgroundColor: '#FF6B2B' }}
                  >
                    <Download className="w-4 h-4" />
                    Add to home screen
                  </button>

                  <button
                    onClick={handleDismiss}
                    className="px-4 py-3 rounded-xl font-medium min-h-[44px]"
                    style={{ color: '#6B7280' }}
                  >
                    Not now
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
