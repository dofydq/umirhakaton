import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Terminal } from 'lucide-react';

interface ToastProps {
  message: string;
  duration?: number;
  onClose: () => void;
}

export default function Toast({ message, duration = 3000, onClose }: ToastProps) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.9, y: 20 }}
      className="absolute bottom-10 left-1/2 -translate-x-1/2 z-[100] px-6 py-3 bg-black/80 backdrop-blur-xl border border-white/10 rounded-xl shadow-2xl flex items-center gap-4"
    >
      <div className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
      <span className="text-blue-400 font-mono text-xs uppercase tracking-widest flex items-center gap-2">
        <Terminal className="w-3 h-3" />
        {message}
      </span>
      <div 
        className="absolute bottom-0 left-0 h-0.5 bg-blue-500/50" 
        style={{ animate: { width: ['0%', '100%'] }, transition: { duration: duration / 1000 } } as any} 
      />
    </motion.div>
  );
}

// Global hook/Provider for Toast if needed? No, I'll just use simple state in Desktop.
