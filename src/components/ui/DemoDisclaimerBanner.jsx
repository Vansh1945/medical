import React from 'react';
import { AlertTriangle } from 'lucide-react';

export function DemoDisclaimerBanner({ compact = false }) {
  return (
    <div
      className={`flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50/90 text-amber-900 ${
        compact ? 'px-3 py-2 text-xs' : 'px-4 py-3 text-xs sm:text-sm'
      }`}
    >
      <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
      <p className="leading-relaxed">
        <strong className="font-semibold">DEMO DATA NOTICE:</strong> All drug licences, pharmacist
        registrations, batch numbers, and inventory figures shown here are sample demonstration
        records stored locally in your browser. This frontend demo does not prove legal compliance
        and does not process online medicine sales or payments.
      </p>
    </div>
  );
}
