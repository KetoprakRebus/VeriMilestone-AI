'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const phrases = [
  'Cairkan Pembayaran Otomatis',
  'Cegah Revisi Tanpa Batas',
  'Audit Hasil Kerja dengan AI',
  'Kunci Dana Escrow Secara Aman'
];

export function AnimatedHeadlineWord() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % phrases.length);
    }, 3200);
    return () => clearInterval(timer);
  }, []);

  return (
    <span className="inline-block min-h-[1.2em] relative">
      <AnimatePresence mode="wait">
        <motion.span
          key={index}
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -15 }}
          transition={{ duration: 0.35, ease: 'easeInOut' }}
          className="bg-gradient-to-r from-emerald-600 via-teal-600 to-sky-600 bg-clip-text text-transparent inline-block font-extrabold animate-gradient-flow"
        >
          {phrases[index]}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}
