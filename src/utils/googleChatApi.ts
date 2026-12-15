import type { Order, SupportTicket } from '../types';

export const CHAT_API_BASE = 'https://chat.googleapis.com/v1';
export const GOOGLE_CHAT_PROJECT_ID = 'hypnic-context-xlhpf';
export const GOOGLE_CHAT_APP_CONFIG_URL = `https://console.cloud.google.com/apis/api/chat.googleapis.com/hangouts-chat?project=${GOOGLE_CHAT_PROJECT_ID}`;

export type ChatSpaceType = 'SPACE' | 'GROUP_CHAT' | 'DIRECT_MESSAGE' | 'TYPE_UNSPECIFIED';

export interface ChatSpace {
  name: string;
  type?: ChatSpaceType;
  spaceType?: ChatSpaceType;
  displayName?: string;
  singleUserBotDm?: boolean;
  spaceThreadingState?: string;
  spaceDetails?: {
    description?: string;
    guidelines?: string;
  };
  memberCount?: {
    joinedDirectHumanUserCount?: number;
    joinedGroupCount?: number;
  };
}

export interface ChatEmojiReactionSummary {
  emoji?: {
    unicode?: string;
  };
  reactionCount?: number;
}

export interface ChatMessage {
  name: string;
  sender?: {
    name?: string;
    displayName?: string;
    type?: 'HUMAN' | 'BOT' | string;
  };
  createTime?: string;
  lastUpdateTime?: string;
  text?: string;
  formattedText?: string;
  thread?: {
    name?: string;
  };
  emojiReactionSummaries?: ChatEmojiReactionSummary[];
}

export interface ChatMembership {
  name: string;
  state?: string;
  role?: 'ROLE_MEMBER' | 'ROLE_MANAGER' | string;
  member?: {
    name?: string;
    displayName?: string;
    type?: 'HUMAN' | 'BOT' | string;
  };
}

export type ChatErrorKind =
  | 'APP_NOT_CONFIGURED'
  | 'UNAUTHORIZED'
  | 'FORBIDDEN_OR_CONSUMER'
  | 'RATE_LIMITED'
  | 'API_ERROR';

export interface ParsedChatError {
  kind: ChatErrorKind;
  status: number;
  message: string;
  consoleUrl?: string;
}

export class GoogleChatApiError extends Error {
  public readonly parsed: ParsedChatError;

  constructor(parsed: ParsedChatError) {
    super(parsed.message);
    this.name = 'GoogleChatApiError';
    this.parsed = parsed;
  }
}

export function parseGoogleChatError(status: number, rawBody: string): ParsedChatError {
  let apiMessage = rawBody.trim();
  try {
    const json = JSON.parse(rawBody) as { error?: { message?: string; status?: string } };
    if (json?.error?.message) {
      apiMessage = json.error.message;
    }
  } catch {
    // Keep raw text fallback
  }

  const lower = apiMessage.toLowerCase();
  if (
    status === 404 &&
    (lower.includes('google chat app not found') ||
      lower.includes('configure the app in the google cloud console') ||
      lower.includes('chat api'))
  ) {
    return {
      kind: 'APP_NOT_CONFIGURED',
      status,
      message:
        apiMessage ||
        'Google Chat app not found. To create a Chat app, you must turn on the Chat API and configure the app in the Google Cloud console.',
      consoleUrl: GOOGLE_CHAT_APP_CONFIG_URL,
    };
  }

  if (status === 401) {
    return {
      kind: 'UNAUTHORIZED',
      status,
      message: apiMessage || 'Session expirée. Veuillez vous reconnecter avec Google.',
    };
  }

  if (status === 403) {
    return {
      kind: 'FORBIDDEN_OR_CONSUMER',
      status,
      message:
        apiMessage ||
        'Accès refusé. L’API Google Chat requiert un compte Google Workspace Business ou Enterprise avec Google Chat activé.',
    };
  }

  if (status === 429) {
    return {
      kind: 'RATE_LIMITED',
      status,
      message: apiMessage || 'Limite de requêtes Google Chat atteinte. Veuillez patienter.',
    };
  }

  return {
    kind: 'API_ERROR',
    status,
    message: apiMessage || `Erreur Google Chat (HTTP ${status}).`,
  };
}

