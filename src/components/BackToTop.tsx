import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowUp } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { scrollToTop } from '../hooks/useSmoothScroll';

export function BackToTop() {
  const { ui } = useLanguage();
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const toggleVisibility = () => {
      // Masqué tant que la galerie Réseaux est au milieu de l'écran : il en
      // recouvrirait le texte d'aide
      const gallery = document.getElementById('reseaux')?.getBoundingClientRect();
      const middle = window.innerHeight / 2;
      const inGallery = !!gallery && gallery.top < middle && gallery.bottom > middle;
      setIsVisible(window.scrollY > 400 && !inGallery);
    };

    window.addEventListener('scroll', toggleVisibility, { passive: true });
    return () => window.removeEventListener('scroll', toggleVisibility);
  }, []);

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.button
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 20 }}
          transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
          onClick={scrollToTop}
          className="fixed bottom-6 right-6 md:bottom-10 md:right-10 z-50 bg-black hover:bg-[#1a1a1a] text-[#fffef7] p-3 md:p-4 rounded-full"
          aria-label={ui.backToTop}
        >
          <ArrowUp className="w-5 h-5 md:w-6 md:h-6" />
        </motion.button>
      )}
    </AnimatePresence>
  );
}
