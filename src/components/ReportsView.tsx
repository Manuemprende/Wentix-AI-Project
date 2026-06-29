import React, { useState } from "react";
import { HelpCircle, RefreshCw, Eye, Check, Send, Sparkles, Smartphone, Mail, FileText } from "lucide-react";

interface ReportsViewProps {
  reports: any[];
  projects: any[];
  onApproveReport: (reportId: string) => void;
  focusedReport: any | null;
  setFocusedReport: (report: any | null) => void;
  triggerGenerateReport: (projectId: string) => void;
  generatingReport: boolean;
}

export default function ReportsView({
  reports,
  projects,
  onApproveReport,
  focusedReport,
  setFocusedReport,
  triggerGenerateReport,
  generatingReport
}: ReportsViewProps) {
  const [selectedProjectId, setSelectedProjectId] = useState(projects[0]?.id || "");
  const [reportFormatTab, setReportFormatTab] = useState<"whatsapp" | "email" | "pdf">("whatsapp");

  const handleGenerateClick = () => {
    if (!selectedProjectId) return;
    triggerGenerateReport(selectedProjectId);
  };

  return (
    <div className="space-y-4">
      {/* Title */}
      <div className="flex justify-between items-center bg-[#0D1624] p-4 rounded-2xl border border-[#1E3A5F]/30 shadow-md">
        <div className="flex items-center gap-2">
          <HelpCircle className="h-5 w-5 text-[#00F2FF]" />
          <div>
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">Reportes Automatizados para Clientes</h3>
            <p className="text-xs text-[#94A3B8]">Redacta y formatea actualizaciones de proyectos automáticamente en base a hitos reales.</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        
        {/* Left Side: Creation Deck & List */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-[#0D1624] border border-[#1E3A5F]/30 rounded-2xl p-4 space-y-3 shadow-md">
            <h4 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1">
              <Sparkles className="h-4 w-4 text-[#00F2FF]" />
              <span>Redactar Reporte con IA</span>
            </h4>
            <p className="text-[11px] text-slate-400">Seleccione un proyecto para consolidar todos los avances técnicos y tareas resueltas del sprint en un reporte ejecutivo profesional.</p>
            
            <div className="space-y-3 pt-1">
              <select
                value={selectedProjectId}
                onChange={e => setSelectedProjectId(e.target.value)}
                className="w-full bg-[#050B14] border border-[#1E3A5F]/40 rounded-xl px-2.5 py-1.5 text-xs text-white cursor-pointer"
              >
                <option value="">Seleccione proyecto...</option>
                {projects.map(p => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>

              <button
                onClick={handleGenerateClick}
                disabled={generatingReport || !selectedProjectId}
                className="w-full bg-[#00F2FF] hover:bg-[#00F2FF]/95 text-black text-xs font-bold py-2 rounded-xl shadow-md transition-all disabled:opacity-40 flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Sparkles className="h-4 w-4 animate-pulse" />
                <span>{generatingReport ? "Redactando informe con Gemini..." : "Redactar Reporte con IA"}</span>
              </button>
            </div>
          </div>

          <div className="bg-[#0D1624] border border-[#1E3A5F]/30 rounded-2xl p-4 space-y-3.5 shadow-md">
            <h4 className="text-xs font-bold text-white uppercase tracking-wider">Histórico de Informes</h4>
            
            <div className="space-y-2 max-h-[180px] overflow-y-auto pr-1">
              {reports.length === 0 ? (
                <p className="text-xs text-slate-500 text-center py-6">No hay reportes redactados aún.</p>
              ) : (
                reports.map(rep => {
                  const proj = projects.find(p => p.id === rep.projectId);
                  return (
                    <div key={rep.id} className="bg-[#050B14] p-2.5 rounded-xl border border-[#1E3A5F]/15 flex justify-between items-center text-xs gap-2">
                      <div className="truncate max-w-[160px]">
                        <p className="font-bold text-white truncate">{proj ? proj.name : "Proyecto"}</p>
                        <p className="text-[10px] text-slate-500 font-mono">{rep.date}</p>
                      </div>

                      <div className="flex gap-1">
                        <button
                          onClick={() => setFocusedReport(rep)}
                          className="bg-[#1E3A5F]/50 border border-[#1E3A5F]/80 text-[#00F2FF] hover:bg-[#00F2FF]/10 text-[9px] font-bold px-1.5 py-1 rounded transition-all cursor-pointer"
                        >
                          Ver
                        </button>
                        <span className={`text-[9px] font-mono font-bold px-1.5 py-1 rounded ${
                          rep.status === 'approved' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-yellow-500/10 text-yellow-500'
                        }`}>
                          {rep.status === 'approved' ? 'ENVIADO' : 'BORRADOR'}
                        </span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>

        {/* Right Side: Active report previewer & Approval deck */}
        <div className="lg:col-span-7 bg-[#0D1624] border border-[#1E3A5F]/30 rounded-2xl p-4 flex flex-col justify-between min-h-[380px]">
          
          <div>
            {focusedReport ? (
              <div className="space-y-4">
                
                {/* Header focused info */}
                <div className="flex justify-between items-center border-b border-[#1E3A5F]/20 pb-2">
                  <div>
                    <h4 className="text-xs font-bold text-white uppercase">Revisión de Informe del Sprint</h4>
                    <p className="text-[10px] text-slate-400">Creado el {focusedReport.date}</p>
                  </div>
                  <button
                    onClick={() => setFocusedReport(null)}
                    className="text-xs text-slate-500 hover:text-white transition-colors"
                  >
                    Cerrar Vista
                  </button>
                </div>

                {/* Sub tab selectors for Whatsapp, Email, PDF formats */}
                <div className="flex bg-[#050B14] p-1 rounded-lg border border-[#1E3A5F]/30 justify-around text-xs font-bold">
                  <button
                    onClick={() => setReportFormatTab("whatsapp")}
                    className={`flex items-center gap-1.5 py-1.5 px-3 rounded-md transition-all ${
                      reportFormatTab === 'whatsapp' ? 'bg-[#1E3A5F]/50 text-[#00F2FF]' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    <Smartphone className="h-3.5 w-3.5" />
                    <span>WhatsApp</span>
                  </button>
                  <button
                    onClick={() => setReportFormatTab("email")}
                    className={`flex items-center gap-1.5 py-1.5 px-3 rounded-md transition-all ${
                      reportFormatTab === 'email' ? 'bg-[#1E3A5F]/50 text-[#00F2FF]' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    <Mail className="h-3.5 w-3.5" />
                    <span>Email Formal</span>
                  </button>
                  <button
                    onClick={() => setReportFormatTab("pdf")}
                    className={`flex items-center gap-1.5 py-1.5 px-3 rounded-md transition-all ${
                      reportFormatTab === 'pdf' ? 'bg-[#1E3A5F]/50 text-[#00F2FF]' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    <FileText className="h-3.5 w-3.5" />
                    <span>Resumen PDF</span>
                  </button>
                </div>

                {/* Visualizer card */}
                <div className="bg-[#050B14] p-3.5 rounded-xl border border-[#1E3A5F]/40 text-xs text-slate-300 font-medium leading-relaxed max-h-[220px] overflow-y-auto font-mono whitespace-pre-wrap">
                  {reportFormatTab === 'whatsapp' && focusedReport.whatsappText}
                  {reportFormatTab === 'email' && (
                    <div className="space-y-3 font-sans leading-relaxed">
                      <div className="border-b border-slate-800 pb-2">
                        <p><span className="text-slate-500 font-bold">Asunto:</span> {focusedReport.emailSubject}</p>
                      </div>
                      <p>{focusedReport.emailBody}</p>
                    </div>
                  )}
                  {reportFormatTab === 'pdf' && (
                    <div className="space-y-2 font-sans text-slate-300">
                      <p className="font-bold text-white uppercase text-center border-b border-slate-800 pb-1 text-[11px] tracking-wider">REPORTE DE EJECUCIÓN CORPORATIVO</p>
                      <p><span className="text-[#00F2FF] font-semibold">Resumen de Hitos:</span> {focusedReport.pdfContent?.summary}</p>
                      <p><span className="text-emerald-400 font-semibold">Entregados:</span> {focusedReport.pdfContent?.completedList}</p>
                      <p><span className="text-red-400 font-semibold">Acciones Próximas:</span> {focusedReport.pdfContent?.nextSteps}</p>
                    </div>
                  )}
                </div>

                {/* Action approve button */}
                {focusedReport.status !== 'approved' ? (
                  <button
                    onClick={() => onApproveReport(focusedReport.id)}
                    className="w-full bg-emerald-500 hover:bg-emerald-500/90 text-black font-bold py-2.5 rounded-xl text-xs transition-all flex items-center justify-center gap-1.5 shadow-[0_0_15px_rgba(16,185,129,0.2)] cursor-pointer"
                  >
                    <Check className="h-4 w-4 stroke-[3]" />
                    <span>Aprobar & Despachar Reporte al Cliente</span>
                  </button>
                ) : (
                  <div className="bg-emerald-500/10 border border-emerald-500/25 p-2.5 rounded-xl text-center text-xs text-emerald-400 font-bold flex items-center justify-center gap-1.5">
                    <Check className="h-4 w-4 stroke-[3]" />
                    <span>Informe Aprobado & Despachado por WhatsApp</span>
                  </div>
                )}

              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-16 text-center space-y-2">
                <HelpCircle className="h-8 w-8 text-slate-600 animate-bounce" />
                <p className="text-xs text-slate-400 font-medium">No hay reporte seleccionado para visualización.</p>
                <p className="text-[10px] text-slate-500">Seleccione un reporte de la lista de historial o redacte uno nuevo.</p>
              </div>
            )}
          </div>

          <div className="text-[10px] text-slate-500 pt-3 border-t border-[#1E3A5F]/10 flex justify-between items-center font-mono">
            <span>Canal de envío: WhatsApp Cloud API & Correo</span>
            <span>Seguro</span>
          </div>

        </div>

      </div>
    </div>
  );
}
