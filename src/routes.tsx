import type { LucideIcon } from 'lucide-react';
import {
  CreditCard,
  LayoutDashboard,
  Settings,
  WalletCards,
} from 'lucide-react';

export type AppRoute = {
  path: string;
  label: string;
  icon: LucideIcon;
};

export const appRoutes: AppRoute[] = [
  {
    path: '/admin/dashboard',
    label: 'Dashboard',
    icon: LayoutDashboard,
  },
  {
    path: '/admin/wallet',
    label: 'Wallet System',
    icon: WalletCards,
  },
  {
    path: '/admin/payments',
    label: 'Deposits & Withdrawals',
    icon: CreditCard,
  },
  {
    path: '/admin/settings',
    label: 'Settings',
    icon: Settings,
  },
];
