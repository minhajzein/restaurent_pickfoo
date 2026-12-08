'use client';

import Link from 'next/link';
import {
  ArrowRight,
  Building2,
  ArrowDownToLine,
  Bike,
  Bell,
  UserRound,
  Store,
} from 'lucide-react';

const links = [
  {
    href: '/profile',
    title: 'Personal info',
    description: 'Update name, email, and password',
    icon: UserRound,
  },
  {
    href: '/bank-accounts',
    title: 'Bank accounts',
    description: 'Manage payout destinations',
    icon: Building2,
  },
  {
    href: '/withdrawals',
    title: 'Withdrawals',
    description: 'Request payouts from your wallet',
    icon: ArrowDownToLine,
  },
  {
    href: '/delivery-partners',
    title: 'Delivery partners',
    description: 'Invite and approve restaurant riders',
    icon: Bike,
  },
  {
    href: '/notifications',
    title: 'Notifications',
    description: 'Review alerts and order updates',
    icon: Bell,
  },
  {
    href: '/restaurants',
    title: 'Restaurant profile',
    description: 'Edit business details and documents',
    icon: Store,
  },
];

export default function SettingsPage() {
  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div>
        <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">Settings</h2>
        <p className="text-white/60 text-sm sm:text-base">
          Quick links to account, payouts, and restaurant setup.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {links.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className="bg-white/5 border border-white/10 rounded-3xl p-6 hover:border-[#98E32F]/40 hover:bg-white/[0.07] transition-all group flex items-center justify-between gap-4"
            >
              <div className="flex items-center gap-4 min-w-0">
                <div className="w-12 h-12 rounded-2xl bg-[#98E32F]/10 text-[#98E32F] flex items-center justify-center shrink-0">
                  <Icon size={20} />
                </div>
                <div className="min-w-0">
                  <h3 className="font-bold">{item.title}</h3>
                  <p className="text-sm text-white/50 truncate">{item.description}</p>
                </div>
              </div>
              <ArrowRight
                size={18}
                className="text-white/20 group-hover:text-[#98E32F] transition-colors shrink-0"
              />
            </Link>
          );
        })}
      </div>
    </div>
  );
}
