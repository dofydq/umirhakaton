'use client';
import React, { useState } from 'react';

interface Props {
  event: any;
  onChoice: (choiceId: string) => void;
}

export default function PosTerminalClient({ event, onChoice }: Props) {
  // Стейт: нашел ли игрок скиммер (кликнул ли на подозрительную накладку)
  const [isSkimmerFound, setIsSkimmerFound] = useState(false);

  // Находим нужные ID ответов из базы
  const successChoice = event?.choices?.find((c: any) => c.is_correct);
  const failChoice = event?.choices?.find((c: any) => !c.is_correct);

  return (
    <div className="absolute inset-0 w-full h-full bg-[#0d0f14] flex items-center justify-center overflow-hidden font-sans p-4 md:p-8 select-none">
      
      {/* Главный контейнер (16:9) */}
      <div className="flex flex-col md:flex-row items-center justify-center gap-12 w-full h-full max-w-5xl">

        {/* ЛЕВАЯ ПАНЕЛЬ: Контекст и Кнопки */}
        <div className="flex-1 bg-[#1a1c25]/90 backdrop-blur-3xl p-8 rounded-[2.5rem] border border-white/10 max-w-md shadow-[0_50px_100px_rgba(0,0,0,0.5)] z-10 transition-all ring-1 ring-white/5">
          <div className="flex items-center gap-4 mb-8">
            <div className="w-14 h-14 bg-amber-500/10 rounded-2xl flex items-center justify-center text-3xl border border-amber-500/20 shadow-inner">
              ☕
            </div>
            <div>
              <h2 className="text-2xl font-black text-white uppercase tracking-tight leading-none">Оплата заказа</h2>
              <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest mt-2 block">Terminal_Audit_Live</span>
            </div>
          </div>
          
          <div className="space-y-4 mb-10">
            <p className="text-slate-400 text-sm leading-relaxed font-medium uppercase tracking-tight opacity-90">
              Бариста пробивает ваш капучино. Сумма к оплате: <strong>350 ₽</strong>. Терминал готов к работе.
            </p>
            {!isSkimmerFound ? (
              <div className="p-5 bg-amber-500/5 border border-amber-500/20 rounded-2xl">
                <span className="block text-amber-400 text-[11px] font-black uppercase tracking-[0.2em] animate-pulse leading-relaxed">
                  ⚠️ СОВЕТ: Возьмите за привычку осматривать терминал перед тем, как прикладывать карту.
                </span>
              </div>
            ) : (
              <div className="p-5 bg-rose-500/5 border border-rose-500/20 rounded-2xl">
                <span className="block text-rose-400 text-[11px] font-black uppercase tracking-[0.2em] leading-relaxed">
                  УГРОЗА ОБНАРУЖЕНА! Вы заметили, что картоприемник подозрительно выпирает. Это скиммер для кражи данных вашей карты.
                </span>
              </div>
            )}
          </div>

          <div className="flex flex-col gap-3">
            {/* Кнопка ПРОВАЛА - доступна изначально */}
            <button
              onClick={() => onChoice(failChoice?.id)}
              disabled={isSkimmerFound}
              className={`w-full py-4.5 rounded-2xl font-black text-[10px] uppercase tracking-[0.3em] transition-all duration-500 active:scale-95 flex items-center justify-center gap-2 ${
                isSkimmerFound 
                  ? 'bg-slate-800 text-slate-600 cursor-not-allowed opacity-50 border border-white/5' 
                  : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-xl shadow-indigo-900/40 border border-indigo-400/20'
              }`}
            >
              <span>💳 Приложить карту</span>
            </button>

            {/* Кнопка ПОБЕДЫ - появляется только если нашли скиммер */}
            {isSkimmerFound && (
              <button
                onClick={() => onChoice(successChoice?.id)}
                className="w-full py-4.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-2xl font-black text-[10px] uppercase tracking-[0.3em] shadow-xl shadow-emerald-900/40 transition-all animate-in fade-in slide-in-from-bottom-2 duration-700 active:scale-95 border border-emerald-400/20 flex items-center justify-center gap-2"
              >
                <span>Отказаться / Оплатить по СБП</span>
              </button>
            )}
          </div>
        </div>

        {/* ПРАВАЯ ПАНЕЛЬ: Физический POS-терминал */}
        <div className="relative w-[340px] h-full flex items-center justify-center z-10">
          
          {/* Размытый фон (стойка кафе) */}
          <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1554118811-1e0d58224f24?q=80&w=600&auto=format&fit=crop')] bg-cover bg-center opacity-30 blur-[6px] rounded-[3rem] -z-10 scale-110"></div>

          {/* Корпус терминала */}
          <div className="relative w-[280px] h-[520px] bg-[#1a1c23] border-[8px] border-[#2c2f3a] rounded-b-[4rem] rounded-t-[2rem] shadow-[0_50px_100px_rgba(0,0,0,0.8)] flex flex-col items-center pt-10 ring-1 ring-white/10">
            
            {/* Экран терминала */}
            <div className="w-[230px] h-[120px] bg-[#9eaa76] rounded-xl border-[6px] border-[#383c48] flex flex-col items-center justify-center shadow-[inset_0_4px_12px_rgba(0,0,0,0.4)] mb-10 relative overflow-hidden">
               {/* Эффект пиксельной сетки экрана */}
               <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI0IiBoZWlnaHQ9IjQiPjxyZWN0IHdpZHRoPSI0IiBoZWlnaHQ9IjQiIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4wNSIvPjwvc3ZnPg==')] opacity-40 pointer-events-none"></div>
               <span className="text-slate-800 font-mono text-[10px] font-black tracking-widest opacity-60">СУММА ОПЛАТЫ:</span>
               <div className="flex items-baseline gap-1 mt-2">
                 <span className="text-slate-900 font-mono text-4xl font-black tracking-tighter">350.00</span>
                 <span className="text-slate-800 font-mono text-lg font-black">₽</span>
               </div>
               {!isSkimmerFound && (
                 <div className="mt-4 px-3 py-1 bg-slate-800/10 rounded flex items-center gap-2">
                    <div className="w-1.5 h-1.5 bg-slate-800 rounded-full animate-pulse" />
                    <span className="text-slate-800 font-mono text-[9px] font-black uppercase tracking-widest">Ждем карту...</span>
                 </div>
               )}
            </div>

            {/* Клавиатура */}
            <div className="grid grid-cols-3 gap-4 w-[210px] px-2">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, '✖', 0, '✔'].map((key, idx) => (
                <div 
                  key={idx} 
                  className={`h-12 rounded-lg flex items-center justify-center font-black text-sm shadow-[0_4px_0_rgba(0,0,0,1)] border-t border-white/5 transition-all
                    ${key === '✔' ? 'bg-emerald-600/20 text-emerald-500' : key === '✖' ? 'bg-rose-600/20 text-rose-500' : 'bg-[#2a2d36] text-slate-500'}
                  `}
                >
                  {key}
                </div>
              ))}
            </div>

            {/* ИНТЕРАКТИВНАЯ ЧАСТЬ: Скиммер (Накладка на картоприемник) */}
            {/* Базовый, настоящий слот (скрыт под скиммером) */}
            <div className="absolute top-[-12px] w-[200px] h-[24px] bg-[#383c48] rounded-t-2xl border-t-2 border-white/10 shadow-inner overflow-hidden">
               <div className="w-full h-1 bg-black/40 mt-2" />
            </div>
            
            {/* Фальшивая накладка */}
            <div 
              onClick={() => setIsSkimmerFound(true)}
              className={`absolute top-[-30px] w-[220px] h-[45px] bg-[#16181d] rounded-2xl border border-white/5 shadow-[0_-10px_30px_rgba(0,0,0,0.6)] cursor-pointer flex items-center justify-center transition-all duration-700 ease-[cubic-bezier(0.34,1.56,0.64,1)] z-20 ${
                isSkimmerFound 
                  ? '-translate-y-16 -rotate-6 border-rose-500 shadow-[0_0_30px_rgba(244,63,94,0.4)] pointer-events-none' 
                  : 'translate-y-0 hover:-translate-y-2'
              }`}
            >
              {/* Щель для карты */}
              <div className="w-[160px] h-[6px] bg-black rounded-full border-b border-white/10"></div>
              
              {/* Подсказка при наведении */}
              {!isSkimmerFound && (
                <div className="absolute -top-10 bg-black/90 backdrop-blur-md text-white text-[9px] font-black px-4 py-2 rounded-xl opacity-0 hover:opacity-100 transition-opacity border border-white/10 flex items-center gap-2">
                  <div className="w-1.5 h-1.5 bg-amber-500 rounded-full animate-ping" /> ОСМОТРЕТЬ
                </div>
              )}

              {/* Ярлык "Скиммер" при обнаружении */}
              <div className={`absolute -top-10 bg-rose-600 text-white text-[9px] font-black px-4 py-2 rounded-xl transition-all duration-500 shadow-xl shadow-rose-900/40 ${isSkimmerFound ? 'opacity-100 scale-100' : 'opacity-0 scale-90'}`}>
                ОБНАРУЖЕН СКIMMЕР!
              </div>
            </div>

          </div>
        </div>

      </div>
    </div>
  );
}
