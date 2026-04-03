'use client';
import React, { useEffect, useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  RadarChart, Radar, PolarGrid, PolarAngleAxis,
  PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend
} from 'recharts';
import { Shield, Trophy, TrendingUp, AlertTriangle, Award, ChevronLeft, Download, Scan, Activity, Target } from 'lucide-react';
import { useGameStore } from '@/store/gameStore';
import { apiClient } from '@/lib/api';

// ──────────────────────────────────────────────────────────
// Types
// ──────────────────────────────────────────────────────────
interface Stats {
  reputation_score: number;
  league: string;
  total_errors: number;
  top_cwes: Array<{ tag: string; count: number }>;
}

interface CertData {
  eligible: boolean;
  message?: string;
  certificate?: {
    uuid: string;
    name: string;
    issue_date: string;
    league: string;
  };
}

// ──────────────────────────────────────────────────────────
// League config
// ──────────────────────────────────────────────────────────
const LEAGUES: Record<string, { color: string; gradient: string; icon: string; shadow: string }> = {
  'Новичок':    { color: '#64748b', gradient: 'from-slate-500/20 to-slate-900/40',   icon: '🛡', shadow: 'shadow-slate-500/20' },
  'Специалист': { color: '#3b82f6', gradient: 'from-blue-500/20 to-blue-900/40',     icon: '⚔', shadow: 'shadow-blue-500/20' },
  'Хакер':      { color: '#a855f7', gradient: 'from-purple-500/20 to-purple-900/40', icon: '💻', shadow: 'shadow-purple-500/20' },
  'Архитектор': { color: '#f59e0b', gradient: 'from-amber-500/20 to-amber-900/40',   icon: '👑', shadow: 'shadow-amber-500/20' },
};

// ──────────────────────────────────────────────────────────
// CWE Badge
// ──────────────────────────────────────────────────────────
const CweBadge = ({ tag, count, index }: { tag: string; count: number; index: number }) => {
  const isCWE = tag.toUpperCase().includes('CWE');
  return (
    <motion.div 
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: 0.3 + index * 0.1 }}
      className="group flex items-center gap-4 p-4 bg-white/[0.03] rounded-2xl border border-white/5 hover:border-white/10 hover:bg-white/[0.05] transition-all relative overflow-hidden"
    >
      <div className="absolute inset-y-0 left-0 w-1 bg-rose-500/40 group-hover:bg-rose-500 transition-colors" />
      <span className={`shrink-0 px-3 py-1 rounded-lg text-[9px] font-black tracking-widest uppercase border ${
        isCWE ? 'bg-rose-500/10 text-rose-400 border-rose-500/20' : 'bg-amber-500/10 text-amber-400 border-amber-500/20'
      }`}>
        {tag.split('/')[0]?.trim() || tag}
      </span>
      <span className="text-slate-300 text-xs font-mono flex-1 truncate font-medium">{tag}</span>
      <div className="flex flex-col items-end">
         <span className="text-rose-400 font-black text-base shrink-0 leading-none">{count}</span>
         <span className="text-[8px] text-slate-600 uppercase font-bold mt-1">Impacts</span>
      </div>
    </motion.div>
  );
};

