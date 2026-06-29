import React from "react";
import { Users, Plus, Mail, MessageSquare, Clock, Globe, ArrowRight } from "lucide-react";

interface ClientsViewProps {
  clients: any[];
  projects: any[];
  showNewClientModal: boolean;
  setShowNewClientModal: (show: boolean) => void;
}

export default function ClientsView({
  clients,
  projects,
  showNewClientModal,
  setShowNewClientModal
}: ClientsViewProps) {
  return (
    <div className="space-y-4">
      {/* Title header */}
      <div className="flex justify-between items-center bg-[#0D1624] p-4 rounded-2xl border border-[#1E3A5F]/30 shadow-md">
        <div className="flex items-center gap-2">
          <Users className="h-5 w-5 text-[#00F2FF]" />
          <div>
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">Base de Clientes</h3>
            <p className="text-xs text-[#94A3B8]">Administración de cuentas autorizadas y preferencias horarias de comunicación.</p>
          </div>
        </div>
        <button
          onClick={() => setShowNewClientModal(true)}
          className="bg-gradient-to-r from-[#00F2FF] to-[#2563EB] text-black px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1 shadow-md hover:scale-[1.02] cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          <span>Agregar Cliente</span>
        </button>
      </div>

      {/* Grid List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {clients.map(client => {
          const clientProjects = projects.filter(p => p.clientId === client.id);
          return (
            <div key={client.id} className="bg-[#0D1624] border border-[#1E3A5F]/35 rounded-2xl p-4 space-y-3 shadow-md hover:border-[#00F2FF]/30 transition-all">
              <div className="flex justify-between items-start border-b border-[#1E3A5F]/25 pb-2">
                <div>
                  <h4 className="text-sm font-bold text-white">{client.name}</h4>
                  <p className="text-xs text-[#00F2FF] font-mono">{client.company}</p>
                </div>
                <span className="text-[10px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded-full font-mono">Activo</span>
              </div>

              <div className="space-y-1.5 text-xs text-slate-300 font-medium">
                <p className="flex items-center gap-1.5"><span className="text-slate-500 font-bold">WhatsApp:</span> {client.whatsapp}</p>
                <p className="flex items-center gap-1.5"><span className="text-slate-500 font-bold">Email:</span> {client.email}</p>
                <p className="flex items-center gap-1.5"><span className="text-slate-500 font-bold">Ubicación:</span> {client.country}</p>
                <p className="flex items-center gap-1.5"><span className="text-slate-500 font-bold">Contacto Ideal:</span> {client.preferredContact} a las {client.idealTime}hs</p>
              </div>

              <div className="pt-2">
                <span className="text-[10px] text-slate-500 block mb-1 font-bold">Notas del Administrador:</span>
                <p className="text-xs text-slate-400 leading-relaxed bg-[#050B14] p-2.5 rounded-xl border border-[#1E3A5F]/15 italic font-medium">
                  "{client.notes}"
                </p>
              </div>

              <div className="pt-2 border-t border-[#1E3A5F]/20 flex justify-between items-center text-xs">
                <span className="text-slate-500">Proyectos Asociados:</span>
                <span className="font-bold text-white">{clientProjects.length} activos</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
