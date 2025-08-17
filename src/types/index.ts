export interface Client {
  id: string;
  name: string;
  email: string;
  company: string;
  phone?: string;
  address?: string;
  avatar?: string;
  projectsCount: number;
  totalRevenue: number;
  status: "active" | "new" | "overdue" | "inactive";
  tags: string[];
  createdAt: string;
  lastContact: string;
  notes?: string;
}

export interface Project {
  id: string;
  name: string;
  description?: string;
  clientId: string;
  client: string;
  status: "brief" | "draft" | "revision" | "approval" | "done";
  budget: number;
  spent: number;
  deadline: string;
  startDate: string;
  progress: number;
  priority: "low" | "medium" | "high";
  tags: string[];
  teamMembers: string[];
  files: Asset[];
  createdAt: string;
  updatedAt: string;
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  clientId: string;
  client: string;
  projectId?: string;
  project?: string;
  amount: number;
  tax: number;
  status: "draft" | "sent" | "paid" | "overdue";
  createdAt: string;
  dueDate: string;
  paidDate?: string;
  items: InvoiceItem[];
  notes?: string;
}

export interface InvoiceItem {
  id: string;
  description: string;
  quantity: number;
  rate: number;
  amount: number;
}

export interface Asset {
  id: string;
  filename: string;
  fileType: string;
  fileSize: number;
  url: string;
  thumbnail?: string;
  projectId?: string;
  clientId?: string;
  tags: string[];
  uploadedBy: string;
  uploadedAt: string;
  folder: string;
}

export interface Activity {
  id: string;
  type: "approval" | "payment" | "upload" | "message" | "project_update" | "client_added";
  message: string;
  timestamp: string;
  userId: string;
  relatedId?: string;
  relatedType?: "client" | "project" | "invoice";
}

export interface Contract {
  id: string;
  projectId: string;
  title: string;
  url: string; // direct link to the uploaded PDF
  fileType: string; // e.g., application/pdf
  uploadedAt: string;
  effectiveDate?: string;
  status: "draft" | "signed" | "expired";
  uploadedBy: string;
}

// Tasks
export interface Task {
  id: string;
  title: string;
  description?: string;
  status: "todo" | "in_progress" | "review" | "done";
  priority: "low" | "medium" | "high";
  assignee?: string; // user id or name string for now
  dueDate?: string;
  projectId?: string;
  clientId?: string;
  tags?: string[];
  // Optional ordering index within a status column
  order?: number;
  createdAt: string;
  updatedAt: string;
}

// Team
export interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: "owner" | "admin" | "designer" | "viewer";
  avatarUrl?: string;
  joinedAt: string;
  status: "active" | "invited" | "disabled";
}

// Reports (lightweight placeholders)
export interface RevenueReportPoint {
  date: string; // YYYY-MM
  revenue: number;
  invoices: number;
  paid: number;
}

export interface PipelineReportPoint {
  stage: string; // e.g., brief, draft, review, approval, done
  count: number;
}