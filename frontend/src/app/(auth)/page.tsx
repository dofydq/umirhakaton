import Link from 'next/link';
import { ShieldCheck, Target, Zap } from 'lucide-react';

const missionStats = [
  {
    label: 'Человеческий фактор',
    value: '90%',
    description: 'Интонация атак в 2024 году начинается не с кода, а с неосторожного клика.',
    icon: ShieldCheck,
    color: 'text-cyan-500',
  },
  {
    label: 'Формат обучения',
    value: '3',
    description: 'Сюжетные арки: от офисного фишинга до взлома домашнего роутера.',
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
      {/* Background with deep gradients */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(6,182,212,0.05),transparent_50%),radial-gradient(circle_at_bottom_right,rgba(59,130,246,0.05),transparent_50%)]" />
      
      {/* Subtle Grid Background */}
      <div
        className="absolute inset-0 opacity-[0.02]"
        style={{
          backgroundImage:
            'linear-gradient(rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.05) 1px, transparent 1px)',
          backgroundSize: '40px 40px',
        }}
      />

      <div className="relative z-10 mx-auto flex min-h-screen w-full max-w-6xl items-center px-8 py-16">
        <div className="grid w-full grid-cols-1 gap-16 lg:grid-cols-2 items-center">
          
          {/* Left Column: Hero Content */}
          <div className="flex flex-col items-start">
            <span className="text-xs font-mono tracking-[0.3em] text-cyan-500 mb-6 block uppercase">
              Hackathon Final Edition 2024
            </span>

            <h1 className="text-5xl lg:text-6xl font-black leading-tight tracking-tight text-white uppercase">
              CyberSim:
              <br />
              <span className="text-white/40">Корпоративная</span>
              <br />
              <span className="bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent">
                Безопасность
              </span>
            </h1>

            <p className="mt-6 max-w-md text-base leading-relaxed text-slate-400">
              Интерактивная платформа для тренировки цифровой бдительности. Погрузитесь в сценарии реальных атак: от корпоративной почты до домашних IoT-систем.
            </p>

            <Link
              href="/login"
              className="inline-flex items-center justify-center bg-cyan-500 text-black font-bold text-sm px-8 py-3 rounded-lg hover:bg-cyan-400 transition-all mt-8 hover:shadow-[0_0_15px_rgba(6,182,212,0.4)] uppercase tracking-wider"
            >
              Начать миссию
            </Link>
            
            <div className="mt-10 flex items-center gap-4">
              <div className="flex -space-x-2">
                {[1,2,3,4].map(i => (
                  <div key={i} className="h-8 w-8 rounded-full border-2 border-[#05070b] bg-slate-800 ring-1 ring-white/5" />
                ))}
              </div>
              <span className="text-xs font-medium text-slate-500 tracking-wide">
                <span className="text-white font-bold">500+</span> сотрудников прошли аттестацию
              </span>
            </div>
          </div>

          {/* Right Column: Compact Glassmorphism Cards */}
          <div className="flex flex-col gap-4">
            {missionStats.map((item) => (
              <div
                key={item.label}
                className="group relative flex flex-col rounded-2xl border border-white/5 bg-white/[0.03] p-6 backdrop-blur-sm transition-all duration-300 hover:border-white/10 hover:bg-white/[0.05]"
              >
                <div className="flex items-center gap-3 mb-3">
                  <div className={`${item.color}`}>
                    <item.icon size={18} />
                  </div>
                  <div className="text-xs font-bold tracking-wider text-slate-500 uppercase">
                    {item.label}
                  </div>
                </div>
                
                <div className="text-3xl font-bold text-white mb-2">
                  {item.value}
                </div>
                
                <p className="text-sm text-slate-400 leading-relaxed">
                  {item.description}
                </p>
              </div>
            ))}
          </div>

        </div>
      </div>

      {/* Subtle Footer */}
      <div className="absolute bottom-8 left-8 text-[10px] font-medium uppercase tracking-[0.2em] text-slate-700">
        © 2024 CYBERSIM / SEC_OPS_V4
      </div>
    </main>
  );
}
