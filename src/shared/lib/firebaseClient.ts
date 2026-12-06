import { buildAdminAuthHeaders } from './botOwnerEngine';

/**
 * ============================================================================
 * RATSRACE LIGHTWEIGHT CLOUD SYNC CLIENT (ZERO 500KB FIREBASE SDK BLOAT)
 * ============================================================================
 * Replaces legacy AI Studio Firebase applet calls with direct, authenticated
 * REST synchronization against the RatsRace SQLite WAL server cluster.
 */

export interface CloudUserProfilePayload {
  uid: string;
  telegramId: number;
  username: string;
  telegramDisplayName: string;
  walletAddress: string;
  characterLevel: number;
  balanceCheese: number;
  lifetimeMinedCheese: number;
  profitPerHour: number;
  starsSpentTotal: number;
  starsPurchasesCount: number;
  daysInBot: number;
  streakDay: number;
  accountAgeYears: number;
  referralsCount: number;
  teddyFriendsBought: number;
  luckyBoxesOpenedTotal: number;
  onchainCheckinsCount: number;
  joinedCommunityId: string;
  epicItemsCount: number;
  premiumItemsCount: number;
  basicItemsCount: number;
  collectionAirdropPoints: number;
  isBanned: boolean;
  updatedAt: string;
}

export interface CloudHypeSubmissionPayload {
  id: string;
  authorUid: string;
  telegramId: number;
  username: string;
  platform: 'youtube' | 'instagram' | 'tiktok';
  videoUrl: string;
  verificationCode: string;
  claimedViews: number;
  rewardCoins: number;
  status: 'pending' | 'approved' | 'rejected';
  submittedAt: number;
}

export async function testFirestoreConnectionOnce(): Promise<void> {
  // Handled natively via /api/health & /api/app-config without external SDK overhead
}

export async function syncUserProfileToFirestore(
  _payload: Omit<CloudUserProfilePayload, 'uid' | 'updatedAt'>
): Promise<boolean> {
  // Primary profile sync already executes via batched POST /api/users/sync
  return true;
}

export async function syncHypeSubmissionToFirestore(
  _payload: Omit<CloudHypeSubmissionPayload, 'authorUid'>
): Promise<boolean> {
  // Primary submission sync already executes via POST /api/hype/submit
  return true;
}

export async function fetchAllCloudUsersForAdmin(): Promise<CloudUserProfilePayload[]> {
  try {
    const resp = await fetch('/api/owner/users?limit=500', {
      headers: buildAdminAuthHeaders(),
    });
    if (!resp.ok) return [];
    const data = (await resp.json()) as {
      ok?: boolean;
      users?: Array<Record<string, unknown>>;
    };
    if (!data?.ok || !Array.isArray(data.users)) return [];

    return data.users.map((u) => {
      const tid = Number(u.telegramId) || 0;
      return {
        uid: `usr_${tid}`,
        telegramId: tid,
        username: String(u.username || `@User_${tid}`),
        telegramDisplayName: String(u.displayName || `User ${tid}`),
        walletAddress: String(u.walletAddress || ''),
        characterLevel: Number(u.level) || 1,
        balanceCheese: Number(u.balanceCoins) || 0,
        lifetimeMinedCheese: Number(u.lifetimeMinedCoins || u.balanceCoins) || 0,
        profitPerHour: Number(u.profitPerHour) || 0,
        starsSpentTotal: Number(u.starsSpent) || 0,
        starsPurchasesCount: Number(u.starsSpent) > 0 ? 1 : 0,
        daysInBot: Number(u.daysInBot) || 1,
        streakDay: Number(u.streakDay) || 1,
        accountAgeYears: Number(u.accountAgeYears) || 1,
        referralsCount: Number(u.referralsCount) || 0,
        teddyFriendsBought: 0,
        luckyBoxesOpenedTotal: Number(u.luckyBoxesOpened) || 0,
        onchainCheckinsCount: Number(u.onchainTxCount) || 0,
        joinedCommunityId: String(u.joinedCommunityId || ''),
        epicItemsCount: Number(u.epicItemsCount) || 0,
        premiumItemsCount: Number(u.premiumItemsCount) || 0,
        basicItemsCount: Number(u.level) || 1,
        collectionAirdropPoints: 0,
        isBanned: u.status === 'banned',
        updatedAt: new Date().toISOString(),
      };
    });
  } catch {
    return [];
  }
}
