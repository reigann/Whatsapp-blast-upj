import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '../api/client';
import type { Campaign, CampaignStatus, TemplateStatus } from '../types';

type CampaignQueryParams = {
  page?: number;
  limit?: number;
  search?: string;
  status?: CampaignStatus | 'all';
};

type TemplateQueryParams = {
  page?: number;
  limit?: number;
  search?: string;
  status?: TemplateStatus | 'all';
};

type ContactQueryParams = {
  page?: number;
  limit?: number;
  groupId?: string | null;
};

type CreateCampaignInput = Parameters<typeof apiClient.createCampaign>[0];
type CreateTemplateInput = Parameters<typeof apiClient.createTemplate>[0];
type ImportContactsInput = Parameters<typeof apiClient.importContacts>[0];

const normalizeStatus = (status?: string) => {
  if (!status || status === 'all') {
    return undefined;
  }
  return status;
};

export const useCampaigns = (params: CampaignQueryParams = {}) =>
  useQuery({
    queryKey: ['campaigns', params],
    queryFn: () =>
      apiClient.getCampaigns({
        ...params,
        status: normalizeStatus(params.status),
      }),
  });

export const useCampaign = (id: string | null) =>
  useQuery({
    queryKey: ['campaign', id],
    queryFn: () => {
      if (!id) {
        throw new Error('Campaign id is required');
      }
      return apiClient.getCampaign(id);
    },
    enabled: Boolean(id),
  });

export const useCreateCampaign = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateCampaignInput) => apiClient.createCampaign(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['campaigns'] });
      queryClient.invalidateQueries({ queryKey: ['dashboardStats'] });
    },
  });
};

export const useUpdateCampaign = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<Campaign> }) => apiClient.updateCampaign(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['campaigns'] });
      queryClient.invalidateQueries({ queryKey: ['dashboardStats'] });
    },
  });
};

export const useDeleteCampaign = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => apiClient.deleteCampaign(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['campaigns'] });
      queryClient.invalidateQueries({ queryKey: ['dashboardStats'] });
    },
  });
};

export const useStartCampaign = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => apiClient.startCampaign(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['campaigns'] });
      queryClient.invalidateQueries({ queryKey: ['dashboardStats'] });
    },
  });
};

export const usePauseCampaign = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => apiClient.pauseCampaign(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['campaigns'] });
      queryClient.invalidateQueries({ queryKey: ['dashboardStats'] });
    },
  });
};

export const useResumeCampaign = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => apiClient.resumeCampaign(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['campaigns'] });
      queryClient.invalidateQueries({ queryKey: ['dashboardStats'] });
    },
  });
};

export const useTemplates = (params: TemplateQueryParams = {}) =>
  useQuery({
    queryKey: ['templates', params],
    queryFn: () =>
      apiClient.getTemplates({
        ...params,
        status: normalizeStatus(params.status),
      }),
  });

export const useCreateTemplate = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateTemplateInput) => apiClient.createTemplate(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['templates'] });
    },
  });
};

export const useUpdateTemplate = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<{ name: string; body: string; headerText: string; footerText: string }> }) =>
      apiClient.updateTemplate(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['templates'] });
    },
  });
};

export const useApproveTemplate = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => apiClient.approveTemplate(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['templates'] });
    },
  });
};

export const useRejectTemplate = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, reason }: { id: string; reason?: string }) => apiClient.rejectTemplate(id, reason),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['templates'] });
    },
  });
};

export const useDeleteTemplate = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => apiClient.deleteTemplate(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['templates'] });
    },
  });
};

export const useContactGroups = (params: Pick<ContactQueryParams, 'page' | 'limit'> = {}) =>
  useQuery({
    queryKey: ['contactGroups', params],
    queryFn: () => apiClient.getContactGroups(params),
  });

export const useCreateContactGroup = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ name, campaignId }: { name: string; campaignId?: string }) =>
      apiClient.createContactGroup({ name, campaignId }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['contactGroups'] });
    },
  });
};

export const useDeleteContactGroup = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => apiClient.deleteContactGroup(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['contactGroups'] });
      queryClient.invalidateQueries({ queryKey: ['contacts'] });
    },
  });
};

export const useImportContacts = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: ImportContactsInput) => apiClient.importContacts(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['contactGroups'] });
      queryClient.invalidateQueries({ queryKey: ['contacts'] });
    },
  });
};

export const useContacts = (params: ContactQueryParams = {}) =>
  useQuery({
    queryKey: ['contacts', params],
    queryFn: () => apiClient.getContacts(params),
  });

export const useAddContactsToCampaign = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ campaignId, contactGroupId }: { campaignId: string; contactGroupId: string }) =>
      apiClient.addContactsToCampaign({ campaignId, contactGroupId }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['campaigns'] });
      queryClient.invalidateQueries({ queryKey: ['dashboardStats'] });
    },
  });
};

export const useDashboardStats = () =>
  useQuery({
    queryKey: ['dashboardStats'],
    queryFn: () => apiClient.getDashboardStats(),
    refetchInterval: 30000,
  });

export const useCampaignMetrics = (campaignId: string | null) =>
  useQuery({
    queryKey: ['campaignMetrics', campaignId],
    queryFn: () => {
      if (!campaignId) {
        throw new Error('Campaign id is required');
      }
      return apiClient.getCampaignMetrics(campaignId);
    },
    enabled: Boolean(campaignId),
  });

export const useMessageTrends = (campaignId: string | null, days = 7) =>
  useQuery({
    queryKey: ['messageTrends', campaignId, days],
    queryFn: () => {
      if (!campaignId) {
        throw new Error('Campaign id is required');
      }
      return apiClient.getMessageTrends(campaignId, days);
    },
    enabled: Boolean(campaignId),
  });
