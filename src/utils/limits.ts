export const LIMITS = {
  free: { cases: 1, documents: 4, chat: 10, storage: 5, clients: 1 },
  pro: { cases: 10, documents: 30, chat: 100, storage: 500, clients: 50 },
  enterprise: { cases: 'Unlimited', documents: 'Unlimited', chat: 'Unlimited', storage: 'Unlimited', clients: 'Unlimited' }
};

export function isLimitReached(tier: string, feature: 'cases' | 'documents' | 'chat' | 'storage' | 'clients', currentCount: number): boolean {
  const currentLimits = LIMITS[tier as keyof typeof LIMITS] || LIMITS.free;
  const limit = currentLimits[feature];
  if (limit === 'Unlimited') return false;
  return currentCount >= (limit as number);
}

export function getLimit(tier: string, feature: 'cases' | 'documents' | 'chat' | 'storage' | 'clients'): number | 'Unlimited' {
  const currentLimits = LIMITS[tier as keyof typeof LIMITS] || LIMITS.free;
  return currentLimits[feature] as number | 'Unlimited';
}
