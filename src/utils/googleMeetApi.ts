const MEET_API_BASE = 'https://meet.googleapis.com/v2';

export type MeetAccessType = 'ACCESS_TYPE_UNSPECIFIED' | 'OPEN' | 'TRUSTED' | 'RESTRICTED';
export type MeetEntryPointAccess = 'ENTRY_POINT_ACCESS_UNSPECIFIED' | 'ALL' | 'CREATOR_APP_ONLY';
export type MeetModerationMode = 'MODERATION_UNSPECIFIED' | 'OFF' | 'ON';
export type MeetRestrictionType =
  | 'RESTRICTION_TYPE_UNSPECIFIED'
  | 'HOSTS_ONLY'
  | 'NO_RESTRICTION';

export interface MeetSpaceConfig {
  accessType?: MeetAccessType;
  entryPointAccess?: MeetEntryPointAccess;
  moderation?: MeetModerationMode;
  moderationRestrictions?: {
    chatRestriction?: MeetRestrictionType;
    presentRestriction?: MeetRestrictionType;
    reactionRestriction?: MeetRestrictionType;
  };
}

export interface MeetSpace {
  name: string;
  meetingUri?: string;
  meetingCode?: string;
  config?: MeetSpaceConfig;
  activeConference?: {
    conferenceRecord?: string;
  };
}

export interface ConferenceRecord {
  name: string;
  startTime?: string;
  endTime?: string;
  expireTime?: string;
  space?: string;
}

export interface ConferenceParticipant {
  name: string;
  earliestStartTime?: string;
  latestEndTime?: string;
  signedinUser?: {
    user?: string;
    displayName?: string;
  };
  anonymousUser?: {
    displayName?: string;
  };
  phoneUser?: {
    displayName?: string;
  };
}

export interface ConferenceRecording {
  name: string;
  state?: 'STATE_UNSPECIFIED' | 'STARTED' | 'ENDED' | 'FILE_GENERATED';
  startTime?: string;
  endTime?: string;
  driveDestination?: {
    file?: string;
    exportUri?: string;
  };
}

export interface ParsedMeetError {
  kind: 'UNAUTHORIZED' | 'FORBIDDEN' | 'NOT_FOUND' | 'RATE_LIMITED' | 'API_ERROR';
  status: number;
  message: string;
}

export class GoogleMeetApiError extends Error {
  parsed: ParsedMeetError;

  constructor(parsed: ParsedMeetError) {
    super(parsed.message);
    this.name = 'GoogleMeetApiError';
    this.parsed = parsed;
  }
}

