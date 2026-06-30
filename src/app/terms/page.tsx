import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

export const metadata = {
  title: 'Terms of Service | Specter',
  description: 'Terms of Service for Specter',
};

export default function TermsPage() {
  return (
    <div className="min-h-[100dvh] bg-[#000000] text-[#FFFFFF] font-sans selection:bg-[#F97316]/30 selection:text-white">
      
      {/* Navbar */}
      <nav className="fixed top-0 w-full h-16 border-b border-[#1F1F1F] bg-[#000000]/80 backdrop-blur-md z-50 flex items-center px-6 md:px-12">
        <Link href="/" className="flex items-center gap-2 text-[#A1A1AA] hover:text-white transition-colors text-sm font-medium">
          <ArrowLeft className="w-4 h-4" />
          Back to Login
        </Link>
      </nav>

      {/* Content */}
      <main className="pt-32 pb-24 px-6 md:px-12 max-w-3xl mx-auto">
        <div className="mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#1F1F1F]/50 border border-[#2A2A2A] text-xs font-medium text-[#F97316] mb-6">
            Legal Information
          </div>
          <h1 className="text-4xl font-semibold tracking-tight mb-4">Terms of Service</h1>
          <p className="text-[#A1A1AA]">Last updated: June 27, 2026</p>
        </div>

        <div className="space-y-8 text-sm md:text-base leading-relaxed text-[#D4D4D8]">
          <section className="space-y-4">
            <h2 className="text-xl font-medium text-white">1. Acceptance of Terms</h2>
            <p>
              By accessing and using Specter (the "Service"), you accept and agree to be bound by the terms and provision of this agreement.
              If you do not agree to abide by the above, please do not use this service.
            </p>
          </section>

          <section className="space-y-4">
            <h2 className="text-xl font-medium text-white">2. Description of Service</h2>
            <p>
              Specter is an AI-powered legal operating system designed to manage matters, organize documents, and extract insights. 
              The Service is provided "as is" and "as available". We reserve the right to modify, suspend or discontinue the Service 
              with or without notice at any time and without any liability to you.
            </p>
          </section>

          <section className="space-y-4">
            <h2 className="text-xl font-medium text-white">3. User Conduct and Responsibilities</h2>
            <p>
              You are entirely responsible for the content of, and any harm resulting from, your submissions to the Service. 
              You agree not to use the Service for any unlawful purpose or in any way that interrupts, damages, or impairs the service.
            </p>
            <ul className="list-disc pl-5 space-y-2 text-[#A1A1AA]">
              <li>You must maintain the security of your account and password.</li>
              <li>You may not use the Service to upload sensitive client data without appropriate authorization.</li>
              <li>You are responsible for all activity occurring under your user account.</li>
            </ul>
          </section>

          <section className="space-y-4">
            <h2 className="text-xl font-medium text-white">4. Intellectual Property</h2>
            <p>
              The Service and its original content, features, and functionality are owned by Specter and are protected by international 
              copyright, trademark, patent, trade secret, and other intellectual property or proprietary rights laws.
            </p>
          </section>

          <section className="space-y-4">
            <h2 className="text-xl font-medium text-white">5. Limitation of Liability</h2>
            <p>
              In no event shall Specter, nor its directors, employees, partners, agents, suppliers, or affiliates, be liable for any 
              indirect, incidental, special, consequential or punitive damages, including without limitation, loss of profits, data, 
              use, goodwill, or other intangible losses, resulting from your access to or use of or inability to access or use the Service.
            </p>
          </section>
        </div>
      </main>
    </div>
  );
}
