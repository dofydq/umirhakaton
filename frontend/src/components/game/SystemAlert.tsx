'use client';
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useGameStore } from '@/store/gameStore';
import FeedbackModal from '@/components/game/FeedbackModal';
import SystemConfigClient from '@/components/game/SystemConfigClient';
import UrlInspectorClient from '@/components/game/UrlInspectorClient';
import FileInspectorClient from '@/components/game/FileInspectorClient';
import SmartDoorClient from '@/components/game/SmartDoorClient';
import NetworkMapClient from '@/components/game/NetworkMapClient';
import CaptchaTrapClient from '@/components/game/CaptchaTrapClient';
import PasswordBuilderClient from '@/components/game/PasswordBuilderClient';
import AuthPushClient from '@/components/game/AuthPushClient';
import WiFiScannerClient from '@/components/game/WiFiScannerClient';
import QRInspectorClient from '@/components/game/QRInspectorClient';
import CaptivePortalClient from '@/components/game/CaptivePortalClient';
import PosTerminalClient from '@/components/game/PosTerminalClient';
import ShoulderSurfingClient from '@/components/game/ShoulderSurfingClient';
import LaptopTimerClient from '@/components/game/LaptopTimerClient';
import JuiceJackingClient from '@/components/game/JuiceJackingClient';
import ScarewareClient from '@/components/game/ScarewareClient';
import PrintSpoofClient from '@/components/game/PrintSpoofClient';
import CertificateSpoofClient from '@/components/game/CertificateSpoofClient';
import SmartVacuumClient from '@/components/game/SmartVacuumClient';