// ──────────────────────────────────────────────────────────
// Certificate Modal
// ──────────────────────────────────────────────────────────
const CertificateModal = ({ cert, onClose }: { cert: CertData['certificate']; onClose: () => void }) => {
  const certRef = useRef<HTMLDivElement>(null);
  const [QRCode, setQRCode] = useState<any>(null);

  useEffect(() => {
    import('qrcode.react').then((mod) => setQRCode(() => mod.QRCodeSVG));
  }, []);

  const verifyUrl = `${typeof window !== 'undefined' ? window.location.origin : 'https://cybersim.app'}/verify/${cert?.uuid}`;
  const date = cert?.issue_date ? new Date(cert.issue_date).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' }) : '';
  const leagueInfo = LEAGUES[cert?.league ?? ''] ?? LEAGUES['Новичок'];

  const downloadPDF = async () => {
    if (!certRef.current) return;
    const { default: html2canvas } = await import('html2canvas');
    const { jsPDF } = await import('jspdf');
    const canvas = await html2canvas(certRef.current, { scale: 2, backgroundColor: '#050608' });
    const imgData = canvas.toDataURL('image/png');
    const pdf = new jsPDF({ orientation: 'landscape', unit: 'px', format: [canvas.width / 2, canvas.height / 2] });
    pdf.addImage(imgData, 'PNG', 0, 0, canvas.width / 2, canvas.height / 2);
    pdf.save(`CyberSim_Certification_${cert?.name}.pdf`);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 backdrop-blur-xl p-4 font-mono"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0, rotateX: 20 }}
        animate={{ scale: 1, opacity: 1, rotateX: 0 }}
        exit={{ scale: 0.9, opacity: 0 }}
        className="w-full max-w-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div 
          ref={certRef}
          className="relative bg-[#050608] border-2 border-white/10 rounded-[40px] overflow-hidden shadow-[0_0_100px_rgba(37,99,235,0.1)] p-12"
        >
          {/* Decorative Grid */}
          <div className="absolute inset-0 opacity-[0.03] pointer-events-none"
             style={{ backgroundImage: 'radial-gradient(circle, #3b82f6 1px, transparent 1px)', backgroundSize: '30px 30px' }} />
          
          <div className="relative z-10 flex flex-col md:flex-row gap-12 items-center">
            <div className="flex-1 space-y-8">
              <div className="space-y-2 text-center md:text-left">
                <p className="text-blue-500 text-[10px] font-black tracking-[0.5em] uppercase">Security_Certified_Protocol</p>
                <h2 className="text-white text-5xl font-black tracking-tighter uppercase italic">{cert?.name}</h2>
                <div className="h-1 w-20 bg-blue-600 rounded-full shadow-[0_0_15px_rgba(37,99,235,0.8)] mx-auto md:mx-0" />
              </div>

              <p className="text-slate-400 text-sm leading-relaxed max-w-md">
                Настоящий документ подтверждает успешное завершение интенсивного курса практической кибербезопасности. 
                Владелец продемонстрировал исключительные навыки анализа угроз и защиты данных.
              </p>

              <div className="flex items-center gap-6">
                <div className={`p-6 rounded-[30px] bg-gradient-to-br ${leagueInfo.gradient} border border-white/10 flex items-center gap-4`}>
                   <span className="text-4xl filter drop-shadow-lg">{leagueInfo.icon}</span>
                   <div>
                      <p className="text-[9px] text-white/40 uppercase font-black">Designated_Rank</p>
                      <p className="text-xl font-black text-white uppercase">{cert?.league}</p>
                   </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-8 pt-4 border-t border-white/5">
                <div>
                   <p className="text-[9px] text-slate-600 uppercase font-black">Issue_Date</p>
                   <p className="text-xs text-slate-300 mt-1">{date}</p>
                </div>
                <div>
                   <p className="text-[9px] text-slate-600 uppercase font-black">Certification_ID</p>
                   <p className="text-xs text-blue-500/70 truncate mt-1">SIM-{cert?.uuid?.slice(0,18)}</p>
                </div>
              </div>
            </div>

            <div className="flex flex-col items-center gap-4">
              <p className="text-[9px] text-slate-600 uppercase font-black tracking-widest">Verification_Link</p>
              <div className="bg-white p-5 rounded-[30px] shadow-2xl relative group">
                <div className="absolute -inset-1 bg-gradient-to-r from-blue-600 to-cyan-500 rounded-[32px] blur opacity-20 group-hover:opacity-40 transition-opacity" />
                {QRCode && <QRCode value={verifyUrl} size={140} level="H" />}
              </div>
            </div>
          </div>
        </div>

        <div className="flex gap-4 mt-8">
           <motion.button
              whileHover={{ scale: 1.02, y: -2 }}
              whileTap={{ scale: 0.98 }}
              onClick={downloadPDF}
              className="flex-1 py-5 bg-blue-600 hover:bg-blue-500 text-white font-black rounded-[25px] uppercase tracking-widest text-xs flex items-center justify-center gap-3 shadow-2xl shadow-blue-900/40 transition-all"
           >
              <Download size={18} /> Download_Archive.pdf
           </motion.button>
           <button onClick={onClose} className="px-10 py-5 bg-white/5 hover:bg-white/10 text-white/60 font-black rounded-[25px] uppercase tracking-widest text-xs border border-white/5 transition-all">Close</button>
        </div>
      </motion.div>
    </motion.div>
  );
};

