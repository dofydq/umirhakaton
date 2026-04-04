'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  RadialBarChart,
  RadialBar,
} from 'recharts';
import {
  UserRound,
  ChevronLeft,
  Trophy,
  Target,
  ShieldCheck,
  AlertTriangle,
  Medal,
  Flame,
  ShieldX,
} from 'lucide-react';
import { apiClient } from '@/lib/api';

interface StatsResponse {
  username?: string;
  reputation_score: number;
  league: string;
  total_scenarios: number;
  completed_scenarios: number;
  total_attempts: number;
  successful_reflections: number;
  success_rate: number;
  total_errors: number;
  top_cwes: Array<{ tag: string; count: number }>;
}

interface LevelInfo {
  id: string;
  name: string;
  order_index: number;
  background_key: string;
  base_hp: number;
  base_rep: number;
  is_locked: boolean;
}

interface CertificateResponse {
  eligible: boolean;
}

const LEAGUE_STYLES: Record<
  string,
  { accent: string; pill: string; glow: string; border: string }
> = {
  Новичок: {
    accent: '#94a3b8',
    pill: 'border-slate-400/20 bg-slate-400/10 text-slate-300',
    glow: 'from-slate-400/14 via-slate-300/8 to-transparent',
    border: 'border-slate-300/12',
  },
  Специалист: {
    accent: '#38bdf8',
    pill: 'border-sky-400/20 bg-sky-400/10 text-sky-200',
    glow: 'from-sky-400/14 via-cyan-300/10 to-transparent',
    border: 'border-sky-300/12',
  },
  Хакер: {
    accent: '#a78bfa',
    pill: 'border-violet-400/20 bg-violet-400/10 text-violet-200',
    glow: 'from-violet-400/14 via-fuchsia-300/8 to-transparent',
    border: 'border-violet-300/12',
  },
  Архитектор: {
    accent: '#fbbf24',
    pill: 'border-amber-400/20 bg-amber-400/10 text-amber-200',
    glow: 'from-amber-300/14 via-yellow-300/8 to-transparent',
    border: 'border-amber-200/12',
  },
};

