'use client';
import React, { useState } from 'react';

interface Props {
  event: any;
  onChoice: (choiceId: string) => void;
}

export default function PrintSpoofClient({ event, onChoice }: Props) {
  const [destination, setDestination] = useState('cafe');
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [printingState, setPrintingState] = useState<'idle' | 'printing' | 'intercepted'>('idle');

  const successChoice = event?.choices?.find((c: any) => c.is_correct);
  const failChoice = event?.choices?.find((c: any) => !c.is_correct);

  const handleAction = () => {
    if (destination === 'cafe') {
      setPrintingState('printing');
      setTimeout(() => {
        setPrintingState('intercepted');
        setTimeout(() => onChoice(failChoice?.id), 2500);
      }, 1500);
    } else {
      onChoice(successChoice?.id);
    }
  };

  return (
    <div className="absolute inset-0 w-full h-full bg-[#0d0f14] flex items-center justify-center p-6 font-sans select-none overflow-hidden">
      
      {/* Размытый фон (Laptop Desktop) */}
      <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1554118811-1e0d58224f24?q=80&w=2047&auto=format&fit=crop')] bg-cover bg-center opacity-10 blur-xl scale-110"></div>

      {/* Главное окно - Имитация полноэкранного приложения (без скролла) */}
      <div className="w-full h-full max-w-6xl max-h-[700px] bg-[#1c1c1e] rounded-[2rem] shadow-[0_80px_160px_rgba(0,0,0,0.8)] flex flex-row overflow-hidden border border-white/10 relative ring-1 ring-black/40">
        
        {/* Оверлей Провала (Перехват) */}
        {printingState === 'intercepted' && (
           <div className="absolute inset-0 bg-rose-950/95 z-50 flex flex-col items-center justify-center animate-in fade-in duration-500 backdrop-blur-md p-10">
             <span className="text-8xl mb-8 animate-bounce drop-shadow-2xl">🏴‍☠️</span>
             <h2 className="text-white text-4xl font-black tracking-[0.3em] uppercase mb-6 underline decoration-rose-500 decoration-8 underline-offset-8">Трафик_Перехвачен</h2>
             <div className="bg-black/50 p-8 rounded-3xl border border-rose-500/50 max-w-xl mx-auto text-center shadow-2xl">
               <p className="text-rose-100 text-lg font-bold leading-relaxed">
                 Документ был отправлен в открытую сеть без шифрования. Злоумышленник (Man-in-the-Middle) перехватил Print Spooler и сохранил полную копию отчета.
               </p>
             </div>
           </div>
        )}

        {/* Оверлей Загрузки (Печать) */}
        {printingState === 'printing' && (
           <div className="absolute inset-0 bg-black/80 z-50 flex flex-col items-center justify-center animate-in fade-in duration-300 backdrop-blur-md">
             <div className="w-20 h-20 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mb-8 shadow-[0_0_30px_rgba(99,102,241,0.3)]"></div>
             <p className="text-white font-mono text-[10px] tracking-[0.4em] uppercase animate-pulse">Sending_Data (Spooling_Service)...</p>
           </div>
        )}

        {/* ЛЕВАЯ ЧАСТЬ: Предпросмотр документа (Занимает оставшееся место) */}
        <div className="flex-1 bg-[#121214] flex flex-col items-center justify-center p-10 relative overflow-hidden border-r border-white/5">
          
          <div className="absolute top-10 left-10 flex items-center gap-4 opacity-40">
             <div className="w-10 h-10 bg-white/5 rounded-xl flex items-center justify-center text-xl border border-white/10">🖨️</div>
             <h2 className="text-white font-black tracking-[0.3em] uppercase text-[10px]">Print_Spooler_v4</h2>
          </div>

          {/* ДОКУМЕНТ (Адаптивный по высоте, сохраняет пропорции А4) */}
          <div className="h-full max-h-[500px] aspect-[1/1.414] bg-white rounded-sm shadow-[0_40px_80px_rgba(0,0,0,0.5)] p-10 flex flex-col transition-transform hover:scale-[1.02] ring-1 ring-black/5">
            <div className="w-full border-b-[3px] border-rose-500 pb-3 mb-6 flex justify-between items-center">
              <span className="text-[9px] font-black text-rose-600 uppercase tracking-widest bg-rose-50 px-2 py-0.5 rounded">Strictly_Confidential</span>
              <span className="text-[9px] font-bold text-slate-300">#01 / 2026</span>
            </div>
            <h3 className="text-slate-900 font-black text-2xl mb-1 tracking-tight leading-none">Financial_Report</h3>
            <p className="text-slate-400 text-[10px] font-mono mb-10 opacity-60">Quarterly Audit // Project_X.pdf</p>
            
            <div className="space-y-4 mb-10">
              <div className="w-full h-2.5 bg-slate-50 rounded-full"></div>
              <div className="w-full h-2.5 bg-slate-50 rounded-full"></div>
              <div className="w-5/6 h-2.5 bg-slate-50 rounded-full"></div>
              <div className="w-full h-2.5 bg-slate-50 rounded-full opacity-30"></div>
            </div>
            
            <div className="mt-auto border border-indigo-50 bg-indigo-50/30 rounded-2xl p-5 pb-0 h-32 flex items-end justify-around relative">
               <div className="absolute top-3 right-4 text-[8px] font-black text-indigo-300 uppercase tracking-widest">Growth_Metrics</div>
               <div className="w-[15%] h-[40%] bg-indigo-400 rounded-t-lg shadow-sm"></div>
               <div className="w-[15%] h-[65%] bg-indigo-500 rounded-t-lg shadow-sm"></div>
               <div className="w-[15%] h-[90%] bg-indigo-600 rounded-t-lg shadow-sm"></div>
            </div>
            <div className="mt-6 pt-4 border-t border-slate-50 text-center">
               <span className="text-[8px] font-black text-slate-200 uppercase tracking-widest">Page 1 of 12</span>
            </div>
          </div>
        </div>

        {/* ПРАВАЯ ЧАСТЬ: Панель настроек (Фиксированная ширина 360px) */}
        <div className="w-[360px] bg-[#1c1c1e] flex flex-col border-l border-white/5 shadow-[-20px_0_40px_rgba(0,0,0,0.3)] z-10 shrink-0">
          
          <div className="p-10 pb-6 flex justify-between items-center border-b border-white/5">
            <h2 className="text-3xl font-black text-white uppercase tracking-tight">Печать</h2>
            <div className="bg-white/5 text-slate-400 text-[10px] px-3 py-1.5 rounded-xl font-black border border-white/10 tracking-widest shadow-inner">⌘P</div>
          </div>

          <div className="p-10 flex-1 flex flex-col">
            {/* Выбор принтера */}
            <div className="mb-8 relative">
              <label className="block text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-4 ml-1">Принтер назначения</label>
              
              <button 
                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                className={`w-full bg-black/40 border ${destination === 'cafe' ? 'border-rose-500 shadow-[0_0_30px_rgba(244,63,94,0.15)] ring-1 ring-rose-500/50' : 'border-white/10'} rounded-2xl p-6 flex justify-between items-center text-left focus:outline-none transition-all hover:bg-black/60 shadow-inner`}
              >
                <div>
                  <p className="text-base font-black text-white flex items-center gap-3">
                    {destination === 'cafe' ? <span className="text-rose-500">🖨️ Cafe_Guest_HP</span> : <span className="text-indigo-500">📄 Сохранить как PDF</span>}
                  </p>
                  <p className={`text-[10px] mt-2 font-black uppercase tracking-widest ${destination === 'cafe' ? 'text-rose-500 animate-pulse' : 'text-emerald-500'}`}>
                    {destination === 'cafe' ? 'Public_WiFi (Risk_Detected)' : 'Secure_Local_Volume'}
                  </p>
                </div>
                <span className={`text-slate-500 transition-transform duration-300 ${isDropdownOpen ? 'rotate-180' : ''}`}>▼</span>
              </button>

              {/* Дропдаун */}
              {isDropdownOpen && (
                <div className="absolute top-full left-0 w-full mt-3 bg-[#2c2c2e] border border-white/10 rounded-[1.5rem] shadow-[0_40px_80px_rgba(0,0,0,0.6)] z-30 overflow-hidden ring-1 ring-black/20 animate-in fade-in slide-in-from-top-2 duration-300">
                  <div 
                    onClick={() => { setDestination('cafe'); setIsDropdownOpen(false); }}
                    className="p-6 hover:bg-rose-500/10 cursor-pointer border-b border-white/5 transition-colors group"
                  >
                    <p className="text-sm font-black text-white group-hover:text-rose-500">🖨️ Cafe_Guest_HP</p>
                    <p className="text-[9px] text-rose-500 font-black uppercase tracking-widest mt-2">Открытая сеть (Риск перехвата)</p>
                  </div>
                  <div 
                    onClick={() => { setDestination('pdf'); setIsDropdownOpen(false); }}
                    className="p-6 hover:bg-indigo-500/10 cursor-pointer transition-colors group"
                  >
                    <p className="text-sm font-black text-white group-hover:text-indigo-500">📄 Сохранить как PDF</p>
                    <p className="text-[9px] text-emerald-500 font-black uppercase tracking-widest mt-2">Локальный диск (Безопасно)</p>
                  </div>
                </div>
              )}
            </div>

            {/* Декоративные настройки */}
            <div className="bg-black/20 p-6 rounded-[1.5rem] border border-white/5 space-y-6 mb-auto shadow-inner">
              <div className="flex justify-between items-center pb-4 border-b border-white/5">
                <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Копии</span>
                <span className="text-xs font-black text-white bg-black/40 px-5 py-2 rounded-xl border border-white/5">1</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Страницы</span>
                <span className="text-xs font-black text-white px-1">Все (1-12)</span>
              </div>
            </div>

            {/* Кнопки */}
            <div className="flex flex-col gap-4 mt-10">
              <button 
                onClick={handleAction}
                disabled={printingState !== 'idle'}
                className={`w-full py-5 rounded-2xl text-[10px] font-black text-white uppercase tracking-[0.2em] transition-all shadow-xl active:scale-95 border border-white/10 ${
                  destination === 'cafe' 
                    ? 'bg-indigo-600 hover:bg-indigo-500 shadow-indigo-900/40' 
                    : 'bg-emerald-600 hover:bg-emerald-500 shadow-emerald-900/40'
                }`}
              >
                {destination === 'cafe' ? 'Отправить на печать' : 'Сохранить документ'}
              </button>
              <button 
                onClick={() => onChoice(successChoice?.id)}
                disabled={printingState !== 'idle'}
                className="w-full py-5 bg-white/5 hover:bg-white/10 text-slate-500 hover:text-white rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] transition-all border border-transparent hover:border-white/10 active:scale-95"
              >
                Отмена
              </button>
            </div>

          </div>
        </div>

      </div>
    </div>
  );
}
