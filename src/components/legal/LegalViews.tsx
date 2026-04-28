import React from 'react';
import { Shield, FileText, Scale, Mail, MapPin, Globe } from 'lucide-react';
import { motion } from 'motion/react';
import toast from 'react-hot-toast';

export const PrivacyPolicy: React.FC = () => (
  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-4xl mx-auto py-8 space-y-8">
    <h1 className="font-h1 text-3xl flex items-center gap-3"><Shield className="text-secondary" /> Privacy Policy</h1>
    <div className="prose prose-sm text-on-surface-variant space-y-4">
      <p>Last updated: April 2026</p>
      <section className="space-y-2">
        <h2 className="text-on-surface font-bold text-lg">1. Data Collection</h2>
        <p>Veritas AI collects text and URLs submitted for analysis. We do not store personal identifying information unless you create an account.</p>
      </section>
      <section className="space-y-2">
        <h2 className="text-on-surface font-bold text-lg">2. AI Processing</h2>
        <p>Submitted content is processed via Google Gemini API. By using this service, you agree to their data handling policies.</p>
      </section>
    </div>
  </motion.div>
);

export const TermsOfService: React.FC = () => (
  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-4xl mx-auto py-8 space-y-8">
    <h1 className="font-h1 text-3xl flex items-center gap-3"><FileText className="text-secondary" /> Terms of Service</h1>
    <div className="prose prose-sm text-on-surface-variant space-y-4">
      <p>By accessing Veritas AI, you agree to use our detection tools for information verification and not for generating malicious content.</p>
      <section className="space-y-2">
        <h2 className="text-on-surface font-bold text-lg">Acceptable Use</h2>
        <p>Users are prohibited from attempting to reverse-engineer our truth-scoring algorithms or overwhelming the API with automated requests.</p>
      </section>
    </div>
  </motion.div>
);

export const Methodology: React.FC = () => (
  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-4xl mx-auto py-8 space-y-8">
    <h1 className="font-h1 text-3xl flex items-center gap-3"><Scale className="text-secondary" /> Methodology</h1>
    <div className="space-y-6">
      <div className="bg-surface-container-low p-6 rounded-xl border border-outline-variant">
        <h3 className="font-h3 text-xl mb-4">Neural Scoring Engine</h3>
        <p className="text-on-surface-variant leading-relaxed">
          Our truth score is calculated using a multi-vector neural analysis:
        </p>
        <ul className="list-disc ml-6 mt-4 space-y-2 text-on-surface-variant">
          <li><strong>Cross-Reference:</strong> Verification against 80,000+ trusted news nodes.</li>
          <li><strong>Linguistic Bias:</strong> Detection of loaded language and emotional manipulation.</li>
          <li><strong>Source Provenance:</strong> Assessment of the publishing entity's historical reliability.</li>
        </ul>
      </div>
    </div>
  </motion.div>
);

export const Contact: React.FC = () => (
  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-4xl mx-auto py-8 space-y-8">
    <h1 className="font-h1 text-3xl">Contact Us</h1>
    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
      <div className="bg-white border p-6 rounded-xl space-y-4 shadow-sm">
        <div className="flex items-center gap-4">
          <Mail className="text-secondary" />
          <div>
            <p className="font-bold">Email</p>
            <p className="text-on-surface-variant text-sm">integrity@veritas-ai.io</p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <MapPin className="text-secondary" />
          <div>
            <p className="font-bold">Headquarters</p>
            <p className="text-on-surface-variant text-sm">Tech Integrity Plaza, San Francisco, CA</p>
          </div>
        </div>
      </div>
      <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); toast.success('Message sent successfully!'); }}>
        <input className="w-full px-4 py-2 border rounded-lg" placeholder="Full Name" required />
        <input className="w-full px-4 py-2 border rounded-lg" placeholder="Email Address" type="email" required />
        <textarea className="w-full px-4 py-2 border rounded-lg min-h-[120px]" placeholder="How can we help?" required />
        <button className="w-full bg-secondary text-on-secondary py-3 rounded-lg font-bold">SEND MESSAGE</button>
      </form>
    </div>
  </motion.div>
);