export default function SystemAlert() {
  const { nextEvent, performAction, isLoading, setActiveApp, showFeedback, lastFeedback } = useGameStore();
  const [visible, setVisible] = useState(false);
  const [showCloseButton, setShowCloseButton] = useState(false);

  let payload = nextEvent?.payload ?? {};
  if (typeof payload === 'string') {
    try { payload = JSON.parse(payload); } catch (e) { payload = {}; }
  }
  const sender  = payload.sender  ?? 'Система';
  const subject = payload.subject ?? 'Системное уведомление';
  const body    = payload.body    ?? payload.payload ?? '';
  const choices = nextEvent?.choices ?? [];
  const rawUiType = payload.ui_type || (payload.config_options ? 'toggles' : 'default');
  const isConfigurator = payload.is_configurator === true || rawUiType === 'toggles';
  
  // Robust UI detection (fallback for generic os_alert)
  const isUSB = rawUiType === 'juice_jacking' || (rawUiType === 'os_alert' && (subject.toLowerCase().includes('usb') || body.toLowerCase().includes('usb')));
  const isQR = rawUiType === 'qr_inspector' || (rawUiType === 'os_alert' && (subject.toLowerCase().includes('qr') || body.toLowerCase().includes('qr')));
  const isShoulder = rawUiType === 'shoulder_surfing' || (rawUiType === 'os_alert' && (subject.toLowerCase().includes('shoulder') || subject.toLowerCase().includes('глаз') || body.toLowerCase().includes('оглядеться')));
  const isPos = rawUiType === 'pos_terminal' || (rawUiType === 'os_alert' && (subject.toLowerCase().includes('terminal') || subject.toLowerCase().includes('терминал') || body.toLowerCase().includes('скиммер')));
  const isLaptop = rawUiType === 'laptop_timer' || (rawUiType === 'os_alert' && (subject.toLowerCase().includes('laptop') || subject.toLowerCase().includes('ноутбук') || body.toLowerCase().includes('заблокируйте')));
  const isScare = rawUiType === 'scareware' || (rawUiType === 'os_alert' && (subject.toLowerCase().includes('penalty') || subject.toLowerCase().includes('штраф') || subject.toLowerCase().includes('мвд')));
  const isPrint = rawUiType === 'print_spooler' || (rawUiType === 'os_alert' && (subject.toLowerCase().includes('print') || subject.toLowerCase().includes('печать') || body.toLowerCase().includes('документ')));
  const isCert = rawUiType === 'certificate_spoof' || (rawUiType === 'os_alert' && (subject.toLowerCase().includes('cert') || subject.toLowerCase().includes('сертификат') || body.toLowerCase().includes('root ca')));

  const uiType = isUSB ? 'juice_jacking' : 
                 isQR ? 'qr_inspector' :
                 isShoulder ? 'shoulder_surfing' :
                 isPos ? 'pos_terminal' :
                 isLaptop ? 'laptop_timer' :
                 isScare ? 'scareware' : 
                 isPrint ? 'print_spooler' : 
                 isCert ? 'certificate_spoof' : rawUiType;

  // Entrance delay
  useEffect(() => {
    setVisible(false);
    const t = setTimeout(() => setVisible(true), 100); // Быстрое появление (было 300)
    return () => clearTimeout(t);
  }, [nextEvent?.id]);

  useEffect(() => {
    if (showFeedback) {
      const t = setTimeout(() => setShowCloseButton(true), 200); // Почти мгновенный фидбек (было 600)
      return () => clearTimeout(t);
    } else {
      setShowCloseButton(false);
    }
  }, [showFeedback]);

  if (!nextEvent || nextEvent.event_type !== 'system_alert') {
    return (
      <div className="relative w-full h-full flex items-center justify-center bg-slate-950/60 p-6">
        <div className="absolute inset-0 bg-gradient-to-br from-slate-900/80 to-slate-950/90 backdrop-blur-sm" />
        <div className="relative z-10 flex flex-col items-center gap-4">
           <div className="w-20 h-20 rounded-full border-4 border-emerald-500/20 flex items-center justify-center animate-pulse">
              <div className="w-12 h-12 rounded-full bg-emerald-500/10 flex items-center justify-center">🛡️</div>
           </div>
           <span className="text-emerald-500 font-mono text-[11px] uppercase tracking-[0.3em] font-bold">Система Защищена</span>
           <button 
             onClick={() => setActiveApp('desktop')}
             className="px-6 py-2 bg-white/5 hover:bg-white/10 rounded-full border border-white/10 text-slate-400 hover:text-white text-[11px] uppercase font-mono tracking-widest transition-all"
           >
             Вернуться на рабочий стол
           </button>
        </div>
      </div>
    );
  }

  const isSecurity = sender.toLowerCase().includes('wi-fi') || sender.toLowerCase().includes('system') || sender.toLowerCase().includes('система');

  const isWide = ['file_inspector', 'url_inspector', 'shoulder_surfing', 'pos_terminal', 'qr_inspector', 'scareware', 'laptop_timer', 'wifi_scanner', 'captive_portal', 'juice_jacking', 'print_spooler', 'certificate_spoof', 'email_inspector', 'network_map', 'smart_vacuum', 'smart_door', 'captcha_trap'].includes(uiType);

  return (
    <div className={`relative w-full h-full flex items-center justify-center bg-slate-950/60 transition-all duration-500 ${isWide ? 'p-0' : 'p-4 md:p-12'}`}>
      {/* Desktop-style blur bg */}
      <div className="absolute inset-0 bg-gradient-to-br from-slate-900/80 to-slate-950/90 backdrop-blur-sm" />

      <AnimatePresence>
        {visible && (
          <motion.div
            key="alert-window"
            initial={{ opacity: 0, scale: 0.95, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ type: 'spring', damping: 35, stiffness: 400 }}
            className={`relative w-full z-10 gpu-accelerated transition-all duration-700 ease-in-out ${isWide ? 'h-full' : 'max-w-[480px]'}`}
          >
            {/* Window chrome (Premium OS Style) */}
            <div className={`bg-slate-900/60 backdrop-blur-xl border border-white/10 ${isWide ? 'rounded-none border-none' : 'rounded-[2rem] shadow-[0_40px_100px_rgba(0,0,0,0.8)]'} overflow-hidden flex flex-col h-full ring-1 ring-white/5 transition-all duration-500`}>
              
              {/* Premium Title Bar */}
              <div className={`shrink-0 flex items-center justify-between px-6 py-4 relative ${
                uiType === 'email_inspector' ? 'bg-[#1a2333] border-b border-white/10' : 'bg-white/5 border-b border-white/5'
              }`}>
                {/* Traffic Lights (Visual Decor) */}
                <div className="hidden sm:flex gap-2 w-24">
                  <div className="w-3" />
                  <div className="w-3 h-3 rounded-full bg-[#ffbd2e]" />
                  <div className="w-3 h-3 rounded-full bg-[#ff5f56]" />
                  <div className="w-3 h-3 rounded-full bg-[#27c93f]" />
                </div>

                <div className="flex-1 flex items-center justify-center gap-3">
                  {uiType !== 'email_inspector' && (
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-sm shadow-inner ${
                      isSecurity ? 'bg-amber-500/15 text-amber-500 border border-amber-500/20' : 'bg-cyan-500/15 text-cyan-400 border border-cyan-500/20'
                    }`}>
                      {isUSB ? '🔌' : isQR ? '📷' : isShoulder ? '🔒' : isPos ? '💳' : isLaptop ? '💻' : isScare ? '🚨' : isSecurity ? '⚠️' : '🛡️'}
                    </div>
                  )}
                  <span className={`text-white text-[11px] font-black uppercase tracking-[0.4em] italic leading-none drop-shadow-sm ${uiType === 'email_inspector' ? 'text-blue-400' : ''}`}>
                    {uiType === 'email_inspector' ? '📪 ЗАЩИЩЕННАЯ ПОЧТА V2.4' : isConfigurator ? 'OS_SETTINGS_MODULE' : sender.toUpperCase().replace(/\s/g, '_')}
                  </span>
                </div>

                <div className="w-24 flex justify-end">
                   <button 
                     onClick={() => setActiveApp('desktop')}
                     className="w-10 h-10 rounded-xl bg-white/5 hover:bg-rose-500/20 hover:text-rose-400 flex items-center justify-center text-slate-400 transition-all border border-white/5 hover:border-rose-500/30"
                   >
                     ✕
                   </button>
                </div>
              </div>

              {/* Main Window Content */}
              <div className="flex-1 overflow-hidden">
                {(uiType === 'toggles' || isConfigurator || payload.config_options) && !showFeedback ? (
                  <SystemConfigClient 
                    event={nextEvent} 
                    onApply={(choiceId, extra) => performAction(nextEvent.id, choiceId, extra)} 
                  />
                ) : uiType === 'url_inspector' && !showFeedback ? (
                  <UrlInspectorClient 
                    event={nextEvent} 
                    onApply={(choiceId) => performAction(nextEvent.id, choiceId)} 
                  />
                ) : uiType === 'file_inspector' && !showFeedback ? (
                  <FileInspectorClient 
                    event={nextEvent} 
                    onApply={(choiceId) => performAction(nextEvent.id, choiceId)} 
                  />
                ) : uiType === 'smart_vacuum' && !showFeedback ? (
                  <SmartVacuumClient 
                    event={nextEvent} 
                    onApply={(choiceId) => performAction(nextEvent.id, choiceId)} 
                  />
                ) : uiType === 'smart_door' && !showFeedback ? (
                  <SmartDoorClient 
                    event={nextEvent} 
                    onApply={(choiceId) => performAction(nextEvent.id, choiceId)} 
                  />
                ) : uiType === 'network_map' && !showFeedback ? (
                  <NetworkMapClient 
                    event={nextEvent} 
                    onApply={(choiceId, extra) => performAction(nextEvent.id, choiceId, extra)} 
                  />
                ) : uiType === 'captcha_trap' && !showFeedback ? (
                  <CaptchaTrapClient 
                    event={nextEvent} 
                    onApply={(choiceId) => performAction(nextEvent.id, choiceId)} 
                  />
                ) : uiType === 'password_builder' && !showFeedback ? (
                  <PasswordBuilderClient 
                    event={nextEvent} 
                    onApply={(choiceId) => performAction(nextEvent.id, choiceId)} 
                  />
                ) : uiType === 'auth_push' && !showFeedback ? (
                  <AuthPushClient 
                    event={nextEvent} 
                    onApply={(choiceId) => performAction(nextEvent.id, choiceId)} 
                  />
                ) : uiType === 'wifi_scanner' && !showFeedback ? (
                  <WiFiScannerClient 
                    event={nextEvent} 
                    onChoice={(choiceId) => performAction(nextEvent.id, choiceId)} 
                  />
                ) : uiType === 'qr_inspector' && !showFeedback ? (
                  <QRInspectorClient 
                    event={nextEvent} 
                    onChoice={(choiceId) => performAction(nextEvent.id, choiceId)} 
                  />
                ) : uiType === 'captive_portal' && !showFeedback ? (
                  <CaptivePortalClient 
                    event={nextEvent} 
                    onChoice={(choiceId) => performAction(nextEvent.id, choiceId)} 
                  />
                ) : uiType === 'juice_jacking' && !showFeedback ? (
                  <JuiceJackingClient 
                    event={nextEvent} 
                    onChoice={(choiceId) => performAction(nextEvent.id, choiceId)} 
                  />
                ) : uiType === 'pos_terminal' && !showFeedback ? (
                  <PosTerminalClient 
                    event={nextEvent} 
                    onChoice={(choiceId) => performAction(nextEvent.id, choiceId)} 
                  />
                ) : uiType === 'shoulder_surfing' && !showFeedback ? (
                  <ShoulderSurfingClient 
                    event={nextEvent} 
                    onChoice={(choiceId) => performAction(nextEvent.id, choiceId)} 
                  />
                ) : uiType === 'laptop_timer' && !showFeedback ? (
                  <LaptopTimerClient 
                    event={nextEvent} 
                    onChoice={(choiceId) => performAction(nextEvent.id, choiceId)} 
                  />
                ) : uiType === 'scareware' && !showFeedback ? (
                  <ScarewareClient 
                    event={nextEvent} 
                    onChoice={(choiceId) => performAction(nextEvent.id, choiceId)} 
                  />
                ) : uiType === 'print_spooler' && !showFeedback ? (
                  <PrintSpoofClient 
                    event={nextEvent} 
                    onChoice={(choiceId) => performAction(nextEvent.id, choiceId)} 
                  />
                ) : uiType === 'certificate_spoof' && !showFeedback ? (
                  <CertificateSpoofClient 
                    event={nextEvent} 
                    onChoice={(choiceId) => performAction(nextEvent.id, choiceId)} 
                  />
                ) : (
                  <div className="flex flex-col h-full max-h-[60vh] overflow-y-auto custom-scrollbar">
                    {/* Alert icon + subject */}
                    <div className="px-5 pt-5 pb-3 flex gap-3 items-start">
                      <div className={`shrink-0 w-12 h-12 rounded-xl flex items-center justify-center text-2xl shadow-lg ${
                        isSecurity ? 'bg-amber-500/15 border border-amber-500/30' : 'bg-blue-500/15 border border-blue-500/30'
                      }`}>
                        {isSecurity ? '⚠️' : '🔔'}
                      </div>
                      <div>
                        <h3 className="text-white font-bold text-base leading-snug">{subject}</h3>
                        <p className="text-slate-400 text-[9px] font-mono mt-0.5 uppercase tracking-widest">
                          {sender.toUpperCase()}
                        </p>
                      </div>
                    </div>

                    {/* Body */}
                    <div className="px-5 pb-3 flex-1">
                      <div className="bg-white/5 border border-white/8 rounded-xl p-4 font-mono text-[12px] text-slate-300 leading-normal min-h-[100px] shadow-inner">
                        {showFeedback ? (
                          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                             <span className="text-blue-400 block mb-1 uppercase text-[10px] tracking-widest font-bold">// КИБЕР_АНАЛИЗ_ЗАВЕРШЕН</span>
                             <p className="text-slate-200">{lastFeedback}</p>
                          </motion.div>
                        ) : body}
                      </div>
                    </div>

                    {/* Action buttons */}
                    <div className="p-6 pt-2 flex flex-col gap-3">
                      {showFeedback ? (
                        showCloseButton ? (
                          <motion.button
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            onClick={() => {
                              useGameStore.setState({ showFeedback: false });
                              setActiveApp('desktop');
                            }}
                            className="w-full py-4 bg-blue-600 hover:bg-blue-500 rounded-2xl text-white font-bold text-xs uppercase tracking-widest shadow-xl transition-all"
                          >
                            Принять и Закрыть
                          </motion.button>
                        ) : (
                          <div className="py-4 text-center text-[11px] font-mono text-slate-300 animate-pulse tracking-widest uppercase">
                            РАСЧЕТ ВЛИЯНИЯ НА СИСТЕМУ...
                          </div>
                        )
                      ) : choices.length === 0 ? (
                        <p className="text-slate-400 text-xs font-mono text-center animate-pulse">
                          Загрузка вариантов...
                        </p>
                      ) : (
                        choices.map((choice: any, i: number) => {
                          const isDanger = choice.text.toLowerCase().includes('default') ||
                                          choice.text.toLowerCase().includes('оставить') ||
                                          choice.text.toLowerCase().includes('free') ||
                                          choice.text.toLowerCase().includes('скачать') ||
                                          choice.text.toLowerCase().includes('подключиться к free');
                          return (
                            <motion.button
                              key={choice.id}
                              initial={{ opacity: 0, x: -10 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{ delay: i * 0.07 }}
                              disabled={isLoading}
                              onClick={() => performAction(nextEvent!.id, choice.id)}
                              className={`w-full py-3.5 px-5 rounded-2xl text-sm font-medium transition-all border flex items-center gap-4 disabled:opacity-50 ${
                                i === 0
                                  ? isDanger
                                    ? 'bg-rose-600/20 hover:bg-rose-600/35 border-rose-500/30 text-rose-300 hover:text-white'
                                    : 'bg-blue-600/20 hover:bg-blue-600/35 border-blue-500/30 text-blue-300 hover:text-white'
                                  : 'bg-white/5 hover:bg-white/10 border-white/10 text-slate-300 hover:text-white'
                              }`}
                            >
                              <div className={`w-6 h-6 shrink-0 rounded-full flex items-center justify-center text-xs ${
                                i === 0 && isDanger ? 'bg-rose-500/20 text-rose-500' : 'bg-white/10 text-slate-400'
                              }`}>
                                {i === 0 && isDanger ? '⚠️' : (i + 1)}
                              </div>
                              <span className="flex-1 text-left font-mono text-xs">{choice.text}</span>
                            </motion.button>
                          );
                        })
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Shadow glow */}
            <div className="absolute inset-0 -z-10 rounded-3xl bg-blue-500/5 blur-2xl" />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
