import React, { useState } from "react";
import { CheckCircle, Plus, Check, Play, Eye, Users } from "lucide-react";

interface TasksViewProps {
  tasks: any[];
  projects: any[];
  toggleTaskStatus: (task: any) => void;
  onAddManualTask: (projectId: string, title: string, desc: string, responsible: string, priority: string) => void;
}

export default function TasksView({
  tasks,
  projects,
  toggleTaskStatus,
  onAddManualTask
}: TasksViewProps) {
  const [filterProject, setFilterProject] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  
  // Creation form state
  const [title, setTitle] = useState("");
  const [desc, setDesc] = useState("");
  const [projId, setProjId] = useState(projects[0]?.id || "");
  const [resp, setResp] = useState("Carlos Frontend");
  const [priority, setPriority] = useState("Media");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !projId) return;
    onAddManualTask(projId, title, desc || "Sin descripción adicional.", resp, priority);
    setTitle("");
    setDesc("");
  };

  const filteredTasks = tasks.filter(task => {
    const matchProj = filterProject === "" || task.projectId === filterProject;
    const matchStatus = filterStatus === "all" || 
      (filterStatus === "pending" && task.status === "pending") ||
      (filterStatus === "completed" && task.status === "completed");
    return matchProj && matchStatus;
  });

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex justify-between items-center bg-[#0D1624] p-4 rounded-2xl border border-[#1E3A5F]/30 shadow-md">
        <div className="flex items-center gap-2">
          <CheckCircle className="h-5 w-5 text-[#00F2FF]" />
          <div>
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">Planificador de Tareas</h3>
            <p className="text-xs text-[#94A3B8]">Seguimiento general de sprints, responsables de ejecución y estados del proyecto.</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Creation Box */}
        <div className="lg:col-span-4 bg-[#0D1624] border border-[#1E3A5F]/30 rounded-2xl p-4 space-y-3.5 h-fit">
          <h4 className="text-xs font-bold text-white uppercase tracking-wider">Asignar Nueva Tarea</h4>
          <form onSubmit={handleSubmit} className="space-y-3">
            <div>
              <label className="block text-[10px] text-[#94A3B8] mb-1 font-bold">Proyecto Destino</label>
              <select
                required
                value={projId}
                onChange={e => setProjId(e.target.value)}
                className="w-full bg-[#050B14] border border-[#1E3A5F]/40 rounded-xl px-2.5 py-1.5 text-xs text-white"
              >
                {projects.map(p => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[10px] text-[#94A3B8] mb-1 font-bold">Título de la Tarea</label>
              <input
                type="text"
                required
                value={title}
                onChange={e => setTitle(e.target.value)}
                placeholder="Ej: Revisar Webhook de Telegram"
                className="w-full bg-[#050B14] border border-[#1E3A5F]/40 rounded-xl px-2.5 py-1.5 text-xs text-white"
              />
            </div>

            <div>
              <label className="block text-[10px] text-[#94A3B8] mb-1 font-bold">Descripción / Notas</label>
              <textarea
                rows={2}
                value={desc}
                onChange={e => setDesc(e.target.value)}
                placeholder="Detalle los entregables..."
                className="w-full bg-[#050B14] border border-[#1E3A5F]/40 rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-[#00F2FF]"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[10px] text-[#94A3B8] mb-1 font-bold">Responsable</label>
                <select
                  value={resp}
                  onChange={e => setResp(e.target.value)}
                  className="w-full bg-[#050B14] border border-[#1E3A5F]/40 rounded-xl p-1.5 text-xs text-white"
                >
                  <option value="Carlos Frontend">Carlos Frontend</option>
                  <option value="Santi Dev">Santi Dev</option>
                  <option value="Agustina UI">Agustina UI</option>
                  <option value="Finanzas Wentix">Finanzas</option>
                </select>
              </div>
              <div>
                <label className="block text-[10px] text-[#94A3B8] mb-1 font-bold">Prioridad</label>
                <select
                  value={priority}
                  onChange={e => setPriority(e.target.value)}
                  className="w-full bg-[#050B14] border border-[#1E3A5F]/40 rounded-xl p-1.5 text-xs text-white"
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
              className="w-full bg-gradient-to-r from-[#00F2FF] to-[#2563EB] text-black text-xs font-bold py-2 rounded-xl shadow-md transition-all cursor-pointer"
            >
              Crear & Asignar
            </button>
          </form>
        </div>

        {/* Filters and List Box */}
        <div className="lg:col-span-8 bg-[#0D1624] border border-[#1E3A5F]/30 rounded-2xl p-4 space-y-4">
          
          {/* Filters Row */}
          <div className="flex flex-col sm:flex-row gap-3 justify-between items-start sm:items-center border-b border-[#1E3A5F]/20 pb-3">
            <h4 className="text-xs font-bold text-white uppercase tracking-wider">Tareas Técnicas</h4>
            
            <div className="flex gap-2 w-full sm:w-auto text-xs">
              <select
                value={filterProject}
                onChange={e => setFilterProject(e.target.value)}
                className="bg-[#050B14] border border-[#1E3A5F]/30 rounded-lg px-2.5 py-1.5 text-white"
              >
                <option value="">Todos los proyectos</option>
                {projects.map(p => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>

              <select
                value={filterStatus}
                onChange={e => setFilterStatus(e.target.value)}
                className="bg-[#050B14] border border-[#1E3A5F]/30 rounded-lg px-2.5 py-1.5 text-white"
              >
                <option value="all">Todos los estados</option>
                <option value="pending">Pendientes</option>
                <option value="completed">Completadas</option>
              </select>
            </div>
          </div>

          {/* List display */}
          <div className="space-y-2 max-h-[380px] overflow-y-auto pr-1">
            {filteredTasks.length === 0 ? (
              <p className="text-xs text-slate-500 py-10 text-center">No hay tareas que coincidan con los filtros.</p>
            ) : (
              filteredTasks.map(task => {
                const proj = projects.find(p => p.id === task.projectId);
                return (
                  <div key={task.id} className={`p-3 rounded-xl border flex justify-between items-center text-xs transition-all ${
                    task.status === 'completed' ? 'bg-[#050B14]/40 border-[#1E3A5F]/15 opacity-60' : 'bg-[#050B14] border-[#1E3A5F]/30 hover:border-[#1E3A5F]'
                  }`}>
                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => toggleTaskStatus(task)}
                        className={`h-4.5 w-4.5 rounded border flex items-center justify-center transition-all ${
                          task.status === 'completed' ? 'bg-emerald-500 border-emerald-500 text-black' : 'border-[#1E3A5F] hover:border-[#00F2FF]'
                        }`}
                      >
                        {task.status === 'completed' && <Check className="h-3.5 w-3.5 stroke-[3]" />}
                      </button>
                      
                      <div>
                        <p className={`font-bold ${task.status === 'completed' ? 'line-through text-slate-500' : 'text-slate-200'}`}>{task.title}</p>
                        <p className="text-[10px] text-slate-400 mt-0.5">{task.description}</p>
                        <span className="text-[9px] text-[#00F2FF] font-mono mt-1 block">Proyecto: {proj ? proj.name : "N/A"}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-[9px] bg-[#1E3A5F]/40 px-2 py-0.5 rounded font-mono text-slate-400">Resp: {task.responsible}</span>
                      <span className={`text-[9px] px-2 py-0.5 rounded font-mono font-bold ${
                        task.priority === 'Alta' || task.priority === 'Crítica' ? 'bg-[#FF4D4D]/10 text-[#FF4D4D]' : 'bg-slate-500/10 text-slate-400'
                      }`}>{task.priority}</span>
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
