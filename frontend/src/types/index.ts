export interface User {
  id: string;
  username: string;
  email: string;
  fullName: string | null;
  role: 'admin' | 'operator';
  isActive?: boolean;
}

export interface LoginRequest {
  username: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  user: User;
}

export type CampaignStatus = 'draft' | 'scheduled' | 'running' | 'paused' | 'completed' | 'failed';
export type TemplateStatus = 'pending' | 'approved' | 'rejected' | 'archived';

export interface Template {
  id: string;
  name: string;
  body: string;
  headerText?: string | null;
  footerText?: string | null;
  status: TemplateStatus;
  metaTemplateId?: string | null;
  rejectionReason?: string | null;
  variables?: string[];
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface Campaign {
  id: string;
  name: string;
  description?: string | null;
  status: CampaignStatus;
  startTime?: string | null;
  endTime?: string | null;
  totalContacts: number;
  sentCount: number;
  deliveredCount: number;
  readCount: number;
  failedCount: number;
  templateId: string;
  template?: Template;
  templateVars?: Record<string, unknown> | null;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface ContactGroup {
  id: string;
  name: string;
  campaignId?: string | null;
  totalCount: number;
  importedAt: string;
  _count?: {
    contacts: number;
  };
}

export interface Contact {
  id: string;
  phoneNumber: string;
  name: string;
  email?: string | null;
  program?: string | null;
  groupId: string;
  group?: ContactGroup;
  createdAt: string;
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  pages: number;
}

export interface PaginatedResult<T> {
  items: T[];
  pagination: Pagination;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data?: T;
  errors?: unknown;
  timestamp: string;
}

export interface ApiPaginatedResponse<T> extends ApiResponse<T[]> {
  pagination: Pagination;
}

export interface DashboardStats {
  campaigns: {
    total: number;
    active: number;
  };
  contacts: {
    total: number;
  };
  messages: {
    sent: number;
    delivered: number;
    read: number;
    failed: number;
    total: number;
    pending: number;
  };
  metrics: {
    deliveryRate: number;
  };
}

export interface CampaignMetrics {
  campaign: {
    id: string;
    name: string;
    status: CampaignStatus;
    startTime?: string | null;
    endTime?: string | null;
  };
  messages: {
    sent: number;
    delivered: number;
    read: number;
    failed: number;
    pending: number;
  };
  rates: {
    delivery: number;
    read: number;
    failure: number;
  };
  total: number;
}

export interface MessageTrendItem {
  date: string;
  sent: number;
  delivered: number;
  read: number;
  failed: number;
}
