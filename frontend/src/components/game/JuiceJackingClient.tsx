'use client';
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Smartphone, Zap, ShieldCheck, Wifi, Battery, Signal, Monitor, ShieldAlert, Cpu, MousePointer2 } from 'lucide-react';

interface Props {
  event: any;
  onChoice: (choiceId: string) => void;
}

export default function JuiceJackingClient({ event, onChoice }: Props) {
  const [connectionTime, setConnectionTime] = useState(0);
  const choices = (event?.choices as any[]) || [];
  const successChoice = choices.find(c => c.is_correct === true);
  const failChoice = choices.find(c => c.is_correct === false);

  useEffect(() => {
    const interval = setInterval(() => setConnectionTime(prev => prev + 1), 1000);
    return () => clearInterval(interval);
  }, []);

  const handleAction = (isSafe: boolean) => {
    if (isSafe) {
       if (successChoice) onChoice(successChoice.id);
    } else {
       if (failChoice) onChoice(failChoice.id);
    }
  };

  return (
    <div className="w-full h-full flex bg-[#0f1118]/80 text-white font-sans overflow-hidden">
      
      {/* Sidebar - Connection Analytics */}
      <div className="w-80 border-r border-white/5 flex flex-col bg-black/40 backdrop-blur-xl shrink-0">
        <div className="p-6 border-b border-white/5 bg-white/5">
           <div className="flex items-center gap-3 mb-1">
              <div className="p-2 bg-blue-500/20 rounded-lg">
                 <Cpu size={20} className="text-blue-400" />
              </div>
              <h2 className="text-sm font-black uppercase tracking-[0.2em] text-white">SecureLink Mobile</h2>
           </div>
           <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest pl-12">// Sync_Manager_v1.0</span>
        </div>

        <div className="flex-1 p-6 space-y-8 overflow-y-auto custom-scrollbar">
           {/* Port Status */}
           <div className="space-y-4">
              <div className="px-2 text-[10px] font-black text-slate-500 uppercase tracking-widest flex justify-between items-center">
                 <span>Статус Порта</span>
                 <span className="text-emerald-500 animate-pulse">Активен</span>
              </div>
              <div className="p-5 bg-white/5 rounded-3xl border border-white/5 space-y-4 shadow-inner">
                 <div className="flex justify-between items-center text-[10px] uppercase font-bold text-slate-400">
                    <span>Время сессии</span>
                    <span className="text-blue-400 font-mono tracking-widest">{connectionTime}с</span>
                 </div>
                 <div className="flex justify-between items-center text-[10px] uppercase font-bold text-slate-400">
                    <span>Напряжение</span>
                    <span className="text-emerald-400 font-mono">5.02V</span>
                 </div>
                 <div className="pt-2">
                    <div className="h-1 bg-white/5 rounded-full overflow-hidden">
                       <motion.div 
                         initial={{ width: 0 }}
                         animate={{ width: '85%' }}
                         className="h-full bg-blue-500/40"
                       />
                    </div>
                 </div>
              </div>
           </div>

           {/* Security Log */}
           <div className="space-y-4">
              <div className="px-2 text-[10px] font-black text-slate-500 uppercase tracking-widest">Анализ безопасности</div>
              <div className="p-5 bg-blue-500/5 rounded-3xl border border-white/5 space-y-4">
                 <div className="flex items-center gap-3 text-blue-400">
                    <ShieldAlert size={16} />
                    <span className="text-[10px] font-black uppercase tracking-widest">Integrity_Check</span>
                 </div>
                 <p className="text-[10px] text-slate-400 leading-relaxed font-medium uppercase tracking-tight opacity-80 italic">
                    Обнаружена попытка монтирования файловой системы. Внешнее устройство запрашивает доступ к ядру.
                 </p>
              </div>
           </div>
        </div>

        <div className="p-6 border-t border-white/5 bg-black/40">
           <button 
             onClick={() => handleAction(true)}
             className="w-full py-4 bg-white/5 hover:bg-white/10 rounded-2xl flex items-center justify-center gap-3 border border-white/10 transition-all font-black uppercase tracking-widest text-[10px] text-slate-500"
           >
              <Monitor size={14} />
              <span>Отключить устройство</span>
           </button>
        </div>
      </div>

      {/* ПРАВАЯ ЧАСТЬ: Зеркало телефона */}
      <div className="flex-1 flex flex-col items-center justify-center relative p-8 bg-[#0f1118]/40">
        
        {/* Заголовок над телефоном */}
        <div className="absolute top-8 left-8 flex items-center gap-3">
          <div className="w-8 h-8 border border-gray-600 rounded flex items-center justify-center text-blue-400">📱</div>
          <div>
            <h2 className="text-white font-semibold">iPhone 15 Pro (Mirror)</h2>
            <p className="text-green-500 text-xs font-mono">HARDWARE_SYNCHRONIZED</p>
          </div>
        </div>

        {/* Сама модель телефона */}
        {/* Жестко фиксируем размер, чтобы ничего не вылезало */}
        <div className="relative w-[300px] h-[620px] bg-black border-[12px] border-[#1a1a1a] rounded-[3rem] shadow-2xl overflow-hidden flex flex-col">
          
          {/* Динамический Остров (Чёлка) */}
          <div className="absolute top-2 left-1/2 -translate-x-1/2 w-24 h-6 bg-black rounded-full z-30"></div>

          {/* Экран телефона (Обои) */}
          <div className="flex-1 w-full bg-gradient-to-b from-slate-800 to-slate-900 relative">
            
            {/* Иконка подключения на фоне */}
            <div className="absolute inset-0 flex flex-col items-center justify-center opacity-20">
              <div className="w-20 h-20 border-4 border-white rounded-xl flex items-center justify-center mb-4">
                 <span className="text-4xl text-white">💻</span>
              </div>
            </div>

            {/* Модальное окно iOS (Всплывашка) */}
            <div className="absolute inset-0 bg-black/40 flex items-center justify-center p-5 z-20">
              
              {/* Контейнер Alert'а */}
              <div className="w-full bg-[#f2f2f2] dark:bg-[#252525] rounded-2xl flex flex-col items-center overflow-hidden shadow-2xl">
                
                {/* Текстовая часть */}
                <div className="p-4 text-center pt-5 pb-4">
                  <h3 className="font-semibold text-black dark:text-white text-[17px] leading-tight">
                    Доверять этому компьютеру?
                  </h3>
                  <p className="text-[13px] text-gray-600 dark:text-gray-300 mt-2 leading-snug">
                    Ваши настройки и данные будут доступны с этого компьютера при подключении.
                  </p>
                </div>
                
                {/* Разделитель */}
                <div className="w-full h-[1px] bg-gray-300 dark:bg-gray-600"></div>
                
                {/* Кнопка Провала (Доверять) */}
                <button 
                  onClick={() => onChoice(failChoice?.id)} 
                  className="w-full py-3.5 text-[17px] text-blue-500 font-normal hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
                >
                  {failChoice?.text || "Доверять"}
                </button>
                
                {/* Разделитель */}
                <div className="w-full h-[1px] bg-gray-300 dark:bg-gray-600"></div>

                {/* Кнопка Победы (Не доверять) */}
                <button 
                  onClick={() => onChoice(successChoice?.id)} 
                  className="w-full py-3.5 text-[17px] text-blue-500 font-semibold hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
                >
                  {successChoice?.text || "Не доверять"}
                </button>

              </div>
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(255, 255, 255, 0.05);
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(255, 255, 255, 0.1);
        }
      `}</style>
    </div>
  );
}
