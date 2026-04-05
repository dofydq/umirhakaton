'use client';
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Wifi, 
  Mic, 
  RefreshCw, 
  Users, 
  ShieldCheck, 
  AlertTriangle, 
  CheckCircle2, 
  Settings, 
  LayoutDashboard, 
  History, 
  Shield, 
  ChevronRight,
  MonitorSmartphone,
  Cpu,
  Power
} from 'lucide-react';

interface SmartVacuumClientProps {
  event: any;
  onApply: (choiceId: string) => void;
}

export default function SmartVacuumClient({ event, onApply }: SmartVacuumClientProps) {
  const [permissions, setPermissions] = useState({
    wifi: true,
    mic: true,
    contacts: true,
    updates: true,
  });

  const [setupState, setSetupState] = useState<'idle' | 'connecting' | 'success' | 'fail_leak' | 'fail_wifi' | 'fail_updates'>('idle');

  const choices = Array.isArray(event?.choices) ? event.choices : [];
  const successChoice = choices.find((c: any) => c.text.toLowerCase().includes('безопас')) ?? choices[0];
  const failChoice = choices.find((c: any) => !c.text.toLowerCase().includes('безопас')) ?? choices[1];

  const handleSetup = () => {
    if (!permissions.wifi || !permissions.updates || permissions.mic || permissions.contacts) {
      onApply(failChoice?.id);
    } else {
      onApply(successChoice?.id);
    }
  };

  const togglePermission = (key: keyof typeof permissions) => {
    if (setupState !== 'idle') return;
    setPermissions(prev => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div className="flex h-full w-full bg-[#0a0c10] text-slate-200 font-sans overflow-hidden select-none relative">
      {/* Background Decor */}
      <div className="absolute inset-0 opacity-10 pointer-events-none overflow-hidden">
         <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-blue-600/20 blur-[120px] rounded-full -translate-y-1/2 translate-x-1/2" />
         <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-emerald-600/10 blur-[100px] rounded-full translate-y-1/2 -translate-x-1/2" />
      </div>

      {/* Sidebar */}
      <div className="w-64 border-r border-white/5 bg-[#11131a] hidden md:flex flex-col z-10 shrink-0">
        <div className="p-8 pb-4">
           <div className="flex items-center gap-3 mb-8">
              <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-xl shadow-lg shadow-blue-900/20">🤖</div>
              <div>
                <h2 className="text-sm font-black text-white uppercase tracking-tighter">SmartClean</h2>
                <p className="text-[10px] text-slate-500 font-bold tracking-widest">ECOSYSTEM_V3</p>
              </div>
           </div>

           <nav className="space-y-1">
              <NavItem icon={<LayoutDashboard size={16} />} label="Обзор" />
              <NavItem icon={<MonitorSmartphone size={16} />} label="Конфигурация" active />
              <NavItem icon={<History size={16} />} label="Логи" />
              <NavItem icon={<Settings size={16} />} label="Система" />
           </nav>
        </div>
        
        <div className="mt-auto p-8">
           <div className="bg-white/5 border border-white/5 rounded-2xl p-4">
              <div className="flex items-center gap-2 mb-2">
                 <Shield size={12} className="text-blue-500" />
                 <span className="text-[9px] font-black uppercase tracking-widest text-slate-300">Статус защиты</span>
              </div>
              <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                 <div className="h-full w-2/3 bg-blue-600 rounded-full" />
              </div>
           </div>
        </div>
      </div>

      {/* Main Area */}
      <div className="flex-1 flex flex-col z-10 relative overflow-hidden">
        {/* Header */}
        <div className="px-10 py-6 border-b border-white/5 flex justify-between items-center bg-[#0d1016]/50 backdrop-blur-sm shrink-0">
           <div>
              <h1 className="text-xl font-black text-white tracking-tight leading-none mb-1">Настройка устройства</h1>
              <p className="text-slate-500 text-[10px] font-bold uppercase tracking-[0.2em]">Robot_Vacuum_S10 // Security_Dashboard</p>
           </div>
           {setupState === 'idle' && (
             <button 
               onClick={handleSetup}
               className="px-6 py-3 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-[10px] font-black uppercase tracking-[0.2em] shadow-[0_10px_25px_rgba(59,130,246,0.2)] transition-all active:scale-95 flex items-center gap-2"
             >
               Применить настройки <ChevronRight size={12} />
             </button>
           )}
        </div>

        {/* Content */}
        <div className="flex-1 px-10 py-5 overflow-hidden relative">
           <AnimatePresence mode="wait">
             {setupState === 'idle' ? (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.98 }}
                  className="h-full grid grid-cols-1 lg:grid-cols-2 gap-6 items-start"
                >
                  <div className="space-y-3">
                     <h3 className="text-[8px] font-black uppercase tracking-[0.4em] text-blue-500/80 flex items-center gap-2 mb-1">
                        <Cpu size={10} /> ПРАВА_ОБОРУДОВАНИЯ
                     </h3>
                     
                     <div className="grid gap-2">
                        <ModernToggle 
                          icon={<Wifi size={16} />} title="Сетевое соединение (Wi-Fi)"
                          desc="Требуется для облачного управления."
                          isActive={permissions.wifi} onClick={() => togglePermission('wifi')} 
                        />
                        <ModernToggle 
                          icon={<Mic size={16} />} title="Запись голоса (Микрофон)"
                          desc="Для голосовых команд."
                          isActive={permissions.mic} onClick={() => togglePermission('mic')} 
                        />
                        <ModernToggle 
                          icon={<Users size={16} />} title="Список контактов"
                          desc="Для синхронизации аккаунтов."
                          isActive={permissions.contacts} onClick={() => togglePermission('contacts')} 
                        />
                        <ModernToggle 
                          icon={<RefreshCw size={16} />} title="Сервис обновлений"
                          desc="Автоматические патчи."
                          isActive={permissions.updates} onClick={() => togglePermission('updates')} 
                        />
                     </div>
                  </div>

                  <div className="space-y-3">
                     <h3 className="text-[8px] font-black uppercase tracking-[0.4em] text-slate-500/80 mb-1">ИНФОРМАЦИЯ_УСТРОЙСТВА</h3>
                     <div className="bg-white/5 border border-white/5 rounded-[1.25rem] p-5 relative overflow-hidden group">
                        <div className="absolute -top-4 -right-4 p-4 text-white/[0.02] group-hover:text-blue-500/[0.05] transition-colors pointer-events-none">
                           <Power size={140} strokeWidth={3} />
                        </div>
                        <div className="relative z-10 space-y-3">
                            <div className="flex gap-4 items-center">
                               <div className="w-10 h-10 rounded-xl bg-blue-600/10 flex items-center justify-center text-blue-500 font-black text-lg border border-blue-500/20 shadow-xl">V3</div>
                               <div>
                                  <div className="text-white font-black text-sm leading-none mb-1">SmartClean S10</div>
                                  <div className="text-[8px] font-mono text-slate-500 uppercase tracking-widest leading-none">Firmware v1.0.4 r2</div>
                               </div>
                            </div>
                            <div className="pt-3 border-t border-white/5">
                               <div className="flex items-start gap-3 text-amber-500 bg-amber-500/5 p-3 rounded-xl border border-amber-500/10">
                                  <AlertTriangle size={12} className="shrink-0 mt-0.5" />
                                  <p className="text-[9px] font-bold leading-tight uppercase tracking-wider">
                                     Внимание: Устройство поставляется в режиме полной доступности.
                                  </p>
                               </div>
                            </div>
                            <div className="text-[9px] text-slate-500 font-medium leading-normal italic opacity-60">
                               Рекомендуется провести аудит прав перед первым запуском, чтобы исключить передачу избыточных данных.
                            </div>
                        </div>
                     </div>
                  </div>
                </motion.div>
             ) : (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }}
                  className="flex flex-col items-center justify-center h-full text-center max-w-2xl mx-auto"
                >
                   {setupState === 'connecting' ? (
                      <div className="flex flex-col items-center">
                        <div className="relative w-16 h-16 mb-6">
                           <div className="absolute inset-0 border-2 border-blue-500/10 rounded-full" />
                           <div className="absolute inset-0 border-2 border-blue-500 border-t-transparent rounded-full animate-spin shadow-[0_0_15px_rgba(59,130,246,0.2)]" />
                        </div>
                        <p className="text-white text-base font-black tracking-[0.3em] uppercase animate-pulse">Инициализация...</p>
                        <p className="text-slate-500 text-[8px] mt-2 font-mono uppercase tracking-[0.4em]">SYNC_WITH_CLOUD_NODE</p>
                      </div>
                   ) : (
                      <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="space-y-6">
                         <div className="flex justify-center">
                            {setupState === 'success' ? (
                               <div className="w-24 h-24 bg-teal-500/10 border border-teal-500/20 rounded-full flex items-center justify-center shadow-[0_0_40px_rgba(20,184,166,0.15)]">
                                  <CheckCircle2 size={48} className="text-teal-500" />
                               </div>
                            ) : (
                               <div className="w-24 h-24 bg-rose-500/10 border border-rose-500/20 rounded-full flex items-center justify-center shadow-[0_0_40px_rgba(244,63,94,0.15)] animate-pulse">
                                  <AlertTriangle size={48} className="text-rose-500" />
                               </div>
                            )}
                         </div>

                         <div>
                            <h3 className={`text-3xl font-black uppercase tracking-tight mb-3 ${setupState === 'success' ? 'text-teal-400' : 'text-rose-500'}`}>
                               {setupState === 'success' ? 'Безопасная Настройка' : 
                                setupState === 'fail_leak' ? 'Конфиденциальность Нарушена' : 
                                setupState === 'fail_wifi' ? 'Устройство Не В Сети' : 'Критическая Уязвимость'}
                            </h3>
                            <div className="bg-white/5 border border-white/5 p-5 rounded-[1.5rem] text-slate-400 text-xs leading-relaxed font-medium">
                               {setupState === 'success' && 'Поздравляем! Вы ограничили избыточный доступ, сохранив функциональность. Устройство защищено.'}
                               {setupState === 'fail_leak' && 'Вы оставили активными микрофон и контакты. Пылесос теперь собирает ваши данные для производителя.'}
                               {setupState === 'fail_wifi' && 'Без Wi-Fi устройство не может инициализироваться и остается бесполезным.'}
                               {setupState === 'fail_updates' && 'Отключение обновлений делает систему уязвимой для внешних атак.'}
                            </div>
                         </div>
                         
                         <div className="text-[10px] font-mono text-slate-600 animate-pulse tracking-[0.2em] uppercase">
                            REPORT_LOGGED_TO_REP_SERVICE
                         </div>
                      </motion.div>
                   )}
                </motion.div>
             )}
           </AnimatePresence>
        </div>
      </div>

      <style jsx>{`
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(255, 255, 255, 0.05); border-radius: 10px; }
      `}</style>
    </div>
  );
}

