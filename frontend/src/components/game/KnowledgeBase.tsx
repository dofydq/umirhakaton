'use client';

import { motion } from 'framer-motion';
import { BookOpen, Search, ShieldCheck, Globe, Cable, Cpu, ArrowLeft } from 'lucide-react';
import { useGameStore } from '@/store/gameStore';

const knowledgeEntries = [
  {
    title: 'Что такое фишинг?',
    icon: Globe,
    accent: 'text-blue-400',
    description:
      'Фишинг — это попытка заставить пользователя добровольно отдать пароль, токен или платежные данные через поддельное письмо, сайт или сообщение.',
  },
  {
    title: 'Что такое SPF и DKIM?',
    icon: ShieldCheck,
    accent: 'text-emerald-400',
    description:
      'SPF и DKIM помогают проверить, действительно ли письмо отправлено доверенным доменом, а не злоумышленником, который подменил адрес отправителя.',
  },
  {
    title: 'Как работает Bad USB?',
    icon: Cable,
    accent: 'text-amber-400',
    description:
      'Bad USB маскируется под безопасное устройство, но на деле эмулирует клавиатуру или сетевой адаптер и запускает вредоносные команды без явного согласия пользователя.',
  },
  {
    title: 'Что такое скимминг и QR-подмена?',
    icon: Cpu,
    accent: 'text-rose-400',
    description:
      'Скимминг и поддельные QR-коды крадут данные банковских карт или уводят на фальшивые платежные страницы. Особенно опасны в кафе, терминалах и публичных местах.',
  },
];

export default function KnowledgeBase() {
  const { setActiveApp } = useGameStore();

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.22, ease: 'easeOut' }}
      className="w-full h-full overflow-hidden rounded-2xl border border-white/10 bg-[#0b1019]/90 text-white shadow-2xl backdrop-blur-xl"
    >
      <div className="flex items-center justify-between border-b border-white/10 bg-black/40 px-6 py-4">
        <div className="flex items-center gap-4">
          <button
            onClick={() => setActiveApp('desktop')}
            className="flex items-center gap-2 rounded-lg bg-white/5 px-3 py-1.5 text-xs uppercase tracking-widest text-slate-400 transition-colors hover:bg-white/10 hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" />
            Рабочий стол
          </button>
          <div className="flex items-center gap-3">
            <div className="rounded-xl border border-cyan-400/20 bg-cyan-400/10 p-2 text-cyan-300">
              <BookOpen className="h-5 w-5" />
            </div>
            <div>
              <div className="text-sm font-black uppercase tracking-[0.24em] text-white">WikiSec / База Знаний</div>
              <div className="text-[10px] uppercase tracking-[0.22em] text-slate-500">
                встроенная база знаний по киберугрозам
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-[10px] uppercase tracking-[0.2em] text-slate-400">
          <Search className="h-3.5 w-3.5" />
          Индекс Угроз
        </div>
      </div>

      <div className="custom-scrollbar h-[calc(100%-73px)] overflow-y-auto p-6">
          <div className="grid gap-4">
            {knowledgeEntries.map((entry, index) => {
              const Icon = entry.icon;

              return (
                <motion.article
                  key={entry.title}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.08, type: 'spring', stiffness: 120 }}
                  className="rounded-3xl border border-white/10 bg-white/[0.04] p-6 shadow-[0_16px_40px_rgba(0,0,0,0.18)]"
                >
                  <div className="flex items-start gap-4">
                    <div className={`rounded-2xl border border-white/10 bg-black/20 p-3 ${entry.accent}`}>
                      <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="text-lg font-black uppercase tracking-wide text-white">
                        {entry.title}
                      </h3>
                      <p className="mt-3 text-sm leading-7 text-slate-400">{entry.description}</p>
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>
      </div>
    </motion.div>
  );
}
