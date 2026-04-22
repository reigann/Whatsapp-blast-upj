import React, { useMemo, useState } from 'react';
import { FolderPlus, Search, Trash2, Upload, UsersRound } from 'lucide-react';
import { useCampaigns, useContactGroups, useContacts, useCreateContactGroup, useDeleteContactGroup, useImportContacts } from '../hooks/useQueries';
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
} from '../components/Common';

type CsvContact = {
  phoneNumber: string;
  name: string;
  email?: string;
  program?: string;
};

const normalizeHeader = (header: string) => header.trim().toLowerCase().replace(/[\s-_]/g, '');

const parseCsvLine = (line: string) => {
  const values: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i += 1) {
    const char = line[i];
    const next = line[i + 1];

    if (char === '"' && inQuotes && next === '"') {
      current += '"';
      i += 1;
      continue;
    }

    if (char === '"') {
      inQuotes = !inQuotes;
      continue;
    }

    if (char === ',' && !inQuotes) {
      values.push(current.trim());
      current = '';
      continue;
    }

    current += char;
  }

  values.push(current.trim());
  return values;
};

const parseContactsFromCsv = (raw: string): CsvContact[] => {
  const rows = raw
    .split(/\r?\n/)
    .map((row) => row.trim())
    .filter(Boolean);

  if (rows.length < 2) {
    return [];
  }

  const headers = parseCsvLine(rows[0]).map(normalizeHeader);
  const phoneIndex = headers.findIndex((header) => ['phonenumber', 'phone', 'nomor', 'nohp', 'wa', 'whatsapp'].includes(header));
  const nameIndex = headers.findIndex((header) => ['name', 'nama'].includes(header));
  const emailIndex = headers.findIndex((header) => header === 'email');
  const programIndex = headers.findIndex((header) => ['program', 'prodi', 'studyprogram'].includes(header));

  if (phoneIndex === -1 || nameIndex === -1) {
    return [];
  }

  const contacts: CsvContact[] = [];

  for (let i = 1; i < rows.length; i += 1) {
    const values = parseCsvLine(rows[i]);
    const phoneNumber = values[phoneIndex]?.trim();
    const name = values[nameIndex]?.trim();

    if (!phoneNumber || !name) {
      continue;
    }

    contacts.push({
      phoneNumber,
      name,
      email: emailIndex >= 0 ? values[emailIndex]?.trim() || undefined : undefined,
      program: programIndex >= 0 ? values[programIndex]?.trim() || undefined : undefined,
    });
  }

  return contacts;
};

