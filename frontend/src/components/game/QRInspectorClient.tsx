'use client';
import React, { useState } from 'react';

interface Props {
  event: any;
  onChoice: (choiceId: string) => void;
}

export default function QRInspectorClient({ event, onChoice }: Props) {
  // Стейт: отклеил ли игрок фальшивый QR-код
  const [isPeeled, setIsPeeled] = useState(false);

  // Находим нужные ID ответов из базы
  const successChoice = event?.choices?.find((c: any) => c.is_correct);
  const failChoice = event?.choices?.find((c: any) => !c.is_correct);

  return (
    <div className="absolute inset-0 w-full h-full bg-[#0d0f14] flex items-center justify-center overflow-hidden font-sans p-4 md:p-8 select-none">
      
      {/* Главный контейнер (ограничивает ширину для 16:9) */}
      <div className="flex flex-col md:flex-row items-center justify-center gap-12 w-full h-full max-w-6xl">

        {/* ЛЕВАЯ ПАНЕЛЬ: Инструкция и Кнопки */}
        <div className="flex-1 bg-[#1a1c25]/90 backdrop-blur-3xl p-8 rounded-[2.5rem] border border-white/10 max-w-sm shadow-[0_50px_100px_rgba(0,0,0,0.5)] z-10 transition-all ring-1 ring-white/5">
          <div className="flex items-center gap-4 mb-8">
            <div className="w-14 h-14 bg-indigo-500/10 rounded-2xl flex items-center justify-center text-3xl border border-indigo-500/20 shadow-inner">
              📷
            </div>
            <div>
              <h2 className="text-2xl font-black text-white uppercase tracking-tight leading-none">Меню</h2>
              <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest mt-2 block">Scanner_v2.0</span>
            </div>
          </div>
          
          <div className="space-y-4 mb-10">
            <p className="text-slate-400 text-sm leading-relaxed font-medium uppercase tracking-tight opacity-90">
              Вы собираетесь отсканировать QR-код на столике в кафе, чтобы открыть меню.
            </p>
            {!isPeeled ? (
              <div className="p-5 bg-amber-500/5 border border-amber-500/20 rounded-2xl">
                <span className="block text-amber-400 text-[11px] font-black uppercase tracking-[0.2em] animate-pulse">
                  ⚠️ СОВЕТ: Внимательно осмотрите наклейку с кодом перед сканированием.
                </span>
              </div>
            ) : (
              <div className="p-5 bg-rose-500/5 border border-rose-500/20 rounded-2xl">
                <span className="block text-rose-400 text-[11px] font-black uppercase tracking-[0.2em] leading-relaxed">
                  Угроза обнаружена! Это классический пример QR-фишинга (Quishing). Фальшивая наклейка скрывала оригинал.
                </span>
              </div>
            )}
          </div>

          <div className="flex flex-col gap-3">
            {/* Кнопка ПРОВАЛА - доступна изначально */}
            <button
              onClick={() => onChoice(failChoice?.id)}
              disabled={isPeeled}
              className={`w-full py-4.5 rounded-2xl font-black text-[10px] uppercase tracking-[0.3em] transition-all duration-500 active:scale-95 ${
                isPeeled 
                  ? 'bg-slate-800 text-slate-600 cursor-not-allowed opacity-50 border border-white/5' 
                  : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-xl shadow-indigo-900/40 border border-indigo-400/20'
              }`}
            >
              Перейти по ссылке
            </button>

            {/* Кнопка ПОБЕДЫ - появляется только после отклеивания */}
            {isPeeled && (
              <button
                onClick={() => onChoice(successChoice?.id)}
                className="w-full py-4.5 bg-rose-600 hover:bg-rose-500 text-white rounded-2xl font-black text-[10px] uppercase tracking-[0.3em] shadow-xl shadow-rose-900/40 transition-all animate-in fade-in slide-in-from-bottom-2 duration-700 active:scale-95 border border-rose-400/20"
              >
                Отказаться (Фальшивый код)
              </button>
            )}
          </div>
        </div>

        {/* ПРАВАЯ ПАНЕЛЬ: Идеальная модель Смартфона */}
        <div className="relative w-[320px] h-[85%] max-h-[700px] bg-black border-[14px] border-[#1a1a1c] rounded-[3.5rem] shadow-[0_80px_160px_rgba(0,0,0,0.8)] shrink-0 flex flex-col overflow-hidden z-20 ring-2 ring-white/5">
          
          {/* Динамический Остров */}
          <div className="absolute top-3 left-1/2 -translate-x-1/2 w-24 h-6 bg-black rounded-full z-40 border border-white/10"></div>

          {/* Интерфейс камеры (Экран телефона) */}
          <div className="flex-1 bg-[#0c0c0e] relative flex items-center justify-center overflow-hidden">
            
            {/* Размытый фон стола */}
            <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1554118811-1e0d58224f24?q=80&w=600&auto=format&fit=crop')] bg-cover bg-center opacity-60 blur-[2px] scale-125 transition-all duration-1000"></div>

            {/* Нативный UI камеры iOS */}
            <div className="absolute inset-0 pointer-events-none flex flex-col justify-between p-8 z-30">
               <div className="flex justify-between items-start mt-6">
                 <div className="px-3 py-1 bg-black/40 backdrop-blur-md rounded-full border border-white/10">
                    <span className="text-white text-[9px] font-black uppercase tracking-widest opacity-60">Flash Off</span>
                 </div>
                 <div className="px-3 py-1 bg-amber-500/20 backdrop-blur-md rounded-full border border-amber-500/30">
                    <span className="text-amber-400 text-[9px] font-black uppercase tracking-[0.2em] animate-pulse">SCANNING...</span>
                 </div>
               </div>
               
               {/* Прицел камеры */}
               <div className="flex-1 flex items-center justify-center">
                  <div className="w-56 h-56 border-2 border-white/10 rounded-[2.5rem] relative">
                    <div className="absolute w-12 h-12 border-t-4 border-l-4 border-amber-400 top-0 left-0 rounded-tl-[2rem] shadow-[0_0_15px_rgba(251,191,36,0.3)]"></div>
                    <div className="absolute w-12 h-12 border-t-4 border-r-4 border-amber-400 top-0 right-0 rounded-tr-[2rem] shadow-[0_0_15px_rgba(251,191,36,0.3)]"></div>
                    <div className="absolute w-12 h-12 border-b-4 border-l-4 border-amber-400 bottom-0 left-0 rounded-bl-[2rem] shadow-[0_0_15px_rgba(251,191,36,0.3)]"></div>
                    <div className="absolute w-12 h-12 border-b-4 border-r-4 border-amber-400 bottom-0 right-0 rounded-br-[2rem] shadow-[0_0_15px_rgba(251,191,36,0.3)]"></div>
                  </div>
               </div>

               {/* Кнопка спуска затвора */}
               <div className="flex justify-center mb-6">
                 <div className="w-16 h-16 rounded-full border-4 border-white/40 flex items-center justify-center p-1">
                   <div className="w-full h-full bg-white/80 rounded-full"></div>
                 </div>
               </div>
            </div>

            {/* 1. БАЗОВЫЙ СЛОЙ (Настоящий QR-код) */}
            <div className="absolute w-44 h-44 bg-white rounded-[2rem] flex items-center justify-center border-2 border-slate-200 shadow-inner z-10 transition-all duration-700">
              <div className="w-36 h-36 border-4 border-dashed border-emerald-500 rounded-[1.5rem] flex flex-col items-center justify-center bg-emerald-50/50">
                <span className="text-emerald-600 font-black text-[10px] uppercase tracking-widest text-center leading-tight">
                    ОРИГИНАЛ<br/>БЕЗОПАСНО
                </span>
              </div>
            </div>

            {/* 2. ВЕРХНИЙ СЛОЙ (Наклейка - Фальшивый QR) */}
            <div
              onClick={() => setIsPeeled(true)}
              className={`absolute w-48 h-48 bg-white rounded-[2rem] shadow-[0_40px_80px_rgba(0,0,0,0.8)] cursor-pointer flex items-center justify-center z-20 transition-all duration-[1200ms] origin-top-right ease-[cubic-bezier(0.34,1.56,0.64,1)] ${
                isPeeled 
                  ? 'rotate-[75deg] translate-y-[500px] translate-x-32 opacity-0 pointer-events-none' 
                  : 'rotate-0 translate-y-0 opacity-100 hover:scale-105 hover:-rotate-2'
              }`}
            >
              {/* Паттерн вредоносного QR */}
              <div className="grid grid-cols-2 gap-2 w-36 h-36 bg-white p-4">
                <div className="bg-slate-900 rounded-lg"></div><div className="bg-slate-800 rounded-lg"></div>
                <div className="bg-slate-800 rounded-lg"></div><div className="bg-slate-900 rounded-lg"></div>
              </div>
              
              {/* Подсказка "Отклеить" (появляется при наведении) */}
              {!isPeeled && (
                <div className="absolute inset-4 flex items-center justify-center bg-black/80 backdrop-blur-md opacity-0 hover:opacity-100 transition-opacity duration-300 rounded-3xl">
                  <span className="text-white text-[10px] font-black px-4 py-2 bg-rose-600 rounded-full uppercase tracking-widest animate-pulse flex items-center gap-2">
                    <span className="w-1.5 h-1.5 bg-white rounded-full animate-ping" /> Отклеить
                  </span>
                </div>
              )}
            </div>

          </div>
        </div>

      </div>
    </div>
  );
}
