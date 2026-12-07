import React from 'react';
import { motion } from 'motion/react';
import { METSHAKE_LOGO_SRC } from '../common/BrandAssets';

export function SplashScreen() {
  return (
    <div className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#F2F8F5] dark:bg-[#091C12] transition-colors">
      <motion.div
        initial={{ opacity: 0, scale: 0.88 }}
        animate={{ opacity: 1, scale: [0.92, 1.04, 1] }}
        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        className="flex flex-col items-center px-4 text-center"
      >
        <motion.img
          src={METSHAKE_LOGO_SRC}
          alt="MetShake"
          className="h-28 w-auto object-contain bg-transparent"
          animate={{ rotate: [0, 3, -2, 0] }}
          transition={{ duration: 0.85, ease: 'easeInOut' }}
        />
        <p className="mt-4 text-sm font-medium text-[#064E3B]/80 dark:text-white/90">
          Meet Socially. Shake Hands on Real Deals.
        </p>
      </motion.div>
    </div>
  );
}
