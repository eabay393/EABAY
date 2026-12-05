import React, { useState } from 'react';
import { 
  FileText, Download, Calendar, Filter, CheckCircle2, 
  ArrowDownToLine, Table, RefreshCw, DollarSign, ShieldAlert 
} from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';

interface ReportTemplate {
  id: string;
  title: string;
  category: 'FINANCE' | 'OPERATIONS' | 'TAX' | 'MERCHANT';
  description: string;
  frequency: string;
  lastGenerated: string;
}

const REPORT_TEMPLATES: ReportTemplate[] = [
  {
    id: 'rep-ledger',
    title: 'Consolidated Transaction Ledger',
    category: 'FINANCE',
    description: 'Line-by-line financial audit of all customer debits, credits, fees and payouts',
    frequency: 'Daily / On-Demand',
    lastGenerated: 'Today, 06:00'
  },
  {
    id: 'rep-merchant-settle',
    title: 'Merchant Payout & Settlement Statement',
    category: 'MERCHANT',
    description: 'Weekly breakdown of gross sales, net commission withholding, and banking payouts per store',
    frequency: 'Weekly',
    lastGenerated: 'Yesterday'
  },
  {
    id: 'rep-vat',
    title: 'Platform VAT & Sales Tax Ledger',
    category: 'TAX',
    description: 'Jurisdictional tax collections categorized by South Africa (SARS), East Africa, and UK',
    frequency: 'Monthly',
    lastGenerated: '1 Oct 2026'
  },
  {
    id: 'rep-delivery-sla',
    title: 'Courier & Rider Dispatch Audit',
    category: 'OPERATIONS',
    description: 'Courier route distances, pickup delays, tip disbursements, and delivery completion times',
    frequency: 'Daily',
    lastGenerated: 'Today, 04:00'
  },
  {
    id: 'rep-refunds',
    title: 'Customer Refund & Dispute Registry',
    category: 'FINANCE',
    description: 'Audit log of all processed and rejected refund requests with reason tags and admin sign-offs',
    frequency: 'On-Demand',
    lastGenerated: '2 days ago'
  }
];

export const AdminReportsPanel: React.FC = () => {
  const { orders = [], settlementRecords = [], currentLocation } = useAppStore();
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [downloadSuccess, setDownloadSuccess] = useState<string | null>(null);

  const handleDownloadCSV = (template: ReportTemplate) => {
    // Generate realistic CSV content
    let csvContent = 'data:text/csv;charset=utf-8,';
    
    if (template.id === 'rep-ledger') {
      csvContent += 'Timestamp,Transaction ID,Entity Type,Gross Amount,Platform Fee,Net Payout,Status\n';
      orders.forEach((o, i) => {
        const total = o.totalAmount || o.total || 45.00;
        const fee = (total * 0.12).toFixed(2);
        const net = (total - parseFloat(fee)).toFixed(2);
        csvContent += `${new Date(o.createdAt || Date.now()).toISOString()},TXN-2026-${1000 + i},ORDER,${total},${fee},${net},CLEARED\n`;
      });
    } else if (template.id === 'rep-merchant-settle') {
      csvContent += 'Settlement ID,Merchant Name,Gross Sales,Commission (12%),Refunds,Net Payable,Status\n';
      csvContent += 'SET-901,Mama Put Kitchen,14200.00,1704.00,120.00,12376.00,PAID\n';
      csvContent += 'SET-902,Rosebank Grocers,8400.00,1008.00,0.00,7392.00,PAID\n';
      csvContent += 'SET-903,Sandton Print Hub,3200.00,384.00,50.00,2766.00,PROCESSING\n';
    } else {
      csvContent += 'Audit ID,Category,Entity Ref,Amount,Date,Admin Authorizer\n';
      csvContent += `AUD-401,${template.category},GEN-REG,500.00,${new Date().toLocaleDateString()},STAFF_ADMIN\n`;
    }

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `${template.id}_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    setDownloadSuccess(`Generated and downloaded ${template.title} (.CSV)`);
    setTimeout(() => setDownloadSuccess(null), 4000);
  };

  const filtered = REPORT_TEMPLATES.filter(r => 
    selectedCategory === 'ALL' || r.category === selectedCategory
  );

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      
      {/* Header */}
      <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="p-1.5 bg-purple-500/10 text-purple-600 rounded-lg">
              <FileText className="w-4 h-4" />
            </span>
            <span className="text-xs font-black uppercase tracking-wider text-slate-500">
              Audit & Compliance Registry
            </span>
          </div>
          <h2 className="text-xl font-black text-slate-900 font-display">Financial & Operational Reports</h2>
          <p className="text-xs text-slate-500">Export regulatory audit trails, settlements, and tax filings</p>
        </div>

        {/* Category Filter Pills */}
        <div className="flex gap-2">
          {['ALL', 'FINANCE', 'MERCHANT', 'TAX', 'OPERATIONS'].map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-xl text-xs font-black transition-all ${
                selectedCategory === cat 
                  ? 'bg-[#0F172A] text-white shadow-xs' 
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {downloadSuccess && (
        <div className="p-4 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-2xl text-xs font-bold flex items-center gap-2 animate-in fade-in">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          {downloadSuccess}
        </div>
      )}

      {/* Reports List */}
      <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-4">
        <h3 className="font-black text-slate-900 text-base">Standard System Statements</h3>

        <div className="divide-y divide-slate-100">
          {filtered.map(report => (
            <div key={report.id} className="py-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-2xl bg-slate-100 text-slate-700 flex items-center justify-center shrink-0 mt-0.5">
                  <FileText className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="font-black text-sm text-slate-900">{report.title}</h4>
                    <span className="text-[10px] font-black uppercase px-2 py-0.5 bg-slate-100 text-slate-700 rounded-md">
                      {report.category}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-1 max-w-xl leading-relaxed">
                    {report.description}
                  </p>
                  <p className="text-[11px] text-slate-400 font-bold mt-1.5">
                    Schedule: {report.frequency} • Last Run: {report.lastGenerated}
                  </p>
                </div>
              </div>

              <button
                onClick={() => handleDownloadCSV(report)}
                className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-900 rounded-xl text-xs font-black flex items-center gap-2 transition-colors self-end sm:self-center shrink-0"
              >
                <Download className="w-4 h-4 text-emerald-600" />
                <span>Export CSV</span>
              </button>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
};
