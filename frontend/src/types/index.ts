export type Role = 'ADMIN' | 'PROJECT_MANAGER' | 'DEVELOPER' | 'CLIENT';
export type ProjectStatus = 'PLANNING' | 'ACTIVE' | 'ON_HOLD' | 'COMPLETED';
export type TaskStatus = 'TODO' | 'IN_PROGRESS' | 'REVIEW' | 'DONE';
export type TaskPriority = 'LOW' | 'MEDIUM' | 'HIGH';
export type InvoiceStatus = 'DRAFT' | 'SENT' | 'PAID' | 'OVERDUE';
export type ClientStatus = 'ACTIVE' | 'INACTIVE';

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  createdAt: string;
}

export interface Client {
  id: string;
  name: string;
  contactPerson: string;
  email: string;
  company: string;
  status: ClientStatus;
  createdAt: string;
  _count?: { projects: number };
  projects?: Pick<Project, 'id' | 'name' | 'status'>[];
}

export interface Project {
  id: string;
  name: string;
  description?: string | null;
  clientId: string;
  status: ProjectStatus;
  startDate?: string | null;
  endDate?: string | null;
  budget?: number | null;
  hourlyRate?: number | null;
  createdAt: string;
  client?: Pick<Client, 'id' | 'name' | 'company'>;
  _count?: { tasks: number; timeLogs: number; invoices?: number };
}

export interface Task {
  id: string;
  title: string;
  description?: string | null;
  projectId: string;
  assigneeId?: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate?: string | null;
  createdAt: string;
  project?: Pick<Project, 'id' | 'name'>;
  assignee?: Pick<User, 'id' | 'name' | 'email'> | null;
}

export interface TimeLog {
  id: string;
  projectId: string;
  taskId?: string | null;
  userId: string;
  hours: number;
  workDate: string;
  notes?: string | null;
  billable: boolean;
  invoiced: boolean;
  createdAt: string;
  project?: Pick<Project, 'id' | 'name'>;
  task?: Pick<Task, 'id' | 'title'> | null;
  user?: Pick<User, 'id' | 'name' | 'email'>;
}

export interface InvoiceItem {
  id: string;
  invoiceId: string;
  timeLogId?: string | null;
  description: string;
  hours: number;
  rate: number;
  amount: number;
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  clientId: string;
  projectId: string;
  status: InvoiceStatus;
  totalAmount: number;
  issueDate: string;
  dueDate?: string | null;
  notes?: string | null;
  createdAt: string;
  client?: Pick<Client, 'id' | 'name' | 'email' | 'company' | 'contactPerson'>;
  project?: Pick<Project, 'id' | 'name' | 'hourlyRate'>;
  items: InvoiceItem[];
}

export interface AuditLog {
  id: string;
  userId?: string | null;
  action: string;
  entity: string;
  entityId: string;
  details?: Record<string, unknown> | null;
  createdAt: string;
  user?: Pick<User, 'id' | 'name' | 'email'> | null;
}

export interface DashboardStats {
  totalClients: number;
  totalProjects: number;
  openTasks: number;
  completedTasks: number;
  unpaidInvoices: number;
  totalBillableHours: number;
}

export interface ChartDataPoint {
  project: string;
  revenue?: number;
  hours?: number;
}

export interface ApiError {
  message: string;
  errors?: Record<string, string[]>;
}
