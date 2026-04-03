import Link from 'next/link';

const highlights = [
  {
    label: 'Human Factor',
    value: '90%',
    description: 'инцидентов начинаются с ошибки человека, а не с магии хакера.',
  },
  {
    label: 'Format',
    value: '3',
    description: 'сценария: офис, удаленка и общественный Wi-Fi с разными типами атак.',
  },
  {
    label: 'Feedback Loop',
    value: 'Real-time',
    description: 'мгновенный разбор ошибки, последствия и безопасная альтернатива.',
  },
];

export default function LandingPage() {
  return (
    <main className="relative min-h-screen overflow-hidden bg-[#05070b] text-white">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(34,211,238,0.14),transparent_32%),radial-gradient(circle_at_80%_20%,rgba(59,130,246,0.16),transparent_26%),linear-gradient(180deg,#05070b_0%,#09111d_45%,#05070b_100%)]" />
      <div
        className="absolute inset-0 opacity-[0.08]"
        style={{
          backgroundImage:
            'linear-gradient(rgba(255,255,255,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.06) 1px, transparent 1px)',
          backgroundSize: '64px 64px',
        }}
      />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,rgba(5,7,11,0.12)_55%,rgba(5,7,11,0.9)_100%)]" />

      <section className="relative z-10 mx-auto flex min-h-screen w-full max-w-7xl flex-col justify-center px-6 py-16 lg:px-10">
        <div className="max-w-4xl">
          <div className="mb-6 inline-flex items-center gap-3 rounded-full border border-cyan-400/20 bg-cyan-400/10 px-4 py-2 text-[11px] font-bold uppercase tracking-[0.28em] text-cyan-300 backdrop-blur-md">
            CyberSim Hackathon Demo
          </div>

          <h1 className="max-w-5xl text-5xl font-black uppercase leading-[0.92] tracking-[-0.04em] text-white sm:text-6xl lg:text-8xl">
            CyberSim:
            <br />
            Выживи в цифровых джунглях
          </h1>

          <p className="mt-8 max-w-2xl text-base leading-8 text-slate-300 sm:text-lg">
            90% взломов начинаются не с суперкомпьютера, а с человеческой ошибки. CyberSim
            превращает киберугрозы в интерактивный опыт: письма, мессенджеры, фальшивые
            уведомления и реальные последствия каждого выбора.
          </p>

          <div className="mt-10 flex flex-col gap-4 sm:flex-row">
            <Link
              href="/login"
              className="inline-flex items-center justify-center rounded-2xl bg-cyan-400 px-8 py-4 text-sm font-black uppercase tracking-[0.22em] text-slate-950 shadow-[0_20px_60px_rgba(34,211,238,0.28)] transition-transform duration-200 hover:-translate-y-1 hover:bg-cyan-300"
            >
              Начать симуляцию
            </Link>
          </div>
        </div>

        <div className="mt-16 grid gap-5 lg:grid-cols-3">
          {highlights.map((item) => (
            <div
              key={item.label}
              className="rounded-[28px] border border-white/10 bg-white/[0.04] p-6 backdrop-blur-md shadow-[0_18px_50px_rgba(0,0,0,0.24)]"
            >
              <div className="text-[11px] font-bold uppercase tracking-[0.26em] text-slate-500">
                {item.label}
              </div>
              <div className="mt-4 text-4xl font-black tracking-[-0.04em] text-cyan-300">
                {item.value}
              </div>
              <p className="mt-3 text-sm leading-7 text-slate-400">{item.description}</p>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