const NavItem = ({ icon, label, active = false }: any) => (
  <div className={`p-2.5 rounded-xl flex items-center gap-3 transition-colors cursor-pointer ${active ? 'bg-blue-600/10 text-blue-500 border border-blue-500/10' : 'text-slate-600 hover:bg-white/5 hover:text-slate-400'}`}>
    {icon}
    <span className="text-[10px] font-bold uppercase tracking-widest">{label}</span>
  </div>
);

const ModernToggle = ({ icon, title, desc, isActive, onClick }: any) => (
  <div 
    onClick={onClick}
    className={`bg-[#12141c] rounded-[1.25rem] p-4 flex items-center justify-between border border-white/5 cursor-pointer transition-all active:scale-[0.98] hover:border-blue-500/20 group
      ${isActive ? 'shadow-[0_8px_20px_rgba(0,0,0,0.15)]' : 'opacity-50 grayscale-[0.3]'}`}
  >
    <div className="flex items-center gap-4 pr-3">
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-300 ${isActive ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/10' : 'bg-white/5 text-slate-500'}`}>
        {icon}
      </div>
      <div>
        <div className={`font-black text-[11px] leading-none mb-1 transition-colors ${isActive ? 'text-white' : 'text-slate-500'}`}>{title}</div>
        <div className="text-[9px] text-slate-500 font-medium leading-tight max-w-[200px]">{desc}</div>
      </div>
    </div>
    <div className={`w-12 h-6 rounded-full relative transition-all shrink-0 p-1 ${isActive ? 'bg-blue-600' : 'bg-white/5'}`}>
      <motion.div 
        animate={{ x: isActive ? 24 : 0 }}
        initial={false}
        className="w-4 h-4 bg-white rounded-full shadow-sm" 
      />
    </div>
  </div>
);
