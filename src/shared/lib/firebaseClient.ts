import { initializeApp } from 'firebase/app';
import {
  GoogleAuthProvider,
  getAuth,
  onAuthStateChanged,
  signInWithPopup,
  User,
} from 'firebase/auth';
import {
  collection,
  doc,
  getDocFromServer,
  getDocs,
  getFirestore,
  query,
  setDoc,
  setLogLevel,
  updateDoc,
  where,
} from 'firebase/firestore';
import firebaseConfig from '../../../firebase-applet-config.json';

setLogLevel('silent');

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

let connectionTested = false;
export async function testFirestoreConnectionOnce(): Promise<void> {
  if (connectionTested) return;
  connectionTested = true;
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return;
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (
      error instanceof Error &&
      error.message.includes('the client is offline') &&
      (!firebaseConfig.projectId || !firebaseConfig.firestoreDatabaseId)
    ) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

export async function signInWithGoogleForCloudSync(): Promise<User | null> {
  const provider = new GoogleAuthProvider();
  const cred = await signInWithPopup(auth, provider);
  return cred.user;
}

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

export interface CloudCommunitySquadPayload {
  id: string;
  ownerUid: string;
  creatorTelegramId: number;
  creatorUsername: string;
  name: string;
  channelHandle: string;
  botIsAdminVerified: boolean;
  creatorOwnershipVerified: boolean;
  membersCount: number;
  totalMinedPool: number;
}

export async function syncUserProfileToFirestore(
  payload: Omit<CloudUserProfilePayload, 'uid' | 'updatedAt'>
): Promise<boolean> {
  const currentUser = auth.currentUser;
  if (!currentUser || !currentUser.emailVerified) return false;
  const uid = currentUser.uid.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 128);
  if (!uid) return false;
  const path = `users/${uid}`;
  const sanitized: CloudUserProfilePayload = {
    uid,
    telegramId: Math.max(0, Math.floor(payload.telegramId || 0)),
    username: String(payload.username || 'Player').slice(0, 64),
    telegramDisplayName: String(payload.telegramDisplayName || 'Player').slice(0, 100),
    walletAddress: String(payload.walletAddress || '').slice(0, 128),
    characterLevel: Math.min(10, Math.max(1, Math.floor(payload.characterLevel || 1))),
    balanceCheese: Math.max(0, Math.floor(payload.balanceCheese || 0)),
    lifetimeMinedCheese: Math.max(0, Math.floor(payload.lifetimeMinedCheese || 0)),
    profitPerHour: Math.max(0, Math.floor(payload.profitPerHour || 0)),
    starsSpentTotal: Math.max(0, Math.floor(payload.starsSpentTotal || 0)),
    starsPurchasesCount: Math.max(0, Math.floor(payload.starsPurchasesCount || 0)),
    daysInBot: Math.max(1, Math.floor(payload.daysInBot || 1)),
    streakDay: Math.max(1, Math.floor(payload.streakDay || 1)),
    accountAgeYears: Math.max(1, Math.floor(payload.accountAgeYears || 1)),
    referralsCount: Math.max(0, Math.floor(payload.referralsCount || 0)),
    teddyFriendsBought: Math.max(0, Math.floor(payload.teddyFriendsBought || 0)),
    luckyBoxesOpenedTotal: Math.max(0, Math.floor(payload.luckyBoxesOpenedTotal || 0)),
    onchainCheckinsCount: Math.max(0, Math.floor(payload.onchainCheckinsCount || 0)),
    joinedCommunityId: String(payload.joinedCommunityId || '').slice(0, 128),
    epicItemsCount: Math.max(0, Math.floor(payload.epicItemsCount || 0)),
    premiumItemsCount: Math.max(0, Math.floor(payload.premiumItemsCount || 0)),
    basicItemsCount: Math.max(0, Math.floor(payload.basicItemsCount || 0)),
    collectionAirdropPoints: Math.max(0, Math.floor(payload.collectionAirdropPoints || 0)),
    isBanned: Boolean(payload.isBanned),
    updatedAt: new Date().toISOString().slice(0, 40),
  };

  try {
    await setDoc(doc(db, 'users', uid), sanitized, { merge: false });
    return true;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function syncHypeSubmissionToFirestore(
  payload: Omit<CloudHypeSubmissionPayload, 'authorUid'>
): Promise<boolean> {
  const currentUser = auth.currentUser;
  if (!currentUser || !currentUser.emailVerified) return false;
  const authorUid = currentUser.uid.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 128);
  const safeId = String(payload.id || `hype_${Date.now()}`)
    .replace(/[^a-zA-Z0-9_-]/g, '')
    .slice(0, 128);
  if (!authorUid || !safeId) return false;

  const path = `hype_submissions/${safeId}`;
  const sanitized: CloudHypeSubmissionPayload = {
    id: safeId,
    authorUid,
    telegramId: Math.max(0, Math.floor(payload.telegramId || 0)),
    username: String(payload.username || '@Player').slice(0, 64),
    platform:
      payload.platform === 'instagram' || payload.platform === 'tiktok'
        ? payload.platform
        : 'youtube',
    videoUrl: String(payload.videoUrl || 'https://youtube.com').slice(0, 500),
    verificationCode: String(payload.verificationCode || 'JR-0000').slice(0, 64),
    claimedViews: Math.max(0, Math.floor(payload.claimedViews || 0)),
    rewardCoins: Math.max(0, Math.floor(payload.rewardCoins || 0)),
    status: 'pending',
    submittedAt: Math.max(0, Math.floor(payload.submittedAt || Date.now())),
  };

  try {
    await setDoc(doc(db, 'hype_submissions', safeId), sanitized, { merge: false });
    return true;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function syncCommunitySquadToFirestore(
  payload: Omit<CloudCommunitySquadPayload, 'ownerUid'>
): Promise<boolean> {
  const currentUser = auth.currentUser;
  if (!currentUser || !currentUser.emailVerified) return false;
  const ownerUid = currentUser.uid.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 128);
  const safeId = String(payload.id || `comm_${Date.now()}`)
    .replace(/[^a-zA-Z0-9_-]/g, '')
    .slice(0, 128);
  if (!ownerUid || !safeId) return false;

  const path = `communities/${safeId}`;
  const sanitized: CloudCommunitySquadPayload = {
    id: safeId,
    ownerUid,
    creatorTelegramId: Math.max(0, Math.floor(payload.creatorTelegramId || 0)),
    creatorUsername: String(payload.creatorUsername || '@Founder').slice(0, 64),
    name: String(payload.name || 'Telegram Community').slice(0, 100),
    channelHandle: String(payload.channelHandle || '@telegram').slice(0, 64),
    botIsAdminVerified: true,
    creatorOwnershipVerified: true,
    membersCount: Math.max(1, Math.floor(payload.membersCount || 1)),
    totalMinedPool: Math.max(0, Math.floor(payload.totalMinedPool || 0)),
  };

  try {
    await setDoc(doc(db, 'communities', safeId), sanitized, { merge: false });
    return true;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchAllCloudUsersForAdmin(): Promise<CloudUserProfilePayload[]> {
  const currentUser = auth.currentUser;
  if (!currentUser || !currentUser.emailVerified) return [];
  const path = 'users';
  try {
    const isOwnerAdmin = currentUser.email === 'mryousef1234567@gmail.com';
    const q = isOwnerAdmin
      ? collection(db, 'users')
      : query(collection(db, 'users'), where('uid', '==', currentUser.uid));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as CloudUserProfilePayload);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchAllCloudHypeSubmissionsForAdmin(): Promise<
  CloudHypeSubmissionPayload[]
> {
  const currentUser = auth.currentUser;
  if (!currentUser || !currentUser.emailVerified) return [];
  const path = 'hype_submissions';
  try {
    const isOwnerAdmin = currentUser.email === 'mryousef1234567@gmail.com';
    const q = isOwnerAdmin
      ? collection(db, 'hype_submissions')
      : query(collection(db, 'hype_submissions'), where('authorUid', '==', currentUser.uid));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as CloudHypeSubmissionPayload);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export { onAuthStateChanged, updateDoc, doc, collection, getDocs, setDoc, query, where };
