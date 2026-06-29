import React, { useState } from "react";
import { 
  FolderKanban, Plus, Sparkles, Check, Clock, AlertTriangle, 
  Trash2, Send, Mic, RefreshCw, Layers, History, CheckCircle, 
  CreditCard, FileText, HelpCircle, Users, Settings, Eye, Info
} from "lucide-react";

interface ProjectsViewProps {
  projects: any[];
  clients: any[];
  tasks: any[];
  updates: any[];
  payments: any[];
  inboxItems: any[];
  auditLogs: any[];
  reports: any[];
  selectedProjectId: string;
  setSelectedProjectId: (id: string) => void;
  showNewProjectModal: boolean;
  setShowNewProjectModal: (show: boolean) => void;
  showNewTaskModal: boolean;
  setShowNewTaskModal: (show: boolean) => void;
  showCommissionModal: boolean;
  setShowCommissionModal: (show: boolean) => void;
  setNewCommissionForm: (form: any) => void;
  newCommissionForm: any;
  triggerGenerateReport: (projId: string) => void;
  generatingReport: boolean;
  setFocusedReport: (report: any) => void;
  toggleTaskStatus: (task: any) => void;
  onAddManualUpdate: (projectId: string, text: string, type: string) => void;
  onAddManualTask: (projectId: string, title: string, desc: string, responsible: string, priority: string) => void;
  onAddManualDocument: (projectId: string, title: string, fileType: string, base64: string) => void;
}

