import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useGameStore } from '@/store/gameStore';
import { Calculator, ChevronLeft } from 'lucide-react';

export default function CalculatorClient() {
  const { setActiveApp } = useGameStore();
  const [display, setDisplay] = useState('0');
  const [prev, setPrev] = useState(null);
  const [op, setOp] = useState(null);

  const handleDigit = (d: number) => {
    setDisplay(prev => prev === '0' ? String(d) : prev + d);
  };

  const handleOp = (nextOp: string) => {
    setPrev(parseFloat(display) as any);
    setOp(nextOp as any);
    setDisplay('0');
  };

  const handleCalc = () => {
    if (prev === null || op === null) return;
    const current = parseFloat(display);
    let result = 0;
    if (op === '+') result = prev + current;
    if (op === '-') result = prev - current;
    if (op === '*') result = prev * current;
    if (op === '/') result = prev / current;
    
    setDisplay(String(result));
    setPrev(null);
    setOp(null);
  };

  const handleClear = () => {
    setDisplay('0');
    setPrev(null);
    setOp(null);
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="w-full h-full flex flex-col bg-slate-900/60 backdrop-blur-xl border border-white/10 rounded-2xl overflow-hidden shadow-2xl"
    >
      <div className="flex items-center px-6 py-3 border-b border-white/5 bg-black/40">
        <button
          onClick={() => setActiveApp('desktop')}
          className="flex items-center gap-1 text-xs font-mono uppercase text-slate-400 hover:text-white transition-colors bg-white/5 hover:bg-white/10 px-3 py-1.5 rounded mr-4"
        >
          <ChevronLeft size={14} />
          Рабочий стол
        </button>
        <div className="flex items-center gap-2 text-sm font-bold text-slate-200 uppercase tracking-widest">
            <Calculator size={16} className="text-emerald-400" />
            Калькулятор
          </div>
      </div>

      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-xs bg-black/40 p-6 rounded-[2.5rem] border border-white/10 shadow-2xl relative">
          
          <div className="absolute top-2 left-1/2 -translate-x-1/2 w-12 h-1.5 bg-white/10 rounded-full" />
          
          {/* Output screen */}
          <div className="mb-6 h-24 bg-black/60 rounded-3xl border border-white/10 flex items-center justify-end px-8 text-4xl font-mono text-emerald-400 shadow-inner overflow-hidden">
            {display}
          </div>

          <div className="grid grid-cols-4 gap-3">
            {['C', '/', '*', '-'].map((b) => (
              <button 
                key={b} 
                onClick={b === 'C' ? handleClear : () => handleOp(b)}
                className={`h-14 rounded-2xl font-bold flex items-center justify-center transition-all ${
                  b === 'C' 
                  ? 'bg-rose-500/20 text-rose-500 border border-rose-500/30' 
                  : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 hover:bg-emerald-500/30'
                }`}
              >
                {b}
              </button>
            ))}
            
            {[7, 8, 9].map(n => (
              <button key={n} onClick={() => handleDigit(n)} className="h-14 rounded-2xl bg-white/5 border border-white/5 hover:bg-white/10 text-white font-bold transition-all">{n}</button>
            ))}
            <button key="plus" onClick={() => handleOp('+')} className="h-14 rounded-2xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 hover:bg-emerald-500/30 font-bold">+</button>
            
            {[4, 5, 6].map(n => (
              <button key={n} onClick={() => handleDigit(n)} className="h-14 rounded-2xl bg-white/5 border border-white/5 hover:bg-white/10 text-white font-bold transition-all">{n}</button>
            ))}
            <button key="eq" onClick={handleCalc} className="h-14 row-span-2 rounded-2xl bg-emerald-500 text-slate-950 font-black text-2xl shadow-lg shadow-emerald-500/20">=</button>
            
            {[1, 2, 3].map(n => (
              <button key={n} onClick={() => handleDigit(n)} className="h-14 rounded-2xl bg-white/5 border border-white/5 hover:bg-white/10 text-white font-bold transition-all">{n}</button>
            ))}
            
            <button key="0" onClick={() => handleDigit(0)} className="h-14 col-span-3 rounded-2xl bg-white/5 border border-white/5 hover:bg-white/10 text-white font-bold transition-all">0</button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