export const ContactsPage: React.FC = () => {
  const [selectedGroupId, setSelectedGroupId] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const [isCreateGroupOpen, setIsCreateGroupOpen] = useState(false);
  const [groupName, setGroupName] = useState('');
  const [groupCampaignId, setGroupCampaignId] = useState('');

  const [isImportOpen, setIsImportOpen] = useState(false);
  const [importGroupId, setImportGroupId] = useState('');
  const [csvFileName, setCsvFileName] = useState('');
  const [parsedContacts, setParsedContacts] = useState<CsvContact[]>([]);

  const { data: groupsResult, isLoading: groupsLoading, error: groupsError } = useContactGroups({ page: 1, limit: 100 });
  const {
    data: contactsResult,
    isLoading: contactsLoading,
    error: contactsError,
  } = useContacts({
    page,
    limit: 20,
    groupId: selectedGroupId,
  });
  const { data: campaignsResult } = useCampaigns({ page: 1, limit: 100 });

  const createGroupMutation = useCreateContactGroup();
  const deleteGroupMutation = useDeleteContactGroup();
  const importContactsMutation = useImportContacts();

  const groups = groupsResult?.items || [];
  const contacts = contactsResult?.items || [];
  const contactPagination = contactsResult?.pagination;
  const campaigns = campaignsResult?.items || [];

  const filteredContacts = useMemo(() => {
    if (!search.trim()) {
      return contacts;
    }
    const key = search.trim().toLowerCase();
    return contacts.filter(
      (contact) =>
        contact.name.toLowerCase().includes(key) ||
        contact.phoneNumber.toLowerCase().includes(key) ||
        (contact.email || '').toLowerCase().includes(key) ||
        (contact.program || '').toLowerCase().includes(key)
    );
  }, [contacts, search]);

  const handleCreateGroup = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFeedback(null);

    try {
      await createGroupMutation.mutateAsync({
        name: groupName.trim(),
        campaignId: groupCampaignId || undefined,
      });
      setIsCreateGroupOpen(false);
      setGroupName('');
      setGroupCampaignId('');
      setFeedback({ type: 'success', message: 'Contact group berhasil dibuat.' });
    } catch (err: any) {
      setFeedback({ type: 'error', message: err?.response?.data?.message || 'Gagal membuat contact group.' });
    }
  };

  const handleDeleteGroup = async (groupId: string) => {
    if (!window.confirm('Delete group ini beserta seluruh kontaknya?')) {
      return;
    }

    try {
      await deleteGroupMutation.mutateAsync(groupId);
      if (selectedGroupId === groupId) {
        setSelectedGroupId(null);
      }
      setFeedback({ type: 'success', message: 'Contact group berhasil dihapus.' });
    } catch (err: any) {
      setFeedback({ type: 'error', message: err?.response?.data?.message || 'Gagal menghapus group.' });
    }
  };

  const handleUploadFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) {
      return;
    }

    setCsvFileName(file.name);
    const text = await file.text();
    const parsed = parseContactsFromCsv(text);
    setParsedContacts(parsed);

    if (parsed.length === 0) {
      setFeedback({
        type: 'error',
        message: 'CSV tidak valid. Pastikan header memiliki minimal kolom phone/phoneNumber dan name/nama.',
      });
    }
  };

  const handleImportContacts = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!importGroupId) {
      setFeedback({ type: 'error', message: 'Pilih target group terlebih dahulu.' });
      return;
    }
    if (parsedContacts.length === 0) {
      setFeedback({ type: 'error', message: 'Upload CSV valid terlebih dahulu.' });
      return;
    }

    try {
      const result = await importContactsMutation.mutateAsync({
        groupId: importGroupId,
        contacts: parsedContacts,
      });
      setFeedback({
        type: 'success',
        message: `Import selesai: ${result.imported} kontak masuk, ${result.invalid.length} nomor tidak valid.`,
      });
      setIsImportOpen(false);
      setImportGroupId('');
      setParsedContacts([]);
      setCsvFileName('');
      if (selectedGroupId !== importGroupId) {
        setSelectedGroupId(importGroupId);
      }
    } catch (err: any) {
      setFeedback({ type: 'error', message: err?.response?.data?.message || 'Gagal import contacts.' });
    }
  };

  const isLoading = groupsLoading || contactsLoading;

  return (
    <div className="space-y-5">
      <PageHeader
        title="Contacts & Groups"
        description="Kelola segment kontak dan import data penerima ke backend."
        actions={
          <>
            <Button variant="secondary" onClick={() => setIsImportOpen(true)}>
              <Upload size={16} />
              Import CSV
            </Button>
            <Button onClick={() => setIsCreateGroupOpen(true)}>
              <FolderPlus size={16} />
              New Group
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

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[300px_1fr]">
        <Card className="p-4">
          <h2 className="mb-3 text-base font-semibold text-slate-900">Contact Groups</h2>
          {groupsError ? (
            <EmptyState icon={<UsersRound size={20} />} title="Groups unavailable" description="Gagal memuat daftar group." />
          ) : null}

          {!groupsError ? (
            <div className="space-y-2">
              <button
                type="button"
                onClick={() => {
                  setSelectedGroupId(null);
                  setPage(1);
                }}
                className={`w-full rounded-xl border px-3 py-2 text-left transition ${
                  selectedGroupId === null ? 'border-slate-900 bg-slate-900 text-white' : 'border-slate-200 bg-white hover:bg-slate-100'
                }`}
              >
                <p className="text-sm font-semibold">All Contacts</p>
              </button>

              {groups.map((group) => {
                const count = group.totalCount || group._count?.contacts || 0;
                const active = selectedGroupId === group.id;

                return (
                  <div key={group.id} className={`rounded-xl border px-3 py-3 ${active ? 'border-slate-900 bg-slate-900 text-white' : 'border-slate-200 bg-white'}`}>
                    <button
                      type="button"
                      className="w-full text-left"
                      onClick={() => {
                        setSelectedGroupId(group.id);
                        setPage(1);
                      }}
                    >
                      <p className="text-sm font-semibold">{group.name}</p>
                      <p className={`text-xs ${active ? 'text-slate-200' : 'text-slate-500'}`}>{count} contacts</p>
                    </button>
                    <div className="mt-2 flex justify-end">
                      <button
                        type="button"
                        onClick={() => handleDeleteGroup(group.id)}
                        className={`rounded-lg p-1.5 transition ${active ? 'hover:bg-white/20' : 'hover:bg-red-50'}`}
                        title="Delete group"
                      >
                        <Trash2 size={14} className={active ? 'text-white' : 'text-red-600'} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : null}
        </Card>

        <Card className="p-4">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-base font-semibold text-slate-900">Contacts</h2>
            <div className="relative w-full max-w-xs">
              <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <Input
                className="pl-9"
                placeholder="Search contacts..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>

          {isLoading ? <LoadingSpinner label="Loading contacts..." className="min-h-[240px]" /> : null}

          {contactsError ? (
            <EmptyState icon={<UsersRound size={20} />} title="Contacts unavailable" description="Gagal memuat kontak dari backend." />
          ) : null}

          {!isLoading && !contactsError && filteredContacts.length === 0 ? (
            <EmptyState
              icon={<UsersRound size={20} />}
              title="No contacts found"
              description={
                selectedGroupId
                  ? 'Group ini belum punya kontak. Import CSV untuk menambahkan data.'
                  : 'Belum ada kontak di database. Buat group lalu import CSV.'
              }
            />
          ) : null}

          {!isLoading && !contactsError && filteredContacts.length > 0 ? (
            <>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[760px]">
                  <thead>
                    <tr className="border-b border-slate-200 text-left text-xs uppercase tracking-wide text-slate-500">
                      <th className="px-3 py-3 font-semibold">Name</th>
                      <th className="px-3 py-3 font-semibold">Phone Number</th>
                      <th className="px-3 py-3 font-semibold">Email</th>
                      <th className="px-3 py-3 font-semibold">Program</th>
                      <th className="px-3 py-3 font-semibold">Group</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredContacts.map((contact) => (
                      <tr key={contact.id} className="border-b border-slate-100 text-sm">
                        <td className="px-3 py-3 font-medium text-slate-900">{contact.name}</td>
                        <td className="px-3 py-3 text-slate-700">{contact.phoneNumber}</td>
                        <td className="px-3 py-3 text-slate-600">{contact.email || '-'}</td>
                        <td className="px-3 py-3 text-slate-600">{contact.program ? <Badge variant="info">{contact.program}</Badge> : '-'}</td>
                        <td className="px-3 py-3 text-slate-600">{contact.group?.name || '-'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {contactPagination ? (
                <PaginationControls
                  page={contactPagination.page}
                  pages={contactPagination.pages}
                  onPrev={() => setPage((prev) => Math.max(1, prev - 1))}
                  onNext={() => setPage((prev) => Math.min(contactPagination.pages, prev + 1))}
                />
              ) : null}
            </>
          ) : null}
        </Card>
      </div>

      <Modal
        open={isCreateGroupOpen}
        onClose={() => setIsCreateGroupOpen(false)}
        title="Create Contact Group"
        description="Group ini bisa dihubungkan ke campaign (opsional)."
        widthClassName="max-w-lg"
      >
        <form className="space-y-4" onSubmit={handleCreateGroup}>
          <div>
            <Label>Group Name</Label>
            <Input value={groupName} onChange={(e) => setGroupName(e.target.value)} required />
          </div>
          <div>
            <Label>Linked Campaign (optional)</Label>
            <Select value={groupCampaignId} onChange={(e) => setGroupCampaignId(e.target.value)}>
              <option value="">No linked campaign</option>
              {campaigns.map((campaign) => (
                <option key={campaign.id} value={campaign.id}>
                  {campaign.name}
                </option>
              ))}
            </Select>
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => setIsCreateGroupOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={createGroupMutation.isPending} disabled={!groupName.trim()}>
              Create Group
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        open={isImportOpen}
        onClose={() => setIsImportOpen(false)}
        title="Import Contacts from CSV"
        description="Minimal header CSV: phone/phoneNumber dan name/nama."
      >
        <form className="space-y-4" onSubmit={handleImportContacts}>
          <div>
            <Label>Target Group</Label>
            <Select value={importGroupId} onChange={(e) => setImportGroupId(e.target.value)} required>
              <option value="">Select group</option>
              {groups.map((group) => (
                <option key={group.id} value={group.id}>
                  {group.name}
                </option>
              ))}
            </Select>
          </div>

          <div>
            <Label>CSV File</Label>
            <Input type="file" accept=".csv,text/csv" onChange={handleUploadFile} />
          </div>

          {csvFileName ? (
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-600">
              <p>
                File: <span className="font-semibold">{csvFileName}</span>
              </p>
              <p>
                Parsed contacts: <span className="font-semibold">{parsedContacts.length}</span>
              </p>
            </div>
          ) : null}

          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => setIsImportOpen(false)}>
              Cancel
            </Button>
            <Button
              type="submit"
              loading={importContactsMutation.isPending}
              disabled={!importGroupId || parsedContacts.length === 0}
            >
              Import Contacts
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
