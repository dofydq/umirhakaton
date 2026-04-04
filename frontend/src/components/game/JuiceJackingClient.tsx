'use client';
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface Props {
  event: any;
  onChoice: (choiceId: string) => void;
}

export default function JuiceJackingClient({ event, onChoice }: Props) {
  const [showModal, setShowModal] = useState(false);
  const choices = event?.choices || [];

  // Choice 0: Win ("Запретить доступ")
  // Choice 1: Loss ("Разрешить доступ")
  const winId = choices[0]?.id || 'win';
  const lossId = choices[1]?.id || 'loss';

  // Имитация задержки перед появлением системного пуша
  useEffect(() => {
    const timer = setTimeout(() => {
      setShowModal(true);
    }, 1200);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="flex flex-col items-center justify-center h-full w-full bg-gray-900 p-4 font-sans select-none">
      
      {/* CSS-модель смартфона */}
      <div className="relative w-72 h-[500px] bg-black border-[14px] border-gray-800 rounded-[3rem] shadow-2xl overflow-hidden flex flex-col items-center justify-center">
        
        {/* Экран телефона */}
        <div className="absolute top-0 w-full h-full bg-gradient-to-b from-gray-800 to-black flex flex-col items-center justify-center">
          
          {/* Пульсирующая иконка батареи */}
          <div className="w-16 h-8 border-2 border-green-500 rounded-md p-1 relative animate-pulse">
            <div className="w-3/4 h-full bg-green-500 rounded-sm"></div>
            <div className="absolute -right-2 top-2 w-1.5 h-3 border-r-2 border-t-2 border-b-2 border-green-500 rounded-r-sm"></div>
          </div>
          <p className="text-green-500 mt-4 text-sm font-mono tracking-widest uppercase">Идет зарядка...</p>
        </div>

        {/* Анимация провода снизу */}
        <div className="absolute bottom-0 w-12 h-16 bg-gray-300 rounded-t-xl transform translate-y-4 shadow-inner">
           <div className="w-full h-full bg-gradient-to-t from-gray-500/20 to-transparent" />
        </div>

        {/* Системное модальное окно iOS (Появляется через секунду) */}
        <AnimatePresence>
          {showModal && (
            <motion.div 
               initial={{ opacity: 0 }}
               animate={{ opacity: 1 }}
               className="absolute inset-0 bg-black/60 flex items-center justify-center z-20 backdrop-blur-[2px]"
            >
              <motion.div 
                 initial={{ scale: 0.9, opacity: 0 }}
                 animate={{ scale: 1, opacity: 1 }}
                 className="bg-gray-100 w-5/6 rounded-2xl flex flex-col items-center pt-5 overflow-hidden shadow-2xl"
              >
                <h3 className="text-black font-semibold text-base px-6 text-center leading-tight">Доверять этому компьютеру?</h3>
                <p className="text-gray-600 text-[12px] text-center px-6 mt-2 mb-5 leading-snug">
                  Настройки и данные на этом iPhone будут доступны с этого компьютера при проводном подключении.
                </p>
                
                <div className="w-full flex flex-col border-t border-gray-300">
                  {/* Кнопка Провала */}
                  <button 
                    onClick={() => onChoice(lossId)}
                    className="w-full py-4 text-blue-600 font-semibold border-b border-gray-300 active:bg-gray-200 transition-colors text-[15px]"
                  >
                    Доверять
                  </button>
                  {/* Кнопка Победы */}
                  <button 
                    onClick={() => onChoice(winId)}
                    className="w-full py-4 text-blue-600 active:bg-gray-200 transition-colors text-[15px]"
                  >
                    Не доверять (Только зарядка)
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Background Decor */}
      <div className="mt-8 text-[9px] font-mono text-gray-600 uppercase tracking-[0.4em]">
         USB_JUICE_JACKING_PREVENTION_SIM
      </div>
    </div>
  );
}
