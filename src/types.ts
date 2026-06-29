export interface Client {
  id: string;
  name: string;
  company: string;
  whatsapp: string;
  email: string;
  country: string;
  notes: string;
  preferredContact: 'WhatsApp' | 'Telegram' | 'Email';
  idealTime: string;
  status: 'active' | 'inactive';
  createdAt: string;
}

export interface Project {
  id: string;
  clientId: string;
  name: string;
  type: string;
  status: 'Nuevo' | 'En planificación' | 'En desarrollo' | 'En revisión' | 'En espera del cliente' | 'En progreso' | 'Pausado' | 'Entregado' | 'Cerrado' | 'Cancelado';
  priority: 'Baja' | 'Media' | 'Alta' | 'Crítica';
  description: string;
  goal: string;
  startDate: string;
  deliveryDate: string;
  billingModel: 'Pago único' | 'Cuotas' | 'Mensualidad' | 'Porcentaje' | 'Mixto';
  totalValue: number;
  monthlyValue?: number;
  percentageValue?: number;
  setupValue?: number;
  brandImageUrl?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ProjectUpdate {
  id: string;
  projectId: string;
  sourceChannel: 'Direct Audio' | 'Telegram' | 'WhatsApp' | 'Manual' | 'Email';
  rawText: string;
  aiSummary: string;
  updateType: 'avance' | 'tarea' | 'pago' | 'bloqueo' | 'idea' | 'reporte' | 'nota';
  visibility: 'public' | 'internal';
  createdBy: string;
  createdAt: string;
}

export interface Task {
  id: string;
  projectId: string;
  title: string;
  description: string;
  responsible: string;
  priority: 'Baja' | 'Media' | 'Alta' | 'Crítica';
  deadline: string;
  status: 'pending' | 'in_progress' | 'in_review' | 'completed';
  origin: 'manual' | 'ia' | 'audio' | 'client';
  createdAt: string;
}

export interface PaymentInstallment {
  number: number;
  amount: number;
  dueDate: string;
  status: 'paid' | 'pending' | 'overdue';
  paymentDate?: string;
  receiptUrl?: string;
}

export interface Payment {
  id: string;
  projectId: string;
  billingModel: 'Pago único' | 'Cuotas' | 'Mensualidad' | 'Porcentaje' | 'Mixto';
  totalAmount: number;
  paidAmount: number;
  pendingAmount: number;
  currency: string;
  status: 'paid' | 'pending' | 'overdue';
  installments: PaymentInstallment[];
  commissionPercent?: number;
  commissionHistory?: {
    id: string;
    period: string;
    grossReported: number;
    calculatedCommission: number;
    status: 'paid' | 'pending';
    date: string;
  }[];
  createdAt: string;
  updatedAt: string;
}

export interface IAInboxItem {
  id: string;
  sourceChannel: 'Direct Audio' | 'Telegram' | 'WhatsApp' | 'Email' | 'Manual';
  sourceType: 'audio' | 'text' | 'document';
  rawContent: string; // original text or base64 audio ref
  transcribedText?: string;
  classifiedProjectId?: string;
  classifiedClientId?: string;
  aiPayload?: {
    updateType: 'avance' | 'tarea' | 'pago' | 'bloqueo' | 'idea' | 'nota';
    summary: string;
    extractedTasks?: string[];
    financialDetails?: {
      amount?: number;
      period?: string;
      grossReported?: number;
      calculatedCommission?: number;
    };
  };
  confidence: number;
  status: 'pending' | 'confirmed' | 'discarded';
  createdAt: string;
}

export interface ClientReport {
  id: string;
  projectId: string;
  date: string;
  type: 'whatsapp' | 'email' | 'pdf';
  status: 'pending_approval' | 'approved';
  content: {
    whatsappText?: string;
    emailSubject?: string;
    emailBody?: string;
    pdfSummary?: string;
  };
  sentAt?: string;
  createdAt: string;
}

export interface AuditLog {
  id: string;
  userId: string;
  userName: string;
  projectId?: string;
  projectName?: string;
  action: string;
  entityType: string;
  entityId: string;
  beforeJson?: any;
  afterJson?: any;
  sourceChannel?: string;
  createdAt: string;
}
