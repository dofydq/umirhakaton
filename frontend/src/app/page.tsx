import Link from 'next/link';
import { ShieldCheck, Target, Zap } from 'lucide-react';

const missionStats = [
  {
    label: 'Человеческий фактор',
    value: '90%',
    description: 'Большинство успешных атак начинается не с кода, а с неосторожного клика сотрудника.',
    icon: ShieldCheck,
    color: 'text-cyan-500',
  },
  {
    label: 'Формат обучения',
    value: '3',
    description: 'Сюжетные арки: от офисного фишинга до взлома домашнего роутера и публичного Wi-Fi.',
    icon: Target,
    color: 'text-blue-500',
  },
  {
    label: 'Обратная связь',
    value: 'LIVE',
    description: 'Мгновенный разбор ошибок и закрепление безопасных паттернов поведения.',
    icon: Zap,
    color: 'text-amber-500',
  },
];

export default function LandingPage() {
  return (
    <main className="relative min-h-screen w-full overflow-hidden bg-[#05070b] text-white selection:bg-cyan-500/30 selection:text-cyan-200">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(6,182,212,0.05),transparent_50%),radial-gradient(circle_at_bottom_right,rgba(59,130,246,0.05),transparent_50%)]" />
      <div
        className="absolute inset-0 opacity-[0.02]"
        style={{
          backgroundImage:
            'linear-gradient(rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.05) 1px, transparent 1px)',
          backgroundSize: '40px 40px',
        }}
      />

      <div className="relative z-10 mx-auto flex min-h-screen w-full max-w-6xl items-center px-8 py-16">
        <div className="grid w-full grid-cols-1 items-center gap-16 lg:grid-cols-2">
          <div className="flex flex-col items-start">
            <span className="mb-6 block text-xs font-mono uppercase tracking-[0.3em] text-cyan-500">
              Hackathon Final Edition 2024
            </span>

            <h1 className="text-5xl font-black uppercase leading-tight tracking-tight text-white lg:text-6xl">
              CyberSim:
              <br />
              <span className="text-white/40">Корпоративная</span>
              <br />
              <span className="bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent">
                Безопасность
              </span>
            </h1>

            <p className="mt-6 max-w-md text-base leading-relaxed text-slate-400">
              Интерактивная платформа для тренировки цифровой бдительности. Погрузитесь в сценарии
              реальных атак: от корпоративной почты до домашних IoT-систем.
            </p>

            <Link
              href="/login"
              className="mt-8 inline-flex items-center justify-center rounded-lg bg-cyan-500 px-8 py-3 text-sm font-bold uppercase tracking-wider text-black transition-all hover:bg-cyan-400 hover:shadow-[0_0_15px_rgba(6,182,212,0.4)]"
            >
              Начать миссию
            </Link>
          </div>

          <div className="flex flex-col gap-4">
            {missionStats.map((item) => (
              <div
                key={item.label}
                className="group relative flex flex-col rounded-2xl border border-white/5 bg-white/[0.03] p-6 backdrop-blur-sm transition-all duration-300 hover:border-white/10 hover:bg-white/[0.05]"
              >
                <div className="mb-3 flex items-center gap-3">
                  <div className={item.color}>
                    <item.icon size={18} />
                  </div>
                  <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    {item.label}
                  </div>
                </div>

                <div className="mb-2 text-3xl font-bold text-white">{item.value}</div>

                <p className="text-sm leading-relaxed text-slate-400">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}
