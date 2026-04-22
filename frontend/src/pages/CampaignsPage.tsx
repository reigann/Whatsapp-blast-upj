import React, { useMemo, useState } from 'react';
import { Link2, Pause, Pencil, Play, Plus, RotateCcw, Search, Trash2 } from 'lucide-react';
import {
  useAddContactsToCampaign,
  useCampaigns,
  useContactGroups,
  useCreateCampaign,
  useDeleteCampaign,
  usePauseCampaign,
  useResumeCampaign,
  useStartCampaign,
  useTemplates,
  useUpdateCampaign,
} from '../hooks/useQueries';
import type { Campaign, CampaignStatus } from '../types';
import {
  Alert,
  Badge,
  Button,
  Card,
  EmptyState,
  Input,
  Label,
  LoadingSpinner,
  Modal,
  PageHeader,
  PaginationControls,
  Select,
  TextArea,
} from '../components/Common';

type CampaignFormState = {
  name: string;
  description: string;
  templateId: string;
  startTime: string;
  templateVarsText: string;
  status: CampaignStatus;
};

const defaultFormState: CampaignFormState = {
  name: '',
  description: '',
  templateId: '',
  startTime: '',
  templateVarsText: '',
  status: 'draft',
};

const statusOptions: Array<{ label: string; value: CampaignStatus | 'all' }> = [
  { label: 'All Status', value: 'all' },
  { label: 'Draft', value: 'draft' },
  { label: 'Scheduled', value: 'scheduled' },
  { label: 'Running', value: 'running' },
  { label: 'Paused', value: 'paused' },
  { label: 'Completed', value: 'completed' },
  { label: 'Failed', value: 'failed' },
];

const statusBadgeVariant = (status: CampaignStatus) => {
  switch (status) {
    case 'running':
    case 'completed':
      return 'success';
    case 'scheduled':
    case 'paused':
      return 'warning';
    case 'failed':
      return 'danger';
    default:
      return 'neutral';
  }
};

const parseTemplateVarsInput = (rawInput: string): Record<string, unknown> | undefined => {
  const raw = rawInput.trim();
  if (!raw) {
    return undefined;
  }

  try {
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      return parsed as Record<string, unknown>;
    }
    return undefined;
  } catch {
    // fallback: allow "key=value" or "key:value" per line
    const entries = raw
      .split(/\r?\n|,/)
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => {
        const separator = line.includes('=') ? '=' : ':';
        const idx = line.indexOf(separator);
        if (idx === -1) {
          return null;
        }
        const key = line.slice(0, idx).trim();
        const value = line.slice(idx + 1).trim();
        if (!key) {
          return null;
        }
        return [key, value] as const;
      })
      .filter((pair): pair is readonly [string, string] => Boolean(pair));

    if (entries.length === 0) {
      return undefined;
    }

    return Object.fromEntries(entries);
  }
};

