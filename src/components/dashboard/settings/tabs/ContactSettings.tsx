'use client';

import { Mail, Clock, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function ContactSettings({ initialData }: { initialData: any }) {
  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col gap-2">
        <h2 className="text-xl font-semibold tracking-tight text-foreground flex items-center gap-2">
          <Mail className="w-5 h-5 text-primary" />
          Contact Support
        </h2>
        <p className="text-[13px] text-muted-foreground leading-relaxed">
          We are dedicated to providing world-class support for Specter Legal OS. Whether you have a feature request, found a bug, or need account assistance, we are here to help.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {/* Support Guarantee Card */}
        <div className="bg-card border border-border rounded-xl p-5 shadow-sm relative overflow-hidden group">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent pointer-events-none" />
          <div className="flex items-start gap-4 relative">
            <div className="p-2 bg-primary/10 rounded-lg text-primary">
              <Clock className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-semibold text-[15px] mb-1">24-Hour Response Guarantee</h3>
              <p className="text-[13px] text-muted-foreground">
                We guarantee a personalized response to all support inquiries within 24 hours, completely backed by our team.
              </p>
            </div>
          </div>
        </div>

        {/* Priority Support Card */}
        <div className="bg-card border border-border rounded-xl p-5 shadow-sm relative overflow-hidden">
          <div className="flex items-start gap-4">
            <div className="p-2 bg-emerald-500/10 rounded-lg text-emerald-500">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-semibold text-[15px] mb-1">100% Proof Resolution</h3>
              <p className="text-[13px] text-muted-foreground">
                We don't just respond—we resolve. You will receive actionable updates and 100% proof of resolution for your issues.
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-8 border border-border rounded-xl p-8 bg-muted/30 flex flex-col items-center justify-center text-center space-y-4">
        <div className="p-4 bg-background border border-border rounded-full shadow-sm mb-2">
          <Mail className="w-8 h-8 text-foreground" />
        </div>
        <div>
          <h3 className="text-lg font-medium">Email our team directly</h3>
          <p className="text-sm text-muted-foreground mt-1 max-w-sm">
            Click below to open your email client and send us a message. We're ready to help!
          </p>
        </div>
        <Button 
          size="lg" 
          className="mt-4 gap-2 px-8" 
          onClick={() => window.open("https://mail.google.com/mail/u/0/?fs=1&to=contact@helition.com&su=I'm+facing+an+issue+regarding+this&body=Please+describe+your+issue+or+feature+request+in+detail+below:%0A%5BDescribe+your+issue+here%5D%0A%0A%0A*+Please+attach+any+screenshots,+documents,+or+proofs+to+this+email+if+possible.&tf=cm", "_blank")}
        >
          <Mail className="w-4 h-4" />
          contact@helition.com
        </Button>
      </div>
    </div>
  );
}
