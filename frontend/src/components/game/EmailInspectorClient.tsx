'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Mail,
  Trash2,
  ShieldAlert,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  AlertOctagon,
  Clock,
  ArrowLeft,
  XCircle,
} from 'lucide-react';

interface Props {
  event: any;
  onApply: (choiceId: string) => void;
}

export default function EmailInspectorClient({ event, onApply }: Props) {
  const [showRealEmail, setShowRealEmail] = useState(false);
  const payload = event?.payload ?? {};
  const choices = Array.isArray(event?.choices) ? event.choices : [];

  const displaySender = payload.sender ?? 'Служба поддержки стриминга';
  const realEmail = payload.real_email ?? 'no-reply@billing-kino-update.xyz';
  const subject = payload.subject ?? 'Важное уведомление об оплате';
  const body =
    payload.body ??
    'Ваша подписка истекает сегодня. Пожалуйста, обновите платежные данные, чтобы не потерять доступ к сервису.';

  const handleAction = (isSpam: boolean) => {
    const correctChoice =
      choices.find((choice: any) =>
        String(choice?.text ?? '').toLowerCase().includes('спам')
      ) ?? choices[0];

    const wrongChoice =
      choices.find((choice: any) => {
        const text = String(choice?.text ?? '').toLowerCase();
        return text.includes('оплат') || text.includes('платеж');
      }) ?? choices[1];

    const choiceId = isSpam ? correctChoice?.id : wrongChoice?.id;
    if (!choiceId) {
      return;
    }

    onApply(choiceId);
  };

  return (
    <div className="flex h-full flex-col overflow-hidden rounded-3xl border border-white bg-[#f8fafc] font-sans text-slate-800 shadow-2xl">
      <div className="sticky top-0 z-20 flex items-center justify-between border-b border-slate-100 bg-white px-1 py-1.5">
        <div className="flex items-center gap-1">
          <button className="rounded-full p-2 text-slate-500 transition-all hover:bg-slate-50">
            <ArrowLeft size={18} />
          </button>
          <div className="flex gap-0.5">
            <button className="rounded-full p-2 text-slate-500 transition-all hover:bg-slate-50 hover:text-rose-500">
              <Trash2 size={18} />
            </button>
            <button className="rounded-full p-2 text-slate-500 transition-all hover:bg-slate-50 hover:text-amber-600">
              <AlertOctagon size={18} />
            </button>
            <button className="rounded-full p-2 text-slate-500 transition-all hover:bg-slate-50">
              <Mail size={18} />
            </button>
          </div>
        </div>
        <div className="mr-2 rounded-full border border-slate-100 bg-slate-50 px-3 py-1 text-[9px] font-bold uppercase tracking-widest text-slate-400">
          Inbox / <span className="text-slate-800">Netflix_Billing</span>
        </div>
      </div>

      <div className="bg-white px-4 pb-2 pt-4">
        <div className="mb-2 flex items-start justify-between">
          <h1 className="text-lg font-semibold leading-tight text-slate-900">
            {subject}
          </h1>
          <div className="flex shrink-0 gap-1">
            <span className="rounded bg-blue-50 px-2 py-0.5 text-[8px] font-bold uppercase tracking-wider text-blue-600">
              Inbox
            </span>
          </div>
        </div>

        <div className="group flex items-center gap-3 py-2">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-rose-100 text-lg font-black text-rose-600">
            {displaySender.charAt(0)}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <span className="font-bold text-slate-900">{displaySender}</span>
              <span className="text-xs tracking-tight text-slate-400">
                &lt;нажмите, чтобы раскрыть адрес&gt;
              </span>
            </div>

            <motion.button
              onClick={() => setShowRealEmail((prev) => !prev)}
              className="mt-1 flex items-center gap-1.5 text-[11px] font-bold text-blue-600 transition-all hover:text-blue-700"
            >
              Кому: мне{' '}
              {showRealEmail ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
            </motion.button>

            <AnimatePresence>
              {showRealEmail && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="overflow-hidden"
                >
                  <div className="mt-4 space-y-2 rounded-2xl border border-slate-200 bg-slate-50 p-4 text-xs">
                    <div className="flex items-center gap-2">
                      <span className="w-16 font-medium text-slate-400">От:</span>
                      <span className="break-all font-bold text-slate-800">
                        {displaySender}
                      </span>
                      <span
                        className={`rounded px-2 py-0.5 text-[9px] font-bold ${
                          realEmail.includes('netflix.com')
                            ? 'bg-emerald-100 text-emerald-700'
                            : 'bg-rose-100 text-rose-700'
                        }`}
                      >
                        {realEmail}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="w-16 font-medium text-slate-400">Дата:</span>
                      <span className="font-medium text-slate-600">
                        4 апреля 2024 г., 04:02
                      </span>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          <div className="hidden flex-col items-end gap-1 sm:flex">
            <span className="text-[11px] font-bold text-slate-400">
              10:45 AM (3h ago)
            </span>
            <Clock size={16} className="text-slate-300" />
          </div>
        </div>
      </div>

      <div className="custom-scrollbar flex-1 overflow-y-auto bg-white px-4 py-4">
        <div className="mx-auto max-w-2xl space-y-4">
          <div className="space-y-4 rounded-2xl border border-slate-100 bg-slate-50 p-4 text-center">
            <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl border border-slate-100 bg-white shadow-sm">
              <Mail size={20} className="text-rose-600" />
            </div>
            <h2 className="text-base font-bold tracking-tight text-slate-900">
              Срок действия подписки истекает
            </h2>
            <div className="h-px w-full bg-slate-200" />
            <p className="text-[12px] leading-relaxed text-slate-600">{body}</p>
            <div className="flex items-center justify-center gap-6 rounded-xl border border-slate-100 bg-white py-4 shadow-sm">
              <div className="text-left">
                <p className="mb-1 text-[8px] font-bold uppercase tracking-widest text-slate-400">
                  Провайдер
                </p>
                <p className="text-sm font-black uppercase tracking-tight text-slate-800">
                  StreamX_Pro
                </p>
              </div>
              <div className="h-8 w-px bg-slate-100" />
              <div className="text-left">
                <p className="mb-1 text-[8px] font-bold uppercase tracking-widest text-slate-400">
                  К оплате
                </p>
                <p className="text-sm font-black uppercase tracking-tight text-slate-800">
                  1,200 ₽
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-2 p-2 pt-0">
            <button
              onClick={() => handleAction(false)}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-rose-600 py-3 text-[11px] font-black uppercase tracking-widest text-white shadow-lg transition-all hover:bg-rose-500 active:scale-[0.98]"
            >
              Обновить платежную информацию <ExternalLink size={14} />
            </button>
            <button
              onClick={() => handleAction(true)}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-100 py-3 text-[11px] font-black uppercase tracking-widest text-slate-500 transition-all hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
            >
              <XCircle size={14} /> Отметить как спам
            </button>
          </div>

          <div className="pt-8 text-center">
            <p className="px-10 text-[10px] font-medium leading-relaxed text-slate-400">
              Если вы не совершали данную операцию, обратитесь в официальную
              поддержку сервиса через проверенный канал.
            </p>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {!showRealEmail && (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            className="pointer-events-none absolute right-6 top-24 z-30"
          >
            <div className="flex items-center gap-2 rounded-full border border-amber-200 bg-amber-50/95 px-3 py-1.5 text-amber-700 shadow-sm">
              <ShieldAlert size={14} />
              <span className="text-[10px] font-semibold tracking-tight">
                Проверьте реальный адрес отправителя
              </span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
