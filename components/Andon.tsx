
import React, { useState, useEffect, useMemo } from 'react';
import { User, ProductionBatch, LineMessage } from '../types';
import { db } from '../services/mockSupabase';
import { ArrowLeft, Megaphone, ChevronRight } from 'lucide-react';

interface Props {
  user: User;
  onBack: () => void;
}

export default function Andon({ user, onBack }: Props) {
  const [batches, setBatches] = useState<ProductionBatch[]>([]);
  const [lineMessages, setLineMessages] = useState<LineMessage[]>([]);

  useEffect(() => {
    const fetchData = async () => {
        const [b, lm] = await Promise.all([db.getBatches(), db.getLineMessages()]);
        setBatches(b);
        setLineMessages(lm);
    };
    fetchData();
    const interval = setInterval(fetchData, 5000);
    return () => clearInterval(interval);
  }, []);

  const activeMessages = useMemo(() => {
    return lineMessages.filter(m => {
        if (!m.message || m.message.trim() === '') return false;
        if (!m.expiresAt) return true;
        return new Date(m.expiresAt).getTime() > Date.now();
    });
  }, [lineMessages]);

  const renderBatchCard = (line: 'B-Line' | 'P-Line', colorTheme: 'green' | 'blue') => {
      const active = batches.find(b => b.line === line && b.status === 'ACTIVE');
      const upcoming = batches
        .filter(b => b.line === line && b.status === 'UPCOMING')
        .sort((a,b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime())[0];

      const textClass = colorTheme === 'green' ? 'text-green-500' : 'text-blue-500';
      const themeClass = colorTheme === 'green' ? 'border-green-500 shadow-green-900/30' : 'border-blue-500 shadow-blue-900/30';

      return (
        <div className={`rounded-[2rem] border-2 shadow-2xl bg-slate-900 p-4 flex flex-col h-full ${themeClass} overflow-hidden`}>
            <h3 className={`text-6xl font-black mb-2 ${textClass} tracking-tighter uppercase leading-none`}>{line}</h3>
            
            <div className="flex-1 flex flex-col gap-3 min-h-0">
                {/* Active Batch */}
                <div className="bg-slate-950/50 p-4 rounded-[1.5rem] border border-slate-800 shadow-inner flex flex-col flex-1 min-h-0">
                    <div className="text-slate-500 text-xs font-black mb-1 uppercase tracking-[0.2em]">Current Batch</div>
                    {active ? (
                        <div className="flex flex-col flex-1 min-h-0">
                            <div className="flex justify-between items-end border-b border-slate-800 pb-2 mb-2">
                                <div className="text-white text-4xl font-black tracking-tight truncate max-w-[55%] leading-tight">{active.name}</div>
                                <div className={`text-[5.5rem] font-mono font-black ${textClass} leading-none drop-shadow-[0_0_15px_rgba(255,255,255,0.15)]`}>{active.totalQty}</div>
                            </div>
                            <div className="grid grid-cols-2 gap-3 overflow-y-auto flex-1 pr-1 custom-scrollbar">
                                {Object.entries(active.colors).filter(([_,v]) => (v as number) > 0).map(([k,v]) => (
                                    <div key={k} className="bg-slate-900 p-3 rounded-2xl border border-slate-800 flex justify-between items-center shadow-lg">
                                        <span className="text-sm font-black text-slate-300 uppercase tracking-widest truncate mr-4">{k}</span>
                                        <span className="text-5xl font-mono font-black text-white drop-shadow-[0_0_8px_rgba(255,255,255,0.1)]">{v}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    ) : (
                        <div className="flex-1 flex items-center justify-center text-slate-800 text-5xl font-black italic tracking-widest opacity-20 uppercase">Standby</div>
                    )}
                </div>

                {/* Upcoming Batch */}
                {upcoming && (
                    <div className="bg-slate-800/20 p-4 rounded-[1.5rem] border border-slate-700/50 border-dashed h-1/4 shrink-0">
                        <div className="text-slate-500 text-[10px] font-black mb-1 uppercase flex items-center gap-2 tracking-widest">
                           <ChevronRight size={14} /> Next (下一批)
                        </div>
                        <div className="flex flex-col gap-1">
                             <div className="flex justify-between items-center">
                                <div className="text-white text-2xl font-black truncate">{upcoming.name}</div>
                                <div className="text-4xl font-mono text-slate-500 font-black">{upcoming.totalQty}</div>
                             </div>
                             <div className="grid grid-cols-3 gap-2">
                                {Object.entries(upcoming.colors).filter(([_,v]) => (v as number) > 0).slice(0, 3).map(([k,v]) => (
                                    <div key={k} className="bg-slate-900/40 p-1.5 rounded-lg border border-slate-800 flex flex-col items-center">
                                        <span className="text-[10px] font-black text-slate-500 uppercase truncate w-full text-center tracking-tighter">{k}</span>
                                        <span className="text-2xl font-mono font-black text-slate-400">{v}</span>
                                    </div>
                                ))}
                             </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
      );
  };

  return (
    <div className="flex flex-col h-screen bg-slate-950 p-4 overflow-hidden">
       <div className="flex items-center gap-4 mb-4">
            <button onClick={onBack} className="p-3 bg-slate-800 rounded-2xl hover:bg-slate-700 shadow-2xl transition-all active:scale-95"><ArrowLeft size={24} /></button>
            <h2 className="text-5xl font-black tracking-tighter text-white uppercase leading-none">Andon</h2>
       </div>

       {activeMessages.length > 0 && (
           <div className="mb-4 h-24 bg-slate-950 border-[4px] border-red-600 shadow-[0_0_40px_rgba(239,68,68,0.3)] rounded-[1.5rem] flex items-center overflow-hidden shrink-0">
               <div className="bg-red-600 text-white h-full flex items-center px-8 gap-4 font-black text-3xl italic z-20 shadow-[10px_0_20px_rgba(0,0,0,0.5)]">
                  <Megaphone size={32} className="animate-bounce" /> ALERT
               </div>
               <div className="flex-1 flex items-center justify-center px-10">
                   <span className="neon-red-text text-6xl text-center line-clamp-1">
                       {activeMessages[0].message}
                   </span>
               </div>
           </div>
       )}

       <div className="flex-1 grid grid-cols-2 gap-4 min-h-0">
          {renderBatchCard('B-Line', 'green')}
          {renderBatchCard('P-Line', 'blue')}
       </div>
    </div>
  );
}
