 'use client';

import React from 'react';
import Monitor from './Monitor';
import { useGameStore } from '@/store/gameStore';

// Custom desk background setup
export default function DeskLayout({ children }: { children: React.ReactNode }) {
  const { backgroundKey } = useGameStore();
  
  // Mapping keys to image paths in /public/backgrounds
  const bgImage =
    backgroundKey === 'home'
      ? '/backgrounds/bg_home_desk.png'
      : backgroundKey === 'cafe'
        ? '/backgrounds/bg_freewifi_desk.png'
        : '/backgrounds/bg_office_desk.png';

  return (
    <div className="relative w-screen h-screen overflow-hidden flex items-center justify-center p-8 lg:p-12">
      {/* Dynamic Background with switch animation */}
      <div 
        key={backgroundKey}
        className="absolute inset-0 z-0 bg-cover bg-center transition-opacity duration-1000"
        style={{ 
          backgroundImage: `url('${bgImage}')`,
          filter: 'brightness(0.72)'
        }}
      />

      {/* Readability layer for bright backgrounds */}
      <div className="absolute inset-0 z-0 bg-black/40 backdrop-blur-sm" />
      
      {/* Subtle desk surface shadow at the bottom */}
      <div className="absolute bottom-0 left-0 right-0 h-1/4 bg-gradient-to-t from-black/80 to-transparent pointer-events-none z-0" />

      {/* The main interactive Monitor object */}
      <div className="relative z-10 w-full max-w-7xl aspect-[16/9] flex items-center justify-center">
        <Monitor>
          {children}
        </Monitor>
      </div>

      {/* Ambient dust/particles for immersion */}
      <div className="absolute inset-0 pointer-events-none z-20">
        <div className="stars-overlay opacity-30" />
      </div>

      <style jsx>{`
        .stars-overlay {
          position: absolute;
          top: 0; left: 0; right: 0; bottom: 0;
          background: radial-gradient(circle at 50% 50%, rgba(255,255,255,0.05) 0%, transparent 80%);
          pointer-events: none;
        }
      `}</style>
    </div>
  );
}
