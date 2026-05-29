// src/components/AnimatedPage.jsx

import { motion } from 'framer-motion';

const animations = {
  initial: { opacity: 0, y: 15 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -15 }
};

const AnimatedPage = ({ children }) => {
  return (
    <motion.div
      variants={animations}
      initial="initial"
      animate="animate"
      exit="exit"
      transition={{ duration: 0.3, ease: 'easeOut' }}
      // --- НОВІ СТИЛІ: Повертаємо відступи та додаємо "безпечні зони" ---
      style={{
        paddingTop: 'calc(env(safe-area-inset-top, 0px) + 20px)', // Зверху: safe area + загальний відступ
        paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 20px)', // Знизу: safe area + загальний відступ
        paddingLeft: '20px', // Зліва
        paddingRight: '20px', // Справа
        minHeight: '100vh', // Щоб займало весь екран
        boxSizing: 'border-box' // Щоб падінги не розширювали розмір
      }}
    >
      {children}
    </motion.div>
  );
};

export default AnimatedPage;