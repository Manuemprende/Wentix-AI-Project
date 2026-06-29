import React, { useState } from "react";
import { History, ShieldCheck, Eye, Search, Filter } from "lucide-react";

interface AuditViewProps {
  auditLogs: any[];
  projects: any[];
}

export default function AuditView({ auditLogs, projects }: AuditViewProps) {
  const [filterAction, setFilterAction] = useState("");
  const [selectedLog, setSelectedLog] = useState<any | null>(null);

  const filteredLogs = auditLogs.filter(log => {
    return filterAction === "" || log.action.toLowerCase().includes(filterAction.toLowerCase()) || log.userName.toLowerCase().includes(filterAction.toLowerCase());
  });

  return (
    <div className="space-y-4">
      {/* Title */}
      <div className="flex justify-between items-center bg-[#0D1624] p-4 rounded-2xl border border-[#1E3A5F]/30 shadow-md">
        <div className="flex items-center gap-2">
          <History className="h-5 w-5 text-[#00F2FF]" />
          <div>
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">Log de Auditoría Inmutable (Trazabilidad)</h3>
            <p className="text-xs text-[#94A3B8]">Registro continuo de seguridad y acceso de Wentix. Historial de acciones realizadas por la IA y administradores.</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        
        {/* Left: Table and Filter */}
        <div className="lg:col-span-8 bg-[#0D1624] border border-[#1E3A5F]/30 rounded-2xl p-4 space-y-4">
          
          <div className="flex flex-col sm:flex-row gap-3 justify-between items-start sm:items-center border-b border-[#1E3A5F]/20 pb-3">
            <h4 className="text-xs font-bold text-white uppercase tracking-wider">Historial de Transacciones</h4>
            
            <div className="relative w-full sm:w-auto text-xs">
              <span className="absolute left-2.5 top-2 text-[#94A3B8]"><Search className="h-3.5 w-3.5" /></span>
              <input
                type="text"
                value={filterAction}
                onChange={e => setFilterAction(e.target.value)}
                placeholder="Buscar por operador o acción..."
                className="bg-[#050B14] border border-[#1E3A5F]/40 rounded-xl pl-8 pr-3 py-1.5 text-white w-full sm:w-64"
              />
            </div>
          </div>

          <div className="space-y-2 max-h-[380px] overflow-y-auto pr-1">
            {filteredLogs.length === 0 ? (
              <p className="text-xs text-slate-500 text-center py-10">No hay registros de auditoría coincidentes.</p>
            ) : (
              filteredLogs.map(log => {
                const proj = projects.find(p => p.id === log.projectId);
                return (
                  <div key={log.id} className="bg-[#050B14] p-3 rounded-xl border border-[#1E3A5F]/15 flex justify-between items-center text-xs gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-bold font-mono text-[#00F2FF]">{log.action}</span>
                        {proj && <span className="text-[9px] bg-[#1E3A5F]/40 text-[#94A3B8] px-1.5 rounded">{proj.name}</span>}
                      </div>
                      <p className="text-[10px] text-slate-400 font-medium">Realizado por: <strong className="text-slate-300">{log.userName}</strong> • Entidad: {log.entityType}</p>
                    </div>

                    <div className="flex items-center gap-2 text-right">
                      <span className="text-[10px] text-slate-500 font-mono">{new Date(log.createdAt).toLocaleString()}</span>
                      <button
                        onClick={() => setSelectedLog(log)}
                        className="bg-[#1E3A5F]/50 hover:bg-[#00F2FF] hover:text-black text-[#00F2FF] p-1.5 rounded transition-all cursor-pointer"
                        title="Ver cambios en JSON"
                      >
                        <Eye className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Right: Change viewer */}
        <div className="lg:col-span-4 bg-[#0D1624] border border-[#1E3A5F]/30 rounded-2xl p-4 flex flex-col justify-between min-h-[360px]">
          <div>
            <div className="border-b border-[#1E3A5F]/20 pb-2 mb-3">
              <h4 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1">
                <ShieldCheck className="h-4.5 w-4.5 text-emerald-400 animate-pulse" />
                <span>Inspección de Payload JSON</span>
              </h4>
            </div>

            {selectedLog ? (
              <div className="space-y-3">
                <div className="text-xs space-y-1">
                  <p><span className="text-slate-500 font-bold">Log ID:</span> <span className="font-mono text-slate-300">{selectedLog.id}</span></p>
                  <p><span className="text-slate-500 font-bold">Operación:</span> <strong className="text-[#00F2FF]">{selectedLog.action}</strong></p>
                  <p><span className="text-slate-500 font-bold">Fecha:</span> <span className="font-mono text-slate-300">{new Date(selectedLog.createdAt).toLocaleString()}</span></p>
                </div>

                <div className="bg-[#050B14] p-3 rounded-xl border border-[#1E3A5F]/40 max-h-[220px] overflow-y-auto font-mono text-[10px] text-emerald-400">
                  <pre>{JSON.stringify(selectedLog.changesBeforeAfter || { status: "No schema changes logged" }, null, 2)}</pre>
                </div>
              </div>
            ) : (
              <div className="text-center py-16 space-y-2">
                <ShieldCheck className="h-8 w-8 text-slate-600 mx-auto" />
                <p className="text-xs text-slate-400 font-medium">No hay log seleccionado.</p>
                <p className="text-[10px] text-slate-500">Haga click en el icono de inspección de la lista para analizar los cambios de estado en crudo.</p>
              </div>
            )}
          </div>

          <p className="text-[9px] text-slate-500 pt-3 border-t border-[#1E3A5F]/15 font-mono text-center uppercase font-bold tracking-wider">
            Sello de Trazabilidad Wentix Secure
          </p>
        </div>

      </div>
    </div>
  );
}