export const CampaignsPage: React.FC = () => {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<CampaignStatus | 'all'>('all');
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isAssignOpen, setIsAssignOpen] = useState(false);
  const [form, setForm] = useState<CampaignFormState>(defaultFormState);
  const [editingCampaign, setEditingCampaign] = useState<Campaign | null>(null);
  const [assignTargetCampaignId, setAssignTargetCampaignId] = useState<string | null>(null);
  const [selectedGroupId, setSelectedGroupId] = useState('');
  const [startAfterAssignCampaignId, setStartAfterAssignCampaignId] = useState<string | null>(null);

  const { data: campaignResult, isLoading, error } = useCampaigns({
    page,
    limit: 10,
    search: search.trim() || undefined,
    status,
  });
  const { data: templateResult } = useTemplates({ page: 1, limit: 100 });
  const { data: groupResult } = useContactGroups({ page: 1, limit: 100 });

  const createMutation = useCreateCampaign();
  const updateMutation = useUpdateCampaign();
  const deleteMutation = useDeleteCampaign();
  const startMutation = useStartCampaign();
  const pauseMutation = usePauseCampaign();
  const resumeMutation = useResumeCampaign();
  const addContactsMutation = useAddContactsToCampaign();

  const campaigns = campaignResult?.items || [];
  const pagination = campaignResult?.pagination;
  const templates = templateResult?.items || [];
  const groups = groupResult?.items || [];
  const getGroupContactCount = (group: (typeof groups)[number]) => group._count?.contacts ?? group.totalCount ?? 0;

  const isActionLoading =
    createMutation.isPending ||
    updateMutation.isPending ||
    deleteMutation.isPending ||
    startMutation.isPending ||
    pauseMutation.isPending ||
    resumeMutation.isPending ||
    addContactsMutation.isPending;

  const templateMap = useMemo(() => new Map(templates.map((t) => [t.id, t.name])), [templates]);
  const groupsWithContacts = useMemo(() => groups.filter((group) => getGroupContactCount(group) > 0), [groups]);
  const selectedGroupHasContacts = useMemo(
    () => groups.some((group) => group.id === selectedGroupId && getGroupContactCount(group) > 0),
    [groups, selectedGroupId]
  );

  const resetForm = () => {
    setForm(defaultFormState);
    setEditingCampaign(null);
  };

  const handleCreateCampaign = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFeedback(null);

    const parsedTemplateVars = parseTemplateVarsInput(form.templateVarsText);
    const templateVarsWereIgnored = form.templateVarsText.trim() && !parsedTemplateVars;

    try {
      await createMutation.mutateAsync({
        name: form.name.trim(),
        description: form.description.trim() || undefined,
        templateId: form.templateId,
        startTime: form.startTime || undefined,
        templateVars: parsedTemplateVars,
      });
      setIsCreateOpen(false);
      resetForm();
      setFeedback({
        type: 'success',
        message: templateVarsWereIgnored
          ? 'Campaign berhasil dibuat. Template variables diabaikan karena format tidak valid.'
          : 'Campaign berhasil dibuat.',
      });
    } catch (err: any) {
      setFeedback({ type: 'error', message: err?.response?.data?.message || 'Gagal membuat campaign.' });
    }
  };

  const handleOpenEdit = (campaign: Campaign) => {
    setEditingCampaign(campaign);
    setForm({
      name: campaign.name,
      description: campaign.description || '',
      templateId: campaign.templateId,
      startTime: campaign.startTime ? campaign.startTime.slice(0, 16) : '',
      templateVarsText: campaign.templateVars ? JSON.stringify(campaign.templateVars, null, 2) : '',
      status: campaign.status,
    });
    setIsEditOpen(true);
  };

  const handleUpdateCampaign = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!editingCampaign) {
      return;
    }
    setFeedback(null);

    const parsedTemplateVars = parseTemplateVarsInput(form.templateVarsText);
    const templateVarsWereIgnored = form.templateVarsText.trim() && !parsedTemplateVars;

    try {
      await updateMutation.mutateAsync({
        id: editingCampaign.id,
        data: {
          name: form.name.trim(),
          description: form.description.trim() || null,
          status: form.status,
          startTime: form.startTime || null,
          templateVars: parsedTemplateVars,
        },
      });
      setIsEditOpen(false);
      resetForm();
      setFeedback({
        type: 'success',
        message: templateVarsWereIgnored
          ? 'Campaign berhasil diperbarui. Template variables diabaikan karena format tidak valid.'
          : 'Campaign berhasil diperbarui.',
      });
    } catch (err: any) {
      setFeedback({ type: 'error', message: err?.response?.data?.message || 'Gagal update campaign.' });
    }
  };

  const handleDeleteCampaign = async (id: string) => {
    if (!window.confirm('Hapus campaign ini?')) {
      return;
    }

    try {
      await deleteMutation.mutateAsync(id);
      setFeedback({ type: 'success', message: 'Campaign berhasil dihapus.' });
    } catch (err: any) {
      setFeedback({ type: 'error', message: err?.response?.data?.message || 'Gagal menghapus campaign.' });
    }
  };

  const handleCampaignAction = async (action: 'start' | 'pause' | 'resume', id: string) => {
    try {
      if (action === 'start') {
        await startMutation.mutateAsync(id);
      } else if (action === 'pause') {
        await pauseMutation.mutateAsync(id);
      } else {
        await resumeMutation.mutateAsync(id);
      }
      setFeedback({ type: 'success', message: `Campaign berhasil di-${action}.` });
    } catch (err: any) {
      const backendMessage = err?.response?.data?.message || '';
      if (action === 'start' && backendMessage.toLowerCase().includes('no contacts')) {
        setAssignTargetCampaignId(id);
        setSelectedGroupId('');
        setStartAfterAssignCampaignId(id);
        setIsAssignOpen(true);
        setFeedback({
          type: 'error',
          message: 'Campaign belum punya kontak. Pilih contact group dulu, nanti campaign akan otomatis di-start.',
        });
        return;
      }
      setFeedback({ type: 'error', message: backendMessage || `Gagal ${action} campaign.` });
    }
  };

  const handleOpenAssignGroup = (campaignId: string) => {
    setAssignTargetCampaignId(campaignId);
    setSelectedGroupId('');
    setStartAfterAssignCampaignId(null);
    setIsAssignOpen(true);
  };

  const handleAssignGroup = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!assignTargetCampaignId || !selectedGroupId) {
      setFeedback({ type: 'error', message: 'Pilih contact group terlebih dahulu.' });
      return;
    }
    const selectedGroup = groups.find((group) => group.id === selectedGroupId);
    if (!selectedGroup || getGroupContactCount(selectedGroup) <= 0) {
      setFeedback({
        type: 'error',
        message: 'Contact group yang dipilih tidak punya kontak. Import kontak dulu dari menu Contacts.',
      });
      return;
    }

    try {
      const result = await addContactsMutation.mutateAsync({
        campaignId: assignTargetCampaignId,
        contactGroupId: selectedGroupId,
      });

      if (startAfterAssignCampaignId && startAfterAssignCampaignId === assignTargetCampaignId) {
        await startMutation.mutateAsync(assignTargetCampaignId);
        setFeedback({
          type: 'success',
          message: `${result.added} kontak ditambahkan dan campaign berhasil di-start.`,
        });
      } else {
        setFeedback({ type: 'success', message: `${result.added} kontak ditambahkan ke campaign.` });
      }

      setStartAfterAssignCampaignId(null);
      setIsAssignOpen(false);
    } catch (err: any) {
      setFeedback({ type: 'error', message: err?.response?.data?.message || 'Gagal menambahkan kontak ke campaign.' });
    }
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Campaign Management"
        description="Buat, eksekusi, dan monitor campaign WhatsApp dengan data backend asli."
        actions={
          <>
            <Button variant="secondary" onClick={() => setPage(1)}>
              Refresh
            </Button>
            <Button
              onClick={() => {
                resetForm();
                setIsCreateOpen(true);
              }}
            >
              <Plus size={16} />
              New Campaign
            </Button>
          </>
        }
      />

      {feedback ? (
        <Alert
          type={feedback.type === 'success' ? 'success' : 'error'}
          title={feedback.type === 'success' ? 'Success' : 'Action Failed'}
          message={feedback.message}
        />
      ) : null}

      <Card className="p-4">
        <div className="grid gap-3 md:grid-cols-[1fr_220px_130px]">
          <div className="relative">
            <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <Input
              className="pl-9"
              placeholder="Search by campaign name..."
              value={search}
              onChange={(e) => {
                setPage(1);
                setSearch(e.target.value);
              }}
            />
          </div>
          <Select
            value={status}
            onChange={(e) => {
              setPage(1);
              setStatus(e.target.value as CampaignStatus | 'all');
            }}
          >
            {statusOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </Select>
          <Button variant="secondary" onClick={() => setPage(1)}>
            Apply
          </Button>
        </div>
      </Card>

      {isLoading ? <LoadingSpinner /> : null}

      {error ? (
        <EmptyState
          icon={<Search size={24} />}
          title="Campaign list unavailable"
          description="Data campaign gagal dimuat dari backend."
        />
      ) : null}

      {!isLoading && !error && campaigns.length === 0 ? (
        <EmptyState
          icon={<Plus size={24} />}
          title="Belum ada campaign"
          description="Mulai dengan membuat campaign baru dan hubungkan kontak dari menu Contacts."
          action={
            <Button
              onClick={() => {
                resetForm();
                setIsCreateOpen(true);
              }}
            >
              <Plus size={16} />
              Create Campaign
            </Button>
          }
        />
      ) : null}

      {!isLoading && !error && campaigns.length > 0 ? (
        <div className="space-y-4">
          {campaigns.map((campaign) => (
            <Card key={campaign.id} className="p-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-lg font-semibold text-slate-900">{campaign.name}</h3>
                    <Badge variant={statusBadgeVariant(campaign.status)}>{campaign.status}</Badge>
                  </div>
                  <p className="mt-1 text-sm text-slate-500">{campaign.description || 'No description provided.'}</p>
                  <p className="mt-2 text-sm text-slate-600">
                    Template: <span className="font-medium">{templateMap.get(campaign.templateId) || campaign.template?.name || 'Unknown template'}</span>
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {campaign.status === 'draft' ? (
                    <>
                      {campaign.totalContacts > 0 ? (
                        <Button variant="success" onClick={() => handleCampaignAction('start', campaign.id)} loading={startMutation.isPending}>
                          <Play size={15} />
                          Start
                        </Button>
                      ) : (
                        <Button
                          variant="secondary"
                          onClick={() => {
                            setAssignTargetCampaignId(campaign.id);
                            setSelectedGroupId('');
                            setStartAfterAssignCampaignId(campaign.id);
                            setIsAssignOpen(true);
                          }}
                        >
                          <Link2 size={15} />
                          Add Contacts & Start
                        </Button>
                      )}
                    </>
                  ) : null}

                  {campaign.status === 'running' ? (
                    <Button variant="secondary" onClick={() => handleCampaignAction('pause', campaign.id)} loading={pauseMutation.isPending}>
                      <Pause size={15} />
                      Pause
                    </Button>
                  ) : null}

                  {campaign.status === 'paused' ? (
                    <Button variant="secondary" onClick={() => handleCampaignAction('resume', campaign.id)} loading={resumeMutation.isPending}>
                      <RotateCcw size={15} />
                      Resume
                    </Button>
                  ) : null}

                  <Button variant="ghost" onClick={() => handleOpenAssignGroup(campaign.id)}>
                    <Link2 size={15} />
                    Assign Group
                  </Button>

                  <Button variant="ghost" onClick={() => handleOpenEdit(campaign)}>
                    <Pencil size={15} />
                    Edit
                  </Button>

                  <Button variant="danger" onClick={() => handleDeleteCampaign(campaign.id)} loading={deleteMutation.isPending}>
                    <Trash2 size={15} />
                    Delete
                  </Button>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3 sm:grid-cols-5">
                <div>
                  <p className="text-xs uppercase tracking-wide text-slate-400">Contacts</p>
                  <p className="text-base font-semibold text-slate-900">{campaign.totalContacts}</p>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-wide text-slate-400">Sent</p>
                  <p className="text-base font-semibold text-slate-900">{campaign.sentCount}</p>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-wide text-slate-400">Delivered</p>
                  <p className="text-base font-semibold text-emerald-700">{campaign.deliveredCount}</p>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-wide text-slate-400">Read</p>
                  <p className="text-base font-semibold text-slate-900">{campaign.readCount}</p>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-wide text-slate-400">Failed</p>
                  <p className="text-base font-semibold text-red-700">{campaign.failedCount}</p>
                </div>
              </div>

              <p className="mt-3 text-xs text-slate-500">
                Created {new Date(campaign.createdAt).toLocaleString()} {campaign.startTime ? `| Started ${new Date(campaign.startTime).toLocaleString()}` : ''}
              </p>
            </Card>
          ))}

          {pagination ? (
            <PaginationControls
              page={pagination.page}
              pages={pagination.pages}
              onPrev={() => setPage((prev) => Math.max(1, prev - 1))}
              onNext={() => setPage((prev) => Math.min(pagination.pages, prev + 1))}
            />
          ) : null}
        </div>
      ) : null}

      <Modal
        open={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        title="Create Campaign"
        description="Campaign baru langsung tersimpan di backend."
      >
        <form className="space-y-4" onSubmit={handleCreateCampaign}>
          <div>
            <Label>Campaign Name</Label>
            <Input value={form.name} onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))} required />
          </div>

          <div>
            <Label>Template</Label>
            <Select
              value={form.templateId}
              onChange={(e) => setForm((prev) => ({ ...prev, templateId: e.target.value }))}
              required
            >
              <option value="">Select template</option>
              {templates.map((template) => (
                <option key={template.id} value={template.id}>
                  {template.name}
                </option>
              ))}
            </Select>
          </div>

          <div>
            <Label>Description</Label>
            <TextArea
              rows={3}
              value={form.description}
              onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
            />
          </div>

          <div>
            <Label>Schedule (optional)</Label>
            <Input
              type="datetime-local"
              value={form.startTime}
              onChange={(e) => setForm((prev) => ({ ...prev, startTime: e.target.value }))}
            />
          </div>

          <div>
            <Label>Template Variables JSON (optional)</Label>
            <TextArea
              rows={4}
              placeholder='{"name":"Budi","prodi":"Informatika"}'
              value={form.templateVarsText}
              onChange={(e) => setForm((prev) => ({ ...prev, templateVarsText: e.target.value }))}
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => setIsCreateOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={createMutation.isPending} disabled={isActionLoading}>
              Create Campaign
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        open={isEditOpen}
        onClose={() => setIsEditOpen(false)}
        title="Edit Campaign"
        description={editingCampaign ? `Campaign ID: ${editingCampaign.id}` : undefined}
      >
        <form className="space-y-4" onSubmit={handleUpdateCampaign}>
          <div>
            <Label>Campaign Name</Label>
            <Input value={form.name} onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))} required />
          </div>

          <div>
            <Label>Status</Label>
            <Select
              value={form.status}
              onChange={(e) => setForm((prev) => ({ ...prev, status: e.target.value as CampaignStatus }))}
            >
              {statusOptions
                .filter((opt) => opt.value !== 'all')
                .map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
            </Select>
          </div>

          <div>
            <Label>Description</Label>
            <TextArea
              rows={3}
              value={form.description}
              onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
            />
          </div>

          <div>
            <Label>Schedule (optional)</Label>
            <Input
              type="datetime-local"
              value={form.startTime}
              onChange={(e) => setForm((prev) => ({ ...prev, startTime: e.target.value }))}
            />
          </div>

          <div>
            <Label>Template Variables JSON (optional)</Label>
            <TextArea
              rows={4}
              value={form.templateVarsText}
              onChange={(e) => setForm((prev) => ({ ...prev, templateVarsText: e.target.value }))}
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => setIsEditOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={updateMutation.isPending} disabled={isActionLoading}>
              Save Changes
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        open={isAssignOpen}
        onClose={() => setIsAssignOpen(false)}
        title="Assign Contact Group"
        description="Tambahkan semua kontak dari group ke campaign ini."
        widthClassName="max-w-lg"
      >
        <form className="space-y-4" onSubmit={handleAssignGroup}>
          {startAfterAssignCampaignId && startAfterAssignCampaignId === assignTargetCampaignId ? (
            <Alert
              type="info"
              title="Auto Start Enabled"
              message="Setelah group ditambahkan, campaign akan langsung di-start otomatis."
            />
          ) : null}

          <div>
            <Label>Contact Group</Label>
            {groupsWithContacts.length === 0 ? (
              <Alert
                type="warning"
                title="Group Masih Kosong"
                message="Belum ada contact group yang berisi kontak. Import kontak dulu dari menu Contacts, lalu assign ke campaign."
              />
            ) : null}
            <Select
              value={selectedGroupId}
              onChange={(e) => setSelectedGroupId(e.target.value)}
              required={groupsWithContacts.length > 0}
              disabled={groupsWithContacts.length === 0}
            >
              <option value="">{groupsWithContacts.length > 0 ? 'Select group' : 'No group with contacts'}</option>
              {groupsWithContacts.map((group) => (
                <option key={group.id} value={group.id}>
                  {group.name} ({getGroupContactCount(group)} contacts)
                </option>
              ))}
            </Select>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="secondary"
              onClick={() => {
                setStartAfterAssignCampaignId(null);
                setIsAssignOpen(false);
              }}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              loading={addContactsMutation.isPending || startMutation.isPending}
              disabled={groupsWithContacts.length === 0 || !selectedGroupHasContacts}
            >
              {startAfterAssignCampaignId && startAfterAssignCampaignId === assignTargetCampaignId
                ? 'Assign & Start'
                : 'Assign'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
