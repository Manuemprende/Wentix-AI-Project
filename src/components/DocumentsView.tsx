import React, { useState } from "react";
import { FileText, Plus, Search, Eye, Sparkles, UploadCloud } from "lucide-react";

interface DocumentsViewProps {
  projects: any[];
  onAddManualDocument: (projectId: string, title: string, fileType: string, base64: string) => void;
}

export default function DocumentsView({
  projects,
  onAddManualDocument
}: DocumentsViewProps) {
  const [selectedProjectId, setSelectedProjectId] = useState(projects[0]?.id || "");
  const [docTitle, setDocTitle] = useState("");
  const [docType, setDocType] = useState("Contrato Afiliado");
  const [isUploading, setIsUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [extractedData, setExtractedData] = useState<any | null>(null);

  const [simulatedFiles, setSimulatedFiles] = useState([
    { id: "1", title: "Contrato_Afiliacion_RocaBet.pdf", type: "Contrato Afiliado", project: "Roca Bet", date: "15 Jun 2026", size: "1.4 MB", ocrParsed: true },
    { id: "2", title: "Manual_Identidad_Marca_Wentix.pdf", type: "Manual de Marca", project: "Wentix", date: "18 Jun 2026", size: "3.2 MB", ocrParsed: true },
    { id: "3", title: "Recibo_Comisiones_Semana_23.png", type: "Recibo de Pago", project: "Roca Bet", date: "24 Jun 2026", size: "480 KB", ocrParsed: false }
  ]);

  const handleSimulateUpload = (e: React.FormEvent) => {
    e.preventDefault();
    if (!docTitle.trim() || !selectedProjectId) return;
    setIsUploading(true);
    setExtractedData(null);

    const proj = projects.find(p => p.id === selectedProjectId);

    setTimeout(() => {
      const newFile = {
        id: Math.random().toString(),
        title: docTitle.endsWith(".pdf") || docTitle.endsWith(".docx") ? docTitle : docTitle + ".pdf",
        type: docType,
        project: proj ? proj.name : "Proyecto",
        date: new Date().toLocaleDateString('es-ES', { day: 'numeric', month: 'short', year: 'numeric' }),
        size: "1.2 MB",
        ocrParsed: true
      };

      setSimulatedFiles([newFile, ...simulatedFiles]);
      onAddManualDocument(selectedProjectId, newFile.title, docType, "");

      // Beautiful parsed output payload from Agente de Documentos
      setExtractedData({
        agreementType: docType,
        associatedClient: proj ? proj.name : "Socio Casino",
        mainClasuse: "Participación neta del 15% sobre las pérdidas de los jugadores recomendados directos, liquidable semanalmente los días lunes.",
        complianceScore: "Alta (96%)",
        regulatoryWarnings: "Ninguno identificado. El acuerdo se alinea con las normas internacionales de juego responsable."
      });

      setDocTitle("");
      setIsUploading(false);
    }, 2000);
  };

  return (
    <div className="space-y-4">
      {/* Title */}
      <div className="flex justify-between items-center bg-[#0D1624] p-4 rounded-2xl border border-[#1E3A5F]/30 shadow-md">
        <div className="flex items-center gap-2">
          <FileText className="h-5 w-5 text-[#00F2FF]" />
          <div>
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">Gestión de Documentos - OCR Inteligente</h3>
            <p className="text-xs text-[#94A3B8]">Escaner de contratos, briefs de marca y recibos de pago con extracción de cláusulas autónoma.</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        
        {/* Left Side: Drag and Drop & Creation */}
        <div className="lg:col-span-5 space-y-4">
          <form onSubmit={handleSimulateUpload} className="bg-[#0D1624] border border-[#1E3A5F]/30 rounded-2xl p-4 space-y-3.5 shadow-md">
            <h4 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1">
              <UploadCloud className="h-4 w-4 text-[#00F2FF]" />
              <span>Cargar Documentación con IA</span>
            </h4>
            
            <div 
              onDragOver={e => { e.preventDefault(); setDragActive(true); }}
              onDragLeave={() => setDragActive(false)}
              onDrop={e => { e.preventDefault(); setDragActive(false); }}
              className={`border-2 border-dashed rounded-xl p-6 text-center transition-all cursor-pointer ${
                dragActive ? 'border-[#00F2FF] bg-[#00F2FF]/5' : 'border-[#1E3A5F]/40 hover:border-[#1E3A5F]/80'
              }`}
            >
              <FileText className="h-8 w-8 text-slate-500 mx-auto mb-2" />
              <p className="text-xs font-bold text-white">Arrastra o haz click aquí para subir</p>
              <p className="text-[10px] text-slate-500 mt-1">Soporta PDF, PNG, JPG, DOCX (Máx. 10MB)</p>
            </div>

            <div className="space-y-3 pt-1">
              <div>
                <label className="block text-[10px] text-[#94A3B8] mb-1 font-bold">Asociar al Proyecto</label>
                <select
                  required
                  value={selectedProjectId}
                  onChange={e => setSelectedProjectId(e.target.value)}
                  className="w-full bg-[#050B14] border border-[#1E3A5F]/40 rounded-xl px-2.5 py-1.5 text-xs text-white cursor-pointer"
                >
                  <option value="">Seleccione proyecto...</option>
                  {projects.map(p => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[10px] text-[#94A3B8] mb-1 font-bold">Nombre del Documento</label>
                <input
                  type="text"
                  required
                  value={docTitle}
                  onChange={e => setDocTitle(e.target.value)}
                  placeholder="Ej: Contrato Afiliados RocaBet_v2.pdf"
                  className="w-full bg-[#050B14] border border-[#1E3A5F]/40 rounded-xl px-2.5 py-1.5 text-xs text-white"
                />
              </div>

              <div>
                <label className="block text-[10px] text-[#94A3B8] mb-1 font-bold">Categoría de Archivo</label>
                <select
                  value={docType}
                  onChange={e => setDocType(e.target.value)}
                  className="w-full bg-[#050B14] border border-[#1E3A5F]/40 rounded-xl p-1.5 text-xs text-white cursor-pointer"
                >
                  <option value="Contrato Afiliado">Contrato de Afiliado</option>
                  <option value="Recibo de Pago">Recibo de Pago</option>
                  <option value="Manual de Marca">Guía de Estilo / Brief</option>
                </select>
              </div>

              <button
                type="submit"
                disabled={isUploading || !docTitle.trim()}
                className="w-full bg-[#00F2FF] hover:bg-[#00F2FF]/90 text-black text-xs font-bold py-2 rounded-xl shadow-md transition-all disabled:opacity-40 flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Sparkles className="h-4 w-4 animate-pulse" />
                <span>{isUploading ? "Agente Procesando OCR..." : "Escanear & Subir"}</span>
              </button>
            </div>
          </form>

          {/* AI Extracted Cláusulas Output display */}
          {extractedData && (
            <div className="bg-[#0D1624] border border-[#00F2FF]/30 p-4 rounded-2xl shadow-md space-y-3">
              <span className="text-[10px] bg-[#00F2FF]/10 text-[#00F2FF] border border-[#00F2FF]/20 px-2 py-0.5 rounded font-mono font-bold">Análisis del Agente de Documentos</span>
              <div className="space-y-2 text-xs text-slate-300">
                <p><span className="text-[#00F2FF] font-bold">Asociado:</span> {extractedData.associatedClient}</p>
                <p><span className="text-white font-bold">Tipo:</span> {extractedData.agreementType}</p>
                <p className="bg-[#050B14] p-2.5 rounded-xl border border-[#1E3A5F]/25 leading-relaxed text-slate-400 italic">
                  "Cláusula Clave: {extractedData.mainClasuse}"
                </p>
                <div className="flex justify-between text-[11px] pt-1">
                  <span>Score de Cumplimiento: <strong className="text-emerald-400">{extractedData.complianceScore}</strong></span>
                  <span className="text-slate-500 font-mono">Regulación: OK</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right Side: Existing Documents Table list */}
        <div className="lg:col-span-7 bg-[#0D1624] border border-[#1E3A5F]/30 rounded-2xl p-4 space-y-4">
          <div className="flex justify-between items-center border-b border-[#1E3A5F]/20 pb-2">
            <h4 className="text-xs font-bold text-white uppercase tracking-wider">Archivos Registrados</h4>
            <span className="text-[10px] text-slate-500 font-mono">Seguro & Auditado</span>
          </div>

          <div className="space-y-2 max-h-[380px] overflow-y-auto pr-1">
            {simulatedFiles.map(file => (
              <div key={file.id} className="bg-[#050B14] p-3 rounded-xl border border-[#1E3A5F]/15 flex justify-between items-center text-xs gap-3">
                <div className="flex items-center gap-3">
                  <FileText className="h-5 w-5 text-[#00F2FF]" />
                  <div>
                    <p className="font-bold text-white truncate max-w-[220px]">{file.title}</p>
                    <p className="text-[10px] text-slate-500">{file.type} • {file.size} • Proyecto: {file.project}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2 text-right font-mono">
                  <span className="text-[10px] text-slate-500">{file.date}</span>
                  {file.ocrParsed ? (
                    <span className="text-[9px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded">Parsed</span>
                  ) : (
                    <span className="text-[9px] bg-slate-500/10 text-slate-400 border border-slate-500/20 px-2 py-0.5 rounded">Uploaded</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}
