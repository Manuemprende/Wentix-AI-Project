import React, { useState } from "react";
import { Inbox, Sparkles, Check, Trash2, Edit3, Save, Mic, Square, Play, Volume2 } from "lucide-react";
import AudioRecorder from "./AudioRecorder";

interface IAInboxViewProps {
  inboxItems: any[];
  projects: any[];
  onConfirmInboxItem: (itemId: string, updatedPayload: any) => void;
  onDeleteInboxItem: (itemId: string) => void;
  isRecording: boolean;
  recordingDuration: number;
  startRecording: () => void;
  stopRecording: () => void;
  isUploadingAudio: boolean;
  visualizerCanvasRef: React.RefObject<HTMLCanvasElement | null>;
  textMessageInput: string;
  setTextMessageInput: (text: string) => void;
  submitTextUpdate: () => void;
  processingText: boolean;
  fetchData: () => Promise<void>;
}

export default function IAInboxView({
  inboxItems,
  projects,
  onConfirmInboxItem,
  onDeleteInboxItem,
  isRecording,
  recordingDuration,
  startRecording,
  stopRecording,
  isUploadingAudio,
  visualizerCanvasRef,
  textMessageInput,
  setTextMessageInput,
  submitTextUpdate,
  processingText,
  fetchData
}: IAInboxViewProps) {
  const [editingItemId, setEditingItemId] = useState<string | null>(null);
  const [editSummary, setEditSummary] = useState("");
  const [editProjId, setEditProjId] = useState("");
  const [editType, setEditType] = useState("");

  const startEdit = (item: any) => {
    setEditingItemId(item.id);
    setEditSummary(item.aiPayload?.summary || item.transcribedText || item.rawContent || "");
    setEditProjId(item.classifiedProjectId || projects[0]?.id || "");
    setEditType(item.classifiedType || "avance");
  };

  const handleSaveAndConfirm = (itemId: string) => {
    onConfirmInboxItem(itemId, {
      summary: editSummary,
      projectId: editProjId,
      type: editType
    });
    setEditingItemId(null);
  };

  return (
    <div className="space-y-4">
      {/* Title */}
      <div className="flex justify-between items-center bg-[#0D1624] p-4 rounded-2xl border border-[#1E3A5F]/30 shadow-md">
        <div className="flex items-center gap-2">
          <Inbox className="h-5 w-5 text-[#00F2FF]" />
          <div>
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">IA Inbox - Buzón de Entrada Inteligente</h3>
            <p className="text-xs text-[#94A3B8]">Procesa audios y mensajes entrantes. La IA transcribe, clasifica y los prepara para registrar.</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        
        {/* Left Side: Audio Recorder and Written entry controls */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-[#0D1624] border border-[#1E3A5F]/30 rounded-2xl p-4 space-y-4 shadow-md">
            <h4 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
              <Volume2 className="h-4.5 w-4.5 text-[#00F2FF]" />
              <span>Grabador de Actualizaciones Directas</span>
            </h4>
            <p className="text-[11px] text-slate-400 leading-relaxed">Este botón permite grabar un avance técnico con tu voz directamente desde la APK, saltándote intermediarios. La IA decodificará el audio de inmediato.</p>
            
            {/* Native/APK style Recorder widget component */}
            <div className="bg-[#050B14] rounded-xl p-4 border border-[#1E3A5F]/30 flex flex-col items-center justify-center min-h-[140px] relative overflow-hidden">
              {isRecording ? (
                <div className="w-full flex flex-col items-center space-y-3 z-10">
                  <div className="flex items-center gap-2 bg-[#FF4D4D]/20 border border-[#FF4D4D]/30 px-3 py-1 rounded-full text-xs text-[#FF4D4D] animate-pulse">
                    <span className="h-2 w-2 rounded-full bg-[#FF4D4D]" />
                    <span>Grabando: {recordingDuration}s</span>
                  </div>
                  <canvas ref={visualizerCanvasRef} width={200} height={40} className="w-full h-10 rounded-md bg-[#0D1624]" />
                  <button
                    onClick={stopRecording}
                    className="bg-[#FF4D4D] hover:bg-[#FF4D4D]/85 text-white p-3 rounded-full transition-all shadow-[0_0_15px_rgba(255,77,77,0.4)] cursor-pointer"
                  >
                    <Square className="h-5 w-5" />
                  </button>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center space-y-3">
                  <button
                    onClick={startRecording}
                    disabled={isUploadingAudio}
                    className="bg-[#00F2FF] hover:bg-[#00F2FF]/80 text-black p-4 rounded-full transition-all shadow-[0_0_20px_rgba(0,242,255,0.3)] disabled:opacity-50 cursor-pointer"
                  >
                    <Mic className="h-6 w-6" />
                  </button>
                  <p className="text-[10px] text-center text-[#94A3B8] uppercase tracking-wider">
                    {isUploadingAudio ? "Procesando voz por IA..." : "Haga click para grabar"}
                  </p>
                </div>
              )}
            </div>

            {/* Written Message simulator */}
            <div className="pt-3 border-t border-[#1E3A5F]/20 space-y-2">
              <label className="block text-[10px] font-bold text-[#94A3B8] uppercase">Entrada por Escrito (Simular Webhook)</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Ej: Roca Bet: hoy se publicaron 3 reels..."
                  value={textMessageInput}
                  onChange={(e) => setTextMessageInput(e.target.value)}
                  className="flex-1 bg-[#050B14] border border-[#1E3A5F]/45 rounded-xl px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-[#00F2FF]"
                />
                <button
                  onClick={submitTextUpdate}
                  disabled={processingText || !textMessageInput.trim()}
                  className="bg-[#1E3A5F]/80 hover:bg-[#00F2FF] hover:text-black text-[#00F2FF] p-2 rounded-xl transition-all disabled:opacity-40 cursor-pointer"
                >
                  <Sparkles className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side: Pending logs items list */}
        <div className="lg:col-span-8 bg-[#0D1624] border border-[#1E3A5F]/30 rounded-2xl p-4 space-y-4">
          <div className="flex justify-between items-center border-b border-[#1E3A5F]/20 pb-2">
            <h4 className="text-xs font-bold text-white uppercase tracking-wider">Entradas Pendientes de Clasificación e IA ({inboxItems.length})</h4>
            <span className="text-[10px] text-slate-500 font-mono">Bandeja de Entrada Directa</span>
          </div>

          <div className="space-y-3 max-h-[420px] overflow-y-auto pr-1">
            {inboxItems.length === 0 ? (
              <div className="text-center py-16 space-y-2 bg-[#050B14]/40 rounded-xl p-6 border border-[#1E3A5F]/15">
                <Inbox className="h-8 w-8 text-slate-600 mx-auto" />
                <p className="text-xs text-slate-400 font-medium">Buzón de entrada IA vacío.</p>
                <p className="text-[10px] text-slate-500">Graba un audio directo arriba para verlo aquí procesado en tiempo real.</p>
              </div>
            ) : (
              inboxItems.map(item => {
                const matchedProject = projects.find(p => p.id === item.classifiedProjectId);
                const isEditing = editingItemId === item.id;

                return (
                  <div key={item.id} className="bg-[#050B14] p-3.5 rounded-xl border border-[#00F2FF]/20 space-y-3.5 shadow-md">
                    
                    {/* Item metadata */}
                    <div className="flex justify-between items-center text-[10px]">
                      <div className="flex items-center gap-2">
                        <span className="bg-[#00F2FF]/10 text-[#00F2FF] border border-[#00F2FF]/20 px-2 py-0.5 rounded font-mono font-bold">{item.sourceChannel}</span>
                        {item.audioUrl && (
                          <span className="text-[9px] bg-[#1E3A5F]/50 text-slate-300 border border-[#1E3A5F]/80 px-1.5 py-0.2 rounded font-mono flex items-center gap-1">
                            <Volume2 className="h-3 w-3" /> Audio Grabado
                          </span>
                        )}
                      </div>
                      <span className="text-slate-500 font-mono">{new Date(item.createdAt).toLocaleString()}</span>
                    </div>

                    {/* Transcribed text block */}
                    <div className="space-y-1">
                      <span className="text-[9px] text-[#94A3B8] font-bold uppercase block">Transcripción de Voz:</span>
                      <p className="text-xs text-slate-200 leading-relaxed italic font-medium bg-[#0D1624] p-2.5 rounded-xl border border-[#1E3A5F]/15">
                        "{item.transcribedText || item.rawContent}"
                      </p>
                    </div>

                    {/* AI extracted layout / edit layout */}
                    {isEditing ? (
                      <div className="bg-[#0D1624] p-3 rounded-xl border border-[#00F2FF]/30 space-y-3 text-xs">
                        <span className="text-[10px] font-bold text-[#00F2FF] uppercase block">Corregir Clasificación IA</span>
                        
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="block text-[9px] text-slate-500 mb-1">Proyecto</label>
                            <select
                              value={editProjId}
                              onChange={e => setEditProjId(e.target.value)}
                              className="w-full bg-[#050B14] border border-[#1E3A5F]/40 p-1 rounded font-semibold text-white"
                            >
                              {projects.map(p => (
                                <option key={p.id} value={p.id}>{p.name}</option>
                              ))}
                            </select>
                          </div>
                          <div>
                            <label className="block text-[9px] text-slate-500 mb-1">Tipo</label>
                            <select
                              value={editType}
                              onChange={e => setEditType(e.target.value)}
                              className="w-full bg-[#050B14] border border-[#1E3A5F]/40 p-1 rounded font-semibold text-white"
                            >
                              <option value="avance">Avance Técnico</option>
                              <option value="tarea">Nueva Tarea</option>
                              <option value="pago">Comisión / Pago</option>
                            </select>
                          </div>
                        </div>

                        <div>
                          <label className="block text-[9px] text-slate-500 mb-1">Resumen del Evento (Dará formato al timeline/tarea)</label>
                          <textarea
                            rows={2}
                            value={editSummary}
                            onChange={e => setEditSummary(e.target.value)}
                            className="w-full bg-[#050B14] border border-[#1E3A5F]/40 p-1.5 rounded text-white"
                          />
                        </div>

                        <div className="flex gap-2">
                          <button
                            onClick={() => handleSaveAndConfirm(item.id)}
                            className="flex-1 bg-[#00F2FF] text-black font-bold py-1 px-2 rounded flex items-center justify-center gap-1 cursor-pointer"
                          >
                            <Save className="h-3 w-3" /> Guardar & Registrar
                          </button>
                          <button
                            onClick={() => setEditingItemId(null)}
                            className="bg-[#1E3A5F] text-[#94A3B8] font-bold py-1 px-3 rounded cursor-pointer"
                          >
                            Cancelar
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="bg-[#0D1624] p-3 rounded-xl border border-[#1E3A5F]/20 space-y-2 text-xs">
                        <div className="flex justify-between text-[10px] text-[#94A3B8] font-semibold border-b border-[#1E3A5F]/15 pb-1">
                          <span className="uppercase">Análisis del Agente Orquestador:</span>
                          <span className="text-[#00F2FF]">Clasificación: {matchedProject ? matchedProject.name : "Indefinido"} • {item.classifiedType}</span>
                        </div>
                        <p className="text-xs text-white font-bold leading-snug">{item.aiPayload?.summary || "Consolidando detalles..."}</p>
                        
                        {item.aiPayload?.extractedEntities && (
                          <div className="grid grid-cols-2 gap-2 text-[9px] font-mono text-slate-400 pt-1">
                            <p>Responsable: <strong className="text-slate-300">{item.aiPayload.extractedEntities.responsible || "No asignado"}</strong></p>
                            <p>Prioridad: <strong className="text-slate-300">{item.aiPayload.extractedEntities.priority || "Media"}</strong></p>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Actions row */}
                    {!isEditing && (
                      <div className="flex gap-2 justify-end text-xs font-bold pt-1">
                        <button
                          onClick={() => startEdit(item)}
                          className="bg-[#1E3A5F]/50 border border-[#1E3A5F]/80 text-[#94A3B8] hover:text-[#00F2FF] hover:border-[#00F2FF]/30 px-3 py-1.5 rounded-lg flex items-center gap-1 transition-all cursor-pointer"
                        >
                          <Edit3 className="h-3.5 w-3.5" /> Corregir
                        </button>
                        <button
                          onClick={() => onConfirmInboxItem(item.id, null)}
                          className="bg-[#00F2FF] text-black px-4 py-1.5 rounded-lg flex items-center gap-1 hover:bg-[#00F2FF]/85 transition-all cursor-pointer"
                        >
                          <Check className="h-4 w-4 stroke-[3]" /> Registrar Avance
                        </button>
                        <button
                          onClick={() => onDeleteInboxItem(item.id)}
                          className="bg-red-500/10 border border-red-500/20 text-red-400 hover:bg-red-500 hover:text-white p-2 rounded-lg transition-all cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    )}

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
