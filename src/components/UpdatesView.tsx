import React, { useState } from "react";
import { History, Plus, Layers, Calendar, ArrowRight } from "lucide-react";

interface UpdatesViewProps {
  updates: any[];
  projects: any[];
  onAddManualUpdate: (projectId: string, text: string, type: string) => void;
}

export default function UpdatesView({
  updates,
  projects,
  onAddManualUpdate
}: UpdatesViewProps) {
  const [selectedProj, setSelectedProj] = useState(projects[0]?.id || "");
  const [text, setText] = useState("");
  const [type, setType] = useState("avance");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim() || !selectedProj) return;
    onAddManualUpdate(selectedProj, text, type);
    setText("");
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center bg-[#0D1624] p-4 rounded-2xl border border-[#1E3A5F]/30 shadow-md">
        <div className="flex items-center gap-2">
          <History className="h-5 w-5 text-[#00F2FF]" />
          <div>
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">Línea de Tiempo de Avances</h3>
            <p className="text-xs text-[#94A3B8]">Cronología unificada de actualizaciones de todos los proyectos en desarrollo.</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Manual update input */}
        <div className="lg:col-span-4 bg-[#0D1624] border border-[#1E3A5F]/30 rounded-2xl p-4 space-y-3.5 h-fit">
          <h4 className="text-xs font-bold text-white uppercase tracking-wider">Reportar Avance Manual</h4>
          <form onSubmit={handleSubmit} className="space-y-3">
            <div>
              <label className="block text-[10px] text-[#94A3B8] mb-1 font-bold">Seleccionar Proyecto</label>
              <select
                required
                value={selectedProj}
                onChange={e => setSelectedProj(e.target.value)}
                className="w-full bg-[#050B14] border border-[#1E3A5F]/40 rounded-xl px-2.5 py-1.5 text-xs text-white"
              >
                <option value="">Seleccione...</option>
                {projects.map(p => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[10px] text-[#94A3B8] mb-1 font-bold">Detalle Técnico</label>
              <textarea
                required
                rows={4}
                value={text}
                onChange={e => setText(e.target.value)}
                placeholder="Ej: Se optimizaron las llamadas SQL y se redujo el tiempo de respuesta del servidor..."
                className="w-full bg-[#050B14] border border-[#1E3A5F]/40 rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-[#00F2FF]"
              />
            </div>

            <div>
              <label className="block text-[10px] text-[#94A3B8] mb-1 font-bold">Categoría de Evento</label>
              <select
                value={type}
                onChange={e => setType(e.target.value)}
                className="w-full bg-[#050B14] border border-[#1E3A5F]/40 rounded-xl p-1.5 text-xs text-white"
              >
                <option value="avance">Avance Técnico</option>
                <option value="bloqueo">Bloqueo de Avance</option>
                <option value="idea">Idea de Producto</option>
                <option value="nota">Nota Administrativa</option>
              </select>
            </div>

            <button
              type="submit"
              className="w-full bg-gradient-to-r from-[#00F2FF] to-[#2563EB] text-black text-xs font-bold py-2 rounded-xl shadow-md transition-all cursor-pointer"
            >
              Publicar en Timeline
            </button>
          </form>
        </div>

        {/* Timeline chronological list */}
        <div className="lg:col-span-8 bg-[#0D1624] border border-[#1E3A5F]/30 rounded-2xl p-4 space-y-4">
          <h4 className="text-xs font-bold text-white uppercase tracking-wider">Cronología de Eventos</h4>
          
          <div className="relative border-l border-[#1E3A5F]/35 pl-4 ml-2 space-y-4 max-h-[440px] overflow-y-auto pr-1">
            {updates.length === 0 ? (
              <p className="text-xs text-slate-500 py-10 text-center">No hay avances publicados.</p>
            ) : (
              updates.map(update => {
                const proj = projects.find(p => p.id === update.projectId);
                return (
                  <div key={update.id} className="relative space-y-1">
                    {/* Glowing timeline dot */}
                    <span className="absolute -left-[22px] top-1.5 h-3.5 w-3.5 rounded-full bg-[#00F2FF] border border-[#0D1624] shadow-[0_0_8px_rgba(0,242,255,0.6)]" />
                    
                    <div className="flex justify-between items-center text-[10px]">
                      <span className="font-bold text-[#00F2FF]">{proj ? proj.name : "Proyecto"}</span>
                      <span className="text-slate-500 font-mono">{new Date(update.createdAt).toLocaleString()}</span>
                    </div>

                    <div className="bg-[#050B14] p-3 rounded-xl border border-[#1E3A5F]/20 text-xs space-y-1">
                      <div className="flex justify-between items-center text-[9px] font-mono font-bold text-[#94A3B8]">
                        <span>CANAL: {update.sourceChannel}</span>
                        <span className="uppercase text-cyan-400 bg-cyan-400/10 px-1.5 rounded">{update.updateType}</span>
                      </div>
                      <p className="font-bold text-white leading-snug">{update.aiSummary}</p>
                      <p className="text-slate-400 italic font-medium">"{update.rawText}"</p>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
