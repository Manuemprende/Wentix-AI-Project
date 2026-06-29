import React, { useState } from "react";
import { 
  Cpu, Sparkles, Network, Layers, Mic, FileJson, 
  TrendingUp, FileText, FileSpreadsheet, ShieldCheck, 
  Play, CheckCircle2, ArrowRight, Zap, RefreshCw, AlertCircle
} from "lucide-react";

interface Agent {
  id: string;
  name: string;
  icon: React.ComponentType<any>;
  color: string;
  borderColor: string;
  bgGlow: string;
  description: string;
  input: string;
  output: string;
  status: 'online' | 'idle' | 'processing';
  metrics: { label: string; value: string }[];
}

export default function AIAgentsView() {
  const [selectedAgent, setSelectedAgent] = useState<string>("orquestador");
  const [simulationInput, setSimulationInput] = useState(
    "Avance Roca Bet: hoy se publicaron 3 reels y falta revisar comisión."
  );
  const [simulationStep, setSimulationStep] = useState<number>(0);
  const [isSimulating, setIsSimulating] = useState<boolean>(false);
  const [simLogs, setSimLogs] = useState<string[]>([]);

  const agents: Agent[] = [
    {
      id: "orquestador",
      name: "1. Agente Orquestador",
      icon: Network,
      color: "text-cyan-400",
      borderColor: "border-cyan-500/30",
      bgGlow: "rgba(6,182,212,0.15)",
      description: "Coordina de forma autónoma todos los demás sub-agentes de IA. Analiza las intenciones y delega el flujo de procesamiento de datos según la entrada original recibida.",
      input: "Texto, audio directo, documentos PDF/Word o eventos en tiempo real del sistema.",
      output: "Ruta optimizada de procesamiento y despacho de eventos a agentes secundarios.",
      status: "online",
      metrics: [
        { label: "Decisiones/min", value: "142 rpm" },
        { label: "Tiempo de despacho", value: "34ms" },
        { label: "Precisión de ruta", value: "99.4%" }
      ]
    },
    {
      id: "clasificador",
      name: "2. Agente Clasificador",
      icon: Layers,
      color: "text-blue-400",
      borderColor: "border-blue-500/30",
      bgGlow: "rgba(59,130,246,0.15)",
      description: "Detecta la categoría semántica y prioridad del contenido entrante de manera inteligente.",
      input: "Texto limpio o transcripción de audio.",
      output: "Categoría de entrada (Avance, Tarea, Pago, Documento, Bloqueo, Reporte, Nota, etc.), prioridad de ejecución y nivel de confianza.",
      status: "online",
      metrics: [
        { label: "Precisión semántica", value: "98.7%" },
        { label: "Clasificaciones hoy", value: "1,240" },
        { label: "Falsos positivos", value: "0.2%" }
      ]
    },
    {
      id: "transcriptor",
      name: "3. Agente Transcriptor",
      icon: Mic,
      color: "text-purple-400",
      borderColor: "border-purple-500/30",
      bgGlow: "rgba(168,85,247,0.15)",
      description: "Convierte notas de voz y archivos de audio provenientes de WhatsApp, Telegram o grabación nativa en la plataforma a texto claro y corregido ortográficamente.",
      input: "Archivos de audio directos, notas de voz de WhatsApp o Telegram (.ogg, .mp3, .wav).",
      output: "Texto plano transcrito y optimizado con puntuación inteligente.",
      status: "idle",
      metrics: [
        { label: "Velocidad transcripción", value: "0.15x real" },
        { label: "WER (Tasa error)", value: "1.8%" },
        { label: "Idiomas detectados", value: "Español, Inglés" }
      ]
    },
    {
      id: "extractor",
      name: "4. Agente Extractor de Información",
      icon: FileJson,
      color: "text-teal-400",
      borderColor: "border-teal-500/30",
      bgGlow: "rgba(20,184,166,0.15)",
      description: "Analiza el contenido sintácticamente para extraer datos estructurados sin intervención manual.",
      input: "Texto o transcripción estructurada.",
      output: "JSON estructurado con: Proyecto, Cliente, Avances operativos, Pendientes, Fechas de entrega, Comisiones y Montos de pago.",
      status: "online",
      metrics: [
        { label: "JSON schema match", value: "100%" },
        { label: "Campos extraídos hoy", value: "4,850" },
        { label: "Fuga de contexto", value: "0.0%" }
      ]
    },
    {
      id: "analista",
      name: "5. Agente Analista de Proyecto",
      icon: Sparkles,
      color: "text-emerald-400",
      borderColor: "border-emerald-500/30",
      bgGlow: "rgba(16,185,129,0.15)",
      description: "Evalúa la salud general del proyecto, detectando riesgos operativos, bloqueos o retrasos.",
      input: "Historial de avances recientes, tareas pendientes y fechas de entrega de la ficha.",
      output: "Resumen ejecutivo del estado de salud, lista de bloqueos detectados y recomendaciones proactivas.",
      status: "online",
      metrics: [
        { label: "Pre-alerta de retraso", value: "92%" },
        { label: "Análisis ejecutados", value: "312" },
        { label: "Recomendaciones", value: "94% Aprob." }
      ]
    },
    {
      id: "financiero",
      name: "6. Agente Financiero",
      icon: TrendingUp,
      color: "text-amber-400",
      borderColor: "border-amber-500/30",
      bgGlow: "rgba(245,158,11,0.15)",
      description: "Controla las cuentas por cobrar, estados de pago de cuotas, cobros por comisión de proyectos y caja Wentix.",
      input: "Comprobantes de pago, reportes de ganancias de clientes y registros de cuotas del proyecto.",
      output: "Estado financiero actualizado, cálculo de comisiones brutas, predicción de flujo de caja y rentabilidad de recursos.",
      status: "online",
      metrics: [
        { label: "Desviación cálculo", value: "0.00%" },
        { label: "Auditoría de cuotas", value: "Automática" },
        { label: "Detección de moras", value: "100%" }
      ]
    },
    {
      id: "reportador",
      name: "7. Generador de Reportes",
      icon: FileText,
      color: "text-rose-400",
      borderColor: "border-rose-500/30",
      bgGlow: "rgba(244,63,94,0.15)",
      description: "Genera reportes de avance altamente profesionales listos para enviar directamente a los clientes vía WhatsApp o correo electrónico.",
      input: "Selección de avances operativos aprobados en un periodo determinado.",
      output: "Texto pulido con tono de marca, plantilla de WhatsApp estructurada, correo electrónico y PDF descargable.",
      status: "idle",
      metrics: [
        { label: "Reportes creados hoy", value: "48" },
        { label: "Tasa de lectura", value: "89.5%" },
        { label: "Tiempo promedio", value: "1.2s" }
      ]
    },
    {
      id: "documentos",
      name: "8. Agente de Documentos",
      icon: FileSpreadsheet,
      color: "text-indigo-400",
      borderColor: "border-indigo-500/30",
      bgGlow: "rgba(99,102,241,0.15)",
      description: "Lee de manera profunda documentos adjuntos como briefs de proyectos, propuestas comerciales, contratos legales o comprobantes.",
      input: "Archivos PDF, imágenes escaneadas o documentos Word (.docx).",
      output: "Resumen IA del documento, datos clave estructurados, compromisos detectados y evaluación de riesgos.",
      status: "idle",
      metrics: [
        { label: "Comprensión OCR", value: "97.4%" },
        { label: "Tamaño máx. soportado", value: "50MB" },
        { label: "Extracción tablas", value: "Soportada" }
      ]
    },
    {
      id: "auditor",
      name: "9. Auditor de Seguridad",
      icon: ShieldCheck,
      color: "text-green-400",
      borderColor: "border-green-500/30",
      bgGlow: "rgba(34,197,94,0.15)",
      description: "Registra minuciosamente cualquier cambio en el sistema para garantizar la trazabilidad de la información.",
      input: "Eventos generados por cambios en bases de datos o acciones de usuarios.",
      output: "Log inmutable con detalles de usuario, fecha, canal de entrada, estado anterior y estado posterior.",
      status: "online",
      metrics: [
        { label: "Logs inmutables", value: "100% OK" },
        { label: "Logs guardados hoy", value: "1,524" },
        { label: "Integridad cripto", value: "Verificada" }
      ]
    }
  ];

  const handleStartSimulation = () => {
    if (isSimulating) return;
    setIsSimulating(true);
    setSimulationStep(1);
    setSimLogs(["[1/5] 🚀 Iniciando simulación de canal de entrada..."]);

    // Phase 1: Transcriptor / Orquestador
    setTimeout(() => {
      setSimLogs(prev => [
        ...prev,
        "[2/5] 🌐 Agente Orquestador recibió el texto original.",
        `↳ Entrada: "${simulationInput}"`,
        "↳ Despachando al Agente Clasificador y al Agente Extractor."
      ]);
      setSimulationStep(2);
    }, 1200);

    // Phase 2: Clasificador
    setTimeout(() => {
      setSimLogs(prev => [
        ...prev,
        "[3/5] 🏷️ Agente Clasificador procesando entrada...",
        "↳ Categoría detectada: 'Avance Operativo' & 'Pendiente Financiero' (Score: 99.1%)",
        "↳ Prioridad: Alta",
        "↳ Confianza: 98%"
      ]);
      setSimulationStep(3);
    }, 2400);

    // Phase 3: Extractor de información & Agente financiero
    setTimeout(() => {
      setSimLogs(prev => [
        ...prev,
        "[4/5] 🧩 Agente Extractor estructurando datos en JSON...",
        "↳ Proyecto mapeado: Roca Bet (ID: rocabet)",
        "↳ Avance detectado: 'Se publicaron 3 reels'",
        "↳ Próximo hito: 'Revisar comisión semanal'",
        "💰 Agente Financiero activado para validar modelo...",
        "↳ Proyecto tiene modelo: 'Comisión por porcentaje' (20%)"
      ]);
      setSimulationStep(4);
    }, 3600);

    // Phase 4: Auditor de seguridad
    setTimeout(() => {
      setSimLogs(prev => [
        ...prev,
        "[5/5] 🛡️ Agente Auditor de Seguridad registró el evento exitosamente.",
        "✅ Simulación completada. Registro listo en 'IA Inbox' con estado pendiente de aprobación.",
        "💡 Los cambios no se guardan en vivo hasta que un humano los apruebe en la sección 'IA Inbox' (SaaS Seguro)."
      ]);
      setSimulationStep(5);
      setIsSimulating(false);
    }, 5000);
  };

  const currentAgent = agents.find(a => a.id === selectedAgent) || agents[0];
  const CurrentIcon = currentAgent.icon;

  return (
    <div className="space-y-6">
      
      {/* Page Header */}
      <div className="bg-[#09111E] p-5 rounded-2xl border border-[#1E3A5F]/20 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
            <Cpu className="h-5 w-5 text-[#00F2FF]" />
            <span>Agentes de Inteligencia Artificial</span>
          </h2>
          <p className="text-xs text-[#94A3B8]">Orquestación automatizada de 9 agentes especializados en segundo plano</p>
        </div>
        <div className="flex items-center gap-2 bg-[#050B14] px-3.5 py-1.5 rounded-xl border border-[#1E3A5F]/40 text-xs text-emerald-400">
          <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
          <span className="font-mono font-bold uppercase tracking-wider">Orquestador Wentix Listo</span>
        </div>
      </div>

      {/* Main SaaS Dashboard Structure */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: 9 Agents Interactive Cards (Grid size: 8) */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-xs font-bold text-[#94A3B8] uppercase tracking-wider">Sub-Agentes Activos</h3>
            <span className="text-[10px] text-slate-500 font-mono">Selecciona un agente para ver sus detalles</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {agents.map((agent) => {
              const Icon = agent.icon;
              const isSelected = selectedAgent === agent.id;
              return (
                <button
                  key={agent.id}
                  onClick={() => setSelectedAgent(agent.id)}
                  className={`
                    p-3.5 rounded-xl border text-left transition-all duration-200 cursor-pointer flex flex-col justify-between h-36 relative group overflow-hidden
                    ${isSelected 
                      ? "bg-[#0D1624] border-[#00F2FF]/50 shadow-[0_0_20px_rgba(0,242,255,0.08)]" 
                      : "bg-[#0D1624]/60 border-[#1E3A5F]/20 hover:border-[#1E3A5F]/50 hover:bg-[#0D1624]/90"
                    }
                  `}
                >
                  {/* Decorative glowing background on hover/select */}
                  <div 
                    className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none duration-500"
                    style={{ background: `radial-gradient(circle at 10% 10%, ${agent.bgGlow}, transparent 70%)` }}
                  />

                  <div className="space-y-2 relative z-10">
                    <div className="flex justify-between items-start">
                      <div className={`p-2 rounded-lg bg-[#050B14]/80 border ${isSelected ? "border-[#00F2FF]/30" : "border-[#1E3A5F]/20"} ${agent.color}`}>
                        <Icon className="h-4.5 w-4.5" />
                      </div>
                      <span className={`text-[8px] font-mono font-bold uppercase px-1.5 py-0.5 rounded ${
                        agent.status === 'online' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                        agent.status === 'processing' ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 animate-pulse' :
                        'bg-slate-500/10 text-slate-400 border border-slate-500/20'
                      }`}>
                        {agent.status}
                      </span>
                    </div>

                    <h4 className="text-[11px] font-bold text-white leading-tight group-hover:text-[#00F2FF] transition-colors">
                      {agent.name.split(". ")[1]}
                    </h4>
                  </div>

                  <p className="text-[10px] text-slate-400 line-clamp-2 leading-normal relative z-10">
                    {agent.description}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Core System Architectural Principles */}
          <div className="p-4 bg-[#050B14]/60 border border-[#1E3A5F]/20 rounded-xl space-y-2.5">
            <h4 className="text-[11px] font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
              <Zap className="h-3.5 w-3.5 text-amber-400" />
              <span>Arquitectura Libre de Dependencias Centrales de Terceros</span>
            </h4>
            <p className="text-[10px] text-slate-400 leading-relaxed">
              El motor de procesamiento de <strong>Wentix OS</strong> opera mediante colas de alta velocidad con 
              <strong> Redis & BullMQ</strong> sobre base de datos <strong>PostgreSQL</strong>. n8n se utiliza de forma 
              estrictamente auxiliar para integraciones de mensajería externa, garantizando que el núcleo de tu base de datos y la auditoría estén 100% seguros y estables.
            </p>
          </div>
        </div>

        {/* Right Column: Detailed Inspector & Simulation Sandbox (Grid size: 5) */}
        <div className="lg:col-span-5 space-y-4">
          
          {/* Agent Inspector */}
          <div className="bg-[#0D1624] border border-[#1E3A5F]/20 rounded-2xl p-4 space-y-4 shadow-md">
            <div className="flex justify-between items-center border-b border-[#1E3A5F]/15 pb-2">
              <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                <CurrentIcon className={`h-4.5 w-4.5 ${currentAgent.color}`} />
                <span>Inspector del Agente</span>
              </h3>
              <span className="text-[9px] text-[#94A3B8] font-mono">Agente Activo</span>
            </div>

            <div className="space-y-3.5">
              <div>
                <h4 className="text-[13px] font-extrabold text-white">{currentAgent.name}</h4>
                <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">{currentAgent.description}</p>
              </div>

              {/* Input/Output definition block */}
              <div className="grid grid-cols-1 gap-2.5 pt-1">
                <div className="bg-[#050B14] p-2.5 rounded-lg border border-[#1E3A5F]/20">
                  <span className="text-[8px] uppercase tracking-wider text-slate-500 font-bold block mb-1">Entrada Esperada</span>
                  <p className="text-[10px] text-slate-300 font-medium leading-normal">{currentAgent.input}</p>
                </div>
                <div className="bg-[#050B14] p-2.5 rounded-lg border border-[#1E3A5F]/20">
                  <span className="text-[8px] uppercase tracking-wider text-slate-500 font-bold block mb-1">Resultado de Salida</span>
                  <p className="text-[10px] text-cyan-400 font-mono leading-normal">{currentAgent.output}</p>
                </div>
              </div>

              {/* Real-time telemetry values */}
              <div>
                <span className="text-[8px] uppercase tracking-wider text-slate-500 font-bold block mb-2">Telemetría de Rendimiento</span>
                <div className="grid grid-cols-3 gap-2">
                  {currentAgent.metrics.map((met, i) => (
                    <div key={i} className="bg-[#050B14]/40 p-2 rounded-lg border border-[#1E3A5F]/10 text-center">
                      <p className="text-[8px] text-slate-500 font-medium truncate">{met.label}</p>
                      <p className="text-[11px] font-bold text-white font-mono mt-0.5">{met.value}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Simulation Sandbox Block */}
          <div className="bg-[#0D1624] border border-[#1E3A5F]/20 rounded-2xl p-4 space-y-3 shadow-md">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider pb-2 border-b border-[#1E3A5F]/15 flex items-center gap-1.5">
              <RefreshCw className={`h-4 w-4 text-[#00F2FF] ${isSimulating ? "animate-spin" : ""}`} />
              <span>Sandbox: Probar Orquestador</span>
            </h3>

            <p className="text-[10px] text-[#94A3B8] leading-relaxed">
              Ingresa un texto simulando una entrada de WhatsApp, Telegram o audio para ver cómo los agentes de IA se orquestan en cascada.
            </p>

            <div className="space-y-2">
              <textarea
                value={simulationInput}
                onChange={(e) => setSimulationInput(e.target.value)}
                placeholder="Escribe un avance, tarea o pago de prueba..."
                disabled={isSimulating}
                rows={2}
                className="w-full bg-[#050B14] border border-[#1E3A5F]/30 rounded-xl p-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-[#00F2FF]/40 transition-all font-medium disabled:opacity-60"
              />
              
              <button
                onClick={handleStartSimulation}
                disabled={isSimulating}
                className="w-full bg-gradient-to-r from-[#00F2FF] to-[#2563EB] hover:from-[#00F2FF]/95 hover:to-[#2563EB]/95 disabled:from-slate-700 disabled:to-slate-800 text-black disabled:text-slate-400 py-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 shadow-[0_0_15px_rgba(0,242,255,0.15)] cursor-pointer"
              >
                <Play className="h-3.5 w-3.5" />
                <span>{isSimulating ? "Orquestando agentes..." : "Iniciar Pipeline de Procesamiento"}</span>
              </button>
            </div>

            {/* Simulated Live Logging Output */}
            {simLogs.length > 0 && (
              <div className="bg-[#050B14] p-3 rounded-xl border border-[#1E3A5F]/30 max-h-48 overflow-y-auto font-mono text-[9px] text-[#94A3B8] space-y-1.5 no-scrollbar">
                {simLogs.map((log, index) => (
                  <div key={index} className="leading-relaxed">
                    {log.startsWith("[") ? (
                      <span className="text-[#00F2FF] font-bold">{log}</span>
                    ) : log.includes("✅") ? (
                      <span className="text-emerald-400 font-bold">{log}</span>
                    ) : log.includes("💰") ? (
                      <span className="text-amber-400 font-bold">{log}</span>
                    ) : (
                      <span>{log}</span>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>

      </div>

    </div>
  );
}
