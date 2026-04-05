import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useGameStore } from '@/store/gameStore';
import { Globe, ChevronLeft, Search, ShieldCheck, Target, Zap, Lock } from 'lucide-react';

const KNOWLEDGE_ARTICLES = [
  {
    title: 'Фишинг (Phishing)',
    icon: Mail,
    content: `Процесс обмана пользователей с целью получения их конфиденциальных данных. Злоумышленник маскируется под доверенное лицо (банк, коллега, техподдержка) и отправляет поддельное письмо или сообщение.
    
Ключевые признаки:
1. Подозрительный отправитель (например, support@micrasoft.com вместо microsoft.com).
2. Срочность («Счет заблокирован», «Срочно смените пароль»).
3. Подозрительные ссылки, ведущие на неофициальные домены.`
  },
  {
    title: 'OWASP Top 10',
    icon: ShieldCheck,
    content: `Список наиболее критических рисков безопасности веб-приложений.

1. Broken Access Control: Доступ к данным без прав.
2. Cryptographic Failures: Утечка данных из-за плохой защиты.
3. Injection: Внедрение вредоносного кода (SQL, XSS).
4. Insecure Design: Ошибки на этапе проектирования.
5. Security Misconfiguration: Неправильная настройка серверов.
6. Vulnerable Components: Использование устаревшего ПО.
7. Identification/Auth Failures: Слабая защита паролей.
8. Software/Data Integrity: Подмена кода или данных.
9. Logging/Monitoring Failures: Отсутствие слежения за атаками.
10. SSRF: Запросы сервера к внутренним ресурсам.`
  },
  {
    title: 'Гайд: Как не попасться',
    icon: Zap,
    content: `Основные правила цифровой гигиены:

1. Двухфакторная аутентификация (2FA): Всегда включайте её там, где это возможно. Это — вторая линия обороны, если пароль украден.
2. Парольные менеджеры: Не используйте один и тот же пароль для разных сервисов. Используйте сложные фразы, а не '123456'.
3. Настройки приватности: Скройте свой номер телефона и личные данные в соцсетях от посторонних глаз.
4. Публичные сети: Избегайте ввода паролей и проведения платежей через открытый Wi-Fi без VPN.`
  },
  {
    title: 'Проверка ссылок и файлов',
    icon: Globe,
    content: `Как понять, что вас пытаются взломать?

1. Ссылки: Наведите курсор на ссылку, не нажимая — в углу браузера появится реальный адрес. Обращайте внимание на подмену символов (p0rtal.net vs portal.net).
2. Файлы: Никогда не открывайте .exe, .scr или даже .pdf от незнакомых отправителей. Если файл кажется подозрительным, используйте Virustotal.com для проверки.
3. Контекст: Если техподдержка или руководитель пишут вам первыми в телеграме с просьбой перевести деньги или ввести код — это 99% мошенничество. Позвоните им по официальному номеру для проверки.`
  },
];

import { Mail } from 'lucide-react';

