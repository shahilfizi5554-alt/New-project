// ...existing code...
  updateWallet(userId: string, adjustment: WalletAdjustmentInput) {
    const raw = Number(adjustment.amount);

    if (!Number.isFinite(raw) || raw === 0) {
      throw new Error('Wallet adjustment amount must be a non-zero finite number.');
    }

    const amount = Math.abs(raw);
    const type: 'credit' | 'debit' = (adjustment.type ?? (raw < 0 ? 'debit' : 'credit')) as 'credit' | 'debit';

    if (type !== 'credit' && type !== 'debit') {
      throw new Error('Invalid wallet adjustment type.');
    }

    const nextAdjustment: WalletAdjustmentInput = {
      ...adjustment,
      userId,
      amount,
      type,
      reason: adjustment.reason || 'Admin wallet adjustment',
    };

    return type === 'debit'
      ? debitWalletCommand(nextAdjustment)
      : creditWalletCommand(nextAdjustment);
  },
// ...existing code...