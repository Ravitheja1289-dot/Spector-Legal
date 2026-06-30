export const LIMITS = {
  free: { cases: 1, documents: 4, chat: 10, storage: 5 },
  pro: { cases: 20, documents: 'Unlimited', chat: 'Unlimited', storage: 500 },
  enterprise: { cases: 'Unlimited', documents: 'Unlimited', chat: 'Unlimited', storage: 'Unlimited' }
};

export function isLimitReached(tier: string, feature: 'cases' | 'documents' | 'chat' | 'storage', currentCount: number): boolean {
  const currentLimits = LIMITS[tier as keyof typeof LIMITS] || LIMITS.free;
  const limit = currentLimits[feature];
  if (limit === 'Unlimited') return false;
  return currentCount >= (limit as number);
}

export function getLimit(tier: string, feature: 'cases' | 'documents' | 'chat' | 'storage'): number | 'Unlimited' {
  const currentLimits = LIMITS[tier as keyof typeof LIMITS] || LIMITS.free;
  return currentLimits[feature] as number | 'Unlimited';
}
