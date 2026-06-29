import React, { useState } from "react";
import { 
  Search, Bell, TrendingUp, TrendingDown, FolderKanban, 
  CreditCard, CheckCircle, Cpu, ShieldCheck, ArrowUpRight, 
  FileText, ChevronDown, Sparkles, Crown, Globe, Tv, ArrowRight, 
  User, Users, Clock, AlertTriangle, Calendar, MessageSquare, 
  Layers, Settings2
} from "lucide-react";

interface DashboardViewProps {
  stats: {
    activeProjects: number;
    pendingPayouts: number;
    completedPayouts: number;
    pendingTasks: number;
    voiceNotesInInbox: number;
    activeClients: number;
  };
  recentLogs: any[];
  onQuickAudioNavigate: () => void;
  setActiveTab?: (tab: string) => void;
  setSelectedProjectId?: (id: string) => void;
  projects?: any[];
}

export default function DashboardView({ 
  stats, 
  recentLogs, 
  onQuickAudioNavigate,
  setActiveTab,
  setSelectedProjectId,
  projects = []
}: DashboardViewProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [timeFilter, setTimeFilter] = useState("6 meses");

  // Premium pre-populated projects styled exactly like the screenshot
  const defaultShowcaseProjects = [
    {
      id: "rocabet",
      name: "Roca Bet",
      client: "Roca Bet Corp",
      type: "Casino Online / Redes Sociales",
      modelText: "Comisión por porcentaje (20%)",
      lastUpdate: "Campaña ajustada y contenido publicado",
      nextPending: "Revisar comisión semanal",
      logoType: "crown",
      logoColor: "bg-rose-500/10 text-rose-400 border border-rose-500/20 shadow-[0_0_15px_rgba(244,63,94,0.15)]",
      statusText: "En progreso",
      statusColor: "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20",
      progress: 75,
      avatars: [
        "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=80&fit=crop&auto=format&q=60",
        "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=80&fit=crop&auto=format&q=60",
        "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=80&fit=crop&auto=format&q=60",
        "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=80&fit=crop&auto=format&q=60"
      ]
    },
    {
      id: "marcax",
      name: "Landing + Admin Marca X",
      client: "Marca X SA",
      type: "Landing page + Sistema administrativo",
      modelText: "Pago en cuotas ($150.000)",
      lastUpdate: "Home terminado y API de pagos conectada",
      nextPending: "Conectar formulario de registro",
      logoType: "globe",
      logoColor: "bg-blue-500/10 text-blue-400 border border-blue-500/20 shadow-[0_0_15px_rgba(59,130,246,0.15)]",
      statusText: "Desarrollo",
      statusColor: "bg-blue-500/10 text-blue-400 border border-blue-500/20",
      progress: 45,
      avatars: [
        "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=80&fit=crop&auto=format&q=60",
        "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=80&fit=crop&auto=format&q=60"
      ]
    },
    {
      id: "marcapersonal",
      name: "Marca Personal",
      client: "Dr. Manuel Wentix",
      type: "Contenido + Automatización",
      modelText: "Modelo: Interno",
      lastUpdate: "5 piezas creadas y aprobadas",
      nextPending: "Publicar contenido semanal",
      logoType: "tv",
      logoColor: "bg-purple-500/10 text-purple-400 border border-purple-500/20 shadow-[0_0_15px_rgba(168,85,247,0.15)]",
      statusText: "Producción",
      statusColor: "bg-purple-500/10 text-purple-400 border border-purple-500/20",
      progress: 90,
      avatars: [
        "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=80&fit=crop&auto=format&q=60",
        "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=80&fit=crop&auto=format&q=60"
      ]
    }
  ];

  // Showcase table items for "Clientes Activos"
  const clientsList = [
    {
      name: "Roca Bet",
      project: "Redes Sociales Casino",
      statusText: "En progreso",
      statusClass: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
      nextHito: "Revisar comisión semanal",
      payment: "Comisión (20%)",
      lastContact: "Hoy 12:40",
      projectId: "rocabet"
    },
    {
      name: "Marca X",
      project: "Landing + Admin",
      statusText: "Desarrollo",
      statusClass: "text-blue-400 bg-blue-500/10 border-blue-500/20",
      nextHito: "Conectar formulario",
      payment: "Cuota 1 pagada / Cuota 2 pendiente",
      lastContact: "Ayer 15:30",
      projectId: "marcax"
    },
    {
      name: "Marca Personal",
      project: "Contenido + Autom.",
      statusText: "Producción",
      statusClass: "text-purple-400 bg-purple-500/10 border-purple-500/20",
      nextHito: "Publicar reels",
      payment: "Interno",
      lastContact: "Hoy 10:30",
      projectId: "marcapersonal"
    }
  ];

  // Merge database projects if available, otherwise display showcase projects
  const activeProjectsList = projects.length > 0 
    ? projects.map(p => {
        const isRoca = p.name.toLowerCase().includes("roca");
        const isX = p.name.toLowerCase().includes("x");
        const defaultStyle = isRoca ? defaultShowcaseProjects[0] : isX ? defaultShowcaseProjects[1] : defaultShowcaseProjects[2];
        return {
          id: p.id,
          name: p.name,
          client: p.clientId || defaultStyle.client,
          type: p.type || "Casino Online / Redes Sociales",
          modelText: p.billingModel === 'Porcentaje' ? `Comisión por porcentaje (${p.percentageValue || 20}%)` : `Modelo: ${p.billingModel}`,
          lastUpdate: p.goal || "Campaña ajustada y contenido publicado",
          nextPending: p.status === "En desarrollo" ? "Conectar formulario de registro" : "Revisar comisión semanal",
          logoType: defaultStyle.logoType,
          logoColor: defaultStyle.logoColor,
          statusText: p.status === 'En desarrollo' ? 'Desarrollo' : p.status === 'Entregado' ? 'Producción' : 'En progreso',
          statusColor: p.status === 'En desarrollo' ? 'bg-blue-500/10 text-blue-400 border border-blue-500/20' : p.status === 'Entregado' ? 'bg-purple-500/10 text-purple-400 border border-purple-500/20' : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20',
          progress: p.status === 'Entregado' ? 100 : p.status === 'En desarrollo' ? 45 : 75,
          avatars: defaultStyle.avatars
        };
      })
    : defaultShowcaseProjects;

  const filteredProjects = activeProjectsList.filter(p => 
    p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    p.type.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Quick navigation handlers with fallback safety
  const handleViewProject = (projId: string) => {
    if (setSelectedProjectId && setActiveTab) {
      setSelectedProjectId(projId);
      setActiveTab("projects");
    }
  };

  const handleSendReport = (projId: string) => {
    if (setSelectedProjectId && setActiveTab) {
      setSelectedProjectId(projId);
      setActiveTab("reports");
    }
  };

  return (
    <div className="space-y-6">
      
      {/* 1. Executive Top Bar matching screenshot style but cleaner */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-4 bg-[#09111E]/90 p-4 rounded-2xl border border-[#1E3A5F]/20 backdrop-blur-md">
        
        {/* Search Bar */}
        <div className="relative w-full md:w-96">
          <Search className="absolute left-3.5 top-2.5 h-4 w-4 text-[#94A3B8]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Buscar proyectos, clientes, tareas..."
            className="w-full bg-[#050B14] border border-[#1E3A5F]/30 rounded-xl pl-10 pr-4 py-2 text-xs text-white placeholder-[#94A3B8]/60 focus:outline-none focus:border-[#00F2FF]/50 transition-all font-medium"
          />
        </div>

        {/* Small IA Status Indicator and Profile capsule */}
        <div className="flex items-center gap-4 w-full md:w-auto justify-between md:justify-end">
          
          {/* Indicador pequeño de IA - executive and neat */}
          <div className="hidden lg:flex items-center gap-3 bg-[#0D1624] px-3.5 py-1.5 rounded-xl border border-[#1E3A5F]/30">
            <div className="flex items-center gap-1.5">
              <Cpu className="h-4 w-4 text-[#00F2FF] animate-pulse" />
              <span className="text-[10px] font-bold text-white tracking-wide">IA Operativa</span>
            </div>
            <div className="flex items-center gap-2 border-l border-[#1E3A5F]/40 pl-3">
              <div className="flex gap-1">
                <span className="h-1.5 w-1.5 bg-emerald-500 rounded-full" title="Orquestador activo" />
                <span className="h-1.5 w-1.5 bg-emerald-500 rounded-full" title="Transcripción activa" />
                <span className="h-1.5 w-1.5 bg-emerald-500 rounded-full" title="Clasificación activa" />
                <span className="h-1.5 w-1.5 bg-emerald-500 rounded-full" title="Reportes activos" />
              </div>
              <button 
                onClick={() => setActiveTab && setActiveTab("agents")}
                className="text-[9px] text-[#00F2FF] hover:underline font-bold tracking-tight cursor-pointer"
              >
                Ver agentes
              </button>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Notification bell */}
            <button className="relative bg-[#0D1624] p-2 rounded-xl border border-[#1E3A5F]/30 hover:border-[#00F2FF]/30 transition-all cursor-pointer">
              <Bell className="h-4 w-4 text-[#94A3B8] hover:text-white transition-all" />
              <span className="absolute top-1.5 right-1.5 h-1.5 w-1.5 bg-[#00F2FF] rounded-full animate-pulse" />
            </button>

            {/* Profile */}
            <div className="flex items-center gap-2.5 bg-[#0D1624] px-3.5 py-1.5 rounded-xl border border-[#1E3A5F]/30">
              <img 
                src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=80&fit=crop&auto=format&q=60" 
                alt="Wentix Admin" 
                className="h-7 w-7 rounded-full object-cover border border-[#00F2FF]/30"
                referrerPolicy="no-referrer"
              />
              <div className="text-left">
                <p className="text-[11px] font-bold text-white leading-none">Wentix</p>
                <p className="text-[8px] text-[#94A3B8] uppercase font-mono mt-0.5">Admin</p>
              </div>
            </div>
          </div>

        </div>
      </div>

      {/* 2. Title Section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white tracking-tight">Dashboard General</h2>
          <p className="text-xs text-[#94A3B8]">Control de proyectos, clientes, pagos y avances operativos.</p>
        </div>
        
        <div className="flex items-center gap-2 w-full md:w-auto">
          <button
            onClick={onQuickAudioNavigate}
            className="flex-1 md:flex-none bg-gradient-to-r from-[#00F2FF] to-[#2563EB] hover:from-[#00F2FF]/95 hover:to-[#2563EB]/95 text-black px-4 py-2 rounded-xl text-xs font-bold transition-all shadow-[0_0_20px_rgba(0,242,255,0.2)] flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Cpu className="h-4 w-4 animate-pulse" />
            <span>Grabar actualización</span>
          </button>
          
          <button
            onClick={() => setActiveTab && setActiveTab("projects")}
            className="flex-1 md:flex-none bg-[#0D1624] border border-[#1E3A5F]/40 hover:border-[#00F2FF]/40 text-slate-200 hover:text-white px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <span>Nuevo proyecto</span>
          </button>
        </div>
      </div>

      {/* 3. Five Metrics Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        
        {/* Card 1: Proyectos activos */}
        <div className="bg-[#0D1624] border border-[#1E3A5F]/20 rounded-2xl p-4 flex flex-col justify-between shadow-md">
          <div className="flex justify-between items-start">
            <span className="text-[10px] text-[#94A3B8] uppercase font-bold tracking-wider">Proyectos Activos</span>
            <FolderKanban className="h-4 w-4 text-[#00F2FF]" />
          </div>
          <div className="mt-4 space-y-1">
            <h3 className="text-3xl font-extrabold text-white font-mono">{projects.length || 3}</h3>
            <span className="text-[9px] text-emerald-400 font-semibold flex items-center gap-0.5">
              <TrendingUp className="h-3 w-3" /> +12% vs mes anterior
            </span>
          </div>
          <button 
            onClick={() => setActiveTab && setActiveTab("projects")}
            className="w-full text-left mt-3 pt-2.5 border-t border-[#1E3A5F]/15 text-[10px] font-bold text-[#00F2FF] hover:underline cursor-pointer flex items-center justify-between"
          >
            <span>Ver proyectos</span>
            <ArrowRight className="h-3 w-3" />
          </button>
        </div>

        {/* Card 2: Clientes activos */}
        <div className="bg-[#0D1624] border border-[#1E3A5F]/20 rounded-2xl p-4 flex flex-col justify-between shadow-md">
          <div className="flex justify-between items-start">
            <span className="text-[10px] text-[#94A3B8] uppercase font-bold tracking-wider">Clientes Activos</span>
            <Users className="h-4 w-4 text-[#00F2FF]" />
          </div>
          <div className="mt-4 space-y-1">
            <h3 className="text-3xl font-extrabold text-white font-mono">{stats.activeClients || 3}</h3>
            <p className="text-[9px] text-slate-400 font-semibold">Clientes con proyectos en curso</p>
          </div>
          <button 
            onClick={() => setActiveTab && setActiveTab("clients")}
            className="w-full text-left mt-3 pt-2.5 border-t border-[#1E3A5F]/15 text-[10px] font-bold text-[#00F2FF] hover:underline cursor-pointer flex items-center justify-between"
          >
            <span>Ver clientes</span>
            <ArrowRight className="h-3 w-3" />
          </button>
        </div>

        {/* Card 3: Caja por cobrar */}
        <div className="bg-[#0D1624] border border-[#1E3A5F]/20 rounded-2xl p-4 flex flex-col justify-between shadow-md">
          <div className="flex justify-between items-start">
            <span className="text-[10px] text-[#94A3B8] uppercase font-bold tracking-wider">Caja por Cobrar</span>
            <CreditCard className="h-4 w-4 text-[#FF4D4D]" />
          </div>
          <div className="mt-4 space-y-1">
            <h3 className="text-3xl font-extrabold text-[#FF4D4D] font-mono">$1.150.000</h3>
            <p className="text-[9px] text-emerald-400 font-semibold">Cobrado: $1.900.000</p>
          </div>
          <button 
            onClick={() => setActiveTab && setActiveTab("finance")}
            className="w-full text-left mt-3 pt-2.5 border-t border-[#1E3A5F]/15 text-[10px] font-bold text-[#00F2FF] hover:underline cursor-pointer flex items-center justify-between"
          >
            <span>Ver pagos</span>
            <ArrowRight className="h-3 w-3" />
          </button>
        </div>

        {/* Card 4: Tareas pendientes */}
        <div className="bg-[#0D1624] border border-[#1E3A5F]/20 rounded-2xl p-4 flex flex-col justify-between shadow-md">
          <div className="flex justify-between items-start">
            <span className="text-[10px] text-[#94A3B8] uppercase font-bold tracking-wider">Tareas Pendientes</span>
            <CheckCircle className="h-4 w-4 text-[#00F2FF]" />
          </div>
          <div className="mt-4 space-y-1">
            <h3 className="text-3xl font-extrabold text-white font-mono">{stats.pendingTasks || 5}</h3>
            <span className="text-[9px] text-red-400 font-semibold flex items-center gap-0.5">
              <AlertTriangle className="h-3 w-3" /> 2 Tareas críticas
            </span>
          </div>
          <button 
            onClick={() => setActiveTab && setActiveTab("tasks")}
            className="w-full text-left mt-3 pt-2.5 border-t border-[#1E3A5F]/15 text-[10px] font-bold text-[#00F2FF] hover:underline cursor-pointer flex items-center justify-between"
          >
            <span>Ver tareas</span>
            <ArrowRight className="h-3 w-3" />
          </button>
        </div>

        {/* Card 5: Actualizaciones por revisar */}
        <div className="bg-[#0D1624] border border-[#1E3A5F]/20 rounded-2xl p-4 flex flex-col justify-between shadow-md col-span-2 lg:col-span-1">
          <div className="flex justify-between items-start">
            <span className="text-[10px] text-[#94A3B8] uppercase font-bold tracking-wider">IA Inbox</span>
            <MessageSquare className="h-4 w-4 text-amber-400" />
          </div>
          <div className="mt-4 space-y-1">
            <h3 className="text-3xl font-extrabold text-amber-400 font-mono">{stats.voiceNotesInInbox || 2}</h3>
            <p className="text-[9px] text-amber-300 font-semibold">Pendientes WhatsApp / Telegram</p>
          </div>
          <button 
            onClick={() => setActiveTab && setActiveTab("inbox")}
            className="w-full text-left mt-3 pt-2.5 border-t border-[#1E3A5F]/15 text-[10px] font-bold text-[#00F2FF] hover:underline cursor-pointer flex items-center justify-between"
          >
            <span>Ir a IA Inbox</span>
            <ArrowRight className="h-3 w-3" />
          </button>
        </div>

      </div>

      {/* 4. Middle Section (2 Columns) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Proyectos en curso (Span 8) */}
        <div className="lg:col-span-8 bg-[#09111E]/40 border border-[#1E3A5F]/15 rounded-2xl p-4 space-y-4 shadow-md">
          <div className="flex justify-between items-center border-b border-[#1E3A5F]/15 pb-2">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
              <FolderKanban className="h-4 w-4 text-[#00F2FF]" />
              <span>Proyectos en curso</span>
            </h3>
            <span className="text-[10px] text-[#94A3B8] font-mono">Seguimiento de Avances</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {filteredProjects.map((proj) => (
              <div 
                key={proj.id} 
                className="bg-[#0D1624] border border-[#1E3A5F]/20 rounded-2xl p-4 flex flex-col justify-between shadow-md hover:border-[#00F2FF]/20 transition-all group relative overflow-hidden"
              >
                {/* Visual Glass progress line indicator */}
                <div className="absolute top-0 left-0 right-0 h-1 bg-[#1E3A5F]/35">
                  <div 
                    className="h-full bg-gradient-to-r from-[#00F2FF] to-[#2563EB]" 
                    style={{ width: `${proj.progress}%` }}
                  />
                </div>

                <div className="space-y-3 pt-1">
                  <div className="flex items-center gap-2.5">
                    <div className={`h-8.5 w-8.5 rounded-xl flex items-center justify-center font-bold text-sm shrink-0 ${proj.logoColor}`}>
                      {proj.logoType === 'crown' ? (
                        <Crown className="h-4 w-4" />
                      ) : proj.logoType === 'globe' ? (
                        <Globe className="h-4 w-4" />
                      ) : (
                        <Tv className="h-4 w-4" />
                      )}
                    </div>
                    
                    <div className="min-w-0">
                      <h4 className="text-[11.5px] font-bold text-white truncate group-hover:text-[#00F2FF] transition-all leading-snug">{proj.name}</h4>
                      <p className="text-[9px] text-[#94A3B8] truncate leading-tight">Cliente: {proj.client}</p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-[10px] pt-1">
                    <span className="text-[#94A3B8] font-medium">{proj.type}</span>
                    <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded border ${proj.statusColor}`}>
                      {proj.statusText}
                    </span>
                  </div>

                  {/* Operational Information Rows */}
                  <div className="space-y-1.5 pt-2 border-t border-[#1E3A5F]/10 text-[10px] text-slate-300">
                    <div className="flex justify-between items-center text-[#00F2FF] font-semibold">
                      <span>Modelo de cobro</span>
                      <span className="text-right font-mono text-[9px] bg-[#00F2FF]/10 px-1 rounded">{proj.modelText}</span>
                    </div>
                    <p className="leading-relaxed"><span className="text-slate-500 font-medium">Último avance:</span> <strong className="text-slate-200">{proj.lastUpdate}</strong></p>
                    <p className="leading-relaxed"><span className="text-slate-500 font-medium">Próximo pendiente:</span> <strong className="text-slate-200">{proj.nextPending}</strong></p>
                  </div>
                </div>

                {/* Team & Button Actions */}
                <div className="pt-3.5 mt-3 border-t border-[#1E3A5F]/10 space-y-2.5">
                  <div className="flex justify-between items-center">
                    <div className="flex -space-x-1.5 overflow-hidden">
                      {proj.avatars.map((avUrl, index) => (
                        <img
                          key={index}
                          className="inline-block h-4.5 w-4.5 rounded-full ring-1.5 ring-[#0D1624] object-cover"
                          src={avUrl}
                          alt="team"
                          referrerPolicy="no-referrer"
                        />
                      ))}
                    </div>
                    <span className="text-[9px] text-slate-500 font-bold">{proj.progress}% completado</span>
                  </div>

                  <div className="grid grid-cols-2 gap-1.5 pt-1">
                    <button 
                      onClick={() => handleViewProject(proj.id)}
                      className="bg-[#1E3A5F]/40 hover:bg-[#1E3A5F]/70 border border-[#1E3A5F]/40 hover:border-[#1E3A5F]/60 text-slate-300 hover:text-white py-1.5 rounded-lg text-[9px] font-bold transition-all cursor-pointer text-center"
                    >
                      Ver proyecto
                    </button>
                    <button 
                      onClick={() => handleSendReport(proj.id)}
                      className="bg-[#1E3A5F] hover:bg-[#00F2FF] text-[#00F2FF] hover:text-black py-1.5 rounded-lg text-[9px] font-bold transition-all flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <Sparkles className="h-2.5 w-2.5" /> Reporte
                    </button>
                  </div>
                </div>

              </div>
            ))}
          </div>
        </div>

        {/* Right Column: Actividad reciente timeline (Span 4) */}
        <div className="lg:col-span-4 bg-[#0D1624] border border-[#1E3A5F]/20 rounded-2xl p-4 flex flex-col justify-between shadow-md">
          <div className="space-y-4">
            <div className="flex justify-between items-center border-b border-[#1E3A5F]/15 pb-2">
              <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                <Clock className="h-4 w-4 text-[#00F2FF]" />
                <span>Actividad reciente</span>
              </h3>
              <span className="text-[9px] text-[#00F2FF] font-mono font-bold">Historial de Sistema</span>
            </div>

            {/* Structured Executive Timeline */}
            <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1 no-scrollbar">
              {[
                { 
                  title: "Audio transcrito y clasificado", 
                  proj: "Roca Bet", 
                  time: "Hace 12 minutos", 
                  status: "Completado", 
                  statusColor: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20", 
                  icon: Cpu, 
                  iconColor: "text-purple-400 bg-purple-500/10 border-purple-500/20" 
                },
                { 
                  title: "Pago registrado", 
                  proj: "Marca X", 
                  time: "Hace 1 hora", 
                  status: "Pendiente", 
                  statusColor: "text-amber-400 bg-amber-500/10 border-amber-500/20", 
                  icon: CreditCard, 
                  iconColor: "text-amber-400 bg-amber-500/10 border-amber-500/20" 
                },
                { 
                  title: "Reporte enviado por WhatsApp", 
                  proj: "Marca Personal", 
                  time: "Hoy 10:30", 
                  status: "Enviado", 
                  statusColor: "text-cyan-400 bg-cyan-500/10 border-cyan-500/20", 
                  icon: FileText, 
                  iconColor: "text-cyan-400 bg-cyan-500/10 border-cyan-500/20" 
                },
                { 
                  title: "Cliente respondió", 
                  proj: "Marca X", 
                  time: "Hoy 09:15", 
                  status: "Revisado", 
                  statusColor: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20", 
                  icon: User, 
                  iconColor: "text-blue-400 bg-blue-500/10 border-blue-500/20" 
                },
                { 
                  title: "Tarea completada", 
                  proj: "Roca Bet", 
                  time: "Ayer", 
                  status: "Auditado", 
                  statusColor: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20", 
                  icon: CheckCircle, 
                  iconColor: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20" 
                }
              ].map((item, idx) => {
                const ItemIcon = item.icon;
                return (
                  <div key={idx} className="bg-[#050B14]/50 p-2.5 rounded-xl border border-[#1E3A5F]/15 flex items-start gap-3 text-xs">
                    <div className={`p-1.5 rounded-lg border shrink-0 mt-0.5 ${item.iconColor}`}>
                      <ItemIcon className="h-3.5 w-3.5" />
                    </div>
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex justify-between items-start gap-2">
                        <p className="font-bold text-white text-[11px] leading-tight truncate">{item.title}</p>
                        <span className="text-[8px] text-[#94A3B8] font-mono shrink-0 font-medium">{item.time}</span>
                      </div>
                      <div className="flex items-center justify-between text-[10px]">
                        <span className="text-slate-400 font-medium truncate">Proyecto: {item.proj}</span>
                        <span className={`text-[8px] font-mono font-bold px-1.5 rounded border ${item.statusColor}`}>
                          {item.status}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <button 
            onClick={() => setActiveTab && setActiveTab("audit")}
            className="w-full text-center py-2 text-[10px] text-[#00F2FF] font-bold hover:underline flex items-center justify-center gap-1.5 pt-3 border-t border-[#1E3A5F]/15 cursor-pointer"
          >
            <span>Ver toda la auditoría</span>
            <ArrowRight className="h-3 w-3" />
          </button>
        </div>

      </div>

      {/* 5. Financial Section */}
      <div className="bg-[#0D1624] border border-[#1E3A5F]/20 rounded-2xl p-5 space-y-5 shadow-md">
        
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-3 border-b border-[#1E3A5F]/15 pb-3">
          <div>
            <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <CreditCard className="h-4 w-4 text-[#00F2FF]" />
              <span>Sección Financiera & Distribución de Cobros</span>
            </h3>
            <p className="text-[11px] text-[#94A3B8]">Distribución de modelos de pagos, cobros brutas, comisiones Wentix y estados de cuotas.</p>
          </div>

          {/* 6 meses Filter Dropdown capsule */}
          <div className="flex items-center gap-1.5 bg-[#050B14] border border-[#1E3A5F]/40 rounded-lg px-2.5 py-1 text-xs font-semibold text-slate-300 cursor-pointer">
            <span>Periodo: {timeFilter}</span>
            <ChevronDown className="h-3 w-3" />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          
          {/* Left: Financial Analytics Grid (Span 4) */}
          <div className="lg:col-span-4 space-y-4">
            
            <div className="bg-[#050B14]/60 p-4 rounded-xl border border-[#1E3A5F]/25 space-y-3">
              <div>
                <span className="text-[10px] text-[#94A3B8] font-bold uppercase tracking-wider block">Histórico de Cobros</span>
                <h4 className="text-2xl font-extrabold text-white font-mono mt-1">$3.450.000</h4>
              </div>

              <div className="grid grid-cols-3 gap-2 text-center text-[10px] pt-1">
                <div className="bg-[#0D1624] p-1.5 rounded border border-[#1E3A5F]/20">
                  <p className="text-slate-500 font-medium">Caja Cobrada</p>
                  <p className="font-bold text-emerald-400 font-mono mt-0.5">$1.900.000</p>
                </div>
                <div className="bg-[#0D1624] p-1.5 rounded border border-[#1E3A5F]/20">
                  <p className="text-slate-500 font-medium">Caja Pendiente</p>
                  <p className="font-bold text-red-400 font-mono mt-0.5">$1.150.000</p>
                </div>
                <div className="bg-[#0D1624] p-1.5 rounded border border-[#1E3A5F]/20">
                  <p className="text-slate-500 font-medium">Comisiones (20%)</p>
                  <p className="font-bold text-[#00F2FF] font-mono mt-0.5">$400.000</p>
                </div>
              </div>
            </div>

            <div className="bg-[#050B14]/40 p-3 rounded-xl border border-[#1E3A5F]/15 space-y-2">
              <span className="text-[9px] text-[#94A3B8]/80 font-bold uppercase tracking-wider block">Proyectos con cuotas próximas a vencer</span>
              <div className="space-y-1.5 text-[10px] text-slate-300">
                <div className="flex justify-between items-center bg-[#0D1624]/60 px-2 py-1.5 rounded border border-[#1E3A5F]/10">
                  <span className="font-bold text-white">Marca X (Cuota 2)</span>
                  <span className="text-red-400 font-bold font-mono">$150.000 (Vence 05/Jul)</span>
                </div>
                <div className="flex justify-between items-center bg-[#0D1624]/60 px-2 py-1.5 rounded border border-[#1E3A5F]/10">
                  <span className="font-bold text-white">Roca Bet (Liquidación Semanal)</span>
                  <span className="text-emerald-400 font-bold font-mono">20% Comisión (Vence 03/Jul)</span>
                </div>
              </div>
            </div>

          </div>

          {/* Right: Gorgeous Monthly Bar Chart matching Wentix styles (Span 8) */}
          <div className="lg:col-span-8 bg-[#050B14]/40 p-4 rounded-xl border border-[#1E3A5F]/15">
            <div className="flex justify-between items-center mb-4">
              <span className="text-[10px] text-[#94A3B8] uppercase font-bold tracking-wider">Flujo Mensual Detallado</span>
              
              {/* Chart Legend */}
              <div className="flex items-center gap-3 text-[9px] font-bold">
                <div className="flex items-center gap-1">
                  <span className="h-2 w-2 rounded-sm bg-[#1E3A5F]" />
                  <span className="text-slate-400">Ingreso Bruto Cliente</span>
                </div>
                <div className="flex items-center gap-1">
                  <span className="h-2 w-2 rounded-sm bg-[#00F2FF]" />
                  <span className="text-slate-400">Participación Wentix</span>
                </div>
                <div className="flex items-center gap-1">
                  <span className="h-2 w-2 rounded-sm bg-[#F59E0B]" />
                  <span className="text-slate-400">Pendiente por Cobrar</span>
                </div>
              </div>
            </div>

            {/* Custom SVG Bar Chart */}
            <div className="h-44 relative">
              <svg viewBox="0 0 500 160" className="w-full h-full overflow-visible">
                {/* Horizontal grid lines */}
                <line x1="30" y1="20" x2="480" y2="20" stroke="#1E3A5F" strokeOpacity="0.15" strokeDasharray="3 3" />
                <line x1="30" y1="55" x2="480" y2="55" stroke="#1E3A5F" strokeOpacity="0.15" strokeDasharray="3 3" />
                <line x1="30" y1="90" x2="480" y2="90" stroke="#1E3A5F" strokeOpacity="0.15" strokeDasharray="3 3" />
                <line x1="30" y1="125" x2="480" y2="125" stroke="#1E3A5F" strokeOpacity="0.15" strokeDasharray="3 3" />
                <line x1="30" y1="140" x2="480" y2="140" stroke="#1E3A5F" strokeOpacity="0.3" />

                {/* Bars Groups (Ene, Feb, Mar, Abr, May, Jun) */}
                {/* Ene */}
                <g>
                  {/* Ingreso bruto (value: 80px) */}
                  <rect x="50" y="60" width="10" height="80" rx="2" fill="#1E3A5F" />
                  {/* Wentix part (value: 40px) */}
                  <rect x="62" y="100" width="10" height="40" rx="2" fill="#00F2FF" />
                  {/* Pendiente (value: 20px) */}
                  <rect x="74" y="120" width="10" height="20" rx="2" fill="#F59E0B" />
                </g>

                {/* Feb */}
                <g>
                  <rect x="120" y="50" width="10" height="90" rx="2" fill="#1E3A5F" />
                  <rect x="132" y="95" width="10" height="45" rx="2" fill="#00F2FF" />
                  <rect x="144" y="110" width="10" height="30" rx="2" fill="#F59E0B" />
                </g>

                {/* Mar */}
                <g>
                  <rect x="190" y="40" width="10" height="100" rx="2" fill="#1E3A5F" />
                  <rect x="202" y="80" width="10" height="60" rx="2" fill="#00F2FF" />
                  <rect x="214" y="125" width="10" height="15" rx="2" fill="#F59E0B" />
                </g>

                {/* Abr */}
                <g>
                  <rect x="260" y="30" width="10" height="110" rx="2" fill="#1E3A5F" />
                  <rect x="272" y="75" width="10" height="65" rx="2" fill="#00F2FF" />
                  <rect x="284" y="100" width="10" height="40" rx="2" fill="#F59E0B" />
                </g>

                {/* May */}
                <g>
                  <rect x="330" y="45" width="10" height="95" rx="2" fill="#1E3A5F" />
                  <rect x="342" y="90" width="10" height="50" rx="2" fill="#00F2FF" />
                  <rect x="354" y="115" width="10" height="25" rx="2" fill="#F59E0B" />
                </g>

                {/* Jun */}
                <g>
                  <rect x="400" y="20" width="10" height="120" rx="2" fill="#1E3A5F" />
                  <rect x="412" y="60" width="10" height="80" rx="2" fill="#00F2FF" />
                  <rect x="424" y="105" width="10" height="35" rx="2" fill="#F59E0B" />
                </g>

                {/* Labels */}
                <text x="62" y="153" fill="#94A3B8" fontSize="8" fontFamily="monospace" textAnchor="middle">Ene</text>
                <text x="132" y="153" fill="#94A3B8" fontSize="8" fontFamily="monospace" textAnchor="middle">Feb</text>
                <text x="202" y="153" fill="#94A3B8" fontSize="8" fontFamily="monospace" textAnchor="middle">Mar</text>
                <text x="272" y="153" fill="#94A3B8" fontSize="8" fontFamily="monospace" textAnchor="middle">Abr</text>
                <text x="342" y="153" fill="#94A3B8" fontSize="8" fontFamily="monospace" textAnchor="middle">May</text>
                <text x="412" y="153" fill="#94A3B8" fontSize="8" fontFamily="monospace" textAnchor="middle">Jun</text>

                {/* Left Y Axis values */}
                <text x="22" y="23" fill="#64748B" fontSize="7" fontFamily="monospace" textAnchor="end">$400k</text>
                <text x="22" y="58" fill="#64748B" fontSize="7" fontFamily="monospace" textAnchor="end">$300k</text>
                <text x="22" y="93" fill="#64748B" fontSize="7" fontFamily="monospace" textAnchor="end">$200k</text>
                <text x="22" y="128" fill="#64748B" fontSize="7" fontFamily="monospace" textAnchor="end">$100k</text>
                <text x="22" y="143" fill="#64748B" fontSize="7" fontFamily="monospace" textAnchor="end">$0</text>
              </svg>
            </div>
          </div>

        </div>

      </div>

      {/* 6. Sección de Clientes Activos */}
      <div className="bg-[#0D1624] border border-[#1E3A5F]/20 rounded-2xl p-4 shadow-md space-y-4">
        
        <div className="flex justify-between items-center border-b border-[#1E3A5F]/15 pb-2">
          <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
            <Users className="h-4 w-4 text-[#00F2FF]" />
            <span>Fichas de Clientes Activos</span>
          </h3>
          <span className="text-[10px] text-[#94A3B8] font-mono">Últimos contactos</span>
        </div>

        {/* Professional Table */}
        <div className="overflow-x-auto rounded-xl border border-[#1E3A5F]/15">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#050B14]/80 text-[10px] text-[#94A3B8] font-bold uppercase tracking-wider border-b border-[#1E3A5F]/20">
                <th className="px-4 py-3">Cliente</th>
                <th className="px-4 py-3">Proyecto Activo</th>
                <th className="px-4 py-3">Estado</th>
                <th className="px-4 py-3">Próximo Hito</th>
                <th className="px-4 py-3">Modelo de Pago</th>
                <th className="px-4 py-3">Último Contacto</th>
                <th className="px-4 py-3 text-right">Acción</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1E3A5F]/10 text-xs text-slate-300">
              {clientsList.map((client, i) => (
                <tr key={i} className="hover:bg-[#050B14]/30 transition-colors">
                  <td className="px-4 py-3.5 font-bold text-white">{client.name}</td>
                  <td className="px-4 py-3.5 text-slate-400">{client.project}</td>
                  <td className="px-4 py-3.5">
                    <span className={`text-[9px] font-bold px-2 py-0.5 rounded border ${client.statusClass}`}>
                      {client.statusText}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 font-medium truncate max-w-[180px]">{client.nextHito}</td>
                  <td className="px-4 py-3.5 text-[#00F2FF] font-mono text-[10px] font-bold">{client.payment}</td>
                  <td className="px-4 py-3.5 text-[#94A3B8]">{client.lastContact}</td>
                  <td className="px-4 py-3.5 text-right">
                    <button 
                      onClick={() => handleViewProject(client.projectId)}
                      className="bg-[#1E3A5F]/40 hover:bg-[#00F2FF] border border-[#1E3A5F]/35 hover:border-transparent text-slate-300 hover:text-black px-2.5 py-1 rounded-lg text-[9px] font-bold transition-all cursor-pointer"
                    >
                      Ver ficha
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

      </div>

    </div>
  );
}
