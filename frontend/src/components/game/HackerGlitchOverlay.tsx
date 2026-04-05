'use client';

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Lock, Skull, Folder, Video } from 'lucide-react';

interface HackerGlitchOverlayProps {
  isActive: boolean;
  hackType: 'ransomware' | 'data_steal' | 'privacy_leak' | null;
}

const RansomwareEffect = () => (
  <motion.div
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    exit={{ opacity: 0 }}
    className="absolute inset-0 bg-red-950/80 flex flex-col items-center justify-center z-[100] backdrop-blur-sm gpu-accelerated"
  >
    <motion.div
      animate={{ 
        scale: [1, 1.2, 1],
        rotate: [0, 5, -5, 0]
      }}
      transition={{ 
        duration: 2, 
        repeat: Infinity,
        ease: "easeInOut" 
      }}
      className="mb-8 p-8 bg-red-600 rounded-full shadow-[0_0_50px_rgba(220,38,38,0.8)]"
    >
      <Lock size={120} className="text-white" />
    </motion.div>
    <motion.h1 
      animate={{ opacity: [1, 0, 1] }}
      transition={{ duration: 0.5, repeat: Infinity }}
      className="text-5xl font-black text-white tracking-[0.2em] font-mono text-center"
    >
      ALL FILES ENCRYPTED
    </motion.h1>
    <p className="text-red-400 mt-6 font-mono text-xl animate-pulse">
      PAY 1.5 BTC TO DECRYPT YOUR DATA
    </p>
  </motion.div>
);

const DataStealEffect = () => (
  <motion.div
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    exit={{ opacity: 0 }}
    className="absolute inset-0 bg-white/20 mix-blend-difference z-[100] overflow-hidden gpu-accelerated"
    style={{ willChange: 'transform, opacity' }}
  >
    {/* Falling folders representing theft */}
    {[...Array(12)].map((_, i) => (
      <motion.div
        key={i}
        initial={{ y: '110%', x: `${Math.random() * 100}%`, opacity: 0.8 }}
        animate={{ y: '-100%', opacity: [0.8, 0] }}
        transition={{ 
          duration: 1 + Math.random(), 
          delay: Math.random() * 2,
          repeat: Infinity 
        }}
        className="absolute text-blue-400"
      >
        <Folder size={40} />
      </motion.div>
    ))}

    <div className="flex items-center justify-center w-full h-full">
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: [1, 4, 3], opacity: 1 }}
        className="text-white flex flex-col items-center"
      >
        <Skull size={150} className="text-red-500 drop-shadow-[0_0_30px_red]" />
        <span className="text-3xl font-mono mt-4 font-bold bg-black text-white px-4 py-1">
          EXFILTRATING DATA...
        </span>
      </motion.div>
    </div>
  </motion.div>
);

const PrivacyLeakEffect = () => (
  <motion.div
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    exit={{ opacity: 0 }}
    className="absolute inset-0 z-[100] pointer-events-none overflow-hidden gpu-accelerated"
  >
    {/* Static noise from globals.css */}
    <div className="absolute inset-0 noise-overlay opacity-30" />
    
    {/* Scanline distortion */}
    <div className="absolute inset-0 bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] bg-[length:100%_2px,3px_100%]" />

    {/* REC Indicator */}
    <motion.div 
      animate={{ opacity: [1, 0, 1] }}
      transition={{ duration: 1, repeat: Infinity }}
      className="absolute top-8 right-8 flex items-center gap-3 bg-black/60 px-4 py-2 rounded-lg border border-red-500/50"
    >
      <div className="w-4 h-4 bg-red-600 rounded-full shadow-[0_0_10px_red]" />
      <span className="text-white font-mono font-bold text-xl flex items-center gap-2">
        REC <Video size={20} className="text-red-500" />
      </span>
    </motion.div>

    <div className="absolute bottom-10 left-10 max-w-md bg-black/80 p-4 border-l-4 border-red-600">
      <p className="text-red-500 font-mono text-sm leading-relaxed">
        [SYSTEM WARNING]: CAMERA ACCESS GRANTED<br/>
        [SYSTEM WARNING]: SYNCING CLOUD STORAGE...<br/>
        [SYSTEM WARNING]: UPLOADING PRIVACY_BLOB_01.MP4
      </p>
    </div>
  </motion.div>
);

export default function HackerGlitchOverlay({ isActive, hackType }: HackerGlitchOverlayProps) {
  return (
    <AnimatePresence>
      {isActive && (
        <React.Fragment>
          {hackType === 'ransomware' && <RansomwareEffect />}
          {hackType === 'data_steal' && <DataStealEffect />}
          {hackType === 'privacy_leak' && <PrivacyLeakEffect />}
        </React.Fragment>
      )}
    </AnimatePresence>
  );
}
