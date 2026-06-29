import React, { useState } from "react";
import { Settings, Save, Sparkles, RefreshCw, Smartphone, Key, Bot } from "lucide-react";

export default function SettingsView() {
  const [telegramWebhook, setTelegramWebhook] = useState("https://wentix.n8n.cloud/webhook/telegram-voice");
  const [whatsappWebhook, setWhatsappWebhook] = useState("https://wentix.n8n.cloud/webhook/whatsapp-voice");
  const [geminiTemp, setGeminiTemp] = useState(0.15);
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setTimeout(() => {
      setIsSaving(false);
    }, 1000);
  };

  return (
    <div className="space-y-4">
      {/* Title */}
      <div className="flex justify-between items-center bg-[#0D1624] p-4 rounded-2xl border border-[#1E3A5F]/30 shadow-md">
        <div className="flex items-center gap-2">
          <Settings className="h-5 w-5 text-[#00F2FF]" />
          <div>
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">Configuración Global & Integraciones</h3>
            <p className="text-xs text-[#94A3B8]">Ajustes generales del sistema, webhooks de n8n, claves de API y parámetros de los agentes de Inteligencia Artificial.</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        
        {/* Left Form: webhooks */}
        <div className="lg:col-span-7 bg-[#0D1624] border border-[#1E3A5F]/30 rounded-2xl p-4 space-y-4">
          <h4 className="text-xs font-bold text-white uppercase tracking-wider">Canales de Integración (n8n Webhooks)</h4>
          
          <form onSubmit={handleSave} className="space-y-4">
            <div className="space-y-3">
              <div>
                <label className="block text-[10px] text-[#94A3B8] uppercase font-bold mb-1">Webhook de Entrada Telegram (Audio/Texto)</label>
                <div className="relative">
                  <span className="absolute left-3 top-2 text-[#00F2FF]"><Key className="h-4 w-4" /></span>
                  <input
                    type="text"
                    value={telegramWebhook}
                    onChange={e => setTelegramWebhook(e.target.value)}
                    className="w-full bg-[#050B14] border border-[#1E3A5F]/40 rounded-xl pl-9 pr-3 py-1.5 text-xs text-white font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] text-[#94A3B8] uppercase font-bold mb-1">Webhook de Entrada WhatsApp (Audio/Texto)</label>
                <div className="relative">
                  <span className="absolute left-3 top-2 text-[#00F2FF]"><Key className="h-4 w-4" /></span>
                  <input
                    type="text"
                    value={whatsappWebhook}
                    onChange={e => setWhatsappWebhook(e.target.value)}
                    className="w-full bg-[#050B14] border border-[#1E3A5F]/40 rounded-xl pl-9 pr-3 py-1.5 text-xs text-white font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] text-[#94A3B8] uppercase font-bold mb-1">Temperatura de Generación del Modelo Gemini</label>
                <div className="flex gap-4 items-center">
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.05"
                    value={geminiTemp}
                    onChange={e => setGeminiTemp(Number(e.target.value))}
                    className="flex-1 accent-[#00F2FF]"
                  />
                  <span className="font-mono text-[#00F2FF] font-bold text-xs bg-[#050B14] border border-[#1E3A5F]/40 px-2.5 py-1 rounded">{geminiTemp}</span>
                </div>
                <p className="text-[10px] text-slate-500 mt-1 leading-snug">Temperaturas más bajas garantizan transcripciones y resúmenes ejecutivos sumamente estrictos y de nulo margen de error.</p>
              </div>
            </div>

            <button
              type="submit"
              disabled={isSaving}
              className="bg-gradient-to-r from-[#00F2FF] to-[#2563EB] hover:from-[#00F2FF]/95 hover:to-[#2563EB]/95 text-black font-bold text-xs py-2 px-4 rounded-xl shadow-md transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <Save className="h-4 w-4" />
              <span>{isSaving ? "Guardando..." : "Guardar Configuración"}</span>
            </button>
          </form>
        </div>

        {/* Right Info: active prompt variables */}
        <div className="lg:col-span-5 bg-[#0D1624] border border-[#1E3A5F]/30 rounded-2xl p-4 flex flex-col justify-between min-h-[340px]">
          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-3 flex items-center gap-1">
              <Bot className="h-4.5 w-4.5 text-[#00F2FF]" />
              <span>Tuning de Prompts del Sistema</span>
            </h4>
            
            <div className="space-y-3 text-xs leading-relaxed">
              <div className="bg-[#050B14] p-3 rounded-xl border border-[#1E3A5F]/20">
                <span className="text-[9px] text-[#00F2FF] font-mono font-bold block mb-1">PROMPT EXTRACTOR:</span>
                <p className="text-slate-400 italic text-[11px]">"Analiza la transcripción y extrae los campos JSON: responsable, prioridad, hito_tecnico y fecha_limite. Sé sumamente riguroso."</p>
              </div>

              <div className="bg-[#050B14] p-3 rounded-xl border border-[#1E3A5F]/20">
                <span className="text-[9px] text-emerald-400 font-mono font-bold block mb-1">PROMPT REPORTES:</span>
                <p className="text-slate-400 italic text-[11px]">"Redacta un informe amigable en tercera persona en español, enumerando los avances logrados y las tareas completadas."</p>
              </div>
            </div>
          </div>

          <p className="text-[9px] text-slate-500 pt-3 border-t border-[#1E3A5F]/15 text-center font-mono uppercase font-bold tracking-wider">
            Consola del Sistema Wentix OS
          </p>
        </div>

      </div>
    </div>
  );
}
