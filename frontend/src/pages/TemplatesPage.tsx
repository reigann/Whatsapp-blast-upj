import React, { useMemo, useState } from 'react';
import { Ban, CheckCircle2, PencilLine, Plus, Search, Trash2, XCircle } from 'lucide-react';
import {
  useApproveTemplate,
  useCreateTemplate,
  useDeleteTemplate,
  useRejectTemplate,
  useTemplates,
  useUpdateTemplate,
} from '../hooks/useQueries';
import type { Template, TemplateStatus } from '../types';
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

type TemplateFormState = {
  name: string;
  body: string;
  headerText: string;
  footerText: string;
};

const defaultFormState: TemplateFormState = {
  name: '',
  body: '',
  headerText: '',
  footerText: '',
};

const statusOptions: Array<{ value: TemplateStatus | 'all'; label: string }> = [
  { value: 'all', label: 'All Status' },
  { value: 'pending', label: 'Pending' },
  { value: 'approved', label: 'Approved' },
  { value: 'rejected', label: 'Rejected' },
  { value: 'archived', label: 'Archived' },
];

const mapBadgeVariant = (status: TemplateStatus) => {
  switch (status) {
    case 'approved':
      return 'success';
    case 'pending':
      return 'warning';
    case 'rejected':
      return 'danger';
    default:
      return 'neutral';
  }
};

