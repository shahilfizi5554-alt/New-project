import type { LucideIcon } from 'lucide-react';
import {
  ClipboardList,
  CreditCard,
  Gift,
  Gamepad2,
  Globe,
  LayoutDashboard,
  Megaphone,
  Network,
  PieChart,
  SlidersHorizontal,
  ServerCog,
  Settings,
  ShieldCheck,
  UserRound,
  UsersRound,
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
    path: '/admin/users',
    label: 'User Management',
    icon: UsersRound,
  },
  {
    path: '/admin/balances',
    label: 'Balances',
    icon: WalletCards,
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
    path: '/admin/gift-codes',
    label: 'Gift Codes',
    icon: Gift,
  },
  {
    path: '/admin/agents',
    label: 'Agent Panel',
    icon: Network,
  },
  {
    path: '/admin/games',
    label: 'Games',
    icon: Gamepad2,
  },
  {
    path: '/admin/promotions',
    label: 'Promotions',
    icon: Megaphone,
  },
  {
    path: '/admin/website-management',
    label: 'Website Management',
    icon: Globe,
  },
  {
    path: '/admin/reports',
    label: 'Reports',
    icon: PieChart,
  },
  {
    path: '/admin/activity',
    label: 'Activity Log',
    icon: ClipboardList,
  },
  {
    path: '/admin/security',
    label: 'Security Center',
    icon: ShieldCheck,
  },
  {
    path: '/admin/api-control',
    label: 'API Control',
    icon: ServerCog,
  },
  {
    path: '/admin/tools',
    label: 'Admin Tools',
    icon: SlidersHorizontal,
  },
  {
    path: '/admin/game-fairness',
    label: 'Game Fairness',
    icon: Gamepad2,
  },
  {
    path: '/admin/profile',
    label: 'Profile',
    icon: UserRound,
  },
  {
    path: '/admin/settings',
    label: 'Settings',
    icon: Settings,
  },
];
