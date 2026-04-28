import React from 'react';
import { Shield, Brain, Globe, Scale, Users, Award } from 'lucide-react';
import { motion } from 'motion/react';

export const About: React.FC = () => {
  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="flex flex-col gap-12 max-w-4xl mx-auto py-8"
    >
      <div className="text-center space-y-4">
        <h1 className="font-h1 text-4xl text-on-background">Truth in the Age of AI</h1>
        <p className="text-xl text-on-surface-variant max-w-2xl mx-auto">
          Veritas AI is a global initiative dedicated to preserving information integrity through advanced neural analysis and decentralized fact-checking.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="flex flex-col items-center text-center gap-3">
          <div className="w-12 h-12 rounded-full bg-secondary/10 flex items-center justify-center text-secondary">
            <Brain className="w-6 h-6" />
          </div>
          <h3 className="font-h3 text-lg">Neural Verification</h3>
          <p className="text-sm text-on-surface-variant">Proprietary LLM models trained specifically on misinformation patterns and logical fallacies.</p>
        </div>
        <div className="flex flex-col items-center text-center gap-3">
          <div className="w-12 h-12 rounded-full bg-secondary/10 flex items-center justify-center text-secondary">
            <Globe className="w-6 h-6" />
          </div>
          <h3 className="font-h3 text-lg">Global Database</h3>
          <p className="text-sm text-on-surface-variant">Cross-referenced with over 80k verified news organizations and academic journals.</p>
        </div>
        <div className="flex flex-col items-center text-center gap-3">
          <div className="w-12 h-12 rounded-full bg-secondary/10 flex items-center justify-center text-secondary">
            <Scale className="w-6 h-6" />
          </div>
          <h3 className="font-h3 text-lg">Unbiased Analysis</h3>
          <p className="text-sm text-on-surface-variant">Strict non-partisan algorithmic auditing to ensure objectivity in every scan.</p>
        </div>
      </div>

      <section className="bg-surface-container-low rounded-2xl p-8 border border-outline-variant">
        <h2 className="font-h2 text-2xl mb-6">Our Mission</h2>
        <div className="space-y-6 text-on-surface-variant">
          <p>
            In an era where synthetic content and coordinated disinformation campaigns can spread faster than the truth, Veritas AI provides the tools necessary for citizens, journalists, and researchers to verify the information they consume.
          </p>
          <p>
            We believe that access to accurate, verified information is a fundamental right. Our platform uses state-of-the-art AI to identify bias, sensationalism, and factual inaccuracies, providing users with a clear "Truth Score" for any piece of content.
          </p>
        </div>
      </section>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="flex items-start gap-4 p-6 bg-white border border-outline-variant rounded-xl">
          <Users className="w-8 h-8 text-secondary shrink-0" />
          <div>
            <h4 className="font-bold mb-1">Community Driven</h4>
            <p className="text-sm text-on-surface-variant">Our source database is constantly updated through a combination of AI scanning and community expert review.</p>
          </div>
        </div>
        <div className="flex items-start gap-4 p-6 bg-white border border-outline-variant rounded-xl">
          <Award className="w-8 h-8 text-secondary shrink-0" />
          <div>
            <h4 className="font-bold mb-1">Open Standards</h4>
            <p className="text-sm text-on-surface-variant">We adhere to the International Fact-Checking Network (IFCN) principles of transparency and fairness.</p>
          </div>
        </div>
      </div>
    </motion.div>
  );
};
