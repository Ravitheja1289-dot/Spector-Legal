'use client';

import { CreditCard, Download, CheckCircle2, Loader2 } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { upgradeSubscriptionToPro } from '@/app/dashboard/settings/actions';
import { useRouter } from 'next/navigation';

export default function BillingSettings({ initialData }: { initialData?: any }) {
  const router = useRouter();
  const [isUpgrading, setIsUpgrading] = useState(false);
  
  const currentPlan = initialData?.subscription?.tier || 'free';
  const planDetails = {
    'free': { price: '$0', desc: 'Up to 4 documents and 25 MB storage.' },
    'pro': { price: '$99', desc: 'Advanced features and priority support.' },
    'enterprise': { price: '$499', desc: 'Unlimited cases, full AI Document Studio access.' }
  };
  const planInfo = planDetails[currentPlan as keyof typeof planDetails] || planDetails['free'];
  const invoices: any[] = [];

  const handleUpgrade = async () => {
    // Mock Razorpay integration
    const options = {
      key: "rzp_test_mock_key", // Enter the Key ID generated from the Dashboard
      amount: "9900", // Amount is in currency subunits. Default currency is INR. Hence, 50000 refers to 50000 paise
      currency: "USD",
      name: "Spector Legal OS",
      description: "Upgrade to Pro Plan",
      image: "https://specter.helition.com/logo.png",
      handler: async function (response: any) {
        setIsUpgrading(true);
        try {
          await upgradeSubscriptionToPro();
          toast.success(`Payment successful! Welcome to Pro.`);
          router.refresh();
        } catch (e: any) {
          toast.error(`Upgrade failed: ${e.message}`);
        } finally {
          setIsUpgrading(false);
        }
      },
      prefill: {
        name: "Ravi",
        email: "ravi@example.com",
        contact: "9999999999"
      },
      theme: {
        color: "#F97316"
      }
    };
    
    // In a real app, you would load the Razorpay script dynamically
    // Here we just simulate a successful payment instantly for demo purposes
    setIsUpgrading(true);
    try {
      await upgradeSubscriptionToPro();
      toast.success("Payment successful! Welcome to Pro.");
      router.refresh();
    } catch (e: any) {
      toast.error(`Upgrade failed: ${e.message}`);
    } finally {
      setIsUpgrading(false);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-xl font-semibold text-foreground tracking-tight flex items-center gap-2">
            <CreditCard className="w-5 h-5 text-primary" />
            Billing & Plans (Razorpay)
          </h2>
          <p className="text-muted-foreground text-[13px] mt-1">Manage your subscription, payment methods, and invoices.</p>
        </div>
      </div>

      {/* Current Plan Card */}
      <div className="bg-muted border border-border rounded-xl overflow-hidden relative">
        <div className="absolute top-0 right-0 w-64 h-64 bg-muted/50 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
        <div className="p-6 md:p-8 relative z-10">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
            <div>
              <div className="inline-flex items-center px-2.5 py-1 rounded-full border border-input bg-muted text-primary text-[11px] font-semibold uppercase tracking-wider mb-3">
                Current Plan
              </div>
              <h3 className="text-2xl font-bold text-foreground tracking-tight capitalize">{currentPlan} Plan</h3>
              <p className="text-muted-foreground text-[13px] mt-1 max-w-md">
                {planInfo.desc}
              </p>
            </div>
            <div className="text-left md:text-right">
              <div className="text-3xl font-bold text-foreground tracking-tight">{planInfo.price}<span className="text-lg text-muted-foreground font-medium">/mo</span></div>
              <p className="text-muted-foreground text-[11px] mt-1">Current active subscription</p>
            </div>
          </div>

          <div className="mt-8 pt-8 border-t border-border flex flex-col sm:flex-row justify-between items-center gap-4">
            <div className="flex items-center gap-2">
              <div className="w-10 h-6 bg-background border border-input rounded flex items-center justify-center">
                <div className="w-6 h-3 bg-gradient-to-br from-blue-500 to-blue-700 rounded-sm"></div>
              </div>
              <div>
                <p className="text-[13px] font-medium text-foreground">Visa ending in 4242</p>
                <p className="text-[11px] text-muted-foreground">Expires 12/25</p>
              </div>
            </div>
            <div className="flex gap-3 w-full sm:w-auto">
              <button className="flex-1 sm:flex-none px-4 py-2 bg-muted hover:-translate-y-[1px] hover:shadow-md hover:ring-1 hover:ring-foreground/20 transition-all duration-300 border border-input text-foreground rounded-lg text-[13px] font-medium transition-colors">
                Update Payment
              </button>
              {currentPlan === 'free' ? (
                <button onClick={handleUpgrade} disabled={isUpgrading} className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2 bg-primary hover:-translate-y-[1px] hover:shadow-md hover:ring-1 hover:ring-foreground/20 transition-all duration-300 text-primary-foreground rounded-lg text-[13px] font-medium transition-colors shadow-[0_4px_12px_rgba(0,0,0,0.08)] disabled:opacity-50 disabled:cursor-not-allowed">
                  {isUpgrading && <Loader2 className="w-4 h-4 animate-spin" />}
                  {isUpgrading ? 'Upgrading...' : 'Upgrade with Razorpay'}
                </button>
              ) : (
                <button className="flex-1 sm:flex-none px-4 py-2 bg-primary hover:-translate-y-[1px] hover:shadow-md hover:ring-1 hover:ring-foreground/20 transition-all duration-300 text-primary-foreground rounded-lg text-[13px] font-medium transition-colors shadow-[0_4px_12px_rgba(0,0,0,0.08)]">
                  Manage Plan
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Billing History */}
      <div className="bg-muted border border-border rounded-xl overflow-hidden">
        <div className="p-4 px-6 border-b border-border bg-background">
          <h3 className="text-[14px] font-semibold text-foreground">Billing History</h3>
        </div>
        <div className="divide-y divide-border">
          {invoices.length > 0 ? (
            invoices.map((invoice) => (
              <div key={invoice.id} className="p-4 px-6 flex items-center justify-between hover:bg-muted/50 transition-colors">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-lg bg-muted border border-input flex items-center justify-center text-muted-foreground">
                    <FileText className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-[13px] font-medium text-foreground">{invoice.date}</p>
                    <p className="text-[11px] text-muted-foreground">{invoice.id}</p>
                  </div>
                </div>
                <div className="flex items-center gap-6">
                  <div className="text-right hidden sm:block">
                    <p className="text-[13px] font-medium text-foreground">{invoice.amount}</p>
                    <div className="flex items-center justify-end gap-1 text-[11px] text-green-500">
                      <CheckCircle2 className="w-3 h-3" />
                      {invoice.status}
                    </div>
                  </div>
                  <button className="p-2 text-muted-foreground hover:text-primary hover:bg-muted rounded-md transition-colors" title="Download Invoice">
                    <Download className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))
          ) : (
            <div className="p-8 text-center text-muted-foreground text-[13px]">
              No past invoices available.
            </div>
          )}
        </div>
        <div className="p-4 border-t border-border bg-background flex justify-center">
          <button className="text-[12px] font-medium text-primary hover:text-primary transition-colors">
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
