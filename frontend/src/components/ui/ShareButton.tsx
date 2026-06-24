import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Share2 } from 'lucide-react';
import { generateShareImage, dataURLToFile, getShareText, getHealthTipForShare } from '@/lib/shareCard';

interface ShareButtonProps {
  aqiValue: number;
  label: string;
  area?: string;
}

export default function ShareButton({ aqiValue, label, area = 'Delhi' }: ShareButtonProps) {
  const [isGenerating, setIsGenerating] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  const handleShare = async () => {
    try {
      setIsGenerating(true);
      setToastMessage('Creating share image...');
      setShowToast(true);

      // Generate share image
      const tip = getHealthTipForShare(aqiValue);
      const imageDataUrl = await generateShareImage({
        aqiValue,
        label,
        area: `${area} — Major area`,
        tip,
      });

      // Convert to file
      const imageFile = dataURLToFile(imageDataUrl, 'pranava-air-quality.png');
      const shareText = getShareText(aqiValue, label);

      // Try Web Share API first
      if (navigator.share && navigator.canShare) {
        const shareData = {
          files: [imageFile],
          text: shareText,
        };

        if (navigator.canShare(shareData)) {
          setToastMessage('Opening share dialog...');
          await navigator.share(shareData);
          setToastMessage('Shared successfully!');
          setTimeout(() => setShowToast(false), 2000);
          setIsGenerating(false);
          return;
        }
      }

      // Fallback: open WhatsApp web URL
      setToastMessage('Opening WhatsApp...');
      const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(shareText + ' ' + window.location.href)}`;
      window.open(whatsappUrl, '_blank');

      setTimeout(() => setShowToast(false), 2000);
    } catch (error) {
      console.error('Share failed:', error);
      setToastMessage('Share cancelled');
      setTimeout(() => setShowToast(false), 2000);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <>
      <motion.button
        onClick={handleShare}
        disabled={isGenerating}
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        className="w-full md:w-auto flex items-center justify-center gap-2 px-6 py-3 text-white font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed min-h-[44px]"
        style={{
          backgroundColor: '#FF6B2B',
          borderRadius: '16px',
        }}
      >
        <Share2 className="w-5 h-5" />
        <span>Share today's air</span>
      </motion.button>

      {/* Toast notification */}
      <AnimatePresence>
        {showToast && (
          <motion.div
            initial={{ opacity: 0, y: -50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -50 }}
            className="fixed top-4 left-1/2 -translate-x-1/2 z-50 px-6 py-3 rounded-full shadow-lg"
            style={{
              backgroundColor: '#1B4F72',
              color: 'white',
            }}
          >
            <p className="text-sm font-medium">{toastMessage}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
