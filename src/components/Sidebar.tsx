import React from "react";
import { 
  LayoutDashboard, FolderKanban, Users, History, Inbox, 
  CreditCard, FileText, CheckCircle, HelpCircle, Settings,
  Menu, X, Smartphone, Laptop, Sparkles, LogOut, Cpu
} from "lucide-react";

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  viewMode: 'web' | 'apk';
  setViewMode: (mode: 'web' | 'apk') => void;
  projectsCount: number;
  inboxCount: number;
  tasksCount: number;
}

export default function Sidebar({ 
  activeTab, 
  setActiveTab, 
  viewMode, 
  setViewMode,
  projectsCount,
  inboxCount,
  tasksCount
}: SidebarProps) {
  const [isOpen, setIsOpen] = React.useState(false);

  const menuItems = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "projects", label: "Proyectos", icon: FolderKanban, badge: projectsCount },
    { id: "clients", label: "Clientes", icon: Users },
    { id: "updates", label: "Avances", icon: History },
    { id: "tasks", label: "Tareas", icon: CheckCircle, badge: tasksCount, badgeColor: "bg-red-500/20 text-red-400 border border-red-500/40" },
    { id: "finance", label: "Pagos", icon: CreditCard },
    { id: "documents", label: "Documentos", icon: FileText },
    { id: "reports", label: "Reportes", icon: HelpCircle },
    { id: "inbox", label: "IA Inbox", icon: Inbox, badge: inboxCount, badgeColor: "bg-amber-500/20 text-amber-400 border border-amber-500/40" },
    { id: "agents", label: "Agentes IA", icon: Cpu },
    { id: "audit", label: "Auditoría", icon: History },
    { id: "settings", label: "Configuración", icon: Settings },
  ];

  return (
    <>
      {/* Mobile Burger Toggle (only visible on mobile layout) */}
      <div className="lg:hidden flex items-center justify-between bg-[#0D1624] px-4 py-3 border-b border-[#1E3A5F]/35">
        <div className="flex items-center gap-2">
          <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-[#00F2FF] to-[#2563EB] flex items-center justify-center">
            <Sparkles className="h-4 w-4 text-black" />
          </div>
          <span className="font-bold text-white text-sm">Wentix Hub</span>
        </div>
        
        <div className="flex items-center gap-2">
          {/* Quick mode switch in mobile header */}
          <button
            onClick={() => setViewMode(viewMode === 'web' ? 'apk' : 'web')}
            className="p-1.5 rounded-lg bg-[#050B14] border border-[#1E3A5F]/30 text-[#00F2FF]"
            title="Cambiar vista"
          >
            {viewMode === 'web' ? <Smartphone className="h-4 w-4" /> : <Laptop className="h-4 w-4" />}
          </button>
          
          <button 
            onClick={() => setIsOpen(!isOpen)}
            className="p-1.5 rounded-lg bg-[#050B14] border border-[#1E3A5F]/30 text-white"
          >
            {isOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Sidebar Container */}
      <aside className={`
        fixed inset-y-0 left-0 z-40 w-64 bg-[#0D1624] border-r border-[#1E3A5F]/35 flex flex-col justify-between transition-transform duration-300 lg:translate-x-0 lg:static lg:h-[calc(100vh-70px)]
        ${isOpen ? "translate-x-0" : "-translate-x-full"}
      `}>
        {/* Brand Header */}
        <div className="p-5 border-b border-[#1E3A5F]/20 hidden lg:flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-[#00F2FF] to-[#2563EB] flex items-center justify-center shadow-[0_0_15px_rgba(0,242,255,0.3)]">
            <Sparkles className="h-5 w-5 text-black animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <h2 className="text-sm font-bold text-white uppercase tracking-wider">Wentix Hub</h2>
              <span className="text-[9px] bg-[#00F2FF]/10 text-[#00F2FF] border border-[#00F2FF]/20 px-1.5 rounded-full font-mono">v1.1</span>
            </div>
            <p className="text-[10px] text-[#94A3B8]">Administrador del Sistema</p>
          </div>
        </div>

        {/* Menu Navigation Items */}
        <nav className="flex-1 overflow-y-auto no-scrollbar px-3 py-4 space-y-1">
          <p className="text-[9px] font-bold text-[#94A3B8]/60 uppercase tracking-widest px-3 mb-2.5">Menu Principal</p>
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id);
                  setIsOpen(false);
                }}
                className={`
                  w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-medium transition-all group
                  ${isActive 
                    ? "bg-[#00F2FF]/10 text-[#00F2FF] border-l-2 border-[#00F2FF]" 
                    : "text-[#94A3B8] hover:bg-[#050B14]/40 hover:text-[#F8FAFC]"
                  }
                `}
              >
                <div className="flex items-center gap-2.5">
                  <Icon className={`h-4.5 w-4.5 transition-colors ${isActive ? "text-[#00F2FF]" : "text-[#94A3B8] group-hover:text-white"}`} />
                  <span>{item.label}</span>
                </div>
                {item.badge !== undefined && item.badge > 0 && (
                  <span className={`text-[10px] font-mono px-2 py-0.5 rounded-full font-bold ${item.badgeColor || "bg-[#1E3A5F]/40 text-[#94A3B8]"}`}>
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Workspace Mode Indicator / Signout Footer */}
        <div className="p-4 border-t border-[#1E3A5F]/20 space-y-3 bg-[#050B14]/30">
          <div className="p-2.5 bg-[#050B14]/60 border border-[#1E3A5F]/20 rounded-xl">
            <div className="flex items-center justify-between text-[10px] mb-1.5">
              <span className="text-slate-400">Canal Directo:</span>
              <span className="text-emerald-400 font-mono font-bold">ACTIVO</span>
            </div>
            <div className="flex items-center gap-1">
              <div className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              <span className="text-[9px] text-slate-500 font-medium">Transcriptor & Extractor listos</span>
            </div>
          </div>

          <div className="flex items-center justify-between pt-1 text-slate-500">
            <span className="text-[10px] font-mono"> Wentix OS © 2026</span>
            <button className="text-[10px] hover:text-[#FF4D4D] transition-colors flex items-center gap-1">
              <LogOut className="h-3 w-3" />
              <span>Cerrar</span>
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
