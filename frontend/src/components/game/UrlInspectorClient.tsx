'use client';
import React from 'react';
import { Lock, ArrowLeft, ArrowRight, RotateCw, MoreVertical, ShieldAlert } from 'lucide-react';

interface UrlInspectorClientProps {
  event: any;
  onApply: (choiceId: string) => void;
}

export default function UrlInspectorClient({ event, onApply }: UrlInspectorClientProps) {
  const payload = event.payload || {};
  const choices = event.choices || [];
  
  const realUrl = payload.real_url || 'http://google-account-verify.sh-tools.net/login';
  const displayText = payload.display_text || 'accounts.google.com';
  const body = payload.body || '';
  
  const cancelChoice = choices.find((c: any) => c.text.toLowerCase().includes('блокир') || c.text.toLowerCase().includes('отмен')) || choices[0];
  const proceedChoice = choices.find((c: any) => c.text.toLowerCase().includes('автори') || c.text.toLowerCase().includes('далее')) || choices[1];

  return (
    <div className="flex flex-col h-full bg-white font-sans overflow-hidden select-none">
      {/* Real Browser-like Header */}
      <div className="shrink-0 bg-[#f1f3f4] border-b border-gray-300 p-2 flex items-center gap-3">
        {/* Navigation Controls */}
        <div className="flex gap-4 text-gray-600 px-2">
          <ArrowLeft size={18} className="opacity-40" />
          <ArrowRight size={18} className="opacity-40" />
          <RotateCw size={18} className="opacity-80 cursor-pointer" />
        </div>
        
        {/* Address Bar - THIS IS THE KEY FOR THE TASK */}
        <div className="flex-1 flex items-center gap-3 bg-white border border-gray-200 rounded-full px-5 py-1.5 shadow-sm">
          <div className="flex items-center gap-1.5 text-gray-500">
             {!realUrl.startsWith('https') && <ShieldAlert size={14} className="text-gray-400" />}
             <Lock size={14} className={realUrl.startsWith('https') ? "text-green-600" : "text-gray-400"} />
          </div>
          <span className="text-[13px] font-sans text-gray-800 tracking-tight overflow-hidden text-ellipsis whitespace-nowrap">
            <span className="text-gray-400">http://</span>
            <span className="font-medium">{realUrl.replace('http://', '').replace('https://', '')}</span>
          </span>
          <div className="ml-auto text-gray-400">
             <MoreVertical size={16} />
          </div>
        </div>
        
        <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold text-xs">A</div>
      </div>

      {/* Full Screen Google Login Simulation */}
      <div className="flex-1 flex flex-col items-center pt-20 overflow-y-auto bg-white px-6">
        <div className="w-full max-w-[450px] border border-gray-200 rounded-lg p-10 space-y-8 animate-in fade-in duration-700">
           {/* Google Logo */}
           <div className="flex justify-center pb-2">
              <div className="text-3xl font-bold tracking-tight text-slate-900 flex gap-0.5">
                  <span className="text-[#4285F4]">G</span>
                  <span className="text-[#EA4335]">o</span>
                  <span className="text-[#FBBC05]">o</span>
                  <span className="text-[#4285F4]">g</span>
                  <span className="text-[#34A853]">l</span>
                  <span className="text-[#EA4335]">e</span>
              </div>
           </div>

           <div className="text-center space-y-2">
              <h2 className="text-2xl font-normal text-gray-900">Вход</h2>
              <p className="text-base text-gray-800">Переход в сервис «HomeOffice_Tools»</p>
           </div>

           {/* Input Field */}
           <div className="space-y-6">
              <div className="relative group">
                 <input 
                    type="text" 
                    readOnly 
                    placeholder="Эл. почта или номер телефона"
                    className="w-full h-[56px] border border-gray-300 rounded px-4 text-gray-900 text-lg focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all outline-none"
                 />
                 <div className="absolute left-4 -top-2.5 px-1 bg-white text-xs text-gray-500 hidden group-focus-within:block">Эл. почта или номер телефона</div>
              </div>
              <div className="text-sm text-blue-600 font-bold hover:underline cursor-pointer">Забыли адрес эл. почты?</div>
           </div>

           <div className="text-sm text-gray-600 leading-relaxed pt-2">
              {body || "Чтобы продолжить, Google предоставит приложению HomeOffice_Tools ваши имя, адрес электронной почты и фотографию профиля."}
           </div>

           {/* Google's Footer Actions */}
           <div className="flex justify-between items-center pt-6">
              <button className="text-blue-600 font-bold text-sm px-4 py-2 rounded hover:bg-blue-50 transition-colors">Создать аккаунт</button>
              <button className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-2.5 rounded font-bold text-sm shadow-sm transition-all focus:ring-2 focus:ring-blue-300">Далее</button>
           </div>
        </div>

        {/* Browser bottom text */}
        <div className="max-w-[450px] w-full flex justify-between pt-6 text-xs text-gray-500 font-normal">
           <span>Русский</span>
           <div className="flex gap-6">
              <span className="hover:text-gray-700 cursor-pointer">Справка</span>
              <span className="hover:text-gray-700 cursor-pointer">Конфиденциальность</span>
              <span className="hover:text-gray-700 cursor-pointer">Условия</span>
           </div>
        </div>
      </div>

      {/* Decision Footer - Fixed at bottom for gameplay */}
      <div className="shrink-0 bg-[#0d111d] p-4 flex justify-end gap-4 border-t border-white/10">
          <button 
            onClick={() => cancelChoice?.id && onApply(cancelChoice.id)}
            className="px-8 py-3 bg-white/5 hover:bg-white/10 border border-white/20 rounded-xl text-xs font-bold text-slate-300 transition-all uppercase tracking-widest active:scale-95"
          >
            {cancelChoice?.text || 'Заблокировать запрос'}
          </button>
          <button 
            onClick={() => proceedChoice?.id && onApply(proceedChoice.id)}
            className="px-10 py-3 bg-blue-600 hover:bg-blue-500 rounded-xl text-xs font-bold text-white shadow-xl shadow-blue-500/20 transition-all uppercase tracking-widest active:scale-95"
          >
            {proceedChoice?.text || 'Авторизоваться'}
          </button>
      </div>
    </div>
  );
}
