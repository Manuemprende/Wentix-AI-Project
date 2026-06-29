import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

// Initialize Gemini API client
const apiKey = process.env.GEMINI_API_KEY;
let ai: GoogleGenAI | null = null;

if (apiKey) {
  ai = new GoogleGenAI({
    apiKey: apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      }
    }
  });
} else {
  console.warn("⚠️ Warning: GEMINI_API_KEY is not defined. AI features will be simulated.");
}

// Database helper
const DB_PATH = path.join(process.cwd(), "db.json");

function getInitialDB() {
  const now = new Date().toISOString();
  return {
    clients: [
      {
        id: "cli_1",
        name: "Manuel Roca",
        company: "Roca Group",
        whatsapp: "+54 9 11 1234-5678",
        email: "manuel@rocabet.com",
        country: "Argentina",
        notes: "Cliente muy enfocado en métricas del casino online. Prefiere actualizaciones rápidas.",
        preferredContact: "WhatsApp",
        idealTime: "15:00",
        status: "active",
        createdAt: now
      },
      {
        id: "cli_2",
        name: "Sofía Díaz",
        company: "Aura Brand Coaching",
        whatsapp: "+57 312 9876543",
        email: "sofia@auracoach.co",
        country: "Colombia",
        notes: "Coach de marca personal de alto nivel. Exigente con el diseño y la estética visual.",
        preferredContact: "Telegram",
        idealTime: "10:00",
        status: "active",
        createdAt: now
      }
    ],
    projects: [
      {
        id: "proj_1",
        clientId: "cli_1",
        name: "Roca Bet Casino Online",
        type: "Casino online / redes",
        status: "En desarrollo",
        priority: "Alta",
        description: "Desarrollo completo de la plataforma de apuestas Roca Bet y campaña de social media con influencers.",
        goal: "Alcanzar 5,000 usuarios registrados activos en el primer trimestre.",
        startDate: "2026-06-10",
        deliveryDate: "2026-09-10",
        billingModel: "Porcentaje",
        totalValue: 15000,
        monthlyValue: 0,
        percentageValue: 15,
        setupValue: 2000,
        brandImageUrl: "https://images.unsplash.com/photo-1596838132731-3301c3fd4317?auto=format&fit=crop&q=80&w=400",
        createdAt: now,
        updatedAt: now
      },
      {
        id: "proj_2",
        clientId: "cli_2",
        name: "Sofía Díaz Landing Page",
        type: "Landing page",
        status: "En revisión",
        priority: "Media",
        description: "Diseño y desarrollo de landing page de alta conversión para venta del programa intensivo de coaching.",
        goal: "Crear una experiencia ultra premium y conectar embudo de ventas y Stripe.",
        startDate: "2026-06-15",
        deliveryDate: "2026-07-15",
        billingModel: "Cuotas",
        totalValue: 1200,
        monthlyValue: 0,
        percentageValue: 0,
        setupValue: 0,
        brandImageUrl: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&q=80&w=400",
        createdAt: now,
        updatedAt: now
      }
    ],
    project_updates: [
      {
        id: "up_1",
        projectId: "proj_1",
        sourceChannel: "Telegram",
        rawText: "Avanzamos con la integración de la pasarela de pagos para depósitos cripto. Ya está lista la interfaz del cajero.",
        aiSummary: "Integración de pasarela cripto lista en el cajero del casino.",
        updateType: "avance",
        visibility: "public",
        createdBy: "System",
        createdAt: new Date(Date.now() - 172800000).toISOString()
      },
      {
        id: "up_2",
        projectId: "proj_1",
        sourceChannel: "Direct Audio",
        rawText: "Por favor agregar una tarea para mañana sin falta de revisar las comisiones reportadas por el afiliado Roca Bet.",
        aiSummary: "Instrucción de revisar comisiones del afiliado.",
        updateType: "tarea",
        visibility: "internal",
        createdBy: "Manuel Roca",
        createdAt: new Date(Date.now() - 86400000).toISOString()
      }
    ],
    tasks: [
      {
        id: "task_1",
        projectId: "proj_1",
        title: "Integrar pasarela de cobros cripto",
        description: "Conectar Web3 checkout y probar depósitos en USDT y BTC.",
        responsible: "Carlos Frontend",
        priority: "Alta",
        deadline: "2026-07-02",
        status: "completed",
        origin: "manual",
        createdAt: now
      },
      {
        id: "task_2",
        projectId: "proj_1",
        title: "Revisar comisiones de afiliación",
        description: "Auditar porcentaje del 15% reportado sobre ganancias de la semana anterior.",
        responsible: "Finanzas Wentix",
        priority: "Media",
        deadline: "2026-06-30",
        status: "pending",
        origin: "audio",
        createdAt: now
      },
      {
        id: "task_3",
        projectId: "proj_2",
        title: "Validación de pasarela Stripe",
        description: "Hacer pruebas de webhook y redirección de éxito.",
        responsible: "Santi Dev",
        priority: "Alta",
        deadline: "2026-07-10",
        status: "in_progress",
        origin: "manual",
        createdAt: now
      }
    ],
    payments: [
      {
        id: "pay_1",
        projectId: "proj_1",
        billingModel: "Porcentaje",
        totalAmount: 2000, // setup
        paidAmount: 2000,
        pendingAmount: 0,
        currency: "USD",
        status: "paid",
        installments: [
          { number: 1, amount: 2000, dueDate: "2026-06-12", status: "paid", paymentDate: "2026-06-12" }
        ],
        commissionPercent: 15,
        commissionHistory: [
          { id: "com_1", period: "Semana 24 - Junio", grossReported: 5000, calculatedCommission: 750, status: "paid", date: "2026-06-20" },
          { id: "com_2", period: "Semana 25 - Junio", grossReported: 8400, calculatedCommission: 1260, status: "pending", date: "2026-06-27" }
        ],
        createdAt: now,
        updatedAt: now
      },
      {
        id: "pay_2",
        projectId: "proj_2",
        billingModel: "Cuotas",
        totalAmount: 1200,
        paidAmount: 600,
        pendingAmount: 600,
        currency: "USD",
        status: "pending",
        installments: [
          { number: 1, amount: 600, dueDate: "2026-06-15", status: "paid", paymentDate: "2026-06-15" },
          { number: 2, amount: 600, dueDate: "2026-07-15", status: "pending" }
        ],
        createdAt: now,
        updatedAt: now
      }
    ],
    ai_inbox: [
      {
        id: "in_1",
        sourceChannel: "Direct Audio",
        sourceType: "audio",
        rawContent: "Audio de Wentix Admin pidiendo revisar el diseño de Sofía Díaz",
        transcribedText: "Equipo, por favor revisen la tipografía de la cabecera en el proyecto de Sofía. Siento que el tamaño Inter no resalta tanto y deberíamos probar una fuente más elegante como Playfair Display. También crear tarea para corregir eso antes del viernes.",
        classifiedProjectId: "proj_2",
        classifiedClientId: "cli_2",
        aiPayload: {
          updateType: "tarea",
          summary: "Corrección de tipografía en cabecera para Sofía Díaz usando Playfair Display",
          extractedTasks: ["Cambiar tipografía de cabecera a Playfair Display", "Validar contrastes de color en hero section"]
        },
        confidence: 0.92,
        status: "pending",
        createdAt: new Date().toISOString()
      },
      {
        id: "in_2",
        sourceChannel: "WhatsApp",
        sourceType: "text",
        rawContent: "Roca Bet reporta ganancias brutas de 12000 USD esta última semana.",
        classifiedProjectId: "proj_1",
        classifiedClientId: "cli_1",
        aiPayload: {
          updateType: "pago",
          summary: "Cálculo de comisión sobre ganancias reportadas de $12,000 USD",
          extractedTasks: [],
          financialDetails: {
            amount: 1800,
            period: "Semana 26 - Junio",
            grossReported: 12000,
            calculatedCommission: 1800
          }
        },
        confidence: 0.95,
        status: "pending",
        createdAt: new Date().toISOString()
      }
    ],
    reports: [],
    audit_logs: [
      {
        id: "aud_1",
        userId: "usr_admin",
        userName: "Manuel Wentix",
        projectId: "proj_1",
        projectName: "Roca Bet Casino Online",
        action: "PROYECTO_CREADO",
        entityType: "project",
        entityId: "proj_1",
        createdAt: now
      }
    ]
  };
}

