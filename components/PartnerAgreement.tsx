'use client';

interface PartnerAgreementProps {
  businessName?: string;
  compact?: boolean;
}

export default function PartnerAgreement({
  businessName,
  compact = false,
}: PartnerAgreementProps) {
  return (
    <div
      className={`bg-white/5 border border-white/10 rounded-2xl text-sm text-white/70 space-y-3 ${
        compact ? 'p-4 max-h-48 overflow-y-auto' : 'p-6 max-h-72 overflow-y-auto'
      }`}
    >
      <h4 className="font-bold text-white text-base">
        Restaurant Partner Onboarding Agreement
      </h4>
      <p>
        This Agreement is entered into between Pickfoo Private Limited (&quot;Pickfoo&quot;)
        and {businessName?.trim() || 'the restaurant or food business identified during onboarding'}{' '}
        (&quot;Restaurant Partner&quot;). By completing onboarding on the Pickfoo platform,
        you agree to be bound by these terms.
      </p>
      <p>
        You confirm that all business, licence, tax, and bank details submitted are true
        and complete; that you hold valid FSSAI (and GST where applicable) authorisations;
        and that you will keep menu, pricing, and operating hours accurate.
      </p>
      <p>
        Pickfoo may charge commission / platform fees as communicated in Schedule A.
        Settlements follow Pickfoo payout policies. Either party may suspend or terminate
        access for material breach, fraud, safety, or regulatory non-compliance.
      </p>
      <p className="text-white/50 text-xs">
        Electronic acceptance constitutes a legally binding agreement under the Information
        Technology Act, 2000.
      </p>
    </div>
  );
}
