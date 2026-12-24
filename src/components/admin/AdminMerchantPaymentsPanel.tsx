import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  RefreshCcw,
  Search,
  ShieldCheck,
  Store,
  UtensilsCrossed,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import {
  listAllMerchantPaymentConfigs,
  validateMerchantPaymentConfig,
  type MerchantPaymentConfig,
} from '../../lib/merchantPaymentService';

interface MergedMerchantPaymentRow {
  businessId: string;
  businessName: string;
  businessType: 'RESTAURANT' | 'SHOP' | 'LUCKY';
  ownerId: string;
  status: 'ACTIVE' | 'INCOMPLETE' | 'UNCONFIGURED';
  enabledMethods: string[];
  errors: string[];
  updatedAt?: number;
  config: MerchantPaymentConfig | null;
}

function maskSensitive(value?: string): string {
  const clean = (value || '').trim();
  if (!clean) return '—';
  if (clean.length <= 4) return '••••';
  return `${'•'.repeat(Math.min(8, clean.length - 4))}${clean.slice(-4)}`;
}

export const AdminMerchantPaymentsPanel: React.FC = () => {
  const { restaurants = [], shops = [], isAdminVerified } = useAppStore();
  const [configs, setConfigs] = useState<MerchantPaymentConfig[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'ACTIVE' | 'INCOMPLETE' | 'UNCONFIGURED'>('ALL');
  const [typeFilter, setTypeFilter] = useState<'ALL' | 'RESTAURANT' | 'SHOP' | 'LUCKY'>('ALL');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});

  const loadData = async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const remote = await listAllMerchantPaymentConfigs();
      setConfigs(remote);
    } catch (err: any) {
      setLoadError(err?.message || 'Unable to load merchant payment configurations.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAdminVerified) {
      void loadData();
    }
  }, [isAdminVerified]);

  const rows = useMemo<MergedMerchantPaymentRow[]>(() => {
    const byId = new Map<string, MergedMerchantPaymentRow>();

    // 1. Seed from saved merchantPaymentMethods docs
    for (const cfg of configs) {
      const validation = validateMerchantPaymentConfig(cfg);
      byId.set(cfg.merchantId, {
        businessId: cfg.merchantId,
        businessName: cfg.merchantName || cfg.merchantId,
        businessType: cfg.merchantType || 'SHOP',
        ownerId: cfg.ownerId || '—',
        status: validation.status,
        enabledMethods: validation.enabledMethods,
        errors: validation.errors,
        updatedAt: cfg.updatedAt,
        config: cfg,
      });
    }

    // 2. Include restaurants without payment configs so admins spot gaps immediately
    for (const r of restaurants) {
      if (!byId.has(r.id)) {
        byId.set(r.id, {
          businessId: r.id,
          businessName: r.name,
          businessType: 'RESTAURANT',
          ownerId: r.ownerId || '—',
          status: 'UNCONFIGURED',
          enabledMethods: [],
          errors: ['Restaurant has not saved payment settings yet.'],
          updatedAt: r.createdAt,
          config: null,
        });
      } else {
        const existing = byId.get(r.id)!;
        if (!existing.businessName || existing.businessName === existing.businessId) {
          existing.businessName = r.name;
        }
        if (existing.ownerId === '—' && r.ownerId) {
          existing.ownerId = r.ownerId;
        }
      }
    }

    // 3. Include shops without payment configs
    for (const s of shops) {
      if (!byId.has(s.id)) {
        byId.set(s.id, {
          businessId: s.id,
          businessName: s.name,
          businessType: 'SHOP',
          ownerId: s.ownerId || '—',
          status: 'UNCONFIGURED',
          enabledMethods: [],
          errors: ['Shop has not saved payment settings yet.'],
          updatedAt: s.createdAt,
          config: null,
        });
      } else {
        const existing = byId.get(s.id)!;
        if (!existing.businessName || existing.businessName === existing.businessId) {
          existing.businessName = s.name;
        }
        if (existing.ownerId === '—' && s.ownerId) {
          existing.ownerId = s.ownerId;
        }
      }
    }

    return Array.from(byId.values()).sort((a, b) => {
      const rank = { INCOMPLETE: 0, ACTIVE: 1, UNCONFIGURED: 2 };
      if (rank[a.status] !== rank[b.status]) return rank[a.status] - rank[b.status];
      return (b.updatedAt || 0) - (a.updatedAt || 0);
    });
  }, [configs, restaurants, shops]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rows.filter((row) => {
      if (statusFilter !== 'ALL' && row.status !== statusFilter) return false;
      if (typeFilter !== 'ALL' && row.businessType !== typeFilter) return false;
      if (!q) return true;
      return (
        row.businessName.toLowerCase().includes(q) ||
        row.businessId.toLowerCase().includes(q) ||
        row.ownerId.toLowerCase().includes(q) ||
        row.enabledMethods.some((m) => m.toLowerCase().includes(q))
      );
    });
  }, [rows, search, statusFilter, typeFilter]);

  const counts = useMemo(
    () => ({
      total: rows.length,
      active: rows.filter((r) => r.status === 'ACTIVE').length,
      incomplete: rows.filter((r) => r.status === 'INCOMPLETE').length,
      unconfigured: rows.filter((r) => r.status === 'UNCONFIGURED').length,
    }),
    [rows]
  );

  if (!isAdminVerified) {
    return (
      <div className="bg-rose-50 border border-rose-200 rounded-2xl p-6 text-rose-800 text-xs font-bold">
        Administrator verification is required to view seller payment configurations.
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <div className="flex items-center gap-2 text-emerald-700 text-[11px] font-black uppercase tracking-wider mb-1">
              <ShieldCheck className="w-4 h-4" />
              <span>Admin Payment Management</span>
            </div>
            <h2 className="text-2xl font-black text-slate-900 font-display">
              Seller Payment Configurations
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Monitor configured Bank Transfer, Shop2Shop, Kazang, Flash Voucher, and Cash methods across all restaurants, shops, and Lucky sellers.
            </p>
          </div>
          <button
            type="button"
            onClick={() => void loadData()}
            disabled={loading}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-black cursor-pointer disabled:opacity-50 shrink-0 self-start"
          >
            <RefreshCcw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>

        {/* KPI Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
            <p className="text-[10px] font-black uppercase tracking-wider text-slate-500">Total Businesses</p>
            <p className="text-2xl font-black text-slate-900 mt-1">{counts.total}</p>
          </div>
          <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200">
            <p className="text-[10px] font-black uppercase tracking-wider text-emerald-700">Active & Valid</p>
            <p className="text-2xl font-black text-emerald-900 mt-1">{counts.active}</p>
          </div>
          <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200">
            <p className="text-[10px] font-black uppercase tracking-wider text-amber-700">Config Errors</p>
            <p className="text-2xl font-black text-amber-900 mt-1">{counts.incomplete}</p>
          </div>
          <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200">
            <p className="text-[10px] font-black uppercase tracking-wider text-rose-700">Unconfigured</p>
            <p className="text-2xl font-black text-rose-900 mt-1">{counts.unconfigured}</p>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search business name, ID, seller ID, or payment method..."
              className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value as any)}
            className="px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800"
          >
            <option value="ALL">All Types</option>
            <option value="RESTAURANT">Restaurants</option>
            <option value="SHOP">Shops</option>
            <option value="LUCKY">EABAY Lucky</option>
          </select>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as any)}
            className="px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800"
          >
            <option value="ALL">All Statuses</option>
            <option value="ACTIVE">Active</option>
            <option value="INCOMPLETE">Incomplete / Errors</option>
            <option value="UNCONFIGURED">Unconfigured</option>
          </select>
        </div>

        {loadError && (
          <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-bold flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{loadError}</span>
          </div>
        )}

        {loading ? (
          <div className="py-12 flex items-center justify-center gap-2 text-xs font-bold text-slate-500">
            <Loader2 className="w-4 h-4 animate-spin text-emerald-600" />
            <span>Loading seller payment configurations from Firestore...</span>
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-12 text-center text-slate-400 text-xs font-bold">
            No businesses match the current filter.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[820px]">
              <thead>
                <tr className="border-b border-slate-200 text-[10px] font-black uppercase tracking-wider text-slate-400">
                  <th className="py-3 px-3">Business</th>
                  <th className="py-3 px-3">Business ID / Seller ID</th>
                  <th className="py-3 px-3">Enabled Methods</th>
                  <th className="py-3 px-3">Status</th>
                  <th className="py-3 px-3">Last Updated</th>
                  <th className="py-3 px-3">Configuration Errors</th>
                  <th className="py-3 px-3 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {filtered.map((row) => {
                  const isExpanded = expandedId === row.businessId;
                  const isRevealed = Boolean(revealedIds[row.businessId]);
                  const TypeIcon =
                    row.businessType === 'RESTAURANT'
                      ? UtensilsCrossed
                      : row.businessType === 'LUCKY'
                        ? Sparkles
                        : Store;

                  return (
                    <React.Fragment key={row.businessId}>
                      <tr className="hover:bg-slate-50/70 align-top">
                        <td className="py-3.5 px-3">
                          <div className="flex items-start gap-2">
                            <TypeIcon className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" />
                            <div>
                              <p className="font-black text-slate-900">{row.businessName}</p>
                              <span className="text-[10px] font-bold text-slate-500 uppercase">
                                {row.businessType}
                              </span>
                            </div>
                          </div>
                        </td>
                        <td className="py-3.5 px-3 font-mono text-[11px] text-slate-600 space-y-0.5">
                          <p title="Business ID">B: {row.businessId}</p>
                          <p title="Seller UID" className="text-slate-400">
                            S: {row.ownerId}
                          </p>
                        </td>
                        <td className="py-3.5 px-3">
                          {row.enabledMethods.length === 0 ? (
                            <span className="text-slate-400 italic">None</span>
                          ) : (
                            <div className="flex flex-wrap gap-1">
                              {row.enabledMethods.map((method) => (
                                <span
                                  key={method}
                                  className="px-2 py-0.5 rounded-md bg-emerald-50 border border-emerald-200 text-emerald-800 text-[10px] font-bold"
                                >
                                  {method}
                                </span>
                              ))}
                            </div>
                          )}
                        </td>
                        <td className="py-3.5 px-3">
                          {row.status === 'ACTIVE' && (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-black">
                              <CheckCircle2 className="w-3 h-3" /> Active
                            </span>
                          )}
                          {row.status === 'INCOMPLETE' && (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-100 text-amber-800 text-[10px] font-black">
                              <AlertTriangle className="w-3 h-3" /> Incomplete
                            </span>
                          )}
                          {row.status === 'UNCONFIGURED' && (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-100 text-slate-600 text-[10px] font-black">
                              <XCircle className="w-3 h-3" /> Unconfigured
                            </span>
                          )}
                        </td>
                        <td className="py-3.5 px-3 text-slate-600 whitespace-nowrap">
                          {row.updatedAt ? new Date(row.updatedAt).toLocaleString() : '—'}
                        </td>
                        <td className="py-3.5 px-3 max-w-[240px]">
                          {row.errors.length === 0 ? (
                            <span className="text-emerald-700 font-bold text-[11px]">No issues</span>
                          ) : (
                            <ul className="list-disc list-inside text-[11px] text-rose-700 space-y-0.5">
                              {row.errors.map((err, i) => (
                                <li key={i}>{err}</li>
                              ))}
                            </ul>
                          )}
                        </td>
                        <td className="py-3.5 px-3 text-right">
                          {row.config ? (
                            <button
                              type="button"
                              onClick={() => setExpandedId(isExpanded ? null : row.businessId)}
                              className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-[11px] font-bold cursor-pointer"
                            >
                              {isExpanded ? 'Hide' : 'Inspect'}
                            </button>
                          ) : (
                            <span className="text-[10px] text-slate-400">No record</span>
                          )}
                        </td>
                      </tr>

                      {isExpanded && row.config && (
                        <tr className="bg-slate-50">
                          <td colSpan={7} className="p-4">
                            <div className="flex items-center justify-between mb-3">
                              <p className="text-[11px] font-black uppercase tracking-wider text-slate-600">
                                Admin-Only Payment Account Review (Masked by Default)
                              </p>
                              <button
                                type="button"
                                onClick={() =>
                                  setRevealedIds((prev) => ({
                                    ...prev,
                                    [row.businessId]: !prev[row.businessId],
                                  }))
                                }
                                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-white border border-slate-200 text-[11px] font-bold text-slate-700 cursor-pointer"
                              >
                                {isRevealed ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                                <span>{isRevealed ? 'Mask Numbers' : 'Reveal Account Numbers'}</span>
                              </button>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 text-[11px]">
                              <div className="p-3 rounded-xl bg-white border border-slate-200 space-y-1">
                                <p className="font-black text-slate-800">
                                  Bank Transfer ({row.config.bankTransfer.enabled ? 'ON' : 'OFF'})
                                </p>
                                <p>Bank: {row.config.bankTransfer.bankName || '—'}</p>
                                <p>Holder: {row.config.bankTransfer.accountHolder || '—'}</p>
                                <p className="font-mono">
                                  Acct:{' '}
                                  {isRevealed
                                    ? row.config.bankTransfer.accountNumber || '—'
                                    : maskSensitive(row.config.bankTransfer.accountNumber)}
                                </p>
                                <p>Branch: {row.config.bankTransfer.branchCode || '—'}</p>
                              </div>
                              <div className="p-3 rounded-xl bg-white border border-slate-200 space-y-1">
                                <p className="font-black text-slate-800">
                                  Shop2Shop ({row.config.shop2shop.enabled ? 'ON' : 'OFF'})
                                </p>
                                <p className="font-mono">
                                  Ref:{' '}
                                  {isRevealed
                                    ? row.config.shop2shop.referenceNumber || '—'
                                    : maskSensitive(row.config.shop2shop.referenceNumber)}
                                </p>
                                <p>Recipient: {row.config.shop2shop.recipientName || '—'}</p>
                              </div>
                              <div className="p-3 rounded-xl bg-white border border-slate-200 space-y-1">
                                <p className="font-black text-slate-800">
                                  Kazang ({row.config.kazang.enabled ? 'ON' : 'OFF'})
                                </p>
                                <p className="font-mono">
                                  Ref:{' '}
                                  {isRevealed
                                    ? row.config.kazang.referenceNumber || '—'
                                    : maskSensitive(row.config.kazang.referenceNumber)}
                                </p>
                                <p>Recipient: {row.config.kazang.recipientName || '—'}</p>
                              </div>
                              <div className="p-3 rounded-xl bg-white border border-slate-200 space-y-1">
                                <p className="font-black text-slate-800">
                                  Flash Voucher ({row.config.flash.enabled ? 'ON' : 'OFF'})
                                </p>
                                <p className="font-mono">
                                  Ref:{' '}
                                  {isRevealed
                                    ? row.config.flash.referenceNumber || '—'
                                    : maskSensitive(row.config.flash.referenceNumber)}
                                </p>
                                <p>Recipient: {row.config.flash.recipientName || '—'}</p>
                              </div>
                              <div className="p-3 rounded-xl bg-white border border-slate-200 space-y-1">
                                <p className="font-black text-slate-800">
                                  Cash ({row.config.cash.enabled ? 'ON' : 'OFF'})
                                </p>
                                <p>Collection: {row.config.cash.allowCollection ? 'Yes' : 'No'}</p>
                                <p>Delivery: {row.config.cash.allowDelivery ? 'Yes' : 'No'}</p>
                              </div>
                              <div className="p-3 rounded-xl bg-white border border-slate-200 space-y-1">
                                <p className="font-black text-slate-800">Currency & Contact</p>
                                <p>Currency: {row.config.currency}</p>
                                <p>Seller WhatsApp: {row.config.whatsapp || '—'}</p>
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