// ──────────────────────────────────────────────────────────
// Main Dashboard
// ──────────────────────────────────────────────────────────
export default function Dashboard() {
  const { setActiveApp, hp, reputation } = useGameStore();
  const [stats, setStats] = useState<Stats | null>(null);
  const [certData, setCertData] = useState<CertData | null>(null);
  const [showCert, setShowCert] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const [s, c] = await Promise.all([
          apiClient('/api/v1/users/me/stats'),
          apiClient('/api/v1/users/me/certificate'),
        ]);
        setStats(s);
        setCertData(c);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchAll();
  }, []);

  const league = stats?.league ?? 'Новичок';
  const leagueInfo = LEAGUES[league] ?? LEAGUES['Новичок'];
  const rep = stats?.reputation_score ?? reputation;
  const errors = stats?.total_errors ?? 0;

  // Radar data — partially dynamic based on CWE tags
  const radarData = [
    { subject: 'Пароли',          A: Math.max(10, 100 - (stats?.top_cwes?.filter(c => c.tag.includes('1188') || c.tag.includes('521')).length ?? 0) * 30) },
    { subject: 'Фишинг',         A: Math.max(10, 100 - (stats?.top_cwes?.filter(c => c.tag.includes('79') || c.tag.toLowerCase().includes('phish')).length ?? 0) * 40) },
    { subject: 'Соц. инж.',      A: Math.max(10, 100 - (stats?.top_cwes?.filter(c => c.tag.includes('287') || c.tag.toLowerCase().includes('social')).length ?? 0) * 40) },
    { subject: 'Сети',           A: Math.max(10, 100 - (stats?.top_cwes?.filter(c => c.tag.toLowerCase().includes('mitm') || c.tag.includes('330')).length ?? 0) * 40) },
    { subject: 'Вложения',       A: Math.max(10, 100 - (stats?.top_cwes?.filter(c => c.tag.includes('434')).length ?? 0) * 40) },
  ];

  // Donut
  const donutData = [
    { name: 'Secured', value: Math.max(1, rep), color: '#3b82f6' },
    { name: 'Breached', value: Math.max(1, errors * 10), color: '#f43f5e' },
  ];

  const CustomTooltip = ({ active, payload }: any) => {
    if (!active || !payload?.length) return null;
    return (
      <div className="bg-[#050608]/90 border border-blue-500/30 rounded-xl px-4 py-2 text-[10px] font-black uppercase text-white shadow-2xl backdrop-blur-md">
        {payload[0]?.name}: <span className="text-blue-400 italic">{payload[0]?.value}</span>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-[#050608]">
        <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 2, ease: 'linear' }}>
          <Activity className="w-10 h-10 text-blue-500 opacity-40" />
        </motion.div>
      </div>
    );
  }

  return (
    <div className="w-full h-full bg-[#050608] text-white font-mono flex flex-col p-8 overflow-y-auto relative">
      {/* Background Decor */}
      <div className="fixed inset-0 opacity-[0.02] pointer-events-none"
           style={{ backgroundImage: 'radial-gradient(circle, #3b82f6 1px, transparent 1px)', backgroundSize: '50px 50px' }} />

      {/* Navigation */}
      <motion.button
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        onClick={() => setActiveApp('desktop')}
        className="flex items-center gap-3 text-slate-500 hover:text-white transition-all text-[10px] font-black uppercase mb-8 group shrink-0"
      >
        <ChevronLeft className="w-5 h-5 bg-white/5 rounded-full p-1 group-hover:bg-blue-600 group-hover:text-white transition-all" />
        Exit_Dashboard
      </motion.button>

      {/* Hero Box */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        className={`relative rounded-[40px] border-2 border-white/5 bg-gradient-to-br ${leagueInfo.gradient} p-10 mb-8 overflow-hidden shadow-2xl shrink-0`}
      >
        {/* Animated Scan Line */}
        <motion.div 
           animate={{ y: [0, 400, 0] }}
           transition={{ duration: 6, repeat: Infinity, ease: 'linear' }}
           className="absolute inset-x-0 h-1 bg-white/5 z-0" 
        />

        <div className="relative z-10 flex flex-col md:flex-row items-center gap-10">
          <div className="w-32 h-32 rounded-[35px] bg-black/40 border border-white/10 flex items-center justify-center text-6xl shadow-inner group transition-transform duration-500 hover:scale-110">
            {leagueInfo.icon}
          </div>
          <div className="flex-1 text-center md:text-left">
            <p className="text-blue-400 text-[10px] font-black tracking-[0.6em] uppercase mb-1">Authenticated_Entity</p>
            <h1 className="text-5xl font-black tracking-tighter uppercase italic text-white leading-none mb-4">{league}</h1>
            <div className="flex flex-wrap justify-center md:justify-start gap-3">
               <span className="px-4 py-1.5 bg-white/5 border border-white/10 rounded-full text-[10px] font-black uppercase text-slate-400">
                  Reputation: <span className="text-emerald-400">{rep}</span>
               </span>
               <span className="px-4 py-1.5 bg-white/5 border border-white/10 rounded-full text-[10px] font-black uppercase text-slate-400">
                  Errors_Logged: <span className="text-rose-500">{errors}</span>
               </span>
            </div>
          </div>

          <div className="hidden lg:block h-20 w-px bg-white/10 mx-6" />

          <div>
             {certData?.eligible ? (
               <motion.button
                 whileHover={{ scale: 1.05 }}
                 whileTap={{ scale: 0.95 }}
                 onClick={() => setShowCert(true)}
                 className="px-8 py-5 bg-amber-500 hover:bg-amber-400 text-black font-black rounded-[25px] flex items-center gap-3 uppercase text-[10px] tracking-widest shadow-2xl shadow-amber-900/20"
               >
                 <Award size={18} /> Obtain_Certificate
               </motion.button>
             ) : (
               <div className="px-8 py-5 bg-white/5 rounded-[25px] border border-white/5 text-white/30 text-[10px] font-black uppercase tracking-widest flex items-center gap-3">
                 <Shield size={18} className="opacity-20" />
                 {certData?.message ?? 'Awaiting_Results'}
               </div>
             )}
          </div>
        </div>
      </motion.div>

      {/* Grid Content */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8 mb-8 shrink-0">
        
        {/* Skill Radar */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="xl:col-span-2 bg-gradient-to-b from-white/[0.03] to-transparent border border-white/5 rounded-[40px] p-10 relative overflow-hidden h-[400px]"
        >
          <div className="flex items-center gap-3 mb-8">
            <Target size={20} className="text-emerald-500" />
            <div>
              <h2 className="text-lg font-black uppercase tracking-widest">Skill_Profile_v.4</h2>
              <p className="text-[9px] text-slate-600 font-bold uppercase mt-1">Capability_Assessment_Metrics</p>
            </div>
          </div>
          
          <div className="h-[300px]">
             <ResponsiveContainer width="100%" height="100%">
               <RadarChart data={radarData}>
                 <PolarGrid stroke="rgba(255,255,255,0.05)" />
                 <PolarAngleAxis
                   dataKey="subject"
                   tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 9, fontFamily: 'monospace', fontWeight: 'bold' }}
                 />
                 <Radar
                   name="Capability"
                   dataKey="A"
                   stroke="#3b82f6"
                   fill="#3b82f6"
                   fillOpacity={0.15}
                   strokeWidth={3}
                 />
                 <Tooltip content={<CustomTooltip />} />
               </RadarChart>
             </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Breach/Success Donut */}
        <motion.div
           initial={{ opacity: 0, scale: 0.9 }}
           animate={{ opacity: 1, scale: 1 }}
           transition={{ delay: 0.2 }}
           className="bg-gradient-to-b from-white/[0.03] to-transparent border border-white/5 rounded-[40px] p-10 flex flex-col h-[400px]"
        >
          <div className="flex items-center gap-3 mb-10">
            <Activity size={20} className="text-blue-500" />
            <div>
              <h2 className="text-lg font-black uppercase tracking-widest">Security_Efficiency</h2>
              <p className="text-[9px] text-slate-600 font-bold uppercase mt-1">Success_vs_Breach_Index</p>
            </div>
          </div>

          <div className="flex-1 flex items-center justify-center relative">
             <div className="absolute inset-x-0 inset-y-0 flex items-center justify-center flex-col opacity-50">
                <span className="text-[10px] font-black text-slate-700 uppercase">Ratio</span>
                <span className="text-2xl font-black text-white">{Math.round((rep/(rep+(errors*10)||1))*100)}%</span>
             </div>
             <ResponsiveContainer width="100%" height={220}>
               <PieChart>
                 <Pie
                   data={donutData}
                   cx="50%" cy="50%"
                   innerRadius={70}
                   outerRadius={95}
                   paddingAngle={10}
                   dataKey="value"
                   stroke="none"
                   cornerRadius={10}
                 >
                   {donutData.map((e, i) => <Cell key={i} fill={e.color} />)}
                 </Pie>
                 <Tooltip content={<CustomTooltip />} />
               </PieChart>
             </ResponsiveContainer>
          </div>

          <div className="flex justify-center gap-10 mt-6">
             <div className="flex flex-col items-center">
                <div className="w-2 h-2 rounded-full bg-blue-500 mb-2" />
                <span className="text-[8px] text-slate-500 uppercase font-black">Secured</span>
             </div>
             <div className="flex flex-col items-center">
                <div className="w-2 h-2 rounded-full bg-rose-500 mb-2" />
                <span className="text-[8px] text-slate-500 uppercase font-black">Failed</span>
             </div>
          </div>
        </motion.div>
      </div>

      {/* CWE Journal */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="bg-gradient-to-b from-white/[0.03] to-transparent border border-white/5 rounded-[40px] p-10 shrink-0"
      >
        <div className="flex items-center gap-3 mb-10">
          <AlertTriangle size={20} className="text-rose-500" />
          <div>
            <h2 className="text-lg font-black uppercase tracking-widest">Vulnerability_History_Log</h2>
            <p className="text-[9px] text-slate-600 font-bold uppercase mt-1">CWE_&_OWASP_Matched_Signatures</p>
          </div>
        </div>

        {stats?.top_cwes && stats.top_cwes.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {stats.top_cwes.map((cwe, i) => (
               <CweBadge key={i} index={i} tag={cwe.tag} count={cwe.count} />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center p-20 border-2 border-dashed border-white/5 rounded-[30px] bg-emerald-500/[0.02]">
            <Trophy size={48} className="text-emerald-500/20 mb-4" />
            <p className="text-emerald-500 text-xs font-black uppercase tracking-[0.2em]">Zero_Critical_Failures_Detected</p>
            <p className="text-slate-600 text-[10px] mt-2 font-bold uppercase tracking-widest">Operational_Integrity: 100%</p>
          </div>
        )}
      </motion.div>

      {/* Cert Modal */}
      <AnimatePresence>
        {showCert && certData?.certificate && (
          <CertificateModal cert={certData.certificate} onClose={() => setShowCert(false)} />
        )}
      </AnimatePresence>
      
      {/* Footer Hint */}
      <motion.div 
        animate={{ opacity: [0.3, 0.6, 0.3] }}
        transition={{ duration: 4, repeat: Infinity }}
        className="mt-12 text-center text-[10px] text-slate-700 uppercase font-black tracking-[0.5em] shrink-0"
      >
         CyberSim_Network // Analysis_Node_v.2.0.4.1
      </motion.div>
    </div>
  );
}
