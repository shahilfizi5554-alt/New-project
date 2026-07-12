export type RlsChecklistItem = {
  table: string;
  policy: string;
  purpose: string;
};

export const rlsChecklist: RlsChecklistItem[] = [
  {
    table: 'profiles',
    policy: 'Users can read/update their own profile',
    purpose: 'Protects account profile data from IDOR.',
  },
  {
    table: 'account_balances',
    policy: 'Users can read their own balances',
    purpose: 'Keeps wallet balances private to the owner.',
  },
  {
    table: 'account_transactions',
    policy: 'Users can read their own transactions',
    purpose: 'Restricts transaction history by owner.',
  },
  {
    table: 'deposits / withdrawals',
    policy: 'Owner or finance/admin read',
    purpose: 'Supports user self-service and operational review.',
  },
  {
    table: 'audit_logs',
    policy: 'Admins can read audit logs',
    purpose: 'Keeps operational logs out of normal user access.',
  },
];

export function getRlsChecklist() {
  return rlsChecklist;
}
