import axios, { type AxiosError, type AxiosInstance, type AxiosResponse } from 'axios';
import type {
  ApiPaginatedResponse,
  ApiResponse,
  Campaign,
  CampaignMetrics,
  Contact,
  ContactGroup,
  DashboardStats,
  LoginRequest,
  LoginResponse,
  MessageTrendItem,
  PaginatedResult,
  Template,
  User,
} from '../types';

type ListParams = {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
};

type ContactListParams = {
  groupId?: string | null;
  page?: number;
  limit?: number;
};

const buildQuery = (params: Record<string, string | number | undefined | null>) => {
  const query = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value === undefined || value === null || value === '') {
      return;
    }
    query.set(key, String(value));
  });

  const queryString = query.toString();
  return queryString ? `?${queryString}` : '';
};

const fallbackPagination = {
  page: 1,
  limit: 10,
  total: 0,
  pages: 0,
};

class ApiClient {
  private client: AxiosInstance;
  private baseURL = import.meta.env.VITE_API_URL || '/api/v1';

  constructor() {
    this.client = axios.create({
      baseURL: this.baseURL,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    this.client.interceptors.request.use((config) => {
      const token = localStorage.getItem('token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    });

    this.client.interceptors.response.use(
      (response) => response,
      (error: AxiosError) => {
        if (error.response?.status === 401) {
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          window.location.href = '/login';
        }
        return Promise.reject(error);
      }
    );
  }

  private unwrapData<T>(res: AxiosResponse<ApiResponse<T>>): T {
    if (res.data.data === undefined) {
      throw new Error(res.data.message || 'Response data is missing');
    }
    return res.data.data;
  }

  private unwrapPaginated<T>(res: AxiosResponse<ApiPaginatedResponse<T>>): PaginatedResult<T> {
    return {
      items: res.data.data || [],
      pagination: res.data.pagination || fallbackPagination,
    };
  }

  async login(credentials: LoginRequest): Promise<LoginResponse> {
    const res = await this.client.post<ApiResponse<LoginResponse>>('/auth/login', credentials);
    return this.unwrapData(res);
  }

  async logout(): Promise<void> {
    await this.client.post('/auth/logout');
  }

  async getCurrentUser(): Promise<User> {
    const res = await this.client.get<ApiResponse<User>>('/auth/me');
    return this.unwrapData(res);
  }

  async getCampaigns(params: ListParams = {}): Promise<PaginatedResult<Campaign>> {
    const query = buildQuery(params);
    const res = await this.client.get<ApiPaginatedResponse<Campaign>>(`/campaigns${query}`);
    return this.unwrapPaginated(res);
  }

  async getCampaign(id: string): Promise<Campaign> {
    const res = await this.client.get<ApiResponse<Campaign>>(`/campaigns/${id}`);
    return this.unwrapData(res);
  }

  async createCampaign(data: {
    name: string;
    description?: string;
    templateId: string;
    startTime?: string;
    templateVars?: Record<string, unknown>;
  }): Promise<Campaign> {
    const res = await this.client.post<ApiResponse<Campaign>>('/campaigns', data);
    return this.unwrapData(res);
  }

  async updateCampaign(
    id: string,
    data: Partial<Pick<Campaign, 'name' | 'description' | 'status' | 'startTime' | 'endTime' | 'templateVars'>>
  ): Promise<Campaign> {
    const res = await this.client.patch<ApiResponse<Campaign>>(`/campaigns/${id}`, data);
    return this.unwrapData(res);
  }

  async deleteCampaign(id: string): Promise<void> {
    await this.client.delete(`/campaigns/${id}`);
  }

  async startCampaign(id: string): Promise<Campaign> {
    const res = await this.client.post<ApiResponse<Campaign>>(`/campaigns/${id}/start`);
    return this.unwrapData(res);
  }

  async pauseCampaign(id: string): Promise<Campaign> {
    const res = await this.client.post<ApiResponse<Campaign>>(`/campaigns/${id}/pause`);
    return this.unwrapData(res);
  }

  async resumeCampaign(id: string): Promise<Campaign> {
    const res = await this.client.post<ApiResponse<Campaign>>(`/campaigns/${id}/resume`);
    return this.unwrapData(res);
  }

  async getTemplates(params: ListParams = {}): Promise<PaginatedResult<Template>> {
    const query = buildQuery(params);
    const res = await this.client.get<ApiPaginatedResponse<Template>>(`/templates${query}`);
    return this.unwrapPaginated(res);
  }

  async getTemplate(id: string): Promise<Template> {
    const res = await this.client.get<ApiResponse<Template>>(`/templates/${id}`);
    return this.unwrapData(res);
  }

  async createTemplate(data: {
    name: string;
    body: string;
    headerText?: string;
    footerText?: string;
  }): Promise<Template> {
    const res = await this.client.post<ApiResponse<Template>>('/templates', data);
    return this.unwrapData(res);
  }

  async updateTemplate(
    id: string,
    data: Partial<Pick<Template, 'name' | 'body' | 'headerText' | 'footerText'>>
  ): Promise<Template> {
    const res = await this.client.patch<ApiResponse<Template>>(`/templates/${id}`, data);
    return this.unwrapData(res);
  }

  async deleteTemplate(id: string): Promise<void> {
    await this.client.delete(`/templates/${id}`);
  }

  async approveTemplate(id: string): Promise<Template> {
    const res = await this.client.post<ApiResponse<Template>>(`/templates/${id}/approve`);
    return this.unwrapData(res);
  }

  async rejectTemplate(id: string, reason?: string): Promise<Template> {
    const res = await this.client.post<ApiResponse<Template>>(`/templates/${id}/reject`, {
      reason,
    });
    return this.unwrapData(res);
  }

  async getContactGroups(params: Pick<ListParams, 'page' | 'limit'> = {}): Promise<PaginatedResult<ContactGroup>> {
    const query = buildQuery(params);
    const res = await this.client.get<ApiPaginatedResponse<ContactGroup>>(`/contacts/groups${query}`);
    return this.unwrapPaginated(res);
  }

  async createContactGroup(data: { name: string; campaignId?: string }): Promise<ContactGroup> {
    const res = await this.client.post<ApiResponse<ContactGroup>>('/contacts/groups', data);
    return this.unwrapData(res);
  }

  async deleteContactGroup(id: string): Promise<void> {
    await this.client.delete(`/contacts/groups/${id}`);
  }

  async getContacts(params: ContactListParams = {}): Promise<PaginatedResult<Contact>> {
    const query = buildQuery(params);
    const res = await this.client.get<ApiPaginatedResponse<Contact>>(`/contacts${query}`);
    return this.unwrapPaginated(res);
  }

  async importContacts(data: {
    groupId: string;
    contacts: Array<{
      phoneNumber: string;
      name: string;
      email?: string;
      program?: string;
    }>;
  }): Promise<{ imported: number; invalid: string[]; total: number }> {
    const res = await this.client.post<ApiResponse<{ imported: number; invalid: string[]; total: number }>>(
      '/contacts/import',
      data
    );
    return this.unwrapData(res);
  }

  async addContactsToCampaign(data: { campaignId: string; contactGroupId: string }) {
    const res = await this.client.post<ApiResponse<{ added: number; total: number }>>(
      '/contacts/add-to-campaign',
      data
    );
    return this.unwrapData(res);
  }

  async getDashboardStats(): Promise<DashboardStats> {
    const res = await this.client.get<ApiResponse<DashboardStats>>('/dashboard/stats');
    return this.unwrapData(res);
  }

  async getCampaignMetrics(campaignId: string): Promise<CampaignMetrics> {
    const res = await this.client.get<ApiResponse<CampaignMetrics>>(`/dashboard/campaign/${campaignId}/metrics`);
    return this.unwrapData(res);
  }

  async getMessageTrends(campaignId: string, days = 7): Promise<MessageTrendItem[]> {
    const query = buildQuery({ days });
    const res = await this.client.get<ApiResponse<MessageTrendItem[]>>(
      `/dashboard/campaign/${campaignId}/trends${query}`
    );
    return this.unwrapData(res);
  }

  async health() {
    const res = await this.client.get('/health');
    return res.data;
  }
}

export const apiClient = new ApiClient();