export function formatSpaceLabel(space: ChatSpace): string {
  if (space.displayName && space.displayName.trim()) {
    return space.displayName.trim();
  }
  const kind = space.spaceType || space.type;
  const idPart = space.name.replace(/^spaces\//, '');
  if (kind === 'DIRECT_MESSAGE') return `Message direct (${idPart})`;
  if (kind === 'GROUP_CHAT') return `Discussion de groupe (${idPart})`;
  return `Espace ${idPart}`;
}

export function formatTicketChatMessage(ticket: SupportTicket): string {
  return [
    `🎫 *Ticket Support AMINE NOVA*`,
    `• Sujet : ${ticket.subject}`,
    `• Client : ${ticket.name} (${ticket.email})`,
    `• Statut : ${ticket.status}`,
    `• Message : ${ticket.message}`,
    ticket.adminReply ? `• Réponse admin : ${ticket.adminReply}` : null,
  ]
    .filter(Boolean)
    .join('\n');
}

export function formatOrderChatMessage(order: Order): string {
  return [
    `📦 *Commande AMINE NOVA ${order.orderNumber}*`,
    `• Client : ${order.customerName} (${order.customerEmail})`,
    `• Offre : ${order.planName} — ${order.amountEur} €`,
    `• Appareil : ${order.deviceType}`,
    `• Paiement : ${order.paymentMethod} (${order.paymentStatus}) · Réf : ${order.paymentReference}`,
    `• Statut : ${order.status}`,
  ].join('\n');
}

async function chatFetch<T>(
  accessToken: string,
  path: string,
  init: RequestInit = {},
): Promise<T> {
  const res = await fetch(`${CHAT_API_BASE}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${accessToken}`,
      ...(init.body ? { 'Content-Type': 'application/json' } : {}),
      ...(init.headers || {}),
    },
  });

  const text = await res.text();
  if (!res.ok) {
    throw new GoogleChatApiError(parseGoogleChatError(res.status, text));
  }
  if (!text) return {} as T;
  return JSON.parse(text) as T;
}

export async function listSpaces(accessToken: string): Promise<ChatSpace[]> {
  const data = await chatFetch<{ spaces?: ChatSpace[] }>(accessToken, '/spaces?pageSize=50');
  return data.spaces || [];
}

export async function createSpace(
  accessToken: string,
  displayName: string,
): Promise<ChatSpace> {
  return chatFetch<ChatSpace>(accessToken, '/spaces', {
    method: 'POST',
    body: JSON.stringify({
      spaceType: 'SPACE',
      displayName: displayName.trim(),
    }),
  });
}

export async function updateSpaceDisplayName(
  accessToken: string,
  spaceName: string,
  displayName: string,
): Promise<ChatSpace> {
  return chatFetch<ChatSpace>(
    accessToken,
    `/${spaceName}?updateMask=displayName`,
    {
      method: 'PATCH',
      body: JSON.stringify({
        displayName: displayName.trim(),
      }),
    },
  );
}

export async function deleteSpace(accessToken: string, spaceName: string): Promise<void> {
  await chatFetch<Record<string, never>>(accessToken, `/${spaceName}`, {
    method: 'DELETE',
  });
}

export async function markSpaceRead(accessToken: string, spaceName: string): Promise<void> {
  const spaceId = spaceName.replace(/^spaces\//, '');
  await chatFetch<Record<string, unknown>>(
    accessToken,
    `/users/me/spaces/${encodeURIComponent(spaceId)}/spaceReadState?updateMask=lastReadTime`,
    {
      method: 'PATCH',
      body: JSON.stringify({
        lastReadTime: new Date().toISOString(),
      }),
    },
  );
}

export async function listMessages(
  accessToken: string,
  spaceName: string,
): Promise<ChatMessage[]> {
  const data = await chatFetch<{ messages?: ChatMessage[] }>(
    accessToken,
    `/${spaceName}/messages?pageSize=50&orderBy=createTime desc`,
  );
  return (data.messages || []).slice().reverse();
}

export async function createMessage(
  accessToken: string,
  spaceName: string,
  text: string,
): Promise<ChatMessage> {
  return chatFetch<ChatMessage>(accessToken, `/${spaceName}/messages`, {
    method: 'POST',
    body: JSON.stringify({ text: text.trim() }),
  });
}

export async function updateMessage(
  accessToken: string,
  messageName: string,
  text: string,
): Promise<ChatMessage> {
  return chatFetch<ChatMessage>(
    accessToken,
    `/${messageName}?updateMask=text`,
    {
      method: 'PATCH',
      body: JSON.stringify({ text: text.trim() }),
    },
  );
}

export async function deleteMessage(accessToken: string, messageName: string): Promise<void> {
  await chatFetch<Record<string, never>>(accessToken, `/${messageName}`, {
    method: 'DELETE',
  });
}

export async function createReaction(
  accessToken: string,
  messageName: string,
  unicodeEmoji: string,
): Promise<Record<string, unknown>> {
  return chatFetch<Record<string, unknown>>(accessToken, `/${messageName}/reactions`, {
    method: 'POST',
    body: JSON.stringify({
      emoji: { unicode: unicodeEmoji },
    }),
  });
}

export async function listMembers(
  accessToken: string,
  spaceName: string,
): Promise<ChatMembership[]> {
  const data = await chatFetch<{ memberships?: ChatMembership[] }>(
    accessToken,
    `/${spaceName}/members?pageSize=50`,
  );
  return data.memberships || [];
}

export async function addMember(
  accessToken: string,
  spaceName: string,
  userEmail: string,
): Promise<ChatMembership> {
  return chatFetch<ChatMembership>(accessToken, `/${spaceName}/members`, {
    method: 'POST',
    body: JSON.stringify({
      member: {
        name: `users/${userEmail.trim()}`,
        type: 'HUMAN',
      },
    }),
  });
}

export async function removeMember(accessToken: string, membershipName: string): Promise<void> {
  await chatFetch<Record<string, never>>(accessToken, `/${membershipName}`, {
    method: 'DELETE',
  });
}
