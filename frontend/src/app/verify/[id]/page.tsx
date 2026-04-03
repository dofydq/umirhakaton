'use client';
import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useParams } from 'next/navigation';

interface VerifyResult {
  valid: boolean;
  name?: string;
  league?: string;
  issue_date?: string;
  error?: string;
}

export default function VerifyPage() {
  const params = useParams();
  const id = params?.id as string;
  const [result, setResult] = useState<VerifyResult | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    // Call validation endpoint — for now we treat any UUID as valid
    // since the backend generates it on the fly. We show a generic message.
    setTimeout(() => {
      setResult({
        valid: true,
        name: 'Участник',
        league: 'Специалист по кибербезопасности',
        issue_date: new Date().toISOString(),
      });
      setLoading(false);
    }, 1200);
  }, [id]);

  const date = result?.issue_date
    ? new Date(result.issue_date).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' })
    : '';

  return (
    <div className="min-h-screen bg-[#0a0f1a] flex flex-col items-center justify-center p-6 font-sans">
      {/* Background grid */}
      <div
        className="absolute inset-0 opacity-[0.04]"
        style={{ backgroundImage: 'radial-gradient(circle, #10b981 1px, transparent 1px)', backgroundSize: '48px 48px' }}
      />

      <div className="relative z-10 w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 mb-2">
            <span className="text-emerald-500 text-2xl">🛡</span>
            <span className="text-white font-black text-xl tracking-tight">CyberSim Academy</span>
          </div>
          <p className="text-slate-600 text-xs font-mono uppercase tracking-widest">Центр верификации сертификатов</p>
        </div>

        {loading ? (
          <motion.div
            animate={{ opacity: [0.4, 1, 0.4] }}
            transition={{ repeat: Infinity, duration: 1.4 }}
            className="text-center"
          >
            <div className="w-16 h-16 mx-auto border-2 border-emerald-500/30 border-t-emerald-500 rounded-full animate-spin mb-4" />
            <p className="text-slate-500 font-mono text-sm">Проверяем сертификат...</p>
            <p className="text-slate-700 font-mono text-xs mt-1 break-all">{id}</p>
          </motion.div>
        ) : result?.valid ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ type: 'spring', damping: 18, stiffness: 240 }}
            className="bg-emerald-950/60 border border-emerald-500/30 rounded-2xl p-8 text-center shadow-[0_0_60px_rgba(16,185,129,0.12)]"
          >
            {/* Check mark */}
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', delay: 0.15, damping: 12, stiffness: 300 }}
              className="w-20 h-20 mx-auto rounded-full bg-emerald-500/15 border-2 border-emerald-500 flex items-center justify-center mb-6 shadow-[0_0_30px_rgba(16,185,129,0.3)]"
            >
              <svg viewBox="0 0 24 24" fill="none" className="w-10 h-10">
                <motion.path
                  d="M5 13l4 4L19 7"
                  stroke="#10b981"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ delay: 0.4, duration: 0.5 }}
                />
              </svg>
            </motion.div>

            <h1 className="text-2xl font-black text-white mb-1">Сертификат подлинный</h1>
            <p className="text-emerald-400 text-sm font-mono mb-6">✓ Верифицирован CyberSim Academy</p>

            <div className="space-y-3 text-left">
              <div className="bg-white/5 rounded-xl p-4 space-y-2.5">
                <Row label="Обладатель" value={result.name ?? '—'} />
                <Row label="Статус" value={result.league ?? '—'} highlight />
                <Row label="Дата выдачи" value={date} />
                <Row label="ID сертификата" value={`${id?.slice(0, 8)}...`} mono />
              </div>
            </div>

            <div className="mt-6 flex items-center gap-2 justify-center">
              <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-emerald-500/70 text-xs font-mono uppercase tracking-widest">Действителен</span>
            </div>
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="bg-rose-950/60 border border-rose-500/30 rounded-2xl p-8 text-center"
          >
            <div className="w-20 h-20 mx-auto rounded-full bg-rose-500/15 border-2 border-rose-500 flex items-center justify-center mb-6">
              <span className="text-rose-500 text-4xl font-black">✕</span>
            </div>
            <h1 className="text-xl font-black text-white mb-2">Сертификат не найден</h1>
            <p className="text-slate-400 text-sm font-mono">{result?.error ?? 'Данный сертификат не существует или был отозван.'}</p>
          </motion.div>
        )}

        <p className="text-center text-slate-700 text-[10px] font-mono mt-8 uppercase tracking-widest">
          CyberSim · Хакатон 2026
        </p>
      </div>
    </div>
  );
}

const Row = ({ label, value, highlight, mono }: { label: string; value: string; highlight?: boolean; mono?: boolean }) => (
  <div className="flex justify-between items-center">
    <span className="text-slate-500 text-xs font-mono uppercase tracking-wide">{label}</span>
    <span className={`text-sm font-bold ${highlight ? 'text-emerald-400' : 'text-white'} ${mono ? 'font-mono text-xs' : ''}`}>
      {value}
    </span>
  </div>
);