export default function ProjectsView({
  projects,
  clients,
  tasks,
  updates,
  payments,
  inboxItems,
  auditLogs,
  reports,
  selectedProjectId,
  setSelectedProjectId,
  showNewProjectModal,
  setShowNewProjectModal,
  showNewTaskModal,
  setShowNewTaskModal,
  showCommissionModal,
  setShowCommissionModal,
  setNewCommissionForm,
  newCommissionForm,
  triggerGenerateReport,
  generatingReport,
  setFocusedReport,
  toggleTaskStatus,
  onAddManualUpdate,
  onAddManualTask,
  onAddManualDocument
}: ProjectsViewProps) {
  // Nested inner tabs of the project details
  const [projectSubTab, setProjectSubTab] = useState<string>("resumen");
  const [manualUpdateText, setManualUpdateText] = useState("");
  const [manualUpdateType, setManualUpdateType] = useState("avance");
  
  // Manual quick task states
  const [quickTaskTitle, setQuickTaskTitle] = useState("");
  const [quickTaskResp, setQuickTaskResp] = useState("Carlos Frontend");
  const [quickTaskPriority, setQuickTaskPriority] = useState("Media");

  // Document upload simulation
  const [simDocName, setSimDocName] = useState("");
  const [simDocType, setSimDocType] = useState("PDF Contract");
  const [isSimDocUploading, setIsSimDocUploading] = useState(false);

  // Active focusing project object
  const currentProject = projects.find(p => p.id === selectedProjectId) || projects[0];
  const currentProjectClient = currentProject ? clients.find(c => c.id === currentProject.clientId) : null;
  const currentProjectPayments = currentProject ? payments.find(p => p.projectId === currentProject.id) : null;
  const currentProjectTasks = currentProject ? tasks.filter(t => t.projectId === currentProject.id) : [];
  const currentProjectUpdates = currentProject ? updates.filter(u => u.projectId === currentProject.id) : [];
  const currentProjectInbox = currentProject ? inboxItems.filter(i => i.classifiedProjectId === currentProject.id) : [];
  const currentProjectAudit = currentProject ? auditLogs.filter(l => l.projectId === currentProject.id) : [];
  const currentProjectReports = currentProject ? reports.filter(r => r.projectId === currentProject.id) : [];

  const handleManualUpdateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualUpdateText.trim()) return;
    onAddManualUpdate(currentProject.id, manualUpdateText, manualUpdateType);
    setManualUpdateText("");
  };

  const handleManualTaskSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickTaskTitle.trim()) return;
    onAddManualTask(currentProject.id, quickTaskTitle, "Añadida manualmente desde la ficha interna del proyecto", quickTaskResp, quickTaskPriority);
    setQuickTaskTitle("");
  };

  const handleSimDocSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!simDocName.trim()) return;
    setIsSimDocUploading(true);
    setTimeout(() => {
      onAddManualDocument(currentProject.id, simDocName, simDocType, "");
      setSimDocName("");
      setIsSimDocUploading(false);
    }, 1200);
  };

  if (!currentProject) {
    return (
      <div className="bg-[#0D1624] p-8 rounded-2xl border border-[#1E3A5F]/30 text-center space-y-3">
        <FolderKanban className="h-10 w-10 text-slate-500 mx-auto" />
        <p className="text-sm text-slate-400">No hay proyectos registrados aún.</p>
        <button
          onClick={() => setShowNewProjectModal(true)}
          className="bg-gradient-to-r from-[#00F2FF] to-[#2563EB] text-black px-4 py-2 rounded-xl text-xs font-bold font-semibold"
        >
          Crear Primer Proyecto
        </button>
      </div>
    );
  }

  // Specifications sub-tabs lists
  const subTabs = [
    { id: "resumen", label: "Resumen", icon: Info },
    { id: "avances", label: "Avances", icon: History },
    { id: "tareas", label: "Tareas", icon: CheckCircle },
    { id: "pagos", label: "Pagos", icon: CreditCard },
    { id: "documentos", label: "Documentos", icon: FileText },
    { id: "reportes", label: "Reportes", icon: HelpCircle },
    { id: "cliente", label: "Cliente", icon: Users },
    { id: "ia_inbox", label: "IA Inbox", icon: Sparkles, badge: currentProjectInbox.length },
    { id: "auditoria", label: "Auditoría", icon: Layers },
    { id: "config", label: "Configuración", icon: Settings },
  ];

  return (
    <div className="space-y-5">
      
      {/* Selector and Title */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 bg-[#0D1624] p-4 rounded-2xl border border-[#1E3A5F]/30 shadow-md">
        <div className="flex items-center gap-3">
          <Layers className="h-5 w-5 text-[#00F2FF]" />
          <div>
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">Ficha Interna del Proyecto</h3>
            <p className="text-xs text-[#94A3B8]">Administración modular de entregas, comisiones y control de tareas del cliente.</p>
          </div>
        </div>
        
        <div className="flex gap-2 w-full sm:w-auto">
          <select
            value={selectedProjectId}
            onChange={(e) => {
              setSelectedProjectId(e.target.value);
              setProjectSubTab("resumen");
            }}
            className="bg-[#050B14] border border-[#1E3A5F]/40 text-xs rounded-xl px-3 py-2 text-[#00F2FF] font-medium focus:outline-none focus:border-[#00F2FF] flex-1 sm:flex-initial cursor-pointer"
          >
            {projects.map(p => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>
          <button
            onClick={() => setShowNewProjectModal(true)}
            className="bg-gradient-to-r from-[#00F2FF]/20 to-[#2563EB]/20 text-[#00F2FF] border border-[#00F2FF]/30 px-3.5 py-2 rounded-xl text-xs font-bold hover:bg-[#00F2FF]/25 transition-all flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span>Proyecto</span>
          </button>
        </div>
      </div>

      {/* Main Panel View Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        
        {/* Left Side: Modular Sub-Tabs Bar */}
        <div className="lg:col-span-3 bg-[#0D1624] border border-[#1E3A5F]/30 rounded-2xl p-3 h-fit space-y-1">
          <p className="text-[9px] font-bold text-[#94A3B8]/60 uppercase tracking-widest px-2 mb-2">Módulos Ficha</p>
          {subTabs.map(tab => {
            const Icon = tab.icon;
            const isSel = projectSubTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setProjectSubTab(tab.id)}
                className={`
                  w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-all text-left
                  ${isSel 
                    ? "bg-[#00F2FF]/10 text-[#00F2FF] border-l-2 border-[#00F2FF]" 
                    : "text-[#94A3B8] hover:bg-[#050B14]/40 hover:text-white"
                  }
                `}
              >
                <div className="flex items-center gap-2">
                  <Icon className="h-4 w-4" />
                  <span>{tab.label}</span>
                </div>
                {tab.badge !== undefined && tab.badge > 0 && (
                  <span className="text-[10px] bg-red-500/20 border border-red-500/30 text-red-400 px-1.5 py-0.2 rounded-full font-mono font-bold">
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Right Side: Active Sub-Tab Container Content */}
        <div className="lg:col-span-9 bg-[#0D1624] border border-[#1E3A5F]/30 rounded-2xl p-5 min-h-[460px] flex flex-col justify-between">
          
          <div className="space-y-4">
            
            {/* 1. RESUMEN TAB */}
            {projectSubTab === "resumen" && (
              <div className="space-y-5">
                <div className="flex justify-between items-start border-b border-[#1E3A5F]/20 pb-2">
                  <div>
                    <h4 className="text-sm font-bold text-white uppercase">{currentProject.name}</h4>
                    <p className="text-xs text-[#00F2FF] font-mono">{currentProject.type}</p>
                  </div>
                  <span className="text-xs bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 px-2 py-0.5 rounded-full font-mono font-bold">{currentProject.status}</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-[#050B14] p-3 rounded-xl border border-[#1E3A5F]/20 space-y-1.5">
                    <span className="text-[10px] text-[#94A3B8] uppercase block font-semibold">Descripción Técnica</span>
                    <p className="text-xs text-slate-300 leading-relaxed font-medium">{currentProject.description}</p>
                  </div>
                  
                  <div className="bg-[#050B14] p-3 rounded-xl border border-[#1E3A5F]/20 space-y-1.5">
                    <span className="text-[10px] text-[#94A3B8] uppercase block font-semibold">Objetivos del Cliente</span>
                    <p className="text-xs text-slate-300 italic font-medium">"{currentProject.goal}"</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  <div className="bg-[#050B14] p-3 rounded-xl border border-[#1E3A5F]/15">
                    <span className="text-[9px] text-[#94A3B8] block">Fecha de Inicio</span>
                    <span className="text-xs font-mono font-bold text-white">{currentProject.startDate}</span>
                  </div>
                  <div className="bg-[#050B14] p-3 rounded-xl border border-[#1E3A5F]/15">
                    <span className="text-[9px] text-[#94A3B8] block">Fecha de Entrega</span>
                    <span className="text-xs font-mono font-bold text-white">{currentProject.deliveryDate}</span>
                  </div>
                  <div className="bg-[#050B14] p-3 rounded-xl border border-[#1E3A5F]/15">
                    <span className="text-[9px] text-[#94A3B8] block">Modelo de Cobro</span>
                    <span className="text-xs font-bold text-emerald-400">{currentProject.billingModel}</span>
                  </div>
                  <div className="bg-[#050B14] p-3 rounded-xl border border-[#1E3A5F]/15">
                    <span className="text-[9px] text-[#94A3B8] block">Prioridad</span>
                    <span className="text-xs font-bold text-red-400 font-mono">{currentProject.priority}</span>
                  </div>
                </div>
              </div>
            )}

            {/* 2. AVANCES TIMELINE TAB */}
            {projectSubTab === "avances" && (
              <div className="space-y-4">
                <div className="flex justify-between items-center border-b border-[#1E3A5F]/20 pb-2">
                  <h4 className="text-xs font-bold text-white uppercase tracking-wider">Historial de Avances</h4>
                  <span className="text-[10px] text-[#94A3B8]">Auditados secuencialmente</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                  {/* Register Manual Update form */}
                  <form onSubmit={handleManualUpdateSubmit} className="md:col-span-4 bg-[#050B14] p-3 rounded-xl border border-[#1E3A5F]/35 space-y-3 h-fit">
                    <span className="text-[10px] font-bold text-white uppercase tracking-wider block">Registrar Avance Manual</span>
                    
                    <div>
                      <label className="block text-[9px] text-[#94A3B8] mb-1">Detalle / Acción</label>
                      <textarea
                        required
                        rows={3}
                        value={manualUpdateText}
                        onChange={(e) => setManualUpdateText(e.target.value)}
                        placeholder="Escriba los avances técnicos..."
                        className="w-full bg-[#0D1624] border border-[#1E3A5F]/40 rounded-lg p-2 text-xs text-white focus:outline-none focus:border-[#00F2FF]"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-[9px] text-[#94A3B8] mb-1">Tipo de Update</label>
                        <select
                          value={manualUpdateType}
                          onChange={(e) => setManualUpdateType(e.target.value)}
                          className="w-full bg-[#0D1624] border border-[#1E3A5F]/40 rounded-lg p-1.5 text-[10px] text-white"
                        >
                          <option value="avance">Avance</option>
                          <option value="bloqueo">Bloqueo</option>
                          <option value="idea">Idea</option>
                          <option value="nota">Nota</option>
                        </select>
                      </div>
                      <button
                        type="submit"
                        className="bg-[#00F2FF] hover:bg-[#00F2FF]/90 text-black text-[10px] font-bold rounded-lg py-1.5 px-2 self-end text-center transition-all"
                      >
                        Añadir Avance
                      </button>
                    </div>
                  </form>

                  {/* Updates list timeline */}
                  <div className="md:col-span-8 space-y-3 max-h-[320px] overflow-y-auto pr-1">
                    {currentProjectUpdates.length === 0 ? (
                      <p className="text-xs text-slate-500 py-10 text-center">No hay avances registrados para este proyecto.</p>
                    ) : (
                      currentProjectUpdates.map(update => (
                        <div key={update.id} className="bg-[#050B14] p-3 rounded-xl border border-[#1E3A5F]/20 text-xs space-y-1.5 relative">
                          <div className="flex justify-between items-center text-[10px]">
                            <span className="font-mono text-[#00F2FF] bg-[#00F2FF]/10 px-1.5 py-0.2 rounded border border-[#00F2FF]/20">{update.sourceChannel}</span>
                            <span className="text-slate-500 font-mono">{new Date(update.createdAt).toLocaleString()}</span>
                          </div>
                          <p className="font-bold text-white">{update.aiSummary}</p>
                          <p className="text-slate-400 italic font-medium">"{update.rawText}"</p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* 3. TAREAS TAB */}
            {projectSubTab === "tareas" && (
              <div className="space-y-4">
                <div className="flex justify-between items-center border-b border-[#1E3A5F]/20 pb-2">
                  <h4 className="text-xs font-bold text-white uppercase tracking-wider">Plan de Acción y Tareas</h4>
                  <span className="text-[10px] text-emerald-400 font-mono font-bold">Asignación Directa</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                  {/* Create Manual Task */}
                  <form onSubmit={handleManualTaskSubmit} className="md:col-span-4 bg-[#050B14] p-3 rounded-xl border border-[#1E3A5F]/35 space-y-3 h-fit">
                    <span className="text-[10px] font-bold text-white uppercase tracking-wider block">Programar Tarea Rápida</span>
                    
                    <div>
                      <label className="block text-[9px] text-[#94A3B8] mb-1">Título de la Tarea</label>
                      <input
                        type="text"
                        required
                        value={quickTaskTitle}
                        onChange={(e) => setQuickTaskTitle(e.target.value)}
                        placeholder="Ej: Integrar API del Casino"
                        className="w-full bg-[#0D1624] border border-[#1E3A5F]/40 rounded-lg px-2 py-1.5 text-xs text-white"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-[9px] text-[#94A3B8] mb-1">Responsable</label>
                        <select
                          value={quickTaskResp}
                          onChange={(e) => setQuickTaskResp(e.target.value)}
                          className="w-full bg-[#0D1624] border border-[#1E3A5F]/40 rounded-lg p-1.5 text-[10px] text-white"
                        >
                          <option value="Carlos Frontend">Carlos Frontend</option>
                          <option value="Santi Dev">Santi Dev</option>
                          <option value="Agustina UI">Agustina UI</option>
                          <option value="Finanzas Wentix">Finanzas</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-[9px] text-[#94A3B8] mb-1">Prioridad</label>
                        <select
                          value={quickTaskPriority}
                          onChange={(e) => setQuickTaskPriority(e.target.value)}
                          className="w-full bg-[#0D1624] border border-[#1E3A5F]/40 rounded-lg p-1.5 text-[10px] text-white"
                        >
                          <option value="Baja">Baja</option>
                          <option value="Media">Media</option>
                          <option value="Alta">Alta</option>
                          <option value="Crítica">Crítica</option>
                        </select>
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="w-full bg-[#00F2FF] hover:bg-[#00F2FF]/90 text-black text-xs font-bold py-1.5 rounded-lg transition-all text-center"
                    >
                      Asignar Tarea
                    </button>
                  </form>

                  {/* Tasks List */}
                  <div className="md:col-span-8 space-y-2 max-h-[320px] overflow-y-auto pr-1">
                    {currentProjectTasks.length === 0 ? (
                      <p className="text-xs text-slate-500 py-10 text-center">No hay tareas programadas para este proyecto.</p>
                    ) : (
                      currentProjectTasks.map(task => (
                        <div key={task.id} className={`p-2.5 rounded-xl border flex justify-between items-center text-xs transition-all ${
                          task.status === 'completed' ? 'bg-[#050B14]/40 border-[#1E3A5F]/15 opacity-60' : 'bg-[#050B14] border-[#1E3A5F]/30'
                        }`}>
                          <div className="flex items-center gap-2.5">
                            <button
                              onClick={() => toggleTaskStatus(task)}
                              className={`h-4 w-4 rounded border flex items-center justify-center transition-all ${
                                task.status === 'completed' ? 'bg-emerald-500 border-emerald-500 text-black' : 'border-[#1E3A5F] hover:border-[#00F2FF]'
                              }`}
                            >
                              {task.status === 'completed' && <Check className="h-3 w-3 stroke-[3]" />}
                            </button>
                            <div>
                              <p className={`font-bold ${task.status === 'completed' ? 'line-through text-slate-500' : 'text-slate-200'}`}>{task.title}</p>
                              <p className="text-[10px] text-slate-400 mt-0.5">{task.description}</p>
                            </div>
                          </div>
                          
                          <div className="flex items-center gap-2 text-right">
                            <span className="text-[9px] bg-[#1E3A5F]/40 px-2 py-0.5 rounded font-mono text-slate-400">Resp: {task.responsible}</span>
                            <span className={`text-[9px] px-1.5 py-0.5 rounded font-mono font-bold ${
                              task.priority === 'Alta' || task.priority === 'Crítica' ? 'bg-[#FF4D4D]/10 text-[#FF4D4D]' : 'bg-slate-500/10 text-slate-400'
                            }`}>{task.priority}</span>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* 4. PAGOS Y COMISIONES TAB */}
            {projectSubTab === "pagos" && (
              <div className="space-y-4">
                <div className="flex justify-between items-center border-b border-[#1E3A5F]/20 pb-2">
                  <h4 className="text-xs font-bold text-white uppercase tracking-wider">Control Financiero & Comisiones</h4>
                  <span className="text-[10px] text-[#00F2FF] font-mono font-bold">{currentProject.billingModel}</span>
                </div>

                {currentProjectPayments ? (
                  <div className="space-y-4">
                    {/* Metrics cards */}
                    <div className="grid grid-cols-3 gap-3">
                      <div className="bg-[#050B14] p-3 rounded-xl border border-[#1E3A5F]/15">
                        <span className="text-[9px] text-[#94A3B8] block">Total Pactado</span>
                        <span className="text-sm font-mono font-bold text-white">${currentProjectPayments.totalAmount} USD</span>
                      </div>
                      <div className="bg-[#050B14] p-3 rounded-xl border border-[#1E3A5F]/15">
                        <span className="text-[9px] text-emerald-400 block">Total Cobrado</span>
                        <span className="text-sm font-mono font-bold text-emerald-400">${currentProjectPayments.paidAmount} USD</span>
                      </div>
                      <div className="bg-[#050B14] p-3 rounded-xl border border-[#1E3A5F]/15">
                        <span className="text-[9px] text-[#FFD166] block">Pendiente de Cobro</span>
                        <span className="text-sm font-mono font-bold text--[#FFD166]">${currentProjectPayments.pendingAmount} USD</span>
                      </div>
                    </div>

                    {/* Casino Affiliate Specific Comisiones */}
                    {currentProject.billingModel === "Porcentaje" && (
                      <div className="bg-[#050B14] p-4 rounded-xl border border-[#00F2FF]/20 space-y-3">
                        <div className="flex justify-between items-center">
                          <span className="text-xs font-bold text-[#00F2FF] uppercase tracking-wider">Wentix Share - Registro de Bruto Casino</span>
                          <span className="text-[10px] font-mono bg-[#00F2FF]/10 text-[#00F2FF] border border-[#00F2FF]/20 px-2 py-0.5 rounded">{currentProject.percentageValue}% de Comisión</span>
                        </div>
                        <p className="text-[11px] text-[#94A3B8]">Registra los ingresos brutos semanales reportados por el casino afiliado para calcular la comisión de Wentix de forma inmediata.</p>
                        
                        <button
                          onClick={() => {
                            setNewCommissionForm({
                              paymentId: currentProjectPayments.id,
                              period: "Semana " + (25 + Math.floor(Math.random() * 5)) + " - Junio",
                              grossReported: 10000,
                              calculatedCommission: Math.round(10000 * ((currentProject.percentageValue || 15) / 100)),
                              status: "pending"
                            });
                            setShowCommissionModal(true);
                          }}
                          className="bg-emerald-500 hover:bg-emerald-500/90 text-black px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 shadow-md cursor-pointer"
                        >
                          <Plus className="h-4 w-4" />
                          <span>Registrar Bruto Casino</span>
                        </button>

                        {/* History list */}
                        {currentProjectPayments.commissionHistory && currentProjectPayments.commissionHistory.length > 0 && (
                          <div className="pt-3 border-t border-[#1E3A5F]/15 space-y-2">
                            <span className="text-[10px] text-slate-500 uppercase font-bold block">Historial de Comisiones</span>
                            <div className="space-y-1.5 max-h-[140px] overflow-y-auto pr-1">
                              {currentProjectPayments.commissionHistory.map(comm => (
                                <div key={comm.id} className="bg-[#0D1624] p-2.5 rounded-xl border border-[#1E3A5F]/15 flex justify-between items-center text-xs">
                                  <div>
                                    <p className="font-bold text-white">{comm.period}</p>
                                    <p className="text-[10px] text-slate-500 font-mono">Bruto: ${comm.grossReported} USD | Tasa: {currentProject.percentageValue}%</p>
                                  </div>
                                  <div className="text-right">
                                    <span className="font-mono text-emerald-400 font-bold block">+${comm.calculatedCommission} USD</span>
                                    <span className={`text-[9px] px-1.5 rounded font-mono ${comm.status === 'paid' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-yellow-500/10 text-yellow-500'}`}>{comm.status === 'paid' ? 'Cobrado' : 'Pendiente'}</span>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                ) : (
                  <p className="text-xs text-slate-500 py-10 text-center">No hay contrato financiero asociado a este proyecto.</p>
                )}
              </div>
            )}

            {/* 5. DOCUMENTOS TAB */}
            {projectSubTab === "documentos" && (
              <div className="space-y-4">
                <div className="flex justify-between items-center border-b border-[#1E3A5F]/20 pb-2">
                  <h4 className="text-xs font-bold text-white uppercase tracking-wider">Documentación y Contratos</h4>
                  <span className="text-[10px] text-[#00F2FF] font-mono font-bold">Agente de Documentos</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                  {/* Simulate upload */}
                  <form onSubmit={handleSimDocSubmit} className="md:col-span-5 bg-[#050B14] p-3 rounded-xl border border-[#1E3A5F]/35 space-y-3">
                    <span className="text-[10px] font-bold text-white uppercase block">Subir Documento (OCR Simulator)</span>
                    <p className="text-[10px] text-slate-400">Sube contratos de afiliados o de marca personal. El Agente de Documentos extraerá las cláusulas de forma automatizada.</p>
                    
                    <div>
                      <label className="block text-[9px] text-[#94A3B8] mb-1">Nombre del Archivo</label>
                      <input
                        type="text"
                        required
                        value={simDocName}
                        onChange={(e) => setSimDocName(e.target.value)}
                        placeholder="Ej: Contrato Afiliados RocaBet.pdf"
                        className="w-full bg-[#0D1624] border border-[#1E3A5F]/40 rounded-lg px-2.5 py-1.5 text-xs text-white"
                      />
                    </div>

                    <div>
                      <label className="block text-[9px] text-[#94A3B8] mb-1">Categoría</label>
                      <select
                        value={simDocType}
                        onChange={(e) => setSimDocType(e.target.value)}
                        className="w-full bg-[#0D1624] border border-[#1E3A5F]/40 rounded-lg p-1.5 text-xs text-white"
                      >
                        <option value="Contrato Afiliado">Contrato de Afiliado</option>
                        <option value="Recibo de Pago">Recibo de Pago</option>
                        <option value="Guía de Marca">Guía de Marca / Brief</option>
                      </select>
                    </div>

                    <button
                      type="submit"
                      disabled={isSimDocUploading}
                      className="w-full bg-[#00F2FF] hover:bg-[#00F2FF]/90 text-black text-xs font-bold py-1.5 rounded-lg transition-all text-center disabled:opacity-50"
                    >
                      {isSimDocUploading ? "IA Analizando OCR..." : "Subir & Procesar por IA"}
                    </button>
                  </form>

                  {/* Documents list */}
                  <div className="md:col-span-7 space-y-2">
                    <span className="text-[10px] text-slate-500 uppercase font-bold block">Archivos del Proyecto</span>
                    <div className="space-y-1.5 max-h-[220px] overflow-y-auto pr-1">
                      <div className="bg-[#050B14] p-3 rounded-xl border border-[#1E3A5F]/15 flex justify-between items-center text-xs">
                        <div className="flex items-center gap-2">
                          <FileText className="h-4 w-4 text-[#00F2FF]" />
                          <div>
                            <p className="font-bold text-white">Acuerdo de Confidencialidad NDA.pdf</p>
                            <p className="text-[10px] text-slate-500">Categoría: Contrato • Procesado</p>
                          </div>
                        </div>
                        <span className="text-[9px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 rounded-full">Validado</span>
                      </div>
                      
                      <div className="bg-[#050B14] p-3 rounded-xl border border-[#1E3A5F]/15 flex justify-between items-center text-xs">
                        <div className="flex items-center gap-2">
                          <FileText className="h-4 w-4 text-[#00F2FF]" />
                          <div>
                            <p className="font-bold">Logotipo Vector Oficial RocaBet.svg</p>
                            <p className="text-[10px] text-slate-500">Categoría: Media Assets • Guardado</p>
                          </div>
                        </div>
                        <span className="text-[9px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 rounded-full">Validado</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* 6. REPORTES TAB */}
            {projectSubTab === "reportes" && (
              <div className="space-y-4">
                <div className="flex justify-between items-center border-b border-[#1E3A5F]/20 pb-2">
                  <h4 className="text-xs font-bold text-white uppercase tracking-wider">Reportes Automatizados para Clientes</h4>
                  <span className="text-[10px] text-[#00F2FF] font-mono font-bold">Agente de Reportes</span>
                </div>

                <div className="bg-[#050B14] p-4 rounded-xl border border-[#1E3A5F]/35 space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-bold text-white uppercase">Generar Reporte Ejecutivo</span>
                    <button
                      onClick={() => triggerGenerateReport(currentProject.id)}
                      disabled={generatingReport}
                      className="bg-gradient-to-r from-[#00F2FF] to-[#2563EB] text-black px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 shadow-md hover:scale-[1.02] cursor-pointer"
                    >
                      <Sparkles className="h-4 w-4" />
                      <span>{generatingReport ? "Redactando..." : "Redactar Reporte con IA"}</span>
                    </button>
                  </div>
                  <p className="text-[11px] text-[#94A3B8]">Genera un reporte de avances ejecutivos reuniendo los últimos hitos y tareas del proyecto. El Agente de Reportes redactará textos optimizados listos para mandar por WhatsApp, email o PDF corporativo.</p>
                </div>

                {/* History reports list */}
                {currentProjectReports.length > 0 && (
                  <div className="space-y-2">
                    <span className="text-[10px] text-slate-500 uppercase font-bold block">Histórico de Reportes Generados</span>
                    <div className="space-y-1.5 max-h-[160px] overflow-y-auto pr-1">
                      {currentProjectReports.map(rep => (
                        <div key={rep.id} className="bg-[#050B14] p-3 rounded-xl border border-[#1E3A5F]/15 flex justify-between items-center text-xs">
                          <div>
                            <p className="font-bold text-white">Reporte Técnico - {rep.date}</p>
                            <p className="text-[10px] text-slate-500">Formato: WhatsApp / Mail / PDF • Canal: {rep.type}</p>
                          </div>
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => setFocusedReport(rep)}
                              className="text-[#00F2FF] bg-[#00F2FF]/10 border border-[#00F2FF]/20 px-2 py-1 rounded text-[10px] font-bold flex items-center gap-1 cursor-pointer"
                            >
                              <Eye className="h-3.5 w-3.5" />
                              <span>Ver Copia</span>
                            </button>
                            <span className={`text-[10px] px-2 py-0.5 rounded font-bold ${rep.status === 'approved' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-yellow-500/10 text-yellow-500'}`}>{rep.status === 'approved' ? 'Aprobado & Enviado' : 'Pendiente'}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* 7. CLIENTE TAB */}
            {projectSubTab === "cliente" && (
              <div className="space-y-4">
                <div className="flex justify-between items-center border-b border-[#1E3A5F]/20 pb-2">
                  <h4 className="text-xs font-bold text-white uppercase tracking-wider">Ficha Técnica del Cliente</h4>
                  <span className="text-[10px] text-[#94A3B8]">Trazabilidad de comunicación</span>
                </div>

                {currentProjectClient ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="bg-[#050B14] p-4 rounded-xl border border-[#1E3A5F]/15 space-y-2.5">
                      <span className="text-[10px] text-slate-500 uppercase font-bold block">Información de Contacto</span>
                      <div className="space-y-1.5 text-xs text-slate-300 font-medium">
                        <p><span className="text-slate-500 font-bold">Titular:</span> {currentProjectClient.name}</p>
                        <p><span className="text-slate-500 font-bold">Compañía:</span> {currentProjectClient.company}</p>
                        <p><span className="text-slate-500 font-bold">WhatsApp:</span> {currentProjectClient.whatsapp}</p>
                        <p><span className="text-slate-500 font-bold">Email:</span> {currentProjectClient.email}</p>
                        <p><span className="text-slate-500 font-bold">Ubicación:</span> {currentProjectClient.country}</p>
                      </div>
                    </div>

                    <div className="bg-[#050B14] p-4 rounded-xl border border-[#1E3A5F]/15 space-y-2.5">
                      <span className="text-[10px] text-slate-500 uppercase font-bold block">Preferencia de Contacto</span>
                      <div className="space-y-1.5 text-xs text-slate-300 font-medium">
                        <p><span className="text-slate-500 font-bold">Canal Recomendado:</span> {currentProjectClient.preferredContact}</p>
                        <p><span className="text-slate-500 font-bold">Horario de Contacto Ideal:</span> {currentProjectClient.idealTime} hs</p>
                        <p className="text-xs text-slate-400 bg-[#0D1624] p-2 rounded-lg border border-[#1E3A5F]/15 italic">
                          "Nota del Administrador: {currentProjectClient.notes}"
                        </p>
                      </div>
                    </div>
                  </div>
                ) : (
                  <p className="text-xs text-slate-500 py-10 text-center">No hay cliente asignado a este proyecto.</p>
                )}
              </div>
            )}

            {/* 8. IA INBOX TAB */}
            {projectSubTab === "ia_inbox" && (
              <div className="space-y-4">
                <div className="flex justify-between items-center border-b border-[#1E3A5F]/20 pb-2">
                  <h4 className="text-xs font-bold text-white uppercase tracking-wider">Entradas pendientes en IA Inbox</h4>
                  <span className="text-[10px] text-red-400 font-mono font-bold">Por Confirmar</span>
                </div>

                <div className="space-y-2 max-h-[320px] overflow-y-auto pr-1">
                  {currentProjectInbox.length === 0 ? (
                    <div className="bg-[#050B14] p-8 rounded-xl border border-[#1E3A5F]/15 text-center space-y-2">
                      <Sparkles className="h-6 w-6 text-[#00F2FF]/30 mx-auto" />
                      <p className="text-xs text-slate-400 font-medium">No hay audios o mensajes pendientes de clasificar para este proyecto.</p>
                      <p className="text-[10px] text-slate-500">Utiliza el grabador de audio directo de la barra superior para agregar avances en tiempo real.</p>
                    </div>
                  ) : (
                    currentProjectInbox.map(item => (
                      <div key={item.id} className="bg-[#050B14] p-3 rounded-xl border border-[#00F2FF]/20 text-xs space-y-2">
                        <div className="flex justify-between items-center text-[10px]">
                          <span className="bg-[#00F2FF]/10 text-[#00F2FF] border border-[#00F2FF]/20 px-2 py-0.5 rounded font-mono font-bold">{item.sourceChannel}</span>
                          <span className="text-slate-500 font-mono">{new Date(item.createdAt).toLocaleTimeString()}</span>
                        </div>
                        <p className="font-bold text-white">Transcripción: {item.transcribedText || item.rawContent}</p>
                        <div className="bg-[#0D1624] p-2 rounded-lg text-[10px] text-slate-300">
                          <span className="text-[#00F2FF] font-bold">Análisis IA:</span> {item.aiPayload?.summary}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}

            {/* 9. AUDITORIA TAB */}
            {projectSubTab === "auditoria" && (
              <div className="space-y-4">
                <div className="flex justify-between items-center border-b border-[#1E3A5F]/20 pb-2">
                  <h4 className="text-xs font-bold text-white uppercase tracking-wider">Log de Auditoría de este Proyecto</h4>
                  <span className="text-[10px] text-[#94A3B8]">Trazabilidad estricta</span>
                </div>

                <div className="space-y-2 max-h-[320px] overflow-y-auto pr-1">
                  {currentProjectAudit.length === 0 ? (
                    <p className="text-xs text-slate-500 py-10 text-center">No hay registros de auditoría aún para este proyecto.</p>
                  ) : (
                    currentProjectAudit.map(log => (
                      <div key={log.id} className="bg-[#050B14] p-2.5 rounded-xl border border-[#1E3A5F]/15 text-xs flex justify-between items-center">
                        <div className="space-y-0.5">
                          <p className="font-mono font-bold text-[#00F2FF]">{log.action}</p>
                          <p className="text-[10px] text-slate-500">Operador: {log.userName} • ID Entidad: {log.entityId}</p>
                        </div>
                        <span className="text-[10px] text-slate-400 font-mono">{new Date(log.createdAt).toLocaleTimeString()}</span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}

            {/* 10. CONFIGURACION TAB */}
            {projectSubTab === "config" && (
              <div className="space-y-4">
                <div className="flex justify-between items-center border-b border-[#1E3A5F]/20 pb-2">
                  <h4 className="text-xs font-bold text-white uppercase tracking-wider">Configuración del Proyecto</h4>
                  <span className="text-[10px] text-slate-500">Parámetros operativos</span>
                </div>

                <div className="bg-[#050B14] p-4 rounded-xl border border-[#1E3A5F]/15 space-y-4">
                  <span className="text-xs font-bold text-white uppercase block">Parámetros de Integración e IA</span>
                  
                  <div className="space-y-3 text-xs">
                    <div className="flex justify-between items-center border-b border-[#1E3A5F]/10 pb-2">
                      <div>
                        <p className="font-bold text-slate-300">Monitoreo de Webhooks (n8n Simulado)</p>
                        <p className="text-[10px] text-slate-500">Escucha directa de audios Telegram/WhatsApp</p>
                      </div>
                      <span className="text-[9px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded-full font-mono">Conectado</span>
                    </div>

                    <div className="flex justify-between items-center border-b border-[#1E3A5F]/10 pb-2">
                      <div>
                        <p className="font-bold text-slate-300">Temperatura del Modelo (Agente Extractor)</p>
                        <p className="text-[10px] text-slate-500">Afecta la creatividad al resumir actualizaciones</p>
                      </div>
                      <span className="font-mono text-[#00F2FF] font-bold">0.1 (Máxima precisión)</span>
                    </div>

                    <div className="flex justify-between items-center">
                      <div>
                        <p className="font-bold text-slate-300">Branding e Imagen</p>
                        <p className="text-[10px] text-slate-500">Identidad visual cargada</p>
                      </div>
                      <span className="text-[10px] text-slate-500">RocaBet_Vector.svg</span>
                    </div>
                  </div>
                </div>
              </div>
            )}

          </div>

          {/* Footer informational row inside Ficha */}
          <div className="mt-6 pt-3 border-t border-[#1E3A5F]/20 flex justify-between items-center text-[10px] text-slate-500">
            <span>Wentix Project ID: {currentProject.id}</span>
            <span>Asociado a {currentProjectClient ? currentProjectClient.company : "N/A"}</span>
          </div>

        </div>

      </div>

    </div>
  );
}
