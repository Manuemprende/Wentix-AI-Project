import React, { useState, useEffect, useRef } from "react";
import { 
  Laptop, Smartphone, Sparkles, FolderKanban, Users, CreditCard, 
  History, Inbox, Settings, Plus, CheckSquare, Volume2, Mic, Square, Send, RefreshCw,
  LayoutDashboard, FileText
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

// Import modular views
import Sidebar from "./components/Sidebar";
import DashboardView from "./components/DashboardView";
import ProjectsView from "./components/ProjectsView";
import ClientsView from "./components/ClientsView";
import UpdatesView from "./components/UpdatesView";
import TasksView from "./components/TasksView";
import PaymentsView from "./components/PaymentsView";
import DocumentsView from "./components/DocumentsView";
import ReportsView from "./components/ReportsView";
import IAInboxView from "./components/IAInboxView";
import AuditView from "./components/AuditView";
import SettingsView from "./components/SettingsView";
import AIAgentsView from "./components/AIAgentsView";

// Types
import { Client, Project, ProjectUpdate, Task, Payment, IAInboxItem, ClientReport, AuditLog } from "./types";

export default function App() {
  // Navigation states
  const [activeTab, setActiveTab] = useState<string>("dashboard");
  const [viewMode, setViewMode] = useState<'web' | 'apk'>('web'); // Default to full web view for comfort, with easy toggle
  
  // App state
  const [clients, setClients] = useState<Client[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [updates, setUpdates] = useState<ProjectUpdate[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [inboxItems, setInboxItems] = useState<IAInboxItem[]>([]);
  const [reports, setReports] = useState<ClientReport[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [selectedProjectId, setSelectedProjectId] = useState<string>("");

  // Loading & Action states
  const [loading, setLoading] = useState<boolean>(true);
  const [textMessageInput, setTextMessageInput] = useState<string>("");
  const [processingText, setProcessingText] = useState<boolean>(false);
  const [generatingReport, setGeneratingReport] = useState<boolean>(false);

  // Audio recording states
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [recordingDuration, setRecordingDuration] = useState<number>(0);
  const [audioStream, setAudioStream] = useState<MediaStream | null>(null);
  const [audioBase64, setAudioBase64] = useState<string | null>(null);
  const [isUploadingAudio, setIsUploadingAudio] = useState<boolean>(false);

  // Modals / Creators
  const [showNewProjectModal, setShowNewProjectModal] = useState<boolean>(false);
  const [showNewClientModal, setShowNewClientModal] = useState<boolean>(false);
  const [showNewTaskModal, setShowNewTaskModal] = useState<boolean>(false);
  const [showCommissionModal, setShowCommissionModal] = useState<boolean>(false);
  const [showNewUpdateModal, setShowNewUpdateModal] = useState<boolean>(false);
  const [showNewDocumentModal, setShowNewDocumentModal] = useState<boolean>(false);
  const [focusedReport, setFocusedReport] = useState<ClientReport | null>(null);

  const [newUpdateForm, setNewUpdateForm] = useState({
    projectId: "",
    text: "",
    type: "avance"
  });

  const [newDocumentForm, setNewDocumentForm] = useState({
    projectId: "",
    title: "",
    category: "Manual PDF"
  });

  // Form states
  const [newProjectForm, setNewProjectForm] = useState({
    name: "",
    clientId: "",
    type: "Casino online / redes",
    status: "En desarrollo",
    priority: "Alta",
    description: "",
    goal: "",
    startDate: new Date().toISOString().split('T')[0],
    deliveryDate: new Date(Date.now() + 2592000000).toISOString().split('T')[0],
    billingModel: "Porcentaje",
    totalValue: 5000,
    percentageValue: 15,
    setupValue: 1000
  });

  const [newClientForm, setNewClientForm] = useState({
    name: "",
    company: "",
    whatsapp: "",
    email: "",
    country: "",
    notes: "",
    preferredContact: "WhatsApp",
    idealTime: "12:00"
  });

  const [newTaskForm, setNewTaskForm] = useState({
    projectId: "",
    title: "",
    description: "",
    responsible: "Operador Wentix",
    priority: "Media",
    deadline: new Date(Date.now() + 432000000).toISOString().split('T')[0],
  });

  const [newCommissionForm, setNewCommissionForm] = useState({
    paymentId: "",
    period: "Semana Actual",
    grossReported: 10000,
    calculatedCommission: 1500,
    status: "pending"
  });

  // Media references
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const durationIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const visualizerCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const animationFrameRef = useRef<number | null>(null);

  // Fetch all database tables on mount
  const fetchData = async () => {
    try {
      const [clientsRes, projectsRes, updatesRes, tasksRes, paymentsRes, inboxRes, reportsRes, auditRes] = await Promise.all([
        fetch("/api/clients").then(r => r.json()),
        fetch("/api/projects").then(r => r.json()),
        fetch("/api/updates").then(r => r.json()),
        fetch("/api/tasks").then(r => r.json()),
        fetch("/api/payments").then(r => r.json()),
        fetch("/api/inbox").then(r => r.json()),
        fetch("/api/reports").then(r => r.json()),
        fetch("/api/audit-logs").then(r => r.json()),
      ]);

      setClients(clientsRes);
      setProjects(projectsRes);
      setUpdates(updatesRes);
      setTasks(tasksRes);
      setPayments(paymentsRes);
      setInboxItems(inboxRes);
      setReports(reportsRes);
      setAuditLogs(auditRes);

      if (projectsRes.length > 0 && !selectedProjectId) {
        setSelectedProjectId(projectsRes[0].id);
      }
    } catch (err) {
      console.error("Error loading server data:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Audio Recording System
  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      setAudioStream(stream);
      setIsRecording(true);
      setRecordingDuration(0);
      audioChunksRef.current = [];

      // Setup standard MediaRecorder
      const options = { mimeType: 'audio/webm' };
      const recorder = new MediaRecorder(stream, options);
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) {
          audioChunksRef.current.push(e.data);
        }
      };

      recorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        const reader = new FileReader();
        reader.readAsDataURL(audioBlob);
        reader.onloadend = async () => {
          const base64data = (reader.result as string).split(',')[1];
          setAudioBase64(base64data);
          // Auto submit direct voice audio to local AI parser
          await uploadVoiceAudio(base64data);
        };
      };

      recorder.start();

      // Start duration timer
      durationIntervalRef.current = setInterval(() => {
        setRecordingDuration(prev => prev + 1);
      }, 1000);

      // Start canvas visualizer
      setTimeout(() => {
        if (visualizerCanvasRef.current && stream) {
          startCanvasVisualizer(stream);
        }
      }, 100);

    } catch (err) {
      console.error("Direct audio capture failed:", err);
      alert("No se pudo iniciar el grabador de voz. Asegúrate de otorgar permisos de micrófono.");
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      
      // Stop stream tracks
      if (audioStream) {
        audioStream.getTracks().forEach(track => track.stop());
      }

      // Clear timer & canvas visualizer
      if (durationIntervalRef.current) clearInterval(durationIntervalRef.current);
      if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
    }
  };

  const startCanvasVisualizer = (stream: MediaStream) => {
    try {
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      const source = audioContext.createMediaStreamSource(stream);
      const analyser = audioContext.createAnalyser();
      analyser.fftSize = 256;
      source.connect(analyser);

      const bufferLength = analyser.frequencyBinCount;
      const dataArray = new Uint8Array(bufferLength);

      const canvas = visualizerCanvasRef.current;
      if (!canvas) return;
      const canvasCtx = canvas.getContext("2d");
      if (!canvasCtx) return;

      const draw = () => {
        if (!isRecording) return;
        animationFrameRef.current = requestAnimationFrame(draw);
        analyser.getByteFrequencyData(dataArray);

        canvasCtx.fillStyle = "#0d1624";
        canvasCtx.fillRect(0, 0, canvas.width, canvas.height);

        const barWidth = (canvas.width / bufferLength) * 2.5;
        let barHeight;
        let x = 0;

        for (let i = 0; i < bufferLength; i++) {
          barHeight = dataArray[i] / 2;
          canvasCtx.fillStyle = `rgb(0, ${Math.min(255, barHeight + 100)}, 255)`;
          canvasCtx.fillRect(x, canvas.height - barHeight, barWidth - 2, barHeight);
          x += barWidth;
        }
      };

      draw();
    } catch (e) {
      console.warn("Could not start visualizer visual waves:", e);
    }
  };

  const uploadVoiceAudio = async (base64: string) => {
    setIsUploadingAudio(true);
    try {
      const response = await fetch("/api/inbox/process-audio", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ audio: base64, mimeType: "audio/webm" })
      });

      if (!response.ok) throw new Error("Audio upload failed");
      
      await fetchData();
      setActiveTab("inbox");
    } catch (err) {
      console.error(err);
      alert("Error al procesar el audio directo con el motor de Inteligencia Artificial.");
    } finally {
      setIsUploadingAudio(false);
      setAudioBase64(null);
    }
  };

  // Submit manual text or updates
  const submitTextUpdate = async () => {
    if (!textMessageInput.trim()) return;
    setProcessingText(true);
    try {
      const response = await fetch("/api/inbox/process-text", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: textMessageInput, sourceChannel: "Manual" })
      });
      if (!response.ok) throw new Error("Failed to process text");
      setTextMessageInput("");
      await fetchData();
      setActiveTab("inbox");
    } catch (err) {
      console.error(err);
    } finally {
      setProcessingText(false);
    }
  };

  // Confirm/Apply an item from the AI Inbox
  const confirmInboxItem = async (itemId: string, editedPayload?: any) => {
    try {
      const item = inboxItems.find(i => i.id === itemId);
      if (!item) return;

      const payload = editedPayload ? {
        updateType: editedPayload.type,
        summary: editedPayload.summary,
        projectId: editedPayload.projectId
      } : {
        updateType: item.aiPayload?.updateType || "avance",
        summary: item.aiPayload?.summary || item.transcribedText || item.rawContent,
        projectId: item.classifiedProjectId
      };

      const response = await fetch(`/api/inbox/confirm/${itemId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      if (!response.ok) throw new Error("Failed to confirm inbox item");
      await fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  const deleteInboxItem = async (id: string) => {
    try {
      await fetch(`/api/inbox/${id}`, { method: "DELETE" });
      await fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  // Manual creations endpoints callbacks
  const handleAddManualUpdate = async (projId: string, text: string, type: string) => {
    try {
      const response = await fetch("/api/updates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          projectId: projId,
          rawText: text,
          aiSummary: text,
          updateType: type,
          sourceChannel: "Manual"
        })
      });
      if (!response.ok) throw new Error("Failed manual update");
      await fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddManualTask = async (projId: string, title: string, desc: string, responsible: string, priority: string) => {
    try {
      const response = await fetch("/api/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          projectId: projId,
          title,
          description: desc,
          responsible,
          priority,
          deadline: new Date(Date.now() + 432000000).toISOString().split('T')[0]
        })
      });
      if (!response.ok) throw new Error("Failed manual task");
      await fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddManualDocument = async (projId: string, title: string, fileType: string, base64: string) => {
    // Sube el documento simulado en forma de hito en la timeline
    await handleAddManualUpdate(projId, `Se cargó el documento '${title}' con categoría '${fileType}' para auditoría de cumplimiento.`, "nota");
  };

  const updateInstallmentStatus = async (paymentId: string, installmentId: string, nextStatus: string) => {
    try {
      const payment = payments.find(p => p.id === paymentId);
      if (!payment) return;
      
      const updatedInstallments = payment.installments.map(inst => {
        if (inst.number === Number(installmentId)) {
          return { ...inst, status: nextStatus, paymentDate: nextStatus === 'paid' ? new Date().toISOString().split('T')[0] : undefined };
        }
        return inst;
      });

      // Calculate new paid & pending amounts
      const paidAmount = updatedInstallments
        .filter(inst => inst.status === 'paid')
        .reduce((sum, inst) => sum + inst.amount, 0);
      const pendingAmount = payment.totalAmount - paidAmount;

      const response = await fetch(`/api/payments/${paymentId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          installments: updatedInstallments,
          paidAmount,
          pendingAmount
        })
      });

      if (!response.ok) throw new Error("Failed to update payment installments");
      await fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  // Trigger Gemini-powered automated reports
  const triggerGenerateReport = async (projId: string) => {
    setGeneratingReport(true);
    try {
      const response = await fetch("/api/reports/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ projectId: projId })
      });
      if (!response.ok) throw new Error("Failed to generate report");
      const generated = await response.json();
      setFocusedReport(generated);
      await fetchData();
      setActiveTab("reports");
    } catch (err) {
      console.error(err);
    } finally {
      setGeneratingReport(false);
    }
  };

  // Approve and send generated report
  const approveReport = async (reportId: string) => {
    try {
      const response = await fetch(`/api/reports/approve/${reportId}`, {
        method: "POST"
      });
      if (!response.ok) throw new Error("Failed to approve report");
      setFocusedReport(null);
      await fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  // Add Project
  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const response = await fetch("/api/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newProjectForm)
      });
      if (!response.ok) throw new Error("Failed to create project");
      setShowNewProjectModal(false);
      setNewProjectForm({
        name: "",
        clientId: clients[0]?.id || "",
        type: "Casino online / redes",
        status: "En desarrollo",
        priority: "Alta",
        description: "",
        goal: "",
        startDate: new Date().toISOString().split('T')[0],
        deliveryDate: new Date(Date.now() + 2592000000).toISOString().split('T')[0],
        billingModel: "Porcentaje",
        totalValue: 5000,
        percentageValue: 15,
        setupValue: 1000
      });
      await fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  // Add Client
  const handleCreateClient = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const response = await fetch("/api/clients", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newClientForm)
      });
      if (!response.ok) throw new Error("Failed to create client");
      setShowNewClientModal(false);
      setNewClientForm({
        name: "",
        company: "",
        whatsapp: "",
        email: "",
        country: "",
        notes: "",
        preferredContact: "WhatsApp",
        idealTime: "12:00"
      });
      await fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  // Add Task
  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const response = await fetch("/api/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newTaskForm)
      });
      if (!response.ok) throw new Error("Failed to create task");
      setShowNewTaskModal(false);
      setNewTaskForm({
        projectId: projects[0]?.id || "",
        title: "",
        description: "",
        responsible: "Operador Wentix",
        priority: "Media",
        deadline: new Date(Date.now() + 432000000).toISOString().split('T')[0],
      });
      await fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  // Add manual commission reporting
  const handleRegisterCommission = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const response = await fetch(`/api/payments/${newCommissionForm.paymentId}/commission`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newCommissionForm)
      });
      if (!response.ok) throw new Error("Failed to register commission");
      setShowCommissionModal(false);
      await fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  // Toggle task completion status
  const toggleTaskStatus = async (task: Task) => {
    const nextStatus = task.status === 'completed' ? 'pending' : 'completed';
    try {
      await fetch(`/api/tasks/${task.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus })
      });
      await fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  // Computations
  const activeProjects = projects.filter(p => !['Cerrado', 'Cancelado', 'Entregado'].includes(p.status));
  const totalFinancials = payments.reduce((acc, pay) => {
    acc.pending += pay.pendingAmount || 0;
    acc.paid += pay.paidAmount || 0;
    return acc;
  }, { pending: 0, paid: 0 });

  const dashboardStats = {
    activeProjects: activeProjects.length,
    pendingPayouts: totalFinancials.pending,
    completedPayouts: totalFinancials.paid,
    pendingTasks: tasks.filter(t => t.status !== 'completed').length,
    voiceNotesInInbox: inboxItems.length,
    activeClients: clients.length
  };

  // Render tab contents cleanly
  const renderTabContent = () => {
    switch (activeTab) {
      case "dashboard":
        return (
          <DashboardView 
            stats={dashboardStats} 
            recentLogs={auditLogs} 
            onQuickAudioNavigate={() => setActiveTab("inbox")}
            setActiveTab={setActiveTab}
            setSelectedProjectId={setSelectedProjectId}
            projects={projects}
          />
        );
      case "projects":
        return (
          <ProjectsView
            projects={projects}
            clients={clients}
            tasks={tasks}
            updates={updates}
            payments={payments}
            inboxItems={inboxItems}
            auditLogs={auditLogs}
            reports={reports}
            selectedProjectId={selectedProjectId}
            setSelectedProjectId={setSelectedProjectId}
            showNewProjectModal={showNewProjectModal}
            setShowNewProjectModal={setShowNewProjectModal}
            showNewTaskModal={showNewTaskModal}
            setShowNewTaskModal={setShowNewTaskModal}
            showCommissionModal={showCommissionModal}
            setShowCommissionModal={setShowCommissionModal}
            setNewCommissionForm={setNewCommissionForm}
            newCommissionForm={newCommissionForm}
            triggerGenerateReport={triggerGenerateReport}
            generatingReport={generatingReport}
            setFocusedReport={setFocusedReport}
            toggleTaskStatus={toggleTaskStatus}
            onAddManualUpdate={handleAddManualUpdate}
            onAddManualTask={handleAddManualTask}
            onAddManualDocument={handleAddManualDocument}
          />
        );
      case "clients":
        return <ClientsView clients={clients} projects={projects} showNewClientModal={showNewClientModal} setShowNewClientModal={setShowNewClientModal} />;
      case "updates":
        return <UpdatesView updates={updates} projects={projects} onAddManualUpdate={handleAddManualUpdate} />;
      case "tasks":
        return <TasksView tasks={tasks} projects={projects} toggleTaskStatus={toggleTaskStatus} onAddManualTask={handleAddManualTask} />;
      case "finance":
        return (
          <PaymentsView
            payments={payments}
            projects={projects}
            clients={clients}
            showCommissionModal={showCommissionModal}
            setShowCommissionModal={setShowCommissionModal}
            setNewCommissionForm={setNewCommissionForm}
            newCommissionForm={newCommissionForm}
            onUpdateInstallmentStatus={updateInstallmentStatus}
          />
        );
      case "documents":
        return <DocumentsView projects={projects} onAddManualDocument={handleAddManualDocument} />;
      case "reports":
        return (
          <ReportsView
            reports={reports}
            projects={projects}
            onApproveReport={approveReport}
            focusedReport={focusedReport}
            setFocusedReport={setFocusedReport}
            triggerGenerateReport={triggerGenerateReport}
            generatingReport={generatingReport}
          />
        );
      case "inbox":
        return (
          <IAInboxView
            inboxItems={inboxItems}
            projects={projects}
            onConfirmInboxItem={confirmInboxItem}
            onDeleteInboxItem={deleteInboxItem}
            isRecording={isRecording}
            recordingDuration={recordingDuration}
            startRecording={startRecording}
            stopRecording={stopRecording}
            isUploadingAudio={isUploadingAudio}
            visualizerCanvasRef={visualizerCanvasRef}
            textMessageInput={textMessageInput}
            setTextMessageInput={setTextMessageInput}
            submitTextUpdate={submitTextUpdate}
            processingText={processingText}
            fetchData={fetchData}
          />
        );
      case "audit":
        return <AuditView auditLogs={auditLogs} projects={projects} />;
      case "agents":
        return <AIAgentsView />;
      case "settings":
        return <SettingsView />;
      default:
        return (
          <DashboardView 
            stats={dashboardStats} 
            recentLogs={auditLogs} 
            onQuickAudioNavigate={() => setActiveTab("inbox")}
            setActiveTab={setActiveTab}
            setSelectedProjectId={setSelectedProjectId}
            projects={projects}
          />
        );
    }
  };

  // Render clean mobile-first contents for APK Simulator
  const renderApkTabContent = () => {
    switch (activeTab) {
      case "dashboard":
        return (
          <div className="space-y-5 text-left">
            {/* Header section inside APK */}
            <div className="flex items-center justify-between bg-[#0D1624] p-3 rounded-2xl border border-[#1E3A5F]/40 shadow-md">
              <div className="flex items-center gap-2.5">
                <div className="h-9 w-9 rounded-lg bg-gradient-to-br from-[#00F2FF] to-[#2563EB] flex items-center justify-center shadow-[0_0_10px_rgba(0,242,255,0.2)]">
                  <Sparkles className="h-4.5 w-4.5 text-black" />
                </div>
                <div>
                  <h2 className="text-xs font-bold text-[#F8FAFC]">Wentix Project Hub</h2>
                  <p className="text-[9px] text-[#00F2FF] flex items-center gap-1 font-mono">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    Wentix ADMIN
                  </p>
                </div>
              </div>
              <div className="h-8 w-8 rounded-full border border-[#00F2FF]/30 bg-[#1E3A5F]/20 flex items-center justify-center text-[10px] font-bold text-[#00F2FF]">
                WX
              </div>
            </div>

            {/* BOTÓN GRANDE: "Grabar actualización" */}
            <div className="bg-gradient-to-br from-[#00F2FF]/10 to-[#2563EB]/5 border border-[#00F2FF]/30 rounded-2xl p-4 text-center shadow-lg relative overflow-hidden">
              <div className="absolute top-0 right-0 w-24 h-24 bg-[#00F2FF]/5 rounded-full blur-xl pointer-events-none" />
              <p className="text-xs text-[#94A3B8] mb-2 font-semibold">¿Qué pasó en el proyecto hoy?</p>
              
              {isRecording ? (
                <div className="space-y-3">
                  <div className="flex items-center justify-center gap-2 text-rose-400 font-mono text-sm font-bold bg-[#050B14] py-2 px-4 rounded-xl inline-block mx-auto border border-rose-500/30">
                    <span className="h-2.5 w-2.5 rounded-full bg-rose-500 animate-pulse" />
                    <span>Grabando: {recordingDuration}s</span>
                  </div>
                  <div className="h-8 bg-[#050B14] rounded-lg overflow-hidden border border-[#1E3A5F]/40 flex items-center px-2">
                    <canvas ref={visualizerCanvasRef} width={250} height={20} className="w-full h-full opacity-80" />
                  </div>
                  <button
                    type="button"
                    onClick={stopRecording}
                    className="w-full py-3 bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-2 shadow-[0_0_15px_rgba(239,68,68,0.3)] transition-all active:scale-[0.98] cursor-pointer"
                  >
                    <Square className="h-4 w-4" />
                    <span>Detener y Procesar Transcripción</span>
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={startRecording}
                  disabled={isUploadingAudio}
                  className="w-full py-3.5 bg-gradient-to-r from-[#00F2FF] to-[#2563EB] hover:from-[#33f5ff] hover:to-[#3b82f6] text-black font-extrabold rounded-xl text-sm flex items-center justify-center gap-2.5 shadow-[0_0_20px_rgba(0,242,255,0.35)] transition-all active:scale-[0.98] disabled:opacity-50 cursor-pointer"
                >
                  <Mic className="h-4.5 w-4.5 text-black animate-bounce" />
                  <span>{isUploadingAudio ? "Procesando Audio..." : "Grabar actualización"}</span>
                </button>
              )}
            </div>

            {/* CARDS RÁPIDAS: 2x2 Grid */}
            <div>
              <h3 className="text-[10px] uppercase tracking-wider font-extrabold text-[#94A3B8] mb-2 px-1">Indicadores Clave</h3>
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-[#050B14] border border-[#1E3A5F]/40 rounded-xl p-3 space-y-1">
                  <div className="flex items-center gap-1.5 text-[#94A3B8]">
                    <FolderKanban className="h-3.5 w-3.5 text-[#00F2FF]" />
                    <span className="text-[9px] font-bold">Proyectos Activos</span>
                  </div>
                  <p className="text-xl font-bold text-white tracking-tight">{projects.length || 3}</p>
                </div>

                <div className="bg-[#050B14] border border-[#1E3A5F]/40 rounded-xl p-3 space-y-1">
                  <div className="flex items-center gap-1.5 text-[#94A3B8]">
                    <CreditCard className="h-3.5 w-3.5 text-[#2563EB]" />
                    <span className="text-[9px] font-bold">Caja por Cobrar</span>
                  </div>
                  <p className="text-xl font-bold text-emerald-400 tracking-tight">$1.150.000</p>
                </div>

                <div className="bg-[#050B14] border border-[#1E3A5F]/40 rounded-xl p-3 space-y-1">
                  <div className="flex items-center gap-1.5 text-[#94A3B8]">
                    <CheckSquare className="h-3.5 w-3.5 text-amber-400" />
                    <span className="text-[9px] font-bold">Tareas Pendientes</span>
                  </div>
                  <p className="text-xl font-bold text-white tracking-tight">
                    {tasks.filter(t => t.status !== 'completed').length || 2}
                  </p>
                </div>

                <div className="bg-[#050B14] border border-[#1E3A5F]/40 rounded-xl p-3 space-y-1 relative cursor-pointer hover:border-[#00F2FF]/30 transition-all" onClick={() => setActiveTab("inbox")}>
                  <div className="flex items-center gap-1.5 text-[#94A3B8]">
                    <Inbox className="h-3.5 w-3.5 text-[#00F2FF]" />
                    <span className="text-[9px] font-bold">IA Inbox</span>
                  </div>
                  <p className="text-xl font-bold text-white tracking-tight">{inboxItems.length || 2}</p>
                  {inboxItems.length > 0 && (
                    <span className="absolute top-2.5 right-2.5 h-2 w-2 rounded-full bg-[#FF4D4D] animate-pulse" />
                  )}
                </div>
              </div>
            </div>

            {/* ACCESO RÁPIDO: 2x2 Grid */}
            <div>
              <h3 className="text-[10px] uppercase tracking-wider font-extrabold text-[#94A3B8] mb-2 px-1">Acceso Rápido</h3>
              <div className="grid grid-cols-2 gap-2.5">
                <button 
                  type="button"
                  onClick={() => setShowNewUpdateModal(true)}
                  className="bg-[#1E3A5F]/20 hover:bg-[#1E3A5F]/30 border border-[#1E3A5F]/40 rounded-xl p-2.5 flex items-center gap-2 text-left transition-all active:scale-[0.98] cursor-pointer"
                >
                  <div className="p-1.5 bg-[#00F2FF]/10 text-[#00F2FF] rounded-lg">
                    <Plus className="h-3.5 w-3.5" />
                  </div>
                  <span className="text-[10px] font-bold text-white">Nuevo Avance</span>
                </button>
                <button 
                  type="button"
                  onClick={() => setShowCommissionModal(true)}
                  className="bg-[#1E3A5F]/20 hover:bg-[#1E3A5F]/30 border border-[#1E3A5F]/40 rounded-xl p-2.5 flex items-center gap-2 text-left transition-all active:scale-[0.98] cursor-pointer"
                >
                  <div className="p-1.5 bg-[#2563EB]/10 text-[#2563EB] rounded-lg">
                    <CreditCard className="h-3.5 w-3.5" />
                  </div>
                  <span className="text-[10px] font-bold text-white">Nuevo Pago</span>
                </button>
                <button 
                  type="button"
                  onClick={() => triggerGenerateReport(projects[0]?.id || "rocabet")}
                  className="bg-[#1E3A5F]/20 hover:bg-[#1E3A5F]/30 border border-[#1E3A5F]/40 rounded-xl p-2.5 flex items-center gap-2 text-left transition-all active:scale-[0.98] disabled:opacity-50 cursor-pointer"
                  disabled={generatingReport}
                >
                  <div className="p-1.5 bg-amber-500/10 text-amber-400 rounded-lg">
                    {generatingReport ? <RefreshCw className="h-3.5 w-3.5 animate-spin" /> : <FileText className="h-3.5 w-3.5" />}
                  </div>
                  <span className="text-[10px] font-bold text-white">{generatingReport ? "Generando..." : "Generar Reporte"}</span>
                </button>
                <button 
                  type="button"
                  onClick={() => setShowNewDocumentModal(true)}
                  className="bg-[#1E3A5F]/20 hover:bg-[#1E3A5F]/30 border border-[#1E3A5F]/40 rounded-xl p-2.5 flex items-center gap-2 text-left transition-all active:scale-[0.98] cursor-pointer"
                >
                  <div className="p-1.5 bg-purple-500/10 text-purple-400 rounded-lg">
                    <Plus className="h-3.5 w-3.5" />
                  </div>
                  <span className="text-[10px] font-bold text-white">Subir Doc</span>
                </button>
              </div>
            </div>

            {/* HISTÓRICO FINANCIERO RESUMIDO */}
            <div>
              <div className="flex justify-between items-center mb-2 px-1">
                <h3 className="text-[10px] uppercase tracking-wider font-extrabold text-[#94A3B8]">Caja & Pagos</h3>
                <span className="text-[9px] font-mono font-bold text-emerald-400 font-mono">Total: $1.900.000</span>
              </div>
              <div className="bg-[#050B14] border border-[#1E3A5F]/30 rounded-xl p-3.5 space-y-2.5">
                <div className="flex items-center justify-between border-b border-[#1E3A5F]/20 pb-2">
                  <div>
                    <p className="text-[10px] font-bold text-white">Roca Bet Casino</p>
                    <p className="text-[8px] text-[#94A3B8]">Comisión 20% • Cobrado</p>
                  </div>
                  <span className="text-xs font-mono font-bold text-emerald-400 font-mono">+$1.900.000</span>
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-[10px] font-bold text-white">Landing Admin Marca X</p>
                    <p className="text-[8px] text-[#94A3B8]">Pago Cuota 1 • Cobrado</p>
                  </div>
                  <span className="text-xs font-mono font-bold text-emerald-400 font-mono">+$150.000</span>
                </div>
              </div>
            </div>

            {/* PROYECTOS RECIENTES */}
            <div>
              <h3 className="text-[10px] uppercase tracking-wider font-extrabold text-[#94A3B8] mb-2 px-1">Proyectos Recientes</h3>
              <div className="space-y-2.5">
                {projects.map((p: any) => {
                  const progress = p.status === 'Entregado' ? 100 : p.status === 'En desarrollo' ? 45 : 75;
                  return (
                    <div key={p.id} className="bg-[#050B14] border border-[#1E3A5F]/30 rounded-xl p-3 space-y-2">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-[10px] font-bold text-white">{p.name}</p>
                          <p className="text-[8px] text-[#94A3B8]">{p.clientId || "Cliente"}</p>
                        </div>
                        <span className={`text-[8px] px-2 py-0.5 rounded font-bold border ${
                          p.status === 'En desarrollo' ? 'text-blue-400 bg-blue-500/10 border-blue-500/20' : 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20'
                        }`}>
                          {p.status || "Activo"}
                        </span>
                      </div>
                      <div className="space-y-1">
                        <div className="flex justify-between text-[8px] text-[#94A3B8]">
                          <span>Progreso</span>
                          <span className="font-mono">{progress}%</span>
                        </div>
                        <div className="w-full h-1 bg-[#1E3A5F]/40 rounded-full overflow-hidden">
                          <div className="h-full bg-gradient-to-r from-[#00F2FF] to-[#2563EB]" style={{ width: `${progress}%` }} />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* ACTIVIDAD RECIENTE */}
            <div>
              <h3 className="text-[10px] uppercase tracking-wider font-extrabold text-[#94A3B8] mb-2 px-1">Actividad Reciente</h3>
              <div className="bg-[#050B14] border border-[#1E3A5F]/30 rounded-xl p-3.5 space-y-3">
                {auditLogs.slice(0, 3).map((log: any) => (
                  <div key={log.id} className="flex gap-2.5 items-start">
                    <div className="h-2 w-2 rounded-full bg-[#00F2FF] mt-1 shadow-[0_0_5px_rgba(0,242,255,0.5)]" />
                    <div className="flex-1 space-y-0.5">
                      <p className="text-[9px] font-bold text-white leading-tight">{log.action}</p>
                      <div className="flex justify-between text-[8px] text-[#94A3B8]">
                        <span>Proyecto: {log.project || "Wentix Hub"}</span>
                        <span className="font-mono">{log.time}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );

      case "projects":
        return (
          <div className="space-y-4 text-left">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-white tracking-tight">Proyectos en Curso</h2>
              <button 
                type="button"
                onClick={() => setShowNewProjectModal(true)}
                className="bg-[#00F2FF]/10 text-[#00F2FF] border border-[#00F2FF]/30 hover:bg-[#00F2FF] hover:text-black transition-all px-2.5 py-1.5 rounded-lg text-[9px] font-bold flex items-center gap-1 active:scale-[0.98] cursor-pointer"
              >
                <Plus className="h-3 w-3" />
                <span>Nuevo</span>
              </button>
            </div>

            <div className="space-y-3">
              {projects.map((p: any) => {
                const projTasks = tasks.filter((t: any) => t.projectId === p.id);
                const pPendingTasks = projTasks.filter((t: any) => t.status !== 'completed');
                const pUpdates = updates.filter((u: any) => u.projectId === p.id);
                
                return (
                  <div key={p.id} className="bg-[#050B14] border border-[#1E3A5F]/30 rounded-xl p-4 space-y-3">
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="text-xs font-bold text-[#F8FAFC]">{p.name}</h3>
                        <p className="text-[9px] text-[#94A3B8]">Cliente: {p.clientId || "N/A"}</p>
                      </div>
                      <span className="text-[8px] px-2 py-0.5 rounded-full font-mono bg-[#1E3A5F]/40 text-[#00F2FF] border border-[#00F2FF]/20">
                        {p.billingModel || "Porcentaje"}
                      </span>
                    </div>

                    <p className="text-[10px] text-[#94A3B8] leading-normal italic">
                      "{p.goal || "Sin descripción"}"
                    </p>

                    <div className="pt-2 border-t border-[#1E3A5F]/20 grid grid-cols-2 gap-2 text-[8px]">
                      <div className="bg-[#0D1624] p-1.5 rounded border border-[#1E3A5F]/20">
                        <span className="text-[#94A3B8] block">Pendientes:</span>
                        <span className="font-bold text-white">{pPendingTasks.length} Tareas</span>
                      </div>
                      <div className="bg-[#0D1624] p-1.5 rounded border border-[#1E3A5F]/20">
                        <span className="text-[#94A3B8] block">Avances:</span>
                        <span className="font-bold text-[#00F2FF]">{pUpdates.length} Registrados</span>
                      </div>
                    </div>

                    {/* Pending tasks quick checklist */}
                    {projTasks.length > 0 && (
                      <div className="space-y-1.5 pt-1">
                        <p className="text-[8px] font-bold text-[#94A3B8] uppercase tracking-wider">Tareas Recientes</p>
                        <div className="space-y-1 max-h-[100px] overflow-y-auto">
                          {projTasks.slice(0, 3).map((t: any) => (
                            <div key={t.id} className="flex items-center justify-between bg-[#0D1624]/60 p-1.5 rounded border border-[#1E3A5F]/10">
                              <span className={`text-[9px] truncate max-w-[150px] ${t.status === 'completed' ? 'line-through text-[#94A3B8]' : 'text-white'}`}>
                                {t.title}
                              </span>
                              <button 
                                type="button"
                                onClick={() => toggleTaskStatus(t.id)}
                                className={`h-4 w-4 rounded border flex items-center justify-center cursor-pointer transition-all ${
                                  t.status === 'completed' ? 'bg-[#00F2FF]/20 border-[#00F2FF] text-[#00F2FF]' : 'border-[#1E3A5F]/40 text-transparent'
                                }`}
                              >
                                {t.status === 'completed' ? "✓" : ""}
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        );

      case "inbox":
        return (
          <div className="space-y-4 text-left">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-sm font-bold text-white">IA Inbox</h2>
                <p className="text-[9px] text-[#94A3B8]">Audios transcritos listos para procesar</p>
              </div>
              <span className="text-[9px] bg-[#00F2FF]/10 text-[#00F2FF] border border-[#00F2FF]/30 px-2 py-0.5 rounded-full font-mono font-bold">
                {inboxItems.length} Pendientes
              </span>
            </div>

            {inboxItems.length === 0 ? (
              <div className="bg-[#050B14] border border-[#1E3A5F]/20 rounded-2xl p-6 text-center space-y-2">
                <div className="h-10 w-10 bg-emerald-500/10 rounded-full flex items-center justify-center text-emerald-400 mx-auto border border-emerald-500/20">
                  ✓
                </div>
                <p className="text-xs font-bold text-white">¡Todo al día!</p>
                <p className="text-[10px] text-[#94A3B8] max-w-[200px] mx-auto">No hay audios pendientes de procesar en el servidor.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {inboxItems.map((item: any) => (
                  <div key={item.id} className="bg-[#050B14] border border-[#1E3A5F]/30 rounded-xl p-3.5 space-y-3 relative overflow-hidden">
                    {/* Glowing highlight indicator */}
                    <div className="absolute top-0 left-0 w-1 h-full bg-[#00F2FF]" />
                    
                    <div className="flex justify-between items-start pl-1.5">
                      <div>
                        <span className="text-[8px] uppercase font-mono font-bold tracking-wider text-amber-400 bg-amber-400/10 border border-amber-400/20 px-1.5 py-0.5 rounded">
                          {item.type === 'payment' ? 'PAGO DETECTADO' : item.type === 'task' ? 'TAREA DETECTADA' : 'AVANCE DETECTADO'}
                        </span>
                        <p className="text-[10px] text-[#94A3B8] font-mono mt-1">Audio del {item.timestamp}</p>
                      </div>
                      <span className="text-[8px] bg-[#1E3A5F]/50 px-2 py-0.5 rounded font-mono text-[#F8FAFC]">
                        Confianza {item.confidence}%
                      </span>
                    </div>

                    <div className="bg-[#0D1624] p-3 rounded-lg border border-[#1E3A5F]/20">
                      <p className="text-[11px] text-white italic leading-relaxed">
                        "{item.transcription}"
                      </p>
                    </div>

                    <div className="bg-[#0D1624] p-3 rounded-lg border border-[#1E3A5F]/20 space-y-1.5">
                      <p className="text-[9px] font-bold text-[#00F2FF] uppercase tracking-wider">Estructuración Sugerida por IA</p>
                      <div className="text-[9px] space-y-1 text-slate-300">
                        {item.type === 'payment' && (
                          <>
                            <p>💰 <span className="font-bold">Monto:</span> ${item.extractedData?.amount}</p>
                            <p>📁 <span className="font-bold">Proyecto:</span> {item.extractedData?.projectName}</p>
                            <p>💳 <span className="font-bold">Detalle:</span> {item.extractedData?.installmentNote}</p>
                          </>
                        )}
                        {item.type === 'task' && (
                          <>
                            <p>📌 <span className="font-bold">Tarea:</span> {item.extractedData?.taskTitle}</p>
                            <p>📁 <span className="font-bold">Proyecto:</span> {item.extractedData?.projectName}</p>
                            <p>⚠️ <span className="font-bold">Prioridad:</span> {item.extractedData?.priority}</p>
                          </>
                        )}
                        {item.type === 'update' && (
                          <>
                            <p>🚀 <span className="font-bold">Avance:</span> {item.extractedData?.updateDescription}</p>
                            <p>📁 <span className="font-bold">Proyecto:</span> {item.extractedData?.projectName}</p>
                            <p>📈 <span className="font-bold">Progreso:</span> {item.extractedData?.progressPct}%</p>
                          </>
                        )}
                      </div>
                    </div>

                    <div className="flex gap-2 pl-1.5 pt-1">
                      <button 
                        type="button"
                        onClick={() => confirmInboxItem(item.id)}
                        className="flex-1 py-1.5 bg-emerald-500 hover:bg-emerald-400 text-black font-bold rounded-lg text-[9px] flex items-center justify-center gap-1 active:scale-[0.98] cursor-pointer"
                      >
                        ✓ Confirmar y Procesar
                      </button>
                      <button 
                        type="button"
                        onClick={() => deleteInboxItem(item.id)}
                        className="py-1.5 px-3 bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/30 font-bold rounded-lg text-[9px] active:scale-[0.98] cursor-pointer"
                      >
                        Descartar
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        );

      case "reports":
        return (
          <div className="space-y-4 text-left">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-sm font-bold text-white">Reportes Ejecutivos</h2>
                <p className="text-[9px] text-[#94A3B8]">Informes ejecutivos semanales</p>
              </div>
              <button 
                type="button"
                onClick={() => triggerGenerateReport(projects[0]?.id || "rocabet")}
                disabled={generatingReport}
                className="bg-amber-500/10 text-amber-400 border border-amber-500/30 hover:bg-amber-500 hover:text-black transition-all px-2.5 py-1.5 rounded-lg text-[9px] font-bold flex items-center gap-1 active:scale-[0.98] cursor-pointer"
              >
                {generatingReport ? <RefreshCw className="h-3 w-3 animate-spin" /> : <Plus className="h-3 w-3" />}
                <span>Generar</span>
              </button>
            </div>

            <div className="space-y-3">
              {reports.map((r: any) => (
                <div key={r.id} className="bg-[#050B14] border border-[#1E3A5F]/30 rounded-xl p-3.5 space-y-2.5">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="text-xs font-bold text-white">Reporte de {r.projectName}</h3>
                      <p className="text-[9px] text-[#94A3B8]">Generado el {r.date}</p>
                    </div>
                    <span className={`text-[8px] font-bold px-1.5 py-0.5 rounded ${
                      r.status === 'Aprobado' ? 'text-emerald-400 bg-emerald-500/10 border border-emerald-500/20' : 'text-amber-400 bg-amber-500/10 border border-amber-500/20'
                    }`}>
                      {r.status}
                    </span>
                  </div>

                  <div className="bg-[#0D1624] p-2 rounded text-[10px] text-slate-300 italic border border-[#1E3A5F]/15 leading-relaxed">
                    "{r.content.substring(0, 120)}..."
                  </div>

                  <div className="flex gap-2">
                    <button 
                      type="button"
                      onClick={() => setFocusedReport(r)}
                      className="flex-1 py-1 bg-[#1E3A5F]/30 hover:bg-[#1E3A5F]/50 text-[#00F2FF] border border-[#1E3A5F]/50 rounded-md text-[9px] font-bold active:scale-[0.98] cursor-pointer"
                    >
                      Ver Reporte Completo
                    </button>
                    {r.status === 'Pendiente' && (
                      <button 
                        type="button"
                        onClick={() => approveReport(r.id)}
                        className="py-1 px-3 bg-emerald-500 hover:bg-emerald-400 text-black rounded-md text-[9px] font-bold active:scale-[0.98] cursor-pointer"
                      >
                        ✓ Aprobar
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        );

      case "settings":
        return (
          <div className="space-y-4 text-left">
            <h2 className="text-sm font-bold text-white">Configuración del Sistema</h2>

            <div className="bg-[#050B14] border border-[#1E3A5F]/30 rounded-xl p-4 space-y-4">
              <div>
                <p className="text-xs font-bold text-white mb-1">Estado de la Base de Datos</p>
                <div className="bg-[#0D1624] p-3 rounded-lg border border-[#1E3A5F]/20 flex justify-between items-center text-[10px]">
                  <div className="flex items-center gap-1.5 text-[#94A3B8]">
                    <span className="h-2 w-2 rounded-full bg-emerald-500" />
                    <span>Servidor Firebase: ACTIVO</span>
                  </div>
                  <button 
                    type="button"
                    onClick={() => {
                      if (confirm("¿Estás seguro de que deseas reestablecer los valores demo?")) {
                        localStorage.clear();
                        window.location.reload();
                      }
                    }}
                    className="text-red-400 hover:text-red-300 font-bold underline font-mono text-[9px] cursor-pointer"
                  >
                    Resetear Demo
                  </button>
                </div>
              </div>

              <div>
                <p className="text-xs font-bold text-white mb-1">Motor de IA Transcriptor</p>
                <div className="bg-[#0D1624] p-3 rounded-lg border border-[#1E3A5F]/20 text-[10px] space-y-1">
                  <p className="font-bold text-[#00F2FF]">Gemini 3.5 Flash</p>
                  <p className="text-[#94A3B8] leading-relaxed">Configurado en segundo plano para estructuración automática de audios y reportes directivos.</p>
                </div>
              </div>

              <div className="pt-2 border-t border-[#1E3A5F]/20 text-center text-[9px] text-[#94A3B8]">
                <p className="font-mono">Wentix Mobile OS • v1.1-APK Build</p>
                <p>© Wentix {new Date().getFullYear()}</p>
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-[#050B14] text-[#F8FAFC] font-sans antialiased overflow-x-hidden relative selection:bg-[#00F2FF] selection:text-black">
      {/* Glow backgrounds */}
      <div className="absolute top-[-10%] left-[-20%] w-[600px] h-[600px] rounded-full bg-cyan-900/10 blur-[150px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-20%] w-[600px] h-[600px] rounded-full bg-[#1e3a5f]/15 blur-[150px] pointer-events-none" />

      {/* Main Header */}
      <header className="border-b border-[#1E3A5F]/40 bg-[#0D1624]/80 backdrop-blur-md sticky top-0 z-50 px-6 py-3.5">
        <div className="max-w-[1700px] mx-auto flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-[#00F2FF] to-[#2563EB] flex items-center justify-center shadow-[0_0_15px_rgba(0,242,255,0.3)]">
              <Sparkles className="h-5 w-5 text-black" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-bold tracking-tight text-[#F8FAFC]">Wentix Project Hub</h1>
                <span className="text-xs bg-[#00F2FF]/10 text-[#00F2FF] border border-[#00F2FF]/20 px-2 py-0.5 rounded-full font-mono">v1.1-APK</span>
              </div>
              <p className="text-xs text-[#94A3B8]">Sistema Operativo de Gestión & IA para Proyectos</p>
            </div>
          </div>

          {/* Mode Selector */}
          <div className="flex items-center gap-2 bg-[#050B14] p-1 rounded-lg border border-[#1E3A5F]/30 self-start md:self-auto">
            <button
              onClick={() => setViewMode('web')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-all ${
                viewMode === 'web' 
                  ? 'bg-[#1E3A5F]/50 text-[#00F2FF] shadow-inner' 
                  : 'text-[#94A3B8] hover:text-[#F8FAFC]'
              }`}
            >
              <Laptop className="h-3.5 w-3.5" />
              <span>Vista Web Completa</span>
            </button>
            <button
              onClick={() => setViewMode('apk')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-all ${
                viewMode === 'apk' 
                  ? 'bg-gradient-to-r from-[#00F2FF]/20 to-[#2563EB]/20 text-[#00F2FF] border border-[#00F2FF]/30 shadow-[0_0_10px_rgba(0,242,255,0.15)]' 
                  : 'text-[#94A3B8] hover:text-[#F8FAFC]'
              }`}
            >
              <Smartphone className="h-3.5 w-3.5" />
              <span>Simulador APK Móvil</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-[1700px] mx-auto px-6 py-6">
        
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 space-y-3">
            <RefreshCw className="h-8 w-8 text-[#00F2FF] animate-spin" />
            <p className="text-xs text-[#94A3B8] font-mono">Cargando base de datos segura...</p>
          </div>
        ) : viewMode === 'web' ? (
          /* STANDARD FULL WEB VIEW */
          <div className="flex flex-col lg:flex-row gap-6 items-start">
            {/* Sidebar Navigation */}
            <div className="w-full lg:w-64 shrink-0">
              <Sidebar 
                activeTab={activeTab} 
                setActiveTab={setActiveTab} 
                viewMode={viewMode} 
                setViewMode={setViewMode}
                projectsCount={projects.length}
                inboxCount={inboxItems.length}
                tasksCount={tasks.filter(t => t.status !== 'completed').length}
              />
            </div>

            {/* Content Area */}
            <div className="flex-1 min-w-0 w-full">
              {renderTabContent()}
            </div>
          </div>
        ) : (
          /* SIMULATED MOBILE APK VIEWPORT CONTAINER */
          <div className="max-w-md mx-auto bg-[#0D1624] border-4 border-[#1E3A5F] rounded-[40px] shadow-[0_0_50px_rgba(0,242,255,0.15)] overflow-hidden flex flex-col min-h-[780px] relative">
            
            {/* Mobile Device Status Bar */}
            <div className="bg-[#050B14] px-6 py-2.5 flex justify-between items-center text-[10px] font-mono text-[#94A3B8]/80 border-b border-[#1E3A5F]/30">
              <div className="flex items-center gap-1.5">
                <span className="font-bold text-[#00F2FF]">WENTIX OS</span>
              </div>
              <div className="w-16 h-4 bg-[#050B14] border border-[#1E3A5F]/40 rounded-full flex items-center justify-center text-[8px] text-[#00F2FF] font-bold">
                ● DIRECT-LINK
              </div>
              <div className="flex items-center gap-1.5">
                <span>100% SECURE</span>
              </div>
            </div>

            {/* Quick Micro App Tab Bar inside APK Header */}
            <div className="bg-[#0D1624] px-4 py-2 border-b border-[#1E3A5F]/20 flex justify-around text-[10px] font-bold">
              <button 
                onClick={() => setActiveTab("dashboard")}
                className={`py-1.5 px-2.5 rounded-lg flex items-center gap-1 transition-all ${activeTab === 'dashboard' ? 'bg-[#00F2FF]/10 text-[#00F2FF]' : 'text-[#94A3B8]'}`}
              >
                <FolderKanban className="h-3.5 w-3.5" />
                <span>Dashboard</span>
              </button>
              <button 
                onClick={() => setActiveTab("projects")}
                className={`py-1.5 px-2.5 rounded-lg flex items-center gap-1 transition-all ${activeTab === 'projects' ? 'bg-[#00F2FF]/10 text-[#00F2FF]' : 'text-[#94A3B8]'}`}
              >
                <CheckSquare className="h-3.5 w-3.5" />
                <span>Proyectos</span>
              </button>
              <button 
                onClick={() => setActiveTab("inbox")}
                className={`py-1.5 px-2.5 rounded-lg flex items-center gap-1 transition-all relative ${activeTab === 'inbox' ? 'bg-[#00F2FF]/10 text-[#00F2FF]' : 'text-[#94A3B8]'}`}
              >
                <Inbox className="h-3.5 w-3.5" />
                <span>Inbox</span>
                {inboxItems.length > 0 && (
                  <span className="absolute -top-1 -right-1 h-3.5 w-3.5 bg-[#FF4D4D] text-white text-[8px] rounded-full flex items-center justify-center font-bold">
                    {inboxItems.length}
                  </span>
                )}
              </button>
            </div>

            {/* Body of Mobile APK App - Scrollable */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 max-h-[580px]">
              
              {/* Core APK Audio Button always pinned at top for user's explicit intent "audio directo todo desde la misma apk" */}
              <div className="bg-gradient-to-r from-[#1E3A5F]/30 to-[#00F2FF]/10 border border-[#00F2FF]/20 rounded-2xl p-3.5 space-y-3 shadow-md">
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-1.5">
                    <Volume2 className="h-4 w-4 text-[#00F2FF]" />
                    <span className="text-[10px] font-bold text-white uppercase tracking-wider">Grabadora APK Integrada</span>
                  </div>
                  <span className="text-[9px] bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded border border-emerald-500/20 font-bold">Mic listo</span>
                </div>

                <div className="flex items-center gap-3">
                  {isRecording ? (
                    <div className="flex-1 flex items-center gap-2 bg-[#050B14] p-2 rounded-xl border border-[#FF4D4D]/40">
                      <div className="h-2 w-2 rounded-full bg-[#FF4D4D] animate-ping" />
                      <span className="text-xs text-[#FF4D4D] font-mono">Rec: {recordingDuration}s</span>
                      <div className="flex-1 h-6 bg-[#0D1624] rounded overflow-hidden">
                        <canvas ref={visualizerCanvasRef} width={120} height={24} className="w-full h-full" />
                      </div>
                      <button 
                        onClick={stopRecording}
                        className="bg-[#FF4D4D] text-white p-2 rounded-lg transition-all"
                      >
                        <Square className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ) : (
                    <div className="flex-1 flex gap-2">
                      <button
                        onClick={startRecording}
                        disabled={isUploadingAudio}
                        className="flex-1 flex items-center justify-center gap-2 bg-[#00F2FF] hover:bg-[#00F2FF]/90 text-black py-2.5 px-4 rounded-xl font-bold text-xs transition-all shadow-[0_0_15px_rgba(0,242,255,0.2)] disabled:opacity-50"
                      >
                        <Mic className="h-4 w-4" />
                        <span>{isUploadingAudio ? "Procesando Voz..." : "Grabar Audio Directo"}</span>
                      </button>
                    </div>
                  )}
                </div>

                {/* Quick text support in APK */}
                <div className="flex gap-1.5">
                  <input
                    type="text"
                    placeholder="Escribe actualización rápida..."
                    value={textMessageInput}
                    onChange={(e) => setTextMessageInput(e.target.value)}
                    className="flex-1 bg-[#050B14] border border-[#1E3A5F]/40 rounded-xl px-3 py-1.5 text-xs text-[#F8FAFC] focus:outline-none"
                  />
                  <button
                    onClick={submitTextUpdate}
                    disabled={processingText}
                    className="bg-[#1E3A5F]/70 text-[#00F2FF] p-2 rounded-xl hover:bg-[#00F2FF] hover:text-black transition-all"
                  >
                    <Send className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {/* Render Selected Mobile Tab Content */}
              {renderApkTabContent()}

            </div>

            {/* Footer Android Navigation bar simulated */}
            <div className="bg-[#050B14] border-t border-[#1E3A5F]/20 px-6 py-4 flex justify-around items-center">
              <button 
                onClick={() => setActiveTab("dashboard")}
                className={`flex flex-col items-center gap-1 transition-all ${activeTab === 'dashboard' ? 'text-[#00F2FF]' : 'text-[#94A3B8]'}`}
              >
                <LayoutDashboard className="h-4 w-4" />
                <span className="text-[8px] font-bold">Dashboard</span>
              </button>
              <button 
                onClick={() => setActiveTab("projects")}
                className={`flex flex-col items-center gap-1 transition-all ${activeTab === 'projects' ? 'text-[#00F2FF]' : 'text-[#94A3B8]'}`}
              >
                <FolderKanban className="h-4 w-4" />
                <span className="text-[8px] font-bold">Proyectos</span>
              </button>
              <button 
                onClick={() => setActiveTab("inbox")}
                className={`flex flex-col items-center gap-1 transition-all relative ${activeTab === 'inbox' ? 'text-[#00F2FF]' : 'text-[#94A3B8]'}`}
              >
                <Inbox className="h-4 w-4" />
                <span className="text-[8px] font-bold">IA Inbox</span>
                {inboxItems.length > 0 && (
                  <span className="absolute top-0 right-1 h-1.5 w-1.5 bg-[#FF4D4D] rounded-full" />
                )}
              </button>
              <button 
                onClick={() => setActiveTab("reports")}
                className={`flex flex-col items-center gap-1 transition-all ${activeTab === 'reports' ? 'text-[#00F2FF]' : 'text-[#94A3B8]'}`}
              >
                <FileText className="h-4 w-4" />
                <span className="text-[8px] font-bold">Reportes</span>
              </button>
              <button 
                onClick={() => setActiveTab("settings")}
                className={`flex flex-col items-center gap-1 transition-all ${activeTab === 'settings' ? 'text-[#00F2FF]' : 'text-[#94A3B8]'}`}
              >
                <Settings className="h-4 w-4" />
                <span className="text-[8px] font-bold">Config</span>
              </button>
            </div>

          </div>
        )}

      </main>

      {/* Bottom informational bar */}
      <footer className="mt-16 border-t border-[#1E3A5F]/20 bg-[#050B14] py-12 px-6">
        <div className="max-w-[1700px] mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-[#00F2FF] to-[#2563EB] flex items-center justify-center shadow-[0_0_10px_rgba(0,242,255,0.2)]">
              <Sparkles className="h-4.5 w-4.5 text-black" />
            </div>
            <div>
              <p className="text-xs font-bold text-white tracking-wider uppercase font-sans">Wentix <span className="text-[#00F2FF]">Project Hub</span></p>
              <p className="text-[10px] text-[#94A3B8]">Sistema Operativo de Gestión & IA para Proyectos</p>
            </div>
          </div>
          
          <div className="flex flex-wrap items-center justify-center gap-6 text-[11px] text-[#94A3B8] font-medium">
            <button onClick={() => setActiveTab("dashboard")} className="hover:text-white transition-colors cursor-pointer">Dashboard</button>
            <button onClick={() => setActiveTab("projects")} className="hover:text-white transition-colors cursor-pointer">Proyectos</button>
            <button onClick={() => setActiveTab("agents")} className="hover:text-white transition-colors cursor-pointer">Agentes IA</button>
            <span className="text-[#1E3A5F]/60">|</span>
            <span className="flex items-center gap-1.5 text-emerald-400 bg-emerald-500/10 px-2.5 py-0.5 rounded-full border border-emerald-500/20 text-[9px] font-bold font-mono">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
              SISTEMA ACTIVO
            </span>
          </div>

          <div className="text-center md:text-right text-[10px] text-[#94A3B8]/60 space-y-1">
            <p className="font-mono">© {new Date().getFullYear()} Wentix. Todos los derechos reservados.</p>
            <p>Wentix OS v1.1-APK • Cloud Native Workspace</p>
          </div>
        </div>
      </footer>

      {/* ================= MODAL DIALOGS ================= */}

      {/* New Project Modal */}
      {showNewProjectModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="bg-[#0D1624] border border-[#1E3A5F]/60 rounded-2xl p-6 max-w-md w-full space-y-4">
            <h3 className="text-base font-bold text-white flex items-center gap-2 uppercase tracking-wider">
              <FolderKanban className="h-5 w-5 text-[#00F2FF]" />
              <span>Nuevo Proyecto</span>
            </h3>
            <form onSubmit={handleCreateProject} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-[#94A3B8] mb-1">Nombre del Proyecto</label>
                <input
                  type="text"
                  required
                  value={newProjectForm.name}
                  onChange={e => setNewProjectForm({...newProjectForm, name: e.target.value})}
                  className="w-full bg-[#050B14] border border-[#1E3A5F]/40 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#00F2FF]"
                  placeholder="Ej: Casino Roca Bet"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#94A3B8] mb-1">Asociar a Cliente</label>
                <select
                  required
                  value={newProjectForm.clientId}
                  onChange={e => setNewProjectForm({...newProjectForm, clientId: e.target.value})}
                  className="w-full bg-[#050B14] border border-[#1E3A5F]/40 rounded-xl px-3 py-2 text-xs text-white cursor-pointer"
                >
                  <option value="">Seleccione cliente...</option>
                  {clients.map(c => (
                    <option key={c.id} value={c.id}>{c.name} ({c.company})</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-semibold text-[#94A3B8] mb-1">Tipo de Proyecto</label>
                  <select
                    value={newProjectForm.type}
                    onChange={e => setNewProjectForm({...newProjectForm, type: e.target.value})}
                    className="w-full bg-[#050B14] border border-[#1E3A5F]/40 rounded-xl px-3 py-2 text-xs text-white"
                  >
                    <option value="Casino online / redes">Casino online / redes</option>
                    <option value="Marca Personal">Marca Personal</option>
                    <option value="Afiliación Estratégica">Afiliación Estratégica</option>
                    <option value="Desarrollo Web Custom">Desarrollo Web Custom</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#94A3B8] mb-1">Modelo de Cobro</label>
                  <select
                    value={newProjectForm.billingModel}
                    onChange={e => setNewProjectForm({...newProjectForm, billingModel: e.target.value})}
                    className="w-full bg-[#050B14] border border-[#1E3A5F]/40 rounded-xl px-3 py-2 text-xs text-white"
                  >
                    <option value="Porcentaje">Porcentaje de ganancias (15%)</option>
                    <option value="Cuotas">Por Cuotas</option>
                    <option value="Mensualidad">Suscripción Mensual</option>
                    <option value="Mixto">Híbrido / Mixto</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-[10px] font-semibold text-[#94A3B8] mb-1">Valor Total (USD)</label>
                  <input
                    type="number"
                    value={newProjectForm.totalValue}
                    onChange={e => setNewProjectForm({...newProjectForm, totalValue: Number(e.target.value)})}
                    className="w-full bg-[#050B14] border border-[#1E3A5F]/40 rounded-xl px-2.5 py-2 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-semibold text-[#94A3B8] mb-1">Setup Inicial (USD)</label>
                  <input
                    type="number"
                    value={newProjectForm.setupValue}
                    onChange={e => setNewProjectForm({...newProjectForm, setupValue: Number(e.target.value)})}
                    className="w-full bg-[#050B14] border border-[#1E3A5F]/40 rounded-xl px-2.5 py-2 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-semibold text-[#94A3B8] mb-1">Comisión % (Wentix)</label>
                  <input
                    type="number"
                    value={newProjectForm.percentageValue}
                    onChange={e => setNewProjectForm({...newProjectForm, percentageValue: Number(e.target.value)})}
                    className="w-full bg-[#050B14] border border-[#1E3A5F]/40 rounded-xl px-2.5 py-2 text-xs text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#94A3B8] mb-1">Objetivo del Proyecto</label>
                <input
                  type="text"
                  required
                  value={newProjectForm.goal}
                  onChange={e => setNewProjectForm({...newProjectForm, goal: e.target.value})}
                  className="w-full bg-[#050B14] border border-[#1E3A5F]/40 rounded-xl px-3 py-2 text-xs text-white"
                  placeholder="Ej: Lograr 10k jugadores activos en el mes"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowNewProjectModal(false)}
                  className="px-4 py-2 rounded-xl text-xs font-medium bg-transparent text-[#94A3B8] hover:bg-white/5 transition-all"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="bg-gradient-to-r from-[#00F2FF] to-[#2563EB] text-black px-5 py-2 rounded-xl text-xs font-bold transition-all"
                >
                  Crear Proyecto
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* New Client Modal */}
      {showNewClientModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="bg-[#0D1624] border border-[#1E3A5F]/60 rounded-2xl p-6 max-w-md w-full space-y-4">
            <h3 className="text-base font-bold text-white flex items-center gap-2 uppercase tracking-wider">
              <Users className="h-5 w-5 text-[#00F2FF]" />
              <span>Agregar Nuevo Cliente</span>
            </h3>
            <form onSubmit={handleCreateClient} className="space-y-3.5">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-semibold text-[#94A3B8] mb-1">Nombre Completo</label>
                  <input
                    type="text"
                    required
                    value={newClientForm.name}
                    onChange={e => setNewClientForm({...newClientForm, name: e.target.value})}
                    className="w-full bg-[#050B14] border border-[#1E3A5F]/40 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#00F2FF]"
                    placeholder="Manuel"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#94A3B8] mb-1">Empresa / Marca</label>
                  <input
                    type="text"
                    required
                    value={newClientForm.company}
                    onChange={e => setNewClientForm({...newClientForm, company: e.target.value})}
                    className="w-full bg-[#050B14] border border-[#1E3A5F]/40 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                    placeholder="Roca Bet Casino"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#94A3B8] mb-1">Número de WhatsApp</label>
                <input
                  type="text"
                  required
                  value={newClientForm.whatsapp}
                  onChange={e => setNewClientForm({...newClientForm, whatsapp: e.target.value})}
                  className="w-full bg-[#050B14] border border-[#1E3A5F]/40 rounded-xl px-3 py-2 text-xs text-white"
                  placeholder="+54 9 11..."
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#94A3B8] mb-1">Correo Electrónico</label>
                <input
                  type="email"
                  required
                  value={newClientForm.email}
                  onChange={e => setNewClientForm({...newClientForm, email: e.target.value})}
                  className="w-full bg-[#050B14] border border-[#1E3A5F]/40 rounded-xl px-3 py-2 text-xs text-white"
                  placeholder="ejemplo@correo.com"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-semibold text-[#94A3B8] mb-1">País</label>
                  <input
                    type="text"
                    value={newClientForm.country}
                    onChange={e => setNewClientForm({...newClientForm, country: e.target.value})}
                    className="w-full bg-[#050B14] border border-[#1E3A5F]/40 rounded-xl px-3 py-2 text-xs text-white"
                    placeholder="Argentina"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#94A3B8] mb-1">Canal Preferido</label>
                  <select
                    value={newClientForm.preferredContact}
                    onChange={e => setNewClientForm({...newClientForm, preferredContact: e.target.value})}
                    className="w-full bg-[#050B14] border border-[#1E3A5F]/40 rounded-xl px-3 py-2 text-xs text-white"
                  >
                    <option value="WhatsApp">WhatsApp</option>
                    <option value="Telegram">Telegram</option>
                    <option value="Email">Email</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#94A3B8] mb-1">Notas / Observaciones</label>
                <input
                  type="text"
                  value={newClientForm.notes}
                  onChange={e => setNewClientForm({...newClientForm, notes: e.target.value})}
                  className="w-full bg-[#050B14] border border-[#1E3A5F]/40 rounded-xl px-3 py-2 text-xs text-white"
                  placeholder="Detalles sobre su personalidad..."
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowNewClientModal(false)}
                  className="px-4 py-2 rounded-xl text-xs font-medium bg-transparent text-[#94A3B8] hover:bg-white/5 transition-all"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="bg-gradient-to-r from-[#00F2FF] to-[#2563EB] text-black px-5 py-2 rounded-xl text-xs font-bold transition-all"
                >
                  Registrar Cliente
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* New Task Modal */}
      {showNewTaskModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="bg-[#0D1624] border border-[#1E3A5F]/60 rounded-2xl p-6 max-w-md w-full space-y-4">
            <h3 className="text-base font-bold text-white flex items-center gap-2 uppercase tracking-wider">
              <CheckSquare className="h-5 w-5 text-[#00F2FF]" />
              <span>Programar Nueva Tarea</span>
            </h3>
            <form onSubmit={handleCreateTask} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-[#94A3B8] mb-1">Asociar a Proyecto</label>
                <select
                  required
                  value={newTaskForm.projectId}
                  onChange={e => setNewTaskForm({...newTaskForm, projectId: e.target.value})}
                  className="w-full bg-[#050B14] border border-[#1E3A5F]/40 rounded-xl px-3 py-2 text-xs text-white cursor-pointer"
                >
                  <option value="">Seleccione proyecto...</option>
                  {projects.map(p => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#94A3B8] mb-1">Título de Tarea</label>
                <input
                  type="text"
                  required
                  value={newTaskForm.title}
                  onChange={e => setNewTaskForm({...newTaskForm, title: e.target.value})}
                  className="w-full bg-[#050B14] border border-[#1E3A5F]/40 rounded-xl px-3 py-2 text-xs text-white"
                  placeholder="Ej: Corregir logo o validar tipografía"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-semibold text-[#94A3B8] mb-1">Responsable</label>
                  <input
                    type="text"
                    value={newTaskForm.responsible}
                    onChange={e => setNewTaskForm({...newTaskForm, responsible: e.target.value})}
                    className="w-full bg-[#050B14] border border-[#1E3A5F]/40 rounded-xl px-3 py-2 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#94A3B8] mb-1">Fecha Límite</label>
                  <input
                    type="date"
                    value={newTaskForm.deadline}
                    onChange={e => setNewTaskForm({...newTaskForm, deadline: e.target.value})}
                    className="w-full bg-[#050B14] border border-[#1E3A5F]/40 rounded-xl px-3 py-2 text-xs text-white"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowNewTaskModal(false)}
                  className="px-4 py-2 rounded-xl text-xs font-medium bg-transparent text-[#94A3B8] hover:bg-white/5 transition-all"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="bg-gradient-to-r from-[#00F2FF] to-[#2563EB] text-black px-5 py-2 rounded-xl text-xs font-bold transition-all"
                >
                  Asignar Tarea
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* New Commission / Casino Income reporting modal */}
      {showCommissionModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="bg-[#0D1624] border border-[#1E3A5F]/60 rounded-2xl p-6 max-w-md w-full space-y-4">
            <h3 className="text-base font-bold text-white flex items-center gap-2 uppercase tracking-wider">
              <Plus className="h-5 w-5 text-[#00F2FF]" />
              <span>Registrar Ingresos Casino</span>
            </h3>
            <p className="text-xs text-[#94A3B8]">
              Registra los ingresos brutos reportados por el casino afiliado para calcular de forma inmediata el 15% de comisión correspondiente a Wentix.
            </p>
            <form onSubmit={handleRegisterCommission} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-[#94A3B8] mb-1">Proyecto Relacionado</label>
                <select
                  required
                  value={newCommissionForm.paymentId}
                  onChange={e => {
                    const pay = payments.find(p => p.id === e.target.value);
                    const commPct = pay?.commissionPercent || 15;
                    setNewCommissionForm({
                      ...newCommissionForm,
                      paymentId: e.target.value,
                      calculatedCommission: Math.round(newCommissionForm.grossReported * (commPct / 100))
                    });
                  }}
                  className="w-full bg-[#050B14] border border-[#1E3A5F]/40 rounded-xl px-3 py-2 text-xs text-white cursor-pointer"
                >
                  <option value="">Seleccione contrato de pago...</option>
                  {payments.filter(p => p.billingModel === "Porcentaje").map(p => {
                    const proj = projects.find(proj => proj.id === p.projectId);
                    return (
                      <option key={p.id} value={p.id}>{proj ? proj.name : "Proyecto"}</option>
                    );
                  })}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#94A3B8] mb-1">Periodo de Reporte</label>
                <input
                  type="text"
                  required
                  value={newCommissionForm.period}
                  onChange={e => setNewCommissionForm({...newCommissionForm, period: e.target.value})}
                  className="w-full bg-[#050B14] border border-[#1E3A5F]/40 rounded-xl px-3 py-2 text-xs text-white"
                  placeholder="Ej: Semana 26 - Junio"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#94A3B8] mb-1">Bruto Reportado (USD)</label>
                  <input
                    type="number"
                    required
                    value={newCommissionForm.grossReported}
                    onChange={e => {
                      const pay = payments.find(p => p.id === newCommissionForm.paymentId);
                      const commPct = pay?.commissionPercent || 15;
                      setNewCommissionForm({
                        ...newCommissionForm,
                        grossReported: Number(e.target.value),
                        calculatedCommission: Math.round(Number(e.target.value) * (commPct / 100))
                      });
                    }}
                    className="w-full bg-[#050B14] border border-[#1E3A5F]/40 rounded-xl px-3 py-2 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#00F2FF] mb-1">Comisión de Wentix (15%)</label>
                  <div className="bg-[#050B14] border border-[#00F2FF]/30 rounded-xl px-3 py-2 text-xs font-bold text-[#00F2FF] font-mono">
                    ${newCommissionForm.calculatedCommission} USD
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCommissionModal(false)}
                  className="px-4 py-2 rounded-xl text-xs font-medium bg-transparent text-[#94A3B8] hover:bg-white/5 transition-all"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="bg-[#00F2FF] hover:bg-[#00F2FF]/90 text-black px-5 py-2 rounded-xl text-xs font-bold transition-all"
                >
                  Registrar & Calcular
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Quick Update Modal */}
      {showNewUpdateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="bg-[#0D1624] border border-[#1E3A5F]/60 rounded-2xl p-6 max-w-md w-full space-y-4">
            <h3 className="text-base font-bold text-white flex items-center gap-2 uppercase tracking-wider">
              <Plus className="h-5 w-5 text-[#00F2FF]" />
              <span>Registrar Nuevo Avance</span>
            </h3>
            <form onSubmit={async (e) => {
              e.preventDefault();
              const pId = newUpdateForm.projectId || (projects[0]?.id || "rocabet");
              await handleAddManualUpdate(pId, newUpdateForm.text, newUpdateForm.type);
              setShowNewUpdateModal(false);
              setNewUpdateForm({ projectId: "", text: "", type: "avance" });
            }} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-[#94A3B8] mb-1">Proyecto</label>
                <select
                  required
                  value={newUpdateForm.projectId}
                  onChange={e => setNewUpdateForm({...newUpdateForm, projectId: e.target.value})}
                  className="w-full bg-[#050B14] border border-[#1E3A5F]/40 rounded-xl px-3 py-2 text-xs text-white"
                >
                  <option value="">Selecciona un proyecto</option>
                  {projects.map((p: any) => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#94A3B8] mb-1">Tipo de Avance</label>
                <select
                  required
                  value={newUpdateForm.type}
                  onChange={e => setNewUpdateForm({...newUpdateForm, type: e.target.value})}
                  className="w-full bg-[#050B14] border border-[#1E3A5F]/40 rounded-xl px-3 py-2 text-xs text-white"
                >
                  <option value="avance">Avance de Proyecto</option>
                  <option value="nota">Nota de Auditoría</option>
                  <option value="pago">Hito de Pago</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#94A3B8] mb-1">Descripción del Avance</label>
                <textarea
                  required
                  rows={3}
                  value={newUpdateForm.text}
                  onChange={e => setNewUpdateForm({...newUpdateForm, text: e.target.value})}
                  className="w-full bg-[#050B14] border border-[#1E3A5F]/40 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#00F2FF]"
                  placeholder="Ej: Terminamos de ajustar la pasarela de pagos con Stripe..."
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowNewUpdateModal(false)}
                  className="px-4 py-2 rounded-xl text-xs font-medium bg-transparent text-[#94A3B8] hover:bg-white/5 transition-all"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="bg-[#00F2FF] hover:bg-[#00F2FF]/90 text-black px-5 py-2 rounded-xl text-xs font-bold transition-all"
                >
                  Guardar Avance
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Quick Document Modal */}
      {showNewDocumentModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="bg-[#0D1624] border border-[#1E3A5F]/60 rounded-2xl p-6 max-w-md w-full space-y-4">
            <h3 className="text-base font-bold text-white flex items-center gap-2 uppercase tracking-wider">
              <Plus className="h-5 w-5 text-[#00F2FF]" />
              <span>Subir Documento de Auditoría</span>
            </h3>
            <form onSubmit={async (e) => {
              e.preventDefault();
              const pId = newDocumentForm.projectId || (projects[0]?.id || "rocabet");
              await handleAddManualDocument(pId, newDocumentForm.title, newDocumentForm.category, "");
              setShowNewDocumentModal(false);
              setNewDocumentForm({ projectId: "", title: "", category: "Manual PDF" });
            }} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-[#94A3B8] mb-1">Proyecto</label>
                <select
                  required
                  value={newDocumentForm.projectId}
                  onChange={e => setNewDocumentForm({...newDocumentForm, projectId: e.target.value})}
                  className="w-full bg-[#050B14] border border-[#1E3A5F]/40 rounded-xl px-3 py-2 text-xs text-white"
                >
                  <option value="">Selecciona un proyecto</option>
                  {projects.map((p: any) => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#94A3B8] mb-1">Categoría</label>
                <select
                  required
                  value={newDocumentForm.category}
                  onChange={e => setNewDocumentForm({...newDocumentForm, category: e.target.value})}
                  className="w-full bg-[#050B14] border border-[#1E3A5F]/40 rounded-xl px-3 py-2 text-xs text-white"
                >
                  <option value="Manual PDF">Manual PDF</option>
                  <option value="Auditoría Excel">Auditoría Excel</option>
                  <option value="Reporte Técnico">Reporte Técnico</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#94A3B8] mb-1">Nombre del Documento</label>
                <input
                  type="text"
                  required
                  value={newDocumentForm.title}
                  onChange={e => setNewDocumentForm({...newDocumentForm, title: e.target.value})}
                  className="w-full bg-[#050B14] border border-[#1E3A5F]/40 rounded-xl px-3 py-2 text-xs text-white"
                  placeholder="Ej: Contrato_Socio_RocaBet.pdf"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowNewDocumentModal(false)}
                  className="px-4 py-2 rounded-xl text-xs font-medium bg-transparent text-[#94A3B8] hover:bg-white/5 transition-all"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="bg-[#00F2FF] hover:bg-[#00F2FF]/90 text-black px-5 py-2 rounded-xl text-xs font-bold transition-all"
                >
                  Cargar Documento
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
