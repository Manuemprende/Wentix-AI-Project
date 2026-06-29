import React, { useState } from "react";
import { CreditCard, Plus, Check, HelpCircle, DollarSign, RefreshCw, Sparkles } from "lucide-react";

interface PaymentsViewProps {
  payments: any[];
  projects: any[];
  clients: any[];
  showCommissionModal: boolean;
  setShowCommissionModal: (show: boolean) => void;
  setNewCommissionForm: (form: any) => void;
  newCommissionForm: any;
  onUpdateInstallmentStatus: (paymentId: string, installmentId: string, nextStatus: string) => void;
}

export default function PaymentsView({
  payments,
  projects,
  clients,
  showCommissionModal,
  setShowCommissionModal,
  setNewCommissionForm,
  newCommissionForm,
  onUpdateInstallmentStatus
}: PaymentsViewProps) {
  const [selectedPaymentId, setSelectedPaymentId] = useState("");
  const [grossInput, setGrossInput] = useState<number>(5000);
  const [activeSegment, setActiveSegment] = useState<"installments" | "commissions">("installments");

  const handleCalculateCommission = () => {
    if (!selectedPaymentId) return;
    const payment = payments.find(p => p.id === selectedPaymentId);
    if (!payment) return;
    const proj = projects.find(p => p.id === payment.projectId);
    const pct = proj?.percentageValue || 15;
    const comm = Math.round(grossInput * (pct / 100));

    setNewCommissionForm({
      paymentId: payment.id,
      period: "Periodo " + new Date().toLocaleDateString('es-ES', { month: 'long', year: 'numeric' }),
      grossReported: grossInput,
      calculatedCommission: comm,
      status: "pending"
    });
    setShowCommissionModal(true);
  };

  // Compile all installments
  const allInstallments: any[] = [];
  payments.forEach(pay => {
    const proj = projects.find(p => p.id === pay.projectId);
    const client = proj ? clients.find(c => c.id === proj.clientId) : null;
    
    if (pay.installments) {
      pay.installments.forEach((inst: any) => {
        allInstallments.push({
          paymentId: pay.id,
          installmentId: inst.id,
          projectName: proj ? proj.name : "Proyecto",
          clientName: client ? client.name : "Cliente",
          company: client ? client.company : "",
          ...inst
        });
      });
    }
  });

  // Sort installments chronologically
  allInstallments.sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime());

  // Compile all commissions
  const allCommissions: any[] = [];
  payments.forEach(pay => {
    const proj = projects.find(p => p.id === pay.projectId);
    const client = proj ? clients.find(c => c.id === proj.clientId) : null;
    
    if (pay.commissionHistory) {
      pay.commissionHistory.forEach((comm: any) => {
        allCommissions.push({
          paymentId: pay.id,
          projectName: proj ? proj.name : "Proyecto",
          clientName: client ? client.name : "Cliente",
          ...comm
        });
      });
    }
  });

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex justify-between items-center bg-[#0D1624] p-4 rounded-2xl border border-[#1E3A5F]/30 shadow-md">
        <div className="flex items-center gap-2">
          <CreditCard className="h-5 w-5 text-[#00F2FF]" />
          <div>
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">Módulo Financiero - Wentix Share</h3>
            <p className="text-xs text-[#94A3B8]">Cálculo automático de participación en utilidades de casinos afiliados y control de mensualidades.</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        
        {/* Left Side: Casino Earnings Input Widget & Summary */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-[#0D1624] border border-[#1E3A5F]/30 rounded-2xl p-4 space-y-3.5 shadow-md">
            <h4 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1">
              <Sparkles className="h-4 w-4 text-[#00F2FF]" />
              <span>Liquidador de Casino Bruto</span>
            </h4>
            <p className="text-[11px] text-slate-400 leading-relaxed">Seleccione un contrato de porcentaje afiliado, introduzca la ganancia bruta y la IA de Wentix calculará y programará el desembolso.</p>
            
            <div className="space-y-3 pt-1">
              <div>
                <label className="block text-[10px] text-[#94A3B8] mb-1 font-bold">Contrato de Porcentaje</label>
                <select
                  value={selectedPaymentId}
                  onChange={e => setSelectedPaymentId(e.target.value)}
                  className="w-full bg-[#050B14] border border-[#1E3A5F]/40 rounded-xl px-2.5 py-1.5 text-xs text-white"
                >
                  <option value="">Seleccione contrato...</option>
                  {payments.map(p => {
                    const proj = projects.find(proj => proj.id === p.projectId);
                    if (proj?.billingModel !== "Porcentaje") return null;
                    return (
                      <option key={p.id} value={p.id}>{proj.name} ({proj.percentageValue}%)</option>
                    );
                  })}
                </select>
              </div>

              <div>
                <label className="block text-[10px] text-[#94A3B8] mb-1 font-bold">Ingresos Brutos Casino (USD)</label>
                <div className="relative">
                  <span className="absolute left-3 top-2 text-xs font-mono text-slate-400 font-bold">$</span>
                  <input
                    type="number"
                    value={grossInput}
                    onChange={e => setGrossInput(Number(e.target.value))}
                    className="w-full bg-[#050B14] border border-[#1E3A5F]/40 rounded-xl pl-6 pr-3 py-1.5 text-xs text-white font-mono"
                  />
                </div>
              </div>

              <button
                type="button"
                onClick={handleCalculateCommission}
                disabled={!selectedPaymentId}
                className="w-full bg-[#00F2FF] hover:bg-[#00F2FF]/90 text-black text-xs font-bold py-2 rounded-xl shadow-md transition-all disabled:opacity-40 cursor-pointer"
              >
                Calcular Comisión Wentix
              </button>
            </div>
          </div>
          
          <div className="bg-[#0D1624] border border-[#1E3A5F]/30 rounded-2xl p-4 shadow-md text-xs text-slate-400 space-y-1.5">
            <span className="text-[10px] font-bold text-white uppercase block">Reglas de Operación</span>
            <p>1. El porcentaje estándar es del <span className="text-[#00F2FF] font-bold">15%</span> de los ingresos netos.</p>
            <p>2. Todos los cobros se registran automáticamente en el feed de auditoría para garantizar transparencia.</p>
          </div>
        </div>

        {/* Right Side: Tabular List of payments details */}
        <div className="lg:col-span-8 bg-[#0D1624] border border-[#1E3A5F]/30 rounded-2xl p-4 space-y-4">
          
          {/* Section Selector tabs */}
          <div className="flex border-b border-[#1E3A5F]/20 pb-2 gap-4">
            <button
              onClick={() => setActiveSegment("installments")}
              className={`pb-1 text-xs font-bold uppercase transition-all ${
                activeSegment === 'installments' 
                  ? 'border-b-2 border-[#00F2FF] text-[#00F2FF]' 
                  : 'text-slate-500 hover:text-white'
              }`}
            >
              Agenda de Cuotas / Mensualidades
            </button>
            <button
              onClick={() => setActiveSegment("commissions")}
              className={`pb-1 text-xs font-bold uppercase transition-all ${
                activeSegment === 'commissions' 
                  ? 'border-b-2 border-[#00F2FF] text-[#00F2FF]' 
                  : 'text-slate-500 hover:text-white'
              }`}
            >
              Comisiones de Casino
            </button>
          </div>

          <div className="max-h-[360px] overflow-y-auto pr-1">
            {/* Display list based on segment */}
            {activeSegment === "installments" ? (
              <div className="space-y-2">
                {allInstallments.length === 0 ? (
                  <p className="text-xs text-slate-500 text-center py-10">No hay cuotas programadas en el sistema.</p>
                ) : (
                  allInstallments.map((inst, index) => (
                    <div key={index} className="bg-[#050B14] p-3 rounded-xl border border-[#1E3A5F]/15 flex justify-between items-center text-xs gap-3">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-white">{inst.projectName}</span>
                          <span className="text-[9px] bg-slate-500/10 text-slate-400 px-1.5 py-0.2 rounded font-mono font-bold">Cuota {inst.number}</span>
                        </div>
                        <p className="text-[10px] text-slate-500 font-semibold">{inst.clientName} ({inst.company})</p>
                        <p className="text-[10px] text-slate-400">Vencimiento: <span className="font-mono">{inst.dueDate}</span></p>
                      </div>

                      <div className="text-right flex flex-col items-end gap-2">
                        <span className="font-mono text-white font-bold text-sm">${inst.amount} USD</span>
                        
                        <div className="flex gap-1">
                          {inst.status !== 'paid' && (
                            <button
                              onClick={() => onUpdateInstallmentStatus(inst.paymentId, inst.installmentId, "paid")}
                              className="bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 hover:bg-emerald-500 text-[9px] hover:text-black font-bold px-2 py-0.5 rounded transition-all cursor-pointer"
                            >
                              Marcar Pago
                            </button>
                          )}
                          <span className={`text-[10px] px-2 py-0.5 rounded font-bold font-mono ${
                            inst.status === 'paid' 
                              ? 'bg-emerald-500/10 text-emerald-400' 
                              : inst.status === 'overdue' 
                                ? 'bg-red-500/10 text-red-400' 
                                : 'bg-yellow-500/10 text-yellow-500'
                          }`}>
                            {inst.status === 'paid' ? 'Pagado' : inst.status === 'overdue' ? 'Vencido' : 'Pendiente'}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            ) : (
              <div className="space-y-2">
                {allCommissions.length === 0 ? (
                  <p className="text-xs text-slate-500 text-center py-10">No hay comisiones de casino bruto registradas.</p>
                ) : (
                  allCommissions.map((comm, index) => (
                    <div key={index} className="bg-[#050B14] p-3 rounded-xl border border-[#1E3A5F]/15 flex justify-between items-center text-xs">
                      <div>
                        <p className="font-bold text-white">{comm.projectName}</p>
                        <p className="text-[10px] text-slate-500">Periodo: {comm.period}</p>
                        <p className="text-[10px] text-slate-400">Bruto Reportado: <span className="font-mono font-bold">${comm.grossReported} USD</span></p>
                      </div>
                      <div className="text-right">
                        <p className="font-mono text-emerald-400 font-bold text-sm">+${comm.calculatedCommission} USD</p>
                        <span className={`text-[10px] font-bold ${comm.status === 'paid' ? 'text-emerald-400 bg-emerald-400/10 px-1.5 py-0.2 rounded' : 'text-yellow-500 bg-yellow-500/10 px-1.5 py-0.2 rounded'}`}>{comm.status === 'paid' ? 'Cobrado' : 'Pendiente'}</span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>

        </div>

      </div>
    </div>
  );
}
