'use client';
import React, { useState } from 'react';

interface Props {
  event: any;
  onChoice: (choiceId: string) => void;
}

export default function CertificateSpoofClient({ event, onChoice }: Props) {
  const [installState, setInstallState] = useState<'idle' | 'installing' | 'compromised'>('idle');
  const [showHint, setShowHint] = useState(false);

  // Находим нужные ID ответов из базы
  const successChoice = event?.choices?.find((c: any) => c.is_correct);
  const failChoice = event?.choices?.find((c: any) => !c.is_correct);

  const handleInstall = () => {
    setInstallState('installing');
    setTimeout(() => {
      setInstallState('compromised');
      setTimeout(() => onChoice(failChoice?.id), 2500); // Переход к поражению
    }, 1500);
  };

  return (
    <div className="absolute inset-0 w-full h-full bg-[#0d0f14] flex items-center justify-center p-6 font-sans overflow-hidden select-none">
      
      {/* Размытый фон рабочего стола */}
      <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1554118811-1e0d58224f24?q=80&w=2047&auto=format&fit=crop')] bg-cover bg-center opacity-10 blur-xl scale-110"></div>

      {/* Оверлей ПРОВАЛА: Анимация перехвата */}
      {installState === 'compromised' && (
        <div className="absolute inset-0 bg-rose-900/95 z-50 flex flex-col items-center justify-center animate-in fade-in duration-500 backdrop-blur-lg p-10">
          <div className="text-7xl mb-8 animate-pulse drop-shadow-2xl">👁️‍🗨️</div>
          <h2 className="text-white text-4xl font-black tracking-[0.2em] uppercase mb-6 text-center underline decoration-rose-500 decoration-4 underline-offset-8">Ваш трафик перехвачен</h2>
          <div className="bg-black/40 p-8 rounded-3xl border border-rose-500/50 max-w-lg mx-auto text-center shadow-[0_0_50px_rgba(244,63,94,0.3)]">
            <p className="text-rose-100 text-lg leading-relaxed font-mono">
              <span className="text-rose-500 font-black">[CRITICAL_BREACH]</span><br/>
              Установка корневого сертификата позволила владельцу кафе расшифровать ваши HTTPS-соединения. Ваши пароли и персональные данные скомпрометированы.
            </p>
          </div>
        </div>
      )}

      {/* Оверлей ЗАГРУЗКИ */}
      {installState === 'installing' && (
        <div className="absolute inset-0 z-40 flex flex-col items-center justify-center backdrop-blur-md">
          <div className="bg-[#1c1c1e] p-10 rounded-[2rem] shadow-2xl flex flex-col items-center border border-white/10 ring-1 ring-black/40">
            <div className="w-16 h-16 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mb-6"></div>
            <p className="text-white font-black text-[10px] tracking-[0.3em] uppercase animate-pulse">Установка в систему...</p>
          </div>
        </div>
      )}

      {/* ГЛАВНОЕ ОКНО: Системный Alert (Компактный и отцентрированный) */}
      <div className={`relative w-full max-w-[500px] bg-[#1e1e1e] rounded-[2.5rem] shadow-[0_50px_100px_rgba(0,0,0,0.8)] flex flex-col border border-white/10 z-10 transition-all duration-500 ring-1 ring-black/40 ${installState !== 'idle' ? 'scale-90 opacity-0' : 'scale-100 opacity-100'}`}>
        
        {/* Шапка окна macOS style */}
        <div className="h-12 bg-[#2d2d2d] border-b border-white/5 flex items-center px-6 gap-2.5 shrink-0">
          <div className="w-3.5 h-3.5 rounded-full bg-rose-500/80"></div>
          <div className="w-3.5 h-3.5 rounded-full bg-amber-500/80"></div>
          <div className="w-3.5 h-3.5 rounded-full bg-emerald-500/80"></div>
          <span className="ml-auto text-[9px] font-black text-slate-500 tracking-[0.2em] uppercase">Security_Service</span>
        </div>

        <div className="p-10 flex flex-col items-center text-center">
          
          {/* Иконка */}
          <div className="w-24 h-24 mb-8 relative group">
            <div className="absolute inset-0 bg-indigo-500 rounded-[2rem] rotate-6 opacity-20 blur-sm"></div>
            <div className="absolute inset-0 bg-gradient-to-br from-indigo-500 to-indigo-700 rounded-[2rem] flex items-center justify-center text-5xl shadow-2xl border border-indigo-400 group-hover:scale-110 transition-transform">
              📜
            </div>
            {/* Значок угрозы */}
            <div className="absolute -bottom-2 -right-2 w-10 h-10 bg-amber-500 rounded-full flex items-center justify-center border-[5px] border-[#1e1e1e] text-black font-black text-lg animate-pulse shadow-xl">
              !
            </div>
          </div>

          <h2 className="text-2xl font-black text-white mb-2 leading-tight uppercase tracking-tight">
            Запрос на доверие
          </h2>
          
          <p className="text-[11px] font-bold text-slate-400 mb-8 uppercase tracking-widest leading-relaxed">
            Публичная сеть <span className="text-white bg-white/5 px-3 py-1 rounded-xl border border-white/10 ml-1">"COFFEE_FREE_WIFI"</span> требует установить профиль безопасности.
          </p>

          {/* Реалистичные данные сертификата */}
          <div className="w-full bg-black/40 rounded-3xl border border-white/5 p-6 mb-6 text-left shadow-inner space-y-4">
            <div className="flex justify-between items-center border-b border-white/5 pb-3">
              <span className="text-[9px] text-slate-500 uppercase font-black tracking-widest">Выдан кем</span>
              <span className="text-[10px] font-mono font-bold text-slate-300">Coffee_Fast_Net_CA</span>
            </div>
            <div className="flex justify-between items-center border-b border-white/5 pb-3">
              <span className="text-[9px] text-slate-500 uppercase font-black tracking-widest">Источник</span>
              <span className="text-[9px] font-black text-rose-500 font-bold bg-rose-500/10 px-3 py-1 rounded-full border border-rose-500/20 uppercase tracking-tighter">НЕИЗВЕСТНЫЙ_ИСТОЧНИК</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-[9px] text-slate-500 uppercase font-black tracking-widest">Привилегии</span>
              <span className="text-[10px] font-mono font-bold text-amber-500">Перехват SSL/TLS (MitM)</span>
            </div>
          </div>

          {/* Интерактивная подсказка */}
          <div className="w-full mb-8">
            <button 
              onClick={() => setShowHint(!showHint)}
              className="text-[10px] font-black text-indigo-400 hover:text-indigo-300 uppercase tracking-[0.2em] flex items-center justify-center gap-2 mx-auto transition-all active:scale-95"
            >
              {showHint ? 'Скрыть подробности ▲' : 'В чем опасность? ▼'}
            </button>
            
            {showHint && (
              <div className="mt-4 bg-rose-500/10 border border-rose-500/20 rounded-[1.5rem] p-5 text-left animate-in slide-in-from-top-2 duration-300">
                <span className="text-rose-500 font-black text-[9px] uppercase tracking-widest block mb-1">🚨 Угроза MitM (Man-in-the-Middle)</span>
                <p className="text-[11px] text-slate-300 font-bold leading-relaxed">
                  Корневой сертификат — это "паспортный стол" вашего устройства. Установив чужой сертификат, вы разрешаете администратору кафе притворяться любым сайтом (вашим банком, почтой) и читать вашу переписку в открытом виде.
                </p>
              </div>
            )}
          </div>

          {/* Кнопки действий */}
          <div className="w-full flex gap-4 mt-auto">
            <button 
              onClick={() => onChoice(successChoice?.id)} // Отмена = Победа
              disabled={installState !== 'idle'}
              className="flex-1 py-4.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-[1.25rem] text-[10px] font-black tracking-[0.2em] uppercase shadow-[0_20px_40px_rgba(99,102,241,0.2)] transition-all active:scale-95 border border-indigo-400/20"
            >
              Отменить
            </button>
            <button 
              onClick={handleInstall}
              disabled={installState !== 'idle'}
              className="flex-1 py-4.5 bg-white/5 hover:bg-rose-500/10 text-slate-500 hover:text-rose-200 border border-white/5 hover:border-rose-500/30 rounded-[1.25rem] text-[10px] font-black tracking-[0.2em] uppercase transition-all active:scale-95"
            >
              Установить
            </button>
          </div>

        </div>
      </div>

    </div>
  );
}
