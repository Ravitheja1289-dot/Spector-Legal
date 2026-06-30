import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

export const metadata = {
  title: 'Privacy Policy | Specter',
  description: 'Privacy Policy for Specter',
};

export default function PrivacyPage() {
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
          <h1 className="text-4xl font-semibold tracking-tight mb-4">Privacy Policy</h1>
          <p className="text-[#A1A1AA]">Last updated: June 27, 2026</p>
        </div>

        <div className="space-y-8 text-sm md:text-base leading-relaxed text-[#D4D4D8]">
          <section className="space-y-4">
            <h2 className="text-xl font-medium text-white">1. Information We Collect</h2>
            <p>
              When you use Specter, we collect information that you provide directly to us, including but not limited to:
            </p>
            <ul className="list-disc pl-5 space-y-2 text-[#A1A1AA]">
              <li>Account information (name, email address, password).</li>
              <li>Legal documents, matters, and text you upload for processing.</li>
              <li>Usage data, analytics, and interaction with our platform.</li>
            </ul>
          </section>

          <section className="space-y-4">
            <h2 className="text-xl font-medium text-white">2. How We Use Your Information</h2>
            <p>
              We use the information we collect to operate, maintain, and improve our Service. Specifically, we use it to:
            </p>
            <ul className="list-disc pl-5 space-y-2 text-[#A1A1AA]">
              <li>Provide AI-powered insights on your legal documents.</li>
              <li>Communicate with you regarding your account or updates to the Service.</li>
              <li>Monitor and analyze trends, usage, and activities to improve user experience.</li>
            </ul>
          </section>

          <section className="space-y-4">
            <h2 className="text-xl font-medium text-white">3. Data Security and Confidentiality</h2>
            <p>
              Given the sensitive nature of legal documents, security is our top priority. We implement industry-standard 
              security measures to protect your personal information and documents from unauthorized access, alteration, 
              disclosure, or destruction. However, no internet-based service can be 100% secure, and we cannot guarantee 
              absolute security.
            </p>
          </section>

          <section className="space-y-4">
            <h2 className="text-xl font-medium text-white">4. Data Sharing and Disclosure</h2>
            <p>
              We do not sell, trade, or otherwise transfer your personally identifiable information to outside parties. 
              This does not include trusted third parties who assist us in operating our website or conducting our business 
              (such as hosting providers and AI processors), so long as those parties agree to keep this information strictly confidential.
            </p>
          </section>

          <section className="space-y-4">
            <h2 className="text-xl font-medium text-white">5. Your Rights</h2>
            <p>
              You have the right to access, update, or delete the personal information we have on you. 
              You can exercise these rights directly within your account settings or by contacting our support team.
            </p>
          </section>
        </div>
      </main>
    </div>
  );
}