export const TemplatesPage: React.FC = () => {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<TemplateStatus | 'all'>('all');
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isRejectOpen, setIsRejectOpen] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState<Template | null>(null);
  const [rejectingTemplate, setRejectingTemplate] = useState<Template | null>(null);
  const [form, setForm] = useState<TemplateFormState>(defaultFormState);
  const [rejectReason, setRejectReason] = useState('');

  const { data: templateResult, isLoading, error } = useTemplates({
    page,
    limit: 12,
    search: search.trim() || undefined,
    status,
  });

  const createMutation = useCreateTemplate();
  const updateMutation = useUpdateTemplate();
  const approveMutation = useApproveTemplate();
  const rejectMutation = useRejectTemplate();
  const deleteMutation = useDeleteTemplate();

  const templates = templateResult?.items || [];
  const pagination = templateResult?.pagination;

  const canSubmitTemplate = useMemo(() => form.name.trim() && form.body.trim(), [form.body, form.name]);

  const resetForm = () => {
    setForm(defaultFormState);
    setEditingTemplate(null);
  };

  const handleCreate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFeedback(null);

    try {
      await createMutation.mutateAsync({
        name: form.name.trim(),
        body: form.body.trim(),
        headerText: form.headerText.trim() || undefined,
        footerText: form.footerText.trim() || undefined,
      });
      setIsCreateOpen(false);
      resetForm();
      setFeedback({ type: 'success', message: 'Template berhasil dibuat.' });
    } catch (err: any) {
      setFeedback({ type: 'error', message: err?.response?.data?.message || 'Gagal membuat template.' });
    }
  };

  const handleOpenEdit = (template: Template) => {
    setEditingTemplate(template);
    setForm({
      name: template.name,
      body: template.body,
      headerText: template.headerText || '',
      footerText: template.footerText || '',
    });
    setIsEditOpen(true);
  };

  const handleUpdate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!editingTemplate) {
      return;
    }

    try {
      await updateMutation.mutateAsync({
        id: editingTemplate.id,
        data: {
          name: form.name.trim(),
          body: form.body.trim(),
          headerText: form.headerText.trim() || undefined,
          footerText: form.footerText.trim() || undefined,
        },
      });
      setIsEditOpen(false);
      resetForm();
      setFeedback({ type: 'success', message: 'Template berhasil diperbarui.' });
    } catch (err: any) {
      setFeedback({ type: 'error', message: err?.response?.data?.message || 'Gagal update template.' });
    }
  };

  const handleApprove = async (templateId: string) => {
    try {
      await approveMutation.mutateAsync(templateId);
      setFeedback({ type: 'success', message: 'Template berhasil di-approve.' });
    } catch (err: any) {
      setFeedback({ type: 'error', message: err?.response?.data?.message || 'Gagal approve template.' });
    }
  };

  const handleReject = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!rejectingTemplate) {
      return;
    }

    try {
      await rejectMutation.mutateAsync({ id: rejectingTemplate.id, reason: rejectReason.trim() || undefined });
      setIsRejectOpen(false);
      setRejectReason('');
      setRejectingTemplate(null);
      setFeedback({ type: 'success', message: 'Template berhasil di-reject.' });
    } catch (err: any) {
      setFeedback({ type: 'error', message: err?.response?.data?.message || 'Gagal reject template.' });
    }
  };

  const handleDelete = async (templateId: string) => {
    if (!window.confirm('Delete template ini?')) {
      return;
    }

    try {
      await deleteMutation.mutateAsync(templateId);
      setFeedback({ type: 'success', message: 'Template berhasil dihapus.' });
    } catch (err: any) {
      setFeedback({ type: 'error', message: err?.response?.data?.message || 'Gagal menghapus template.' });
    }
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Message Templates"
        description="Kelola template pesan WhatsApp dan status approval langsung dari backend."
        actions={
          <Button
            onClick={() => {
              resetForm();
              setIsCreateOpen(true);
            }}
          >
            <Plus size={16} />
            New Template
          </Button>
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
              placeholder="Search template name..."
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
              setStatus(e.target.value as TemplateStatus | 'all');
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
        <EmptyState icon={<Ban size={24} />} title="Template list unavailable" description="Data template gagal dimuat dari backend." />
      ) : null}

      {!isLoading && !error && templates.length === 0 ? (
        <EmptyState
          icon={<Plus size={24} />}
          title="Belum ada template"
          description="Buat template pertama agar campaign bisa dijalankan."
          action={
            <Button
              onClick={() => {
                resetForm();
                setIsCreateOpen(true);
              }}
            >
              <Plus size={16} />
              Create Template
            </Button>
          }
        />
      ) : null}

      {!isLoading && !error && templates.length > 0 ? (
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
            {templates.map((template) => (
              <Card key={template.id} className="p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-lg font-semibold text-slate-900">{template.name}</h3>
                    <p className="text-xs text-slate-500">Created {new Date(template.createdAt).toLocaleString()}</p>
                  </div>
                  <Badge variant={mapBadgeVariant(template.status)}>{template.status}</Badge>
                </div>

                {template.headerText ? (
                  <p className="mt-3 rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-600">Header: {template.headerText}</p>
                ) : null}

                <p className="mt-3 whitespace-pre-wrap text-sm text-slate-700">{template.body}</p>

                {template.footerText ? (
                  <p className="mt-3 rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-600">Footer: {template.footerText}</p>
                ) : null}

                {template.variables && template.variables.length > 0 ? (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {template.variables.map((variable) => (
                      <Badge key={variable} variant="info">
                        {`{{${variable}}}`}
                      </Badge>
                    ))}
                  </div>
                ) : null}

                {template.status === 'rejected' && template.rejectionReason ? (
                  <Alert type="warning" title="Rejected Reason" message={template.rejectionReason} />
                ) : null}

                <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-200 pt-4">
                  <Button variant="ghost" onClick={() => handleOpenEdit(template)}>
                    <PencilLine size={15} />
                    Edit
                  </Button>

                  {template.status === 'pending' ? (
                    <>
                      <Button variant="success" onClick={() => handleApprove(template.id)} loading={approveMutation.isPending}>
                        <CheckCircle2 size={15} />
                        Approve
                      </Button>
                      <Button
                        variant="secondary"
                        onClick={() => {
                          setRejectingTemplate(template);
                          setRejectReason('');
                          setIsRejectOpen(true);
                        }}
                      >
                        <XCircle size={15} />
                        Reject
                      </Button>
                    </>
                  ) : null}

                  <Button variant="danger" onClick={() => handleDelete(template.id)} loading={deleteMutation.isPending}>
                    <Trash2 size={15} />
                    Delete
                  </Button>
                </div>
              </Card>
            ))}
          </div>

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
        title="Create Template"
        description="Template baru akan masuk status pending."
      >
        <form className="space-y-4" onSubmit={handleCreate}>
          <div>
            <Label>Name</Label>
            <Input value={form.name} onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))} required />
          </div>
          <div>
            <Label>Header (optional)</Label>
            <Input value={form.headerText} onChange={(e) => setForm((prev) => ({ ...prev, headerText: e.target.value }))} />
          </div>
          <div>
            <Label>Body</Label>
            <TextArea
              rows={6}
              placeholder="Halo {{name}}, informasi terbaru untuk kamu..."
              value={form.body}
              onChange={(e) => setForm((prev) => ({ ...prev, body: e.target.value }))}
              required
            />
          </div>
          <div>
            <Label>Footer (optional)</Label>
            <Input value={form.footerText} onChange={(e) => setForm((prev) => ({ ...prev, footerText: e.target.value }))} />
          </div>
          <div className="flex justify-end gap-2 pt-1">
            <Button type="button" variant="secondary" onClick={() => setIsCreateOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={createMutation.isPending} disabled={!canSubmitTemplate}>
              Create Template
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        open={isEditOpen}
        onClose={() => setIsEditOpen(false)}
        title="Edit Template"
        description={editingTemplate ? `Template ID: ${editingTemplate.id}` : undefined}
      >
        <form className="space-y-4" onSubmit={handleUpdate}>
          <div>
            <Label>Name</Label>
            <Input value={form.name} onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))} required />
          </div>
          <div>
            <Label>Header (optional)</Label>
            <Input value={form.headerText} onChange={(e) => setForm((prev) => ({ ...prev, headerText: e.target.value }))} />
          </div>
          <div>
            <Label>Body</Label>
            <TextArea rows={6} value={form.body} onChange={(e) => setForm((prev) => ({ ...prev, body: e.target.value }))} required />
          </div>
          <div>
            <Label>Footer (optional)</Label>
            <Input value={form.footerText} onChange={(e) => setForm((prev) => ({ ...prev, footerText: e.target.value }))} />
          </div>
          <div className="flex justify-end gap-2 pt-1">
            <Button type="button" variant="secondary" onClick={() => setIsEditOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={updateMutation.isPending} disabled={!canSubmitTemplate}>
              Save Changes
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        open={isRejectOpen}
        onClose={() => setIsRejectOpen(false)}
        title="Reject Template"
        description={rejectingTemplate ? `Template: ${rejectingTemplate.name}` : undefined}
        widthClassName="max-w-lg"
      >
        <form className="space-y-4" onSubmit={handleReject}>
          <div>
            <Label>Reason (optional)</Label>
            <TextArea
              rows={4}
              placeholder="Contoh: copy perlu disesuaikan dengan kebijakan komunikasi..."
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => setIsRejectOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={rejectMutation.isPending}>
              Reject Template
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