export function normalizeSpaceLookupInput(rawInput: string): string | null {
  const trimmed = rawInput.trim();
  if (!trimmed) return null;

  if (trimmed.startsWith('spaces/')) {
    const id = trimmed.slice('spaces/'.length).split(/[?#/\s]/)[0];
    return id ? `spaces/${id}` : null;
  }

  let candidate = trimmed;
  try {
    if (trimmed.includes('://') || trimmed.startsWith('meet.google.com')) {
      const url = new URL(trimmed.startsWith('http') ? trimmed : `https://${trimmed}`);
      candidate = url.pathname.replace(/^\/+/, '').split('/')[0] || '';
    }
  } catch {
    // Fallback to raw string parsing below
  }

  const cleanCode = candidate.split(/[?#/\s]/)[0];
  if (!cleanCode) return null;
  return `spaces/${cleanCode}`;
}

export function buildSpaceConfigUpdateMask(config: MeetSpaceConfig): string {
  const fields: string[] = [];
  if (config.accessType) fields.push('config.accessType');
  if (config.entryPointAccess) fields.push('config.entryPointAccess');
  if (config.moderation) fields.push('config.moderation');
  if (config.moderationRestrictions?.chatRestriction) {
    fields.push('config.moderationRestrictions.chatRestriction');
  }
  if (config.moderationRestrictions?.presentRestriction) {
    fields.push('config.moderationRestrictions.presentRestriction');
  }
  if (config.moderationRestrictions?.reactionRestriction) {
    fields.push('config.moderationRestrictions.reactionRestriction');
  }
  return fields.join(',');
}

export function formatMeetDuration(startTime?: string, endTime?: string): string {
  if (!startTime) return '—';
  const startMs = Date.parse(startTime);
  if (Number.isNaN(startMs)) return '—';
  if (!endTime) return 'En cours';
  const endMs = Date.parse(endTime);
  if (Number.isNaN(endMs) || endMs < startMs) return '—';
  const totalMinutes = Math.max(1, Math.round((endMs - startMs) / 60000));
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (hours === 0) return `${minutes} min`;
  return minutes === 0 ? `${hours} h` : `${hours} h ${minutes} min`;
}

export function parseGoogleMeetError(status: number, bodyText: string): ParsedMeetError {
  let apiMessage = '';
  try {
    const parsed = JSON.parse(bodyText) as { error?: { message?: string } };
    apiMessage = parsed?.error?.message || '';
  } catch {
    apiMessage = bodyText.slice(0, 220);
  }

  if (status === 401) {
    return {
      kind: 'UNAUTHORIZED',
      status,
      message:
        'Session Google Meet expirée ou jeton invalide (401). Veuillez vous reconnecter avec Google.',
    };
  }

  if (status === 403) {
    return {
      kind: 'FORBIDDEN',
      status,
      message:
        apiMessage ||
        'Accès refusé (403) : vérifiez que l’API Google Meet est activée et que les autorisations requises ont été accordées.',
    };
  }

  if (status === 404) {
    return {
      kind: 'NOT_FOUND',
      status,
      message:
        apiMessage ||
        'Espace ou conférence Google Meet introuvable (404). Vérifiez le code ou l’identifiant saisi.',
    };
  }

  if (status === 429) {
    return {
      kind: 'RATE_LIMITED',
      status,
      message: 'Limite de requêtes Google Meet atteinte (429). Réessayez dans quelques instants.',
    };
  }

  return {
    kind: 'API_ERROR',
    status,
    message: apiMessage || `Erreur API Google Meet (HTTP ${status}).`,
  };
}

async function meetFetch<T>(
  accessToken: string,
  path: string,
  init: RequestInit = {},
): Promise<T> {
  const res = await fetch(`${MEET_API_BASE}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
      ...(init.headers || {}),
    },
  });

  if (!res.ok) {
    const text = await res.text();
    throw new GoogleMeetApiError(parseGoogleMeetError(res.status, text));
  }

  if (res.status === 204) {
    return {} as T;
  }

  return (await res.json()) as T;
}

export async function createMeetSpace(
  accessToken: string,
  config?: MeetSpaceConfig,
): Promise<MeetSpace> {
  const payload = config && Object.keys(config).length > 0 ? { config } : {};
  return meetFetch<MeetSpace>(accessToken, '/spaces', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function getMeetSpace(
  accessToken: string,
  spaceNameOrCode: string,
): Promise<MeetSpace> {
  const normalized = normalizeSpaceLookupInput(spaceNameOrCode);
  if (!normalized) {
    throw new GoogleMeetApiError({
      kind: 'NOT_FOUND',
      status: 400,
      message: 'Veuillez saisir un lien ou un code Google Meet valide.',
    });
  }
  return meetFetch<MeetSpace>(accessToken, `/${normalized}`);
}

export async function updateMeetSpaceConfig(
  accessToken: string,
  spaceName: string,
  config: MeetSpaceConfig,
): Promise<MeetSpace> {
  const mask = buildSpaceConfigUpdateMask(config);
  const query = mask ? `?updateMask=${encodeURIComponent(mask)}` : '';
  return meetFetch<MeetSpace>(accessToken, `/${spaceName}${query}`, {
    method: 'PATCH',
    body: JSON.stringify({ name: spaceName, config }),
  });
}

export async function endActiveConference(
  accessToken: string,
  spaceName: string,
): Promise<void> {
  await meetFetch<Record<string, never>>(accessToken, `/${spaceName}:endActiveConference`, {
    method: 'POST',
    body: JSON.stringify({}),
  });
}

export async function listConferenceRecords(
  accessToken: string,
  pageSize = 15,
): Promise<ConferenceRecord[]> {
  const data = await meetFetch<{ conferenceRecords?: ConferenceRecord[] }>(
    accessToken,
    `/conferenceRecords?pageSize=${pageSize}`,
  );
  return data.conferenceRecords || [];
}

export async function listConferenceParticipants(
  accessToken: string,
  conferenceName: string,
): Promise<ConferenceParticipant[]> {
  const data = await meetFetch<{ participants?: ConferenceParticipant[] }>(
    accessToken,
    `/${conferenceName}/participants?pageSize=50`,
  );
  return data.participants || [];
}

export async function listConferenceRecordings(
  accessToken: string,
  conferenceName: string,
): Promise<ConferenceRecording[]> {
  const data = await meetFetch<{ recordings?: ConferenceRecording[] }>(
    accessToken,
    `/${conferenceName}/recordings?pageSize=20`,
  );
  return data.recordings || [];
}