export default function ProfileClient() {
  const router = useRouter();
  const [stats, setStats] = useState<StatsResponse | null>(null);
  const [levels, setLevels] = useState<LevelInfo[]>([]);
  const [certificate, setCertificate] = useState<CertificateResponse | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [statsData, levelsData, certificateData] = await Promise.all([
          apiClient('/api/v1/users/me/stats'),
          apiClient('/api/v1/game/levels'),
          apiClient('/api/v1/users/me/certificate'),
        ]);

        setStats(statsData);
        setLevels(levelsData);
        setCertificate(certificateData);
      } catch (error) {
        console.error('[ProfileClient] failed to load profile data', error);
      } finally {
        setLoading(false);
      }
    };

    load();
  }, []);

  const computed = useMemo(() => {
    const totalScenarios = stats?.total_scenarios ?? levels.length;
    const completedScenarios = stats?.completed_scenarios ?? 0;
    const totalErrors = stats?.total_errors ?? 0;
    const successfulReflections = stats?.successful_reflections ?? 0;
    const totalAttempts = stats?.total_attempts ?? successfulReflections + totalErrors;
    const successRate =
      stats?.success_rate ??
      (totalAttempts > 0 ? Math.round((successfulReflections / totalAttempts) * 100) : 0);

    return {
      totalScenarios,
      completedScenarios,
      successfulReflections,
      successRate,
      totalErrors,
      totalAttempts,
    };
  }, [levels.length, stats]);

  const leagueStyle =
    LEAGUE_STYLES[stats?.league ?? 'Новичок'] ?? LEAGUE_STYLES['Новичок'];

  const pieData = [
    {
      name: 'Успешные отражения',
      value: Math.max(computed.successfulReflections, 1),
      color: '#22c55e',
    },
    {
      name: 'Ошибки',
      value: Math.max(computed.totalErrors, 1),
      color: '#f43f5e',
    },
  ];

  const radialData = [
    {
      name: 'Success',
      value: computed.successRate,
      fill: leagueStyle.accent,
    },
  ];

  const achievements = [
    {
      title: 'Первый рубеж',
      description: 'Завершите хотя бы один сценарий без выхода из симуляции.',
      unlocked: computed.completedScenarios >= 1,
      icon: Trophy,
    },
    {
      title: 'Щит компании',
      description: 'После 5 выполненных квестов держите процент успешных отражений выше 80%.',
      unlocked: computed.totalAttempts >= 5 && computed.successRate > 80,
      icon: ShieldCheck,
    },
    {
      title: 'Без паники',
      description: 'После 5 выполненных квестов допустите не более двух ошибок.',
      unlocked: computed.totalAttempts >= 5 && computed.totalErrors <= 2,
      icon: Flame,
    },
    {
      title: 'Первый сбой',
      description: 'Разблокируется, когда вы впервые ответили неправильно.',
      unlocked: computed.totalErrors >= 1,
      icon: ShieldX,
    },
  ];

  if (loading) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-[#081019] font-mono text-sm uppercase tracking-[0.3em] text-cyan-400">
        [ Profile Sync In Progress ]
      </div>
    );
  }

  return (
    <div className="custom-scrollbar relative h-full w-full overflow-y-auto bg-[linear-gradient(180deg,#081019_0%,#0b1420_48%,#0e1826_100%)] p-8 font-mono text-white">
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.035]"
        style={{
          backgroundImage:
            'radial-gradient(circle, rgba(56,189,248,0.8) 1px, transparent 1px)',
          backgroundSize: '42px 42px',
        }}
      />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(56,189,248,0.12),transparent_42%)]" />

      <button
        onClick={() => router.push('/app/desktop')}
        className="relative z-10 mb-8 inline-flex items-center gap-3 rounded-full border border-white/10 bg-white/5 px-5 py-2 text-[10px] font-black uppercase tracking-[0.24em] text-slate-300 transition-colors hover:border-white/20 hover:bg-white/10 hover:text-white"
      >
        <ChevronLeft size={16} />
        На рабочий стол
      </button>

      <div className="relative z-10 grid gap-8 xl:grid-cols-[1.2fr_0.8fr]">
        <section
          className={`overflow-hidden rounded-[36px] border ${leagueStyle.border} bg-[#0f1b2b]/72 p-8 shadow-[0_25px_80px_rgba(0,0,0,0.28)] backdrop-blur-2xl`}
        >
          <div className={`absolute inset-0 bg-gradient-to-br ${leagueStyle.glow}`} />
          <div className="relative flex flex-col gap-8 lg:flex-row lg:items-center">
            <div className="flex h-24 w-24 items-center justify-center rounded-[28px] border border-white/10 bg-white/5 text-cyan-300 shadow-inner">
              <UserRound size={40} />
            </div>

            <div className="flex-1">
              <p className="text-[10px] font-black uppercase tracking-[0.32em] text-cyan-400">
                Личный кабинет
              </p>
              <h1 className="mt-3 text-4xl font-black uppercase tracking-tight text-white">
                {stats?.username ? stats.username : 'Профиль защиты'}
              </h1>
              <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-300">
                {stats?.username
                  ? 'Здесь отображается ваш реальный прогресс по сценариям: завершенные миссии, процент успешных отражений, допущенные ошибки, репутация и личные достижения.'
                  : 'Здесь отображается реальный прогресс по сценариям: завершенные миссии, процент успешных отражений, допущенные ошибки, репутация и личные достижения.'}
              </p>
            </div>

            <div
              className={`inline-flex items-center rounded-full border px-4 py-2 text-[11px] font-black uppercase tracking-[0.22em] ${leagueStyle.pill}`}
            >
              {stats?.league ?? 'Новичок'}
            </div>
          </div>

          <div className="relative mt-8 grid gap-4 md:grid-cols-4">
            <div className="rounded-[28px] border border-white/10 bg-black/18 p-5">
              <p className="text-[9px] uppercase tracking-[0.25em] text-slate-500">
                Пройденные сценарии
              </p>
              <p className="mt-3 text-3xl font-black text-white">
                {computed.completedScenarios}
                <span className="ml-2 text-base text-slate-500">/ {computed.totalScenarios}</span>
              </p>
            </div>
            <div className="rounded-[28px] border border-white/10 bg-black/18 p-5">
              <p className="text-[9px] uppercase tracking-[0.25em] text-slate-500">
                Успешные отражения
              </p>
              <p className="mt-3 text-3xl font-black text-emerald-400">
                {computed.successfulReflections}
              </p>
            </div>
            <div className="rounded-[28px] border border-white/10 bg-black/18 p-5">
              <p className="text-[9px] uppercase tracking-[0.25em] text-slate-500">
                Допущенные ошибки
              </p>
              <p className="mt-3 text-3xl font-black text-rose-400">{computed.totalErrors}</p>
            </div>
            <div className="rounded-[28px] border border-white/10 bg-black/18 p-5">
              <p className="text-[9px] uppercase tracking-[0.25em] text-slate-500">
                Очки репутации
              </p>
              <p className="mt-3 text-3xl font-black text-cyan-300">
                {stats?.reputation_score ?? 0}
              </p>
            </div>
          </div>
        </section>

        <section className="rounded-[36px] border border-white/10 bg-[#0f1b2b]/72 p-8 shadow-[0_25px_80px_rgba(0,0,0,0.22)] backdrop-blur-2xl">
          <p className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400">
            Индекс надежности
          </p>
          <div className="pointer-events-none mt-4 h-[210px] select-none [webkit-tap-highlight-color:transparent]">
            <ResponsiveContainer width="100%" height="100%">
              <RadialBarChart
                cx="50%"
                cy="50%"
                innerRadius="58%"
                outerRadius="82%"
                barSize={16}
                data={radialData}
                startAngle={90}
                endAngle={-270}
                tabIndex={-1}
              >
                <RadialBar background dataKey="value" cornerRadius={12} />
              </RadialBarChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-6 text-center">
            <p className="text-4xl font-black text-white">{computed.successRate}%</p>
            <p className="mt-2 text-[10px] uppercase tracking-[0.24em] text-slate-500">
              Процент успешных отражений
            </p>
          </div>
        </section>
      </div>

      <div className="relative z-10 mt-8 grid gap-8 xl:grid-cols-[0.95fr_1.05fr]">
        <section className="rounded-[36px] border border-white/10 bg-[#0f1b2b]/72 p-8 shadow-[0_25px_80px_rgba(0,0,0,0.22)] backdrop-blur-2xl">
          <div className="flex items-center gap-3">
            <Target className="text-emerald-400" size={18} />
            <p className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400">
              Сводка исходов
            </p>
          </div>
          <div className="pointer-events-none mt-6 h-[260px] select-none [webkit-tap-highlight-color:transparent]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart tabIndex={-1}>
                <Pie
                  data={pieData}
                  dataKey="value"
                  innerRadius={65}
                  outerRadius={102}
                  paddingAngle={8}
                  cornerRadius={12}
                >
                  {pieData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-2 flex items-center justify-center gap-8 text-[11px] uppercase tracking-[0.18em] text-slate-400">
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
              Успех
            </div>
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
              Ошибки
            </div>
          </div>
        </section>

        <section className="rounded-[36px] border border-white/10 bg-[#0f1b2b]/72 p-8 shadow-[0_25px_80px_rgba(0,0,0,0.22)] backdrop-blur-2xl">
          <div className="flex items-center gap-3">
            <AlertTriangle className="text-amber-400" size={18} />
            <p className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400">
              Ключевые ошибки
            </p>
          </div>
          <div className="mt-6 flex flex-col gap-4">
            {(stats?.top_cwes?.length ?? 0) > 0 ? (
              stats!.top_cwes.map((item, index) => (
                <div
                  key={`${item.tag}-${index}`}
                  className="flex items-center gap-4 rounded-[24px] border border-white/10 bg-black/18 px-5 py-4"
                >
                  <span className="inline-flex min-w-[84px] items-center justify-center rounded-full border border-amber-500/20 bg-amber-500/10 px-3 py-1 text-[10px] font-black uppercase tracking-[0.18em] text-amber-300">
                    #{index + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold text-white">{item.tag}</p>
                    <p className="mt-1 text-[11px] uppercase tracking-[0.15em] text-slate-500">
                      Повторений: {item.count}
                    </p>
                  </div>
                </div>
              ))
            ) : (
              <div className="rounded-[24px] border border-emerald-500/10 bg-emerald-500/[0.04] px-5 py-6 text-sm leading-7 text-emerald-300">
                Повторяющихся критичных ошибок пока нет. Профиль выглядит уверенно.
              </div>
            )}
          </div>
        </section>
      </div>

      <section className="relative z-10 mt-8 rounded-[36px] border border-white/10 bg-[#0f1b2b]/72 p-8 shadow-[0_25px_80px_rgba(0,0,0,0.22)] backdrop-blur-2xl">
        <div className="flex items-center gap-3">
          <Medal className="text-cyan-400" size={18} />
          <p className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400">
            Ачивки
          </p>
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {achievements.map((achievement) => (
            <div
              key={achievement.title}
              className={`flex h-full flex-col rounded-[28px] border p-5 transition-colors ${
                achievement.unlocked
                  ? 'border-cyan-500/16 bg-cyan-500/[0.05]'
                  : 'border-white/10 bg-black/18'
              }`}
            >
              <div
                className={`flex h-12 w-12 items-center justify-center rounded-2xl border ${
                  achievement.unlocked
                    ? 'border-cyan-500/20 bg-cyan-500/10 text-cyan-300'
                    : 'border-white/10 bg-white/5 text-slate-500'
                }`}
              >
                <achievement.icon size={20} />
              </div>
              <p className="mt-4 text-sm font-black uppercase tracking-[0.12em] text-white">
                {achievement.title}
              </p>
              <p className="mt-3 text-xs leading-6 text-slate-400">
                {achievement.description}
              </p>
              <p
                className={`mt-auto pt-4 text-[10px] font-black uppercase tracking-[0.22em] ${
                  achievement.unlocked ? 'text-emerald-400' : 'text-slate-600'
                }`}
              >
                {achievement.unlocked ? 'Разблокировано' : 'В процессе'}
              </p>
            </div>
          ))}
        </div>

        {!certificate?.eligible && (
          <p className="mt-6 text-xs uppercase tracking-[0.2em] text-slate-500">
            Сертификат откроется после полного прохождения всех активных уровней.
          </p>
        )}
      </section>
    </div>
  );
}
