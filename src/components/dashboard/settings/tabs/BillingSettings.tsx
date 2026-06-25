'use client';

import { CreditCard, Download, CheckCircle2 } from 'lucide-react';

export default function BillingSettings({ initialData }: { initialData?: any }) {
  const organization = initialData?.organization || {};
  const currentPlan = organization.tier || 'Free';
  const planDetails = {
    'Free': { price: '$0', desc: 'Up to 4 documents and 25 MB storage.' },
    'Pro': { price: '$99', desc: 'Advanced features and priority support.' },
    'Enterprise Firm': { price: '$499', desc: 'Unlimited cases, full AI Document Studio access.' }
  };
  const planInfo = planDetails[currentPlan as keyof typeof planDetails] || planDetails['Free'];
  const invoices: any[] = [];

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-xl font-semibold text-white tracking-tight flex items-center gap-2">
            <CreditCard className="w-5 h-5 text-[#F97316]" />
            Billing & Plans
          </h2>
          <p className="text-[#A1A1AA] text-[13px] mt-1">Manage your subscription, payment methods, and invoices.</p>
        </div>
      </div>

      {/* Current Plan Card */}
      <div className="bg-[#0A0A0A] border border-[#1F1F1F] rounded-xl overflow-hidden relative">
        <div className="absolute top-0 right-0 w-64 h-64 bg-[#F97316]/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
        <div className="p-6 md:p-8 relative z-10">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
            <div>
              <div className="inline-flex items-center px-2.5 py-1 rounded-full border border-[#F97316]/20 bg-[#F97316]/10 text-[#F97316] text-[11px] font-semibold uppercase tracking-wider mb-3">
                Current Plan
              </div>
              <h3 className="text-2xl font-bold text-white tracking-tight capitalize">{currentPlan} Plan</h3>
              <p className="text-[#A1A1AA] text-[13px] mt-1 max-w-md">
                {planInfo.desc}
              </p>
            </div>
            <div className="text-left md:text-right">
              <div className="text-3xl font-bold text-white tracking-tight">{planInfo.price}<span className="text-lg text-[#71717A] font-medium">/mo</span></div>
              <p className="text-[#A1A1AA] text-[11px] mt-1">Current active subscription</p>
            </div>
          </div>

          <div className="mt-8 pt-8 border-t border-[#1F1F1F] flex flex-col sm:flex-row justify-between items-center gap-4">
            <div className="flex items-center gap-2">
              <div className="w-10 h-6 bg-[#18181B] border border-[#333333] rounded flex items-center justify-center">
                <div className="w-6 h-3 bg-gradient-to-br from-blue-500 to-blue-700 rounded-sm"></div>
              </div>
              <div>
                <p className="text-[13px] font-medium text-white">Visa ending in 4242</p>
                <p className="text-[11px] text-[#A1A1AA]">Expires 12/25</p>
              </div>
            </div>
            <div className="flex gap-3 w-full sm:w-auto">
              <button className="flex-1 sm:flex-none px-4 py-2 bg-[#1F1F1F] hover:bg-[#27272A] border border-[#333333] text-white rounded-lg text-[13px] font-medium transition-colors">
                Update Payment
              </button>
              <button className="flex-1 sm:flex-none px-4 py-2 bg-[#F97316] hover:bg-[#EA580C] text-white rounded-lg text-[13px] font-medium transition-colors shadow-[0_0_15px_rgba(249,115,22,0.2)]">
                Manage Plan
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Billing History */}
      <div className="bg-[#0A0A0A] border border-[#1F1F1F] rounded-xl overflow-hidden">
        <div className="p-4 px-6 border-b border-[#1F1F1F] bg-[#050505]">
          <h3 className="text-[14px] font-semibold text-white">Billing History</h3>
        </div>
        <div className="divide-y divide-[#1F1F1F]">
          {invoices.length > 0 ? (
            invoices.map((invoice) => (
              <div key={invoice.id} className="p-4 px-6 flex items-center justify-between hover:bg-[#FFFFFF]/5 transition-colors">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-lg bg-[#1F1F1F] border border-[#333333] flex items-center justify-center text-[#A1A1AA]">
                    <FileText className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-[13px] font-medium text-white">{invoice.date}</p>
                    <p className="text-[11px] text-[#A1A1AA]">{invoice.id}</p>
                  </div>
                </div>
                <div className="flex items-center gap-6">
                  <div className="text-right hidden sm:block">
                    <p className="text-[13px] font-medium text-white">{invoice.amount}</p>
                    <div className="flex items-center justify-end gap-1 text-[11px] text-green-500">
                      <CheckCircle2 className="w-3 h-3" />
                      {invoice.status}
                    </div>
                  </div>
                  <button className="p-2 text-[#A1A1AA] hover:text-white hover:bg-[#1F1F1F] rounded-md transition-colors" title="Download Invoice">
                    <Download className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))
          ) : (
            <div className="p-8 text-center text-[#A1A1AA] text-[13px]">
              No past invoices available.
            </div>
          )}
        </div>
        <div className="p-4 border-t border-[#1F1F1F] bg-[#050505] flex justify-center">
          <button className="text-[12px] font-medium text-[#F97316] hover:text-[#EA580C] transition-colors">
            View All Invoices
          </button>
        </div>
      </div>
    </div>
  );
}

// Simple FileText icon stub for the invoice list
function FileText(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" />
      <polyline points="14 2 14 8 20 8" />
      <line x1="16" y1="13" x2="8" y2="13" />
      <line x1="16" y1="17" x2="8" y2="17" />
      <line x1="10" y1="9" x2="8" y2="9" />
    </svg>
  );
}