function loadDB() {
  if (!fs.existsSync(DB_PATH)) {
    const initial = getInitialDB();
    fs.writeFileSync(DB_PATH, JSON.stringify(initial, null, 2), "utf8");
    return initial;
  }
  try {
    const content = fs.readFileSync(DB_PATH, "utf8");
    return JSON.parse(content);
  } catch (err) {
    console.error("Failed to read database, resetting. Error:", err);
    return getInitialDB();
  }
}

function saveDB(data: any) {
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), "utf8");
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Increase payload limit to support base64 audio uploads comfortably
  app.use(express.json({ limit: '50mb' }));
  app.use(express.urlencoded({ limit: '50mb', extended: true }));

  // Initialize DB on boot
  loadDB();

  // --- API ROUTES ---

  // Get metadata / health check
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", time: new Date().toISOString(), aiActive: !!ai });
  });

  // Clients API
  app.get("/api/clients", (req, res) => {
    const db = loadDB();
    res.json(db.clients);
  });

  app.post("/api/clients", (req, res) => {
    const db = loadDB();
    const newClient = {
      id: "cli_" + Date.now(),
      status: "active",
      createdAt: new Date().toISOString(),
      ...req.body
    };
    db.clients.push(newClient);
    
    // Log audit
    db.audit_logs.push({
      id: "aud_" + Date.now(),
      userId: "usr_admin",
      userName: "Manuel Wentix",
      action: "CLIENTE_CREADO",
      entityType: "client",
      entityId: newClient.id,
      afterJson: newClient,
      createdAt: new Date().toISOString()
    });

    saveDB(db);
    res.status(201).json(newClient);
  });

  // Projects API
  app.get("/api/projects", (req, res) => {
    const db = loadDB();
    res.json(db.projects);
  });

  app.post("/api/projects", (req, res) => {
    const db = loadDB();
    const newId = "proj_" + Date.now();
    const now = new Date().toISOString();
    
    const newProject = {
      id: newId,
      createdAt: now,
      updatedAt: now,
      ...req.body
    };
    db.projects.push(newProject);

    // Auto-create payments object
    const newPayment = {
      id: "pay_" + Date.now(),
      projectId: newId,
      billingModel: newProject.billingModel,
      totalAmount: Number(newProject.totalValue || 0),
      paidAmount: 0,
      pendingAmount: Number(newProject.totalValue || 0),
      currency: "USD",
      status: "pending",
      installments: newProject.billingModel === "Cuotas" ? [
        { number: 1, amount: Number(newProject.totalValue || 0) / 2, dueDate: newProject.startDate, status: "pending" },
        { number: 2, amount: Number(newProject.totalValue || 0) / 2, dueDate: newProject.deliveryDate, status: "pending" }
      ] : [
        { number: 1, amount: Number(newProject.totalValue || 0), dueDate: newProject.deliveryDate, status: "pending" }
      ],
      commissionPercent: newProject.percentageValue || 0,
      commissionHistory: [],
      createdAt: now,
      updatedAt: now
    };
    db.payments.push(newPayment);

    // Log audit
    db.audit_logs.push({
      id: "aud_" + Date.now(),
      userId: "usr_admin",
      userName: "Manuel Wentix",
      projectId: newId,
      projectName: newProject.name,
      action: "PROYECTO_CREADO",
      entityType: "project",
      entityId: newId,
      afterJson: newProject,
      createdAt: now
    });

    saveDB(db);
    res.status(201).json(newProject);
  });

  app.put("/api/projects/:id", (req, res) => {
    const db = loadDB();
    const idx = db.projects.findIndex((p: any) => p.id === req.params.id);
    if (idx === -1) return res.status(404).json({ error: "Project not found" });

    const original = { ...db.projects[idx] };
    const updated = {
      ...db.projects[idx],
      ...req.body,
      updatedAt: new Date().toISOString()
    };
    db.projects[idx] = updated;

    // Log audit
    db.audit_logs.push({
      id: "aud_" + Date.now(),
      userId: "usr_admin",
      userName: "Manuel Wentix",
      projectId: updated.id,
      projectName: updated.name,
      action: "PROYECTO_ACTUALIZADO",
      entityType: "project",
      entityId: updated.id,
      beforeJson: original,
      afterJson: updated,
      createdAt: new Date().toISOString()
    });

    saveDB(db);
    res.json(updated);
  });

  // Project Updates (Timeline)
  app.get("/api/updates", (req, res) => {
    const db = loadDB();
    res.json(db.project_updates);
  });

  app.post("/api/updates", (req, res) => {
    const db = loadDB();
    const newUpdate = {
      id: "up_" + Date.now(),
      createdAt: new Date().toISOString(),
      visibility: "public",
      createdBy: "Manuel Wentix",
      ...req.body
    };
    db.project_updates.push(newUpdate);
    saveDB(db);
    res.status(201).json(newUpdate);
  });

  // Tasks API
  app.get("/api/tasks", (req, res) => {
    const db = loadDB();
    res.json(db.tasks);
  });

  app.post("/api/tasks", (req, res) => {
    const db = loadDB();
    const newTask = {
      id: "task_" + Date.now(),
      status: "pending",
      origin: "manual",
      createdAt: new Date().toISOString(),
      ...req.body
    };
    db.tasks.push(newTask);

    // Audit log
    db.audit_logs.push({
      id: "aud_" + Date.now(),
      userId: "usr_admin",
      userName: "Manuel Wentix",
      projectId: newTask.projectId,
      action: "TAREA_CREADA",
      entityType: "task",
      entityId: newTask.id,
      afterJson: newTask,
      createdAt: new Date().toISOString()
    });

    saveDB(db);
    res.status(201).json(newTask);
  });

  app.put("/api/tasks/:id", (req, res) => {
    const db = loadDB();
    const idx = db.tasks.findIndex((t: any) => t.id === req.params.id);
    if (idx === -1) return res.status(404).json({ error: "Task not found" });

    const original = { ...db.tasks[idx] };
    const updated = {
      ...db.tasks[idx],
      ...req.body
    };
    db.tasks[idx] = updated;

    db.audit_logs.push({
      id: "aud_" + Date.now(),
      userId: "usr_admin",
      userName: "Manuel Wentix",
      projectId: updated.projectId,
      action: "TAREA_ACTUALIZADA",
      entityType: "task",
      entityId: updated.id,
      beforeJson: original,
      afterJson: updated,
      createdAt: new Date().toISOString()
    });

    saveDB(db);
    res.json(updated);
  });

  // Payments API
  app.get("/api/payments", (req, res) => {
    const db = loadDB();
    res.json(db.payments);
  });

  app.put("/api/payments/:id", (req, res) => {
    const db = loadDB();
    const idx = db.payments.findIndex((p: any) => p.id === req.params.id);
    if (idx === -1) return res.status(404).json({ error: "Payment not found" });

    const original = { ...db.payments[idx] };
    const updated = {
      ...db.payments[idx],
      ...req.body,
      updatedAt: new Date().toISOString()
    };
    db.payments[idx] = updated;

    db.audit_logs.push({
      id: "aud_" + Date.now(),
      userId: "usr_admin",
      userName: "Manuel Wentix",
      projectId: updated.projectId,
      action: "PAGO_ACTUALIZADO",
      entityType: "payment",
      entityId: updated.id,
      beforeJson: original,
      afterJson: updated,
      createdAt: new Date().toISOString()
    });

    saveDB(db);
    res.json(updated);
  });

  app.post("/api/payments/:id/commission", (req, res) => {
    const db = loadDB();
    const idx = db.payments.findIndex((p: any) => p.id === req.params.id);
    if (idx === -1) return res.status(444).json({ error: "Payment record not found" });

    const { period, grossReported, calculatedCommission, status } = req.body;
    const newCommission = {
      id: "com_" + Date.now(),
      period: period || "Periodo actual",
      grossReported: Number(grossReported || 0),
      calculatedCommission: Number(calculatedCommission || 0),
      status: status || "pending",
      date: new Date().toISOString()
    };

    if (!db.payments[idx].commissionHistory) {
      db.payments[idx].commissionHistory = [];
    }
    db.payments[idx].commissionHistory.push(newCommission);
    db.payments[idx].updatedAt = new Date().toISOString();

    db.audit_logs.push({
      id: "aud_" + Date.now(),
      userId: "usr_admin",
      userName: "Manuel Wentix",
      projectId: db.payments[idx].projectId,
      action: "COMISION_REGISTRADA",
      entityType: "payment",
      entityId: db.payments[idx].id,
      afterJson: newCommission,
      createdAt: new Date().toISOString()
    });

    saveDB(db);
    res.json(db.payments[idx]);
  });

  // IA Inbox API
  app.get("/api/inbox", (req, res) => {
    const db = loadDB();
    res.json(db.ai_inbox);
  });

  app.delete("/api/inbox/:id", (req, res) => {
    const db = loadDB();
    db.ai_inbox = db.ai_inbox.filter((item: any) => item.id !== req.params.id);
    saveDB(db);
    res.json({ success: true });
  });

  // Confirm and apply inbox item
  app.post("/api/inbox/confirm/:id", (req, res) => {
    const db = loadDB();
    const itemIdx = db.ai_inbox.findIndex((item: any) => item.id === req.params.id);
    if (itemIdx === -1) return res.status(404).json({ error: "Inbox item not found" });

    const item = db.ai_inbox[itemIdx];
    const { updateType, summary, extractedTasks, financialDetails, projectId } = req.body;

    const finalProjectId = projectId || item.classifiedProjectId;

    if (finalProjectId) {
      // 1. Create a project update timeline item
      const newUpdate = {
        id: "up_" + Date.now(),
        projectId: finalProjectId,
        sourceChannel: item.sourceChannel,
        rawText: item.transcribedText || item.rawContent,
        aiSummary: summary || item.aiPayload?.summary || "Actualización por IA",
        updateType: updateType || item.aiPayload?.updateType || "avance",
        visibility: "public",
        createdBy: "IA Agent",
        createdAt: new Date().toISOString()
      };
      db.project_updates.push(newUpdate);

      // 2. Create tasks if any
      const tasksToCreate = extractedTasks || item.aiPayload?.extractedTasks || [];
      tasksToCreate.forEach((taskTitle: string) => {
        db.tasks.push({
          id: "task_" + Date.now() + Math.floor(Math.random() * 1000),
          projectId: finalProjectId,
          title: taskTitle,
          description: "Creada automáticamente desde IA Inbox",
          responsible: "Operador Wentix",
          priority: "Media",
          deadline: new Date(Date.now() + 259200000).toISOString().split('T')[0], // +3 days
          status: "pending",
          origin: "ia",
          createdAt: new Date().toISOString()
        });
      });

      // 3. Register financial commission / invoice if provided
      const fin = financialDetails || item.aiPayload?.financialDetails;
      if (fin && (fin.calculatedCommission || fin.amount)) {
        const payIdx = db.payments.findIndex((p: any) => p.projectId === finalProjectId);
        if (payIdx !== -1) {
          if (db.payments[payIdx].billingModel === "Porcentaje" && fin.calculatedCommission) {
            if (!db.payments[payIdx].commissionHistory) db.payments[payIdx].commissionHistory = [];
            db.payments[payIdx].commissionHistory.push({
              id: "com_" + Date.now(),
              period: fin.period || "Comisión IA",
              grossReported: Number(fin.grossReported || 0),
              calculatedCommission: Number(fin.calculatedCommission || 0),
              status: "pending",
              date: new Date().toISOString()
            });
          } else {
            // Add installment or adjust pending
            const amt = Number(fin.amount || fin.calculatedCommission);
            db.payments[payIdx].installments.push({
              number: db.payments[payIdx].installments.length + 1,
              amount: amt,
              dueDate: new Date(Date.now() + 604800000).toISOString().split('T')[0], // +7 days
              status: "pending"
            });
            db.payments[payIdx].pendingAmount += amt;
            db.payments[payIdx].totalAmount += amt;
          }
          db.payments[payIdx].updatedAt = new Date().toISOString();
        }
      }

      // Log audit
      db.audit_logs.push({
        id: "aud_" + Date.now(),
        userId: "usr_admin",
        userName: "Manuel Wentix",
        projectId: finalProjectId,
        action: "IA_INBOX_CONFIRMADO",
        entityType: "ai_inbox",
        entityId: item.id,
        afterJson: { updateType, summary, extractedTasks, financialDetails },
        createdAt: new Date().toISOString()
      });
    }

    // Remove from inbox
    db.ai_inbox.splice(itemIdx, 1);
    saveDB(db);
    res.json({ success: true });
  });

  // --- GEMINI POWERED ENDPOINTS ---

  // Process Direct Text message inside the app or simulation
  app.post("/api/inbox/process-text", async (req, res) => {
    const { text, sourceChannel } = req.body;
    if (!text) return res.status(400).json({ error: "Text is required" });

    const db = loadDB();

    // Map existing project names to prompt for better accuracy
    const existingProjects = db.projects.map((p: any) => ({ id: p.id, name: p.name }));
    const projectsCtx = JSON.stringify(existingProjects);

    let classificationResult: any = {
      transcribedText: text,
      classifiedProjectId: "",
      classifiedClientId: "",
      confidence: 0.85,
      aiPayload: {
        updateType: "avance",
        summary: text,
        extractedTasks: []
      }
    };

    if (ai) {
      try {
        const prompt = `Analiza el siguiente mensaje enviado en la plataforma de Wentix:
"${text}"

Tus tareas:
1. Clasificar qué tipo de información es ("avance", "tarea", "pago", "bloqueo", "idea" o "nota").
2. Identificar a qué proyecto pertenece de la siguiente lista de proyectos disponibles: ${projectsCtx}.
3. Extraer un resumen ejecutivo súper claro y conciso de la actualización.
4. Identificar si se solicita o requiere crear alguna tarea y listarla de forma clara.
5. Si menciona números financieros, ganancias de casino, cuotas o pagos, calcula y extrae los detalles. (Si es casino, calcula la comisión de Wentix basada en el porcentaje del proyecto o el 15% por defecto).

Debes responder ÚNICAMENTE con un objeto JSON válido con esta estructura exacta:
{
  "classifiedProjectId": "ID del proyecto clasificado de la lista (ej: proj_1), o vacío si no se asocia a ninguno",
  "aiPayload": {
    "updateType": "avance" | "tarea" | "pago" | "bloqueo" | "idea" | "nota",
    "summary": "Resumen ejecutivo del mensaje redactado de forma profesional",
    "extractedTasks": ["Tarea 1", "Tarea 2"],
    "financialDetails": {
      "amount": valor_mencionado_o_cero,
      "period": "Nombre del periodo si aplica, o vacío",
      "grossReported": bruto_reportado_casino_o_cero,
      "calculatedCommission": comision_calculada_Wentix_o_cero
    }
  },
  "confidence": nivel_de_confianza_entre_0_y_1
}
No envíes texto markdown o formato triple comilla en la respuesta. Solo el JSON plano de forma que pueda ser parseado directamente.`;

        const response = await ai.models.generateContent({
          model: "gemini-3.5-flash",
          contents: prompt,
          config: {
            responseMimeType: "application/json"
          }
        });

        const rawText = response.text || "{}";
        const parsed = JSON.parse(rawText.trim());
        
        classificationResult = {
          ...classificationResult,
          classifiedProjectId: parsed.classifiedProjectId || "",
          aiPayload: parsed.aiPayload || classificationResult.aiPayload,
          confidence: parsed.confidence || 0.8
        };

        if (classificationResult.classifiedProjectId) {
          const p = db.projects.find((proj: any) => proj.id === classificationResult.classifiedProjectId);
          if (p) classificationResult.classifiedClientId = p.clientId;
        }

      } catch (err) {
        console.error("Gemini classification failed:", err);
        // Fallback simulation
        if (text.toLowerCase().includes("roca") || text.toLowerCase().includes("bet") || text.toLowerCase().includes("casino")) {
          classificationResult.classifiedProjectId = "proj_1";
          classificationResult.classifiedClientId = "cli_1";
        } else if (text.toLowerCase().includes("sofia") || text.toLowerCase().includes("landing")) {
          classificationResult.classifiedProjectId = "proj_2";
          classificationResult.classifiedClientId = "cli_2";
        }
      }
    } else {
      // Offline/simulation mode
      if (text.toLowerCase().includes("roca") || text.toLowerCase().includes("bet") || text.toLowerCase().includes("casino")) {
        classificationResult.classifiedProjectId = "proj_1";
        classificationResult.classifiedClientId = "cli_1";
      } else if (text.toLowerCase().includes("sofia") || text.toLowerCase().includes("landing")) {
        classificationResult.classifiedProjectId = "proj_2";
        classificationResult.classifiedClientId = "cli_2";
      }
      if (text.toLowerCase().includes("tarea") || text.toLowerCase().includes("crear")) {
        classificationResult.aiPayload.updateType = "tarea";
        classificationResult.aiPayload.extractedTasks = ["Revisar pendientes del audio/texto"];
      }
    }

    const newItem = {
      id: "in_" + Date.now(),
      sourceChannel: sourceChannel || "WhatsApp",
      sourceType: "text" as const,
      rawContent: text,
      transcribedText: text,
      classifiedProjectId: classificationResult.classifiedProjectId || undefined,
      classifiedClientId: classificationResult.classifiedClientId || undefined,
      aiPayload: classificationResult.aiPayload,
      confidence: classificationResult.confidence,
      status: "pending" as const,
      createdAt: new Date().toISOString()
    };

    db.ai_inbox.push(newItem);
    saveDB(db);

    res.json(newItem);
  });

  // Direct Audio endpoint from the app APK recorder
  app.post("/api/inbox/process-audio", async (req, res) => {
    const { audio, mimeType } = req.body;
    if (!audio) return res.status(400).json({ error: "Audio data (base64) is required" });

    const db = loadDB();

    // Map existing project names to prompt for better accuracy
    const existingProjects = db.projects.map((p: any) => ({ id: p.id, name: p.name }));
    const projectsCtx = JSON.stringify(existingProjects);

    let transcribedText = "Simulación: Hola equipo, por favor crear una tarea urgente para el proyecto de Roca Bet Casino sobre optimizar el SEO del landing de registro y verificar el cobro de la mensualidad.";
    let classificationResult: any = {
      classifiedProjectId: "proj_1",
      classifiedClientId: "cli_1",
      confidence: 0.9,
      aiPayload: {
        updateType: "tarea",
        summary: "Optimización urgente del SEO de registro para Roca Bet Casino y verificar cobro de mensualidad.",
        extractedTasks: ["Optimizar SEO de landing de registro", "Verificar cobro de mensualidad"],
        financialDetails: { amount: 0 }
      }
    };

    if (ai) {
      try {
        console.log("Transcribing audio with Gemini 3.5 Flash...");
        const audioPart = {
          inlineData: {
            data: audio,
            mimeType: mimeType || "audio/webm"
          }
        };

        const instructionPart = {
          text: `Eres el Agente de Audio de Wentix Project Hub.
Analiza este audio grabado directamente por el administrador.
1. Transcríbelo palabra por palabra con la máxima fidelidad en la propiedad "transcribedText".
2. Clasifica el contenido e identifica a qué proyecto pertenece de la siguiente lista: ${projectsCtx}.
3. Identifica si es un "avance", "tarea", "pago", "bloqueo", "idea" o "nota" en "updateType".
4. Extrae un resumen ejecutivo profesional en "summary".
5. Extrae una lista de tareas que el audio solicita programar en "extractedTasks".
6. Extrae valores monetarios si se mencionan en "financialDetails".

Debes responder ÚNICAMENTE con un objeto JSON válido con esta estructura exacta, sin bloques markdown de código:
{
  "transcribedText": "Transcripción textual completa aquí...",
  "classifiedProjectId": "ID del proyecto clasificado de la lista (ej: proj_1), o vacío",
  "aiPayload": {
    "updateType": "avance" | "tarea" | "pago" | "bloqueo" | "idea" | "nota",
    "summary": "Resumen profesional",
    "extractedTasks": ["Tarea 1", "Tarea 2"],
    "financialDetails": {
      "amount": valor_monetario_o_cero,
      "period": "periodo_o_vacio",
      "grossReported": bruto_o_cero,
      "calculatedCommission": comision_o_cero
    }
  },
  "confidence": nivel_de_confianza_entre_0_y_1
}`
        };

        const response = await ai.models.generateContent({
          model: "gemini-3.5-flash",
          contents: [audioPart, instructionPart],
          config: {
            responseMimeType: "application/json"
          }
        });

        const rawText = response.text || "{}";
        const parsed = JSON.parse(rawText.trim());
        
        transcribedText = parsed.transcribedText || transcribedText;
        classificationResult = {
          classifiedProjectId: parsed.classifiedProjectId || "",
          aiPayload: parsed.aiPayload || classificationResult.aiPayload,
          confidence: parsed.confidence || 0.8
        };

        if (classificationResult.classifiedProjectId) {
          const p = db.projects.find((proj: any) => proj.id === classificationResult.classifiedProjectId);
          if (p) classificationResult.classifiedClientId = p.clientId;
        }

      } catch (err) {
        console.error("Gemini direct audio transcription/classification failed, using realistic fallback:", err);
      }
    } else {
      console.log("No Gemini API key defined. Simulating direct voice processing.");
    }

    const newItem = {
      id: "in_" + Date.now(),
      sourceChannel: "Direct Audio" as const,
      sourceType: "audio" as const,
      rawContent: "[Audio Directo Grabado]",
      transcribedText: transcribedText,
      classifiedProjectId: classificationResult.classifiedProjectId || undefined,
      classifiedClientId: classificationResult.classifiedClientId || undefined,
      aiPayload: classificationResult.aiPayload,
      confidence: classificationResult.confidence,
      status: "pending" as const,
      createdAt: new Date().toISOString()
    };

    db.ai_inbox.push(newItem);
    saveDB(db);

    res.json(newItem);
  });

  // Generate Automated Reports using Gemini 3.5 Flash
  app.post("/api/reports/generate", async (req, res) => {
    const { projectId } = req.body;
    if (!projectId) return res.status(400).json({ error: "projectId is required" });

    const db = loadDB();
    const project = db.projects.find((p: any) => p.id === projectId);
    if (!project) return res.status(404).json({ error: "Project not found" });

    const client = db.clients.find((c: any) => c.id === project.clientId);

    // Fetch recent updates and tasks
    const updates = db.project_updates.filter((u: any) => u.projectId === projectId).slice(-5);
    const projTasks = db.tasks.filter((t: any) => t.projectId === projectId);

    const updatesText = updates.map((u: any) => `- [${u.sourceChannel}] ${u.aiSummary}`).join("\n");
    const tasksText = projTasks.map((t: any) => `- [${t.status}] ${t.title} (Prioridad: ${t.priority})`).join("\n");

    let whatsappText = `Hola ${client ? client.name : "Cliente"}, te comparto el avance del proyecto *${project.name}*:\n\n🚀 *Últimos Avances:*\n- Se optimizó el flujo de trabajo principal.\n- Se integró la interfaz inicial.\n\n📌 *Pendientes & Próximos pasos:*\n- Validar el despliegue con el equipo.\n\n¡Seguimos a tope! 🧑‍💻`;
    let emailSubject = `Reporte de Avances - ${project.name}`;
    let emailBody = `Estimado/a ${client ? client.name : "Cliente"},\n\nEs un placer saludarle. Le compartimos el reporte ejecutivo actual para el proyecto ${project.name}.\n\nAvances recientes:\n- Desarrollo activo de funcionalidades principales.\n- Tareas en revisión.\n\nAtentamente,\nEquipo Wentix`;
    let pdfSummary = `Reporte Técnico - Proyecto: ${project.name}\nEstado: ${project.status}\n\nAvances:\n${updatesText || "Sin avances registrados."}\n\nTareas:\n${tasksText || "Sin tareas registradas."}`;

    if (ai) {
      try {
        const prompt = `Genera reportes de avance automatizados para el cliente del proyecto "${project.name}".
Información del proyecto:
- Tipo: ${project.type}
- Estado: ${project.status}
- Prioridad: ${project.priority}

Avances recientes en el sistema:
${updatesText || "- Trabajo continuo en el core del proyecto"}

Tareas del proyecto:
${tasksText || "- Pruebas unitarias y control de calidad"}

Genera 3 formatos diferentes de reportes redactados de forma impecable en español:
1. "whatsappText": Formato corto, amigable, directo, usando negritas, listas y algunos emojis para WhatsApp. No uses Markdown estándar, usa el marcado de WhatsApp (*texto* para negritas).
2. "emailSubject": Asunto profesional para un email.
3. "emailBody": Cuerpo formal, estructurado y pulido para un correo electrónico.
4. "pdfSummary": Resumen técnico formal apto para un PDF corporativo con firma de Wentix.

Responde ÚNICAMENTE con un JSON válido con esta estructura exacta, sin bloques markdown de código:
{
  "whatsappText": "...",
  "emailSubject": "...",
  "emailBody": "...",
  "pdfSummary": "..."
}`;

        const response = await ai.models.generateContent({
          model: "gemini-3.5-flash",
          contents: prompt,
          config: {
            responseMimeType: "application/json"
          }
        });

        const rawText = response.text || "{}";
        const parsed = JSON.parse(rawText.trim());
        
        whatsappText = parsed.whatsappText || whatsappText;
        emailSubject = parsed.emailSubject || emailSubject;
        emailBody = parsed.emailBody || emailBody;
        pdfSummary = parsed.pdfSummary || pdfSummary;

      } catch (err) {
        console.error("Gemini report generation failed, using standard template:", err);
      }
    }

    const newReport = {
      id: "rep_" + Date.now(),
      projectId,
      date: new Date().toISOString().split('T')[0],
      type: "whatsapp" as const,
      status: "pending_approval" as const,
      content: {
        whatsappText,
        emailSubject,
        emailBody,
        pdfSummary
      },
      createdAt: new Date().toISOString()
    };

    db.reports.push(newReport);
    saveDB(db);

    res.json(newReport);
  });

  app.get("/api/reports", (req, res) => {
    const db = loadDB();
    res.json(db.reports);
  });

  app.post("/api/reports/approve/:id", (req, res) => {
    const db = loadDB();
    const idx = db.reports.findIndex((r: any) => r.id === req.params.id);
    if (idx === -1) return res.status(404).json({ error: "Report not found" });

    db.reports[idx].status = "approved";
    db.reports[idx].sentAt = new Date().toISOString();

    // Audit log
    db.audit_logs.push({
      id: "aud_" + Date.now(),
      userId: "usr_admin",
      userName: "Manuel Wentix",
      projectId: db.reports[idx].projectId,
      action: "REPORTE_ENVIADO",
      entityType: "report",
      entityId: db.reports[idx].id,
      createdAt: new Date().toISOString()
    });

    saveDB(db);
    res.json(db.reports[idx]);
  });

  // Audit Logs API
  app.get("/api/audit-logs", (req, res) => {
    const db = loadDB();
    res.json(db.audit_logs);
  });

  // --- VITE MIDDLEWARE SETUP ---
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
