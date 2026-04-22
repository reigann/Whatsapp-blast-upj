import React, { useEffect, useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Activity, MessageSquare, Send, Timer, Users2 } from 'lucide-react';
import { useCampaignMetrics, useCampaigns, useDashboardStats, useMessageTrends } from '../hooks/useQueries';
import { Card, EmptyState, LoadingSpinner, PageHeader, Select, StatCard } from '../components/Common';

const STATUS_COLORS = ['#0f766e', '#0284c7', '#1d4ed8', '#dc2626', '#92400e'];

export const DashboardPage: React.FC = () => {
  const { data: stats, isLoading: statsLoading, error: statsError } = useDashboardStats();
  const { data: campaignResult, isLoading: campaignLoading } = useCampaigns({ page: 1, limit: 50 });
  const [selectedCampaignId, setSelectedCampaignId] = useState<string | null>(null);

  const campaigns = campaignResult?.items || [];

  useEffect(() => {
    if (!selectedCampaignId && campaigns.length > 0) {
      setSelectedCampaignId(campaigns[0].id);
    }
  }, [campaigns, selectedCampaignId]);

  const {
    data: selectedCampaignMetrics,
    isLoading: metricsLoading,
    error: metricsError,
  } = useCampaignMetrics(selectedCampaignId);

  const {
    data: messageTrends,
    isLoading: trendsLoading,
    error: trendsError,
  } = useMessageTrends(selectedCampaignId, 14);

  const messageBreakdown = useMemo(() => {
    if (!stats) {
      return [];
    }
    return [
      { name: 'Sent', value: stats.messages.sent },
      { name: 'Delivered', value: stats.messages.delivered },
      { name: 'Read', value: stats.messages.read },
      { name: 'Failed', value: stats.messages.failed },
      { name: 'Pending', value: stats.messages.pending },
    ].filter((item) => item.value > 0);
  }, [stats]);

  if (statsLoading) {
    return <LoadingSpinner label="Loading dashboard..." />;
  }

  if (statsError || !stats) {
    return (
      <EmptyState
        icon={<Activity size={28} />}
        title="Dashboard unavailable"
        description="Data dashboard belum bisa diambil dari backend. Cek koneksi API dan login token."
      />
    );
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title="Operational Dashboard"
        description="Ringkasan performa campaign, delivery quality, dan tren pesan langsung dari backend."
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard icon={<MessageSquare size={18} />} label="Total Campaigns" value={stats.campaigns.total} />
        <StatCard icon={<Activity size={18} />} label="Active Campaigns" value={stats.campaigns.active} />
        <StatCard icon={<Users2 size={18} />} label="Total Contacts" value={stats.contacts.total} />
        <StatCard icon={<Send size={18} />} label="Messages Sent" value={stats.messages.sent} />
        <StatCard
          icon={<Timer size={18} />}
          label="Delivery Rate"
          value={`${stats.metrics.deliveryRate.toFixed(2)}%`}
          hint={`${stats.messages.delivered + stats.messages.read} delivered/read`}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[1.3fr_0.7fr]">
        <Card className="p-5">
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 className="text-base font-semibold text-slate-900">Message Trend (14 days)</h2>
            {campaigns.length > 0 ? (
              <Select
                className="max-w-xs"
                value={selectedCampaignId || ''}
                onChange={(e) => setSelectedCampaignId(e.target.value || null)}
              >
                {campaigns.map((campaign) => (
                  <option key={campaign.id} value={campaign.id}>
                    {campaign.name}
                  </option>
                ))}
              </Select>
            ) : null}
          </div>

          {campaignLoading || metricsLoading || trendsLoading ? <LoadingSpinner className="min-h-[280px]" /> : null}

          {!campaignLoading && campaigns.length === 0 ? (
            <EmptyState
              icon={<MessageSquare size={24} />}
              title="No campaign data"
              description="Belum ada campaign untuk ditampilkan. Buat campaign pertama dari menu Campaigns."
            />
          ) : null}

          {campaigns.length > 0 && !trendsLoading && (trendsError || !messageTrends || messageTrends.length === 0) ? (
            <EmptyState
              icon={<Send size={24} />}
              title="Trend not available"
              description="Belum ada message log untuk campaign ini, jadi grafik tren belum bisa ditampilkan."
            />
          ) : null}

          {campaigns.length > 0 && messageTrends && messageTrends.length > 0 && !trendsLoading ? (
            <ResponsiveContainer width="100%" height={320}>
              <AreaChart data={messageTrends}>
                <defs>
                  <linearGradient id="sentGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0f766e" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#0f766e" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="#e2e8f0" strokeDasharray="3 3" />
                <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Area type="monotone" dataKey="sent" stroke="#0f766e" strokeWidth={2} fill="url(#sentGradient)" />
                <Area type="monotone" dataKey="failed" stroke="#dc2626" strokeWidth={2} fillOpacity={0} />
              </AreaChart>
            </ResponsiveContainer>
          ) : null}
        </Card>

        <Card className="p-5">
          <h2 className="text-base font-semibold text-slate-900">Message Status Breakdown</h2>
          {messageBreakdown.length === 0 ? (
            <EmptyState
              icon={<Activity size={24} />}
              title="No message logs yet"
              description="Saat ini belum ada message log yang tercatat di backend."
            />
          ) : (
            <>
              <ResponsiveContainer width="100%" height={260}>
                <PieChart>
                  <Pie data={messageBreakdown} dataKey="value" nameKey="name" innerRadius={65} outerRadius={95} paddingAngle={2}>
                    {messageBreakdown.map((item, idx) => (
                      <Cell key={item.name} fill={STATUS_COLORS[idx % STATUS_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
              <div className="space-y-2">
                {messageBreakdown.map((item, idx) => (
                  <div key={item.name} className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2">
                      <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: STATUS_COLORS[idx % STATUS_COLORS.length] }} />
                      <span className="text-slate-600">{item.name}</span>
                    </div>
                    <span className="font-semibold text-slate-900">{item.value}</span>
                  </div>
                ))}
              </div>
            </>
          )}
        </Card>
      </div>

      <Card className="p-5">
        <h2 className="mb-3 text-base font-semibold text-slate-900">Selected Campaign Metrics</h2>
        {metricsError || !selectedCampaignMetrics ? (
          <EmptyState
            icon={<Activity size={24} />}
            title="Campaign metrics unavailable"
            description="Pilih campaign yang memiliki message log untuk melihat metrik detail."
          />
        ) : (
          <div className="grid gap-4 lg:grid-cols-[1fr_1.4fr]">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <p className="text-xs uppercase tracking-[0.18em] text-slate-500">Campaign</p>
              <p className="mt-2 text-lg font-semibold text-slate-900">{selectedCampaignMetrics.campaign.name}</p>
              <p className="mt-1 text-sm text-slate-500 capitalize">Status: {selectedCampaignMetrics.campaign.status}</p>
              <p className="mt-3 text-sm text-slate-600">Total logs: {selectedCampaignMetrics.total}</p>
              <p className="text-sm text-slate-600">Delivery rate: {selectedCampaignMetrics.rates.delivery}%</p>
              <p className="text-sm text-slate-600">Read rate: {selectedCampaignMetrics.rates.read}%</p>
              <p className="text-sm text-slate-600">Failure rate: {selectedCampaignMetrics.rates.failure}%</p>
            </div>

            <ResponsiveContainer width="100%" height={220}>
              <BarChart
                data={[
                  { label: 'Sent', value: selectedCampaignMetrics.messages.sent },
                  { label: 'Delivered', value: selectedCampaignMetrics.messages.delivered },
                  { label: 'Read', value: selectedCampaignMetrics.messages.read },
                  { label: 'Failed', value: selectedCampaignMetrics.messages.failed },
                  { label: 'Pending', value: selectedCampaignMetrics.messages.pending },
                ]}
              >
                <CartesianGrid stroke="#e2e8f0" strokeDasharray="3 3" />
                <XAxis dataKey="label" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="value" fill="#0f172a" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </Card>
    </div>
  );
};
