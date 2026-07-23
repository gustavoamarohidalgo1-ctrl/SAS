export interface User {
  id: number;
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  full_name: string;
  role: 'ADMIN' | 'MANAGER' | 'MEMBER' | 'VIEWER';
  phone?: string;
  job_title?: string;
  company?: string;
  avatar?: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Tenant {
  id: number;
  name: string;
  slug: string;
  is_active: boolean;
  on_trial: boolean;
  trial_ends?: string;
  paid_until?: string;
}

export interface Plan {
  id: number;
  name: string;
  slug: string;
  plan_type: 'FREE' | 'BASIC' | 'PRO' | 'ENTERPRISE';
  description: string;
  price_monthly: number;
  price_yearly: number;
  max_users: number;
  max_projects: number;
  max_storage_gb: number;
  max_api_calls: number;
  support_level: string;
  features: Record<string, unknown>;
  is_active: boolean;
}

export interface Subscription {
  id: number;
  tenant: number;
  tenant_name: string;
  plan: Plan;
  status: 'ACTIVE' | 'PAST_DUE' | 'CANCELED' | 'TRIALING' | 'PAUSED';
  billing_interval: 'MONTHLY' | 'YEARLY';
  current_period_start: string;
  current_period_end: string;
  is_active: boolean;
  days_until_renewal: number;
}

export interface Project {
  id: number;
  name: string;
  slug: string;
  description: string;
  status: 'PLANNING' | 'IN_PROGRESS' | 'ON_HOLD' | 'COMPLETED' | 'CANCELED';
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
  start_date?: string;
  end_date?: string;
  deadline?: string;
  budget?: number;
  owner: User;
  members: User[];
  tags: string[];
  progress: number;
  tasks_count: number;
  completed_tasks: number;
  is_overdue: boolean;
  created_at: string;
  updated_at: string;
}

export interface Task {
  id: number;
  title: string;
  description: string;
  project: number;
  status: 'TODO' | 'IN_PROGRESS' | 'IN_REVIEW' | 'DONE';
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
  assigned_to?: User;
  due_date?: string;
  estimated_hours?: number;
  actual_hours?: number;
  parent_task?: number;
  order: number;
  subtasks_count: number;
  comments_count: number;
  created_at: string;
  updated_at: string;
}

export interface Notification {
  id: number;
  notification_type: string;
  title: string;
  message: string;
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
  is_read: boolean;
  action_url?: string;
  created_at: string;
}

export interface Invoice {
  id: number;
  subscription: number;
  amount: number;
  total: number;
  currency: string;
  status: 'DRAFT' | 'OPEN' | 'PAID' | 'VOID' | 'UNCOLLECTIBLE';
  invoice_number: string;
  due_date: string;
  paid_at?: string;
  pdf_url?: string;
  created_at: string;
}

export interface Dashboard {
  id: number;
  name: string;
  owner: User;
  is_default: boolean;
  layout: unknown[];
  filters: Record<string, unknown>;
  widgets: Widget[];
  widgets_count: number;
  created_at: string;
  updated_at: string;
}

export interface Widget {
  id: number;
  dashboard: number;
  widget_type: 'CHART' | 'TABLE' | 'METRIC' | 'LIST' | 'CALENDAR' | 'GANTT';
  title: string;
  config: Record<string, unknown>;
  data_source: string;
  position_x: number;
  position_y: number;
  width: number;
  height: number;
  refresh_interval: number;
}

export interface PaginatedResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

export interface ApiResponse<T> {
  data: T;
  message?: string;
}

export interface Report {
  id: number;
  name: string;
  report_type: string;
  description: string;
  data: Record<string, unknown>;
  created_by: User;
  last_generated: string;
  created_at: string;
}

export interface AuditLog {
  id: number;
  action: string;
  resource_type: string;
  resource_id: string | null;
  details: Record<string, unknown> | null;
  user_name: string;
  user_email: string;
  created_at: string;
}
