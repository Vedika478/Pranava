import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { useUIStore } from '@/stores/uiStore';

export default function LangToggle() {
  const { lang, setLang } = useUIStore();
  const { i18n } = useTranslation();

  // Sync i18n with Zustand store
  useEffect(() => {
    if (i18n.language !== lang) {
      i18n.changeLanguage(lang);
    }
  }, [lang, i18n]);

  // Persist to localStorage
  useEffect(() => {
    localStorage.setItem('pranava_lang', lang);
  }, [lang]);

  const toggleLang = () => {
    const newLang = lang === 'en' ? 'hi' : 'en';
    setLang(newLang);
    i18n.changeLanguage(newLang);
  };

  return (
    <motion.button
      onClick={toggleLang}
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      className="flex items-center justify-center px-3 py-1.5 text-sm font-medium rounded-full transition-colors min-h-[32px]"
      style={{
        fontFamily: 'Noto Sans, sans-serif',
        border: '0.5px solid #1B4F72',
        backgroundColor: 'transparent',
        color: '#1B4F72',
      }}
    >
      {lang === 'en' ? (
        <>अ <span className="ml-1">EN</span></>
      ) : (
        <>A <span className="ml-1">हि</span></>
      )}
    </motion.button>
  );
}