export default function BrowserClient() {
  const { setActiveApp } = useGameStore();
  const [activeArticle, setActiveArticle] = useState(KNOWLEDGE_ARTICLES[0]);
  const [searchTerm, setSearchTerm] = useState('');

  const filteredArticles = KNOWLEDGE_ARTICLES.filter(a => 
    a.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="w-full h-full flex flex-col bg-slate-900 border border-white/10 rounded-2xl overflow-hidden shadow-2xl text-slate-200"
    >
      {/* Browser Bar */}
      <div className="flex flex-col bg-slate-800/80 border-b border-white/10">
        <div className="flex items-center px-4 py-2 gap-4">
           <div className="flex gap-1.5">
             <div className="w-3 h-3 rounded-full bg-rose-500/80" />
             <div className="w-3 h-3 rounded-full bg-amber-500/80" />
             <div className="w-3 h-3 rounded-full bg-emerald-500/80" />
           </div>
           
           <div className="flex-1 flex items-center bg-black/40 rounded-lg border border-white/5 px-4 py-1.5 gap-3 text-xs font-mono text-slate-300">
             <Lock size={12} className="text-emerald-500" />
             <span>https://intra.corp.net/security-handbook</span>
           </div>

           <button
             onClick={() => setActiveApp('desktop')}
             className="flex items-center gap-1 text-[11px] font-mono uppercase text-slate-400 hover:text-white transition-colors bg-white/5 hover:bg-white/10 px-3 py-1.5 rounded"
           >
             <ChevronLeft size={12} />
             Рабочий стол
           </button>
        </div>
        
        {/* Navigation Tabs */}
        <div className="flex px-4 gap-1">
          <div className="px-6 py-2 bg-slate-900 rounded-t-xl border-t border-l border-r border-white/10 text-xs font-bold flex items-center gap-2">
            <ShieldCheck size={14} className="text-blue-400" />
            База знаний ИБ
          </div>
          <div className="px-6 py-2 text-slate-300 text-xs font-medium cursor-not-allowed flex items-center gap-2 opacity-50">
            <Globe size={14} />
            Внешняя сеть (Офлайн)
          </div>
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        {/* Sidebar */}
        <div className="w-80 border-r border-white/5 bg-black/20 flex flex-col">
          <div className="p-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
              <input
                type="text"
                placeholder="Поиск по терминам..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-black/40 border border-white/10 rounded-xl py-2 pl-10 pr-4 text-xs font-mono outline-none focus:border-blue-500/50 transition-all"
              />
            </div>
          </div>
          <div className="flex-1 overflow-y-auto custom-scrollbar">
            {filteredArticles.map((a) => (
              <button
                key={a.title}
                onClick={() => setActiveArticle(a)}
                className={`w-full p-5 text-left border-b border-white/5 transition-all ${
                  activeArticle.title === a.title ? 'bg-blue-600/10 border-l-4 border-l-blue-500' : 'hover:bg-white/5'
                }`}
              >
                <div className="flex items-center gap-3 mb-1">
                  <a.icon size={14} className={activeArticle.title === a.title ? 'text-blue-400' : 'text-slate-300'} />
                  <span className={`text-xs font-bold tracking-wide uppercase ${activeArticle.title === a.title ? 'text-white' : 'text-slate-400'}`}>
                    {a.title.split(' (')[0]}
                  </span>
                </div>
                <p className="text-[11px] text-slate-300 font-mono tracking-tighter truncate">
                  SECTION_AUDIT_SECURITY_V1
                </p>
              </button>
            ))}
          </div>
        </div>

        {/* Content View */}
        <div className="flex-1 bg-white/[0.01] overflow-y-auto custom-scrollbar p-12">
          <motion.div
            key={activeArticle.title}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-3xl mx-auto"
          >
            <h2 className="text-4xl font-black text-white mb-8 tracking-tight">
              {activeArticle.title}
            </h2>
            
            <div className="prose prose-invert prose-slate">
              <p className="text-lg leading-relaxed text-slate-300 font-medium whitespace-pre-wrap mb-12">
                 {activeArticle.content}
              </p>
            </div>

            <div className="mt-20 p-6 rounded-3xl bg-blue-500/5 border border-blue-500/10 flex items-center gap-6">
               <div className="p-4 bg-blue-500/10 rounded-2xl">
                 <ShieldCheck className="text-blue-400" size={24} />
               </div>
               <div>
                 <div className="text-xs font-bold text-blue-400 uppercase tracking-widest mb-1">Совет безопасности</div>
                 <p className="text-sm text-slate-300 leading-relaxed max-w-lg">
                   Помните: 90% кибератак успешны из-за ошибки человека. Ваша бдительность — главный рубеж обороны.
                 </p>
               </div>
            </div>
          </motion.div>
        </div>
      </div>

      <style jsx>{`
        .custom-scrollbar::-webkit-scrollbar { width: 5px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(255, 255, 255, 0.05); border-radius: 10px; }
      `}</style>
    </motion.div>
  );
}
