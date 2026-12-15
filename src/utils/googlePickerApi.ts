const GAPI_SCRIPT_SRC = 'https://apis.google.com/js/api.js';
const DRIVE_API_BASE = 'https://www.googleapis.com/drive/v3';

export type PickerViewPreset = 'all' | 'docs' | 'images' | 'pdfs' | 'upload';

export interface PickedDriveFile {
  id: string;
  name: string;
  mimeType: string;
  url: string;
  iconUrl?: string;
  sizeBytes?: number;
  lastEditedUtc?: number;
  ownerDisplayName?: string;
  sourcePreset?: PickerViewPreset;
}

export interface ParsedPickerError {
  status: number;
  message: string;
  needsReauth: boolean;
}

export class GooglePickerApiError extends Error {
  readonly parsed: ParsedPickerError;

  constructor(parsed: ParsedPickerError) {
    super(parsed.message);
    this.name = 'GooglePickerApiError';
    this.parsed = parsed;
  }
}

export function resolvePickerOrigin(
  ancestorOrigins: readonly string[] | DOMStringList | undefined | null,
  fallbackOrigin: string,
): string {
  if (ancestorOrigins && ancestorOrigins.length > 0) {
    const topOrigin = ancestorOrigins[ancestorOrigins.length - 1];
    if (topOrigin) return topOrigin;
  }
  return fallbackOrigin;
}

export function formatFileSizeBytes(bytes?: number | string | null): string {
  if (bytes === undefined || bytes === null || bytes === '') return '—';
  const num = typeof bytes === 'string' ? Number(bytes) : bytes;
  if (!Number.isFinite(num) || num < 0) return '—';
  if (num < 1024) return `${Math.round(num)} o`;
  if (num < 1024 * 1024) return `${(num / 1024).toFixed(1)} Ko`;
  if (num < 1024 * 1024 * 1024) return `${(num / (1024 * 1024)).toFixed(1)} Mo`;
  return `${(num / (1024 * 1024 * 1024)).toFixed(2)} Go`;
}

export function normalizePickedDocument(
  raw: Record<string, unknown>,
  preset?: PickerViewPreset,
): PickedDriveFile | null {
  const id = typeof raw.id === 'string' ? raw.id.trim() : '';
  if (!id) return null;
  const name =
    typeof raw.name === 'string' && raw.name.trim() ? raw.name.trim() : `Fichier ${id}`;
  const mimeType =
    typeof raw.mimeType === 'string' && raw.mimeType.trim()
      ? raw.mimeType.trim()
      : 'application/octet-stream';
  const url =
    typeof raw.url === 'string' && raw.url.trim()
      ? raw.url.trim()
      : `https://drive.google.com/file/d/${encodeURIComponent(id)}/view`;
  const iconUrl =
    typeof raw.iconUrl === 'string' && raw.iconUrl.trim() ? raw.iconUrl.trim() : undefined;
  const sizeBytes =
    typeof raw.sizeBytes === 'number' && Number.isFinite(raw.sizeBytes)
      ? raw.sizeBytes
      : typeof raw.sizeBytes === 'string' && Number.isFinite(Number(raw.sizeBytes))
        ? Number(raw.sizeBytes)
        : undefined;
  const lastEditedUtc =
    typeof raw.lastEditedUtc === 'number' && Number.isFinite(raw.lastEditedUtc)
      ? raw.lastEditedUtc
      : undefined;

  return {
    id,
    name,
    mimeType,
    url,
    iconUrl,
    sizeBytes,
    lastEditedUtc,
    sourcePreset: preset,
  };
}

export function formatPickerShareMessage(file: PickedDriveFile): string {
  const parts = [`Fichier Google Drive : ${file.name}`];
  parts.push(`Type : ${file.mimeType}`);
  if (file.sizeBytes !== undefined) {
    parts.push(`Taille : ${formatFileSizeBytes(file.sizeBytes)}`);
  }
  parts.push(`Lien : ${file.url}`);
  return parts.join('\n');
}

export function parseGoogleDriveError(status: number, rawMessage?: string): ParsedPickerError {
  const cleanMsg = (rawMessage || '').trim();
  if (status === 401) {
    return {
      status,
      message:
        'Votre session Google Picker a expiré ou l’autorisation est manquante. Reconnectez-vous avec Google.',
      needsReauth: true,
    };
  }
  if (status === 403) {
    return {
      status,
      message:
        cleanMsg ||
        'Accès refusé par Google Drive / Google Picker. Vérifiez que l’API Google Picker et l’API Google Drive sont activées et autorisées.',
      needsReauth: false,
    };
  }
  if (status === 404) {
    return {
      status,
      message: cleanMsg || 'Fichier Google Drive introuvable ou supprimé.',
      needsReauth: false,
    };
  }
  if (status === 429) {
    return {
      status,
      message: 'Quota temporaire Google Drive atteint. Réessayez dans quelques instants.',
      needsReauth: false,
    };
  }
  return {
    status,
    message: cleanMsg || `Erreur Google Drive (${status}).`,
    needsReauth: false,
  };
}

interface GapiGlobal {
  load: (
    apiName: string,
    options: {
      callback?: () => void;
      onerror?: (err: unknown) => void;
      timeout?: number;
      ontimeout?: () => void;
    },
  ) => void;
}

interface GooglePickerBuilderInstance {
  addView: (view: unknown) => GooglePickerBuilderInstance;
  enableFeature: (feature: unknown) => GooglePickerBuilderInstance;
  setOAuthToken: (token: string) => GooglePickerBuilderInstance;
  setOrigin: (origin: string) => GooglePickerBuilderInstance;
  setCallback: (cb: (data: Record<string, unknown>) => void) => GooglePickerBuilderInstance;
  setTitle: (title: string) => GooglePickerBuilderInstance;
  build: () => { setVisible: (visible: boolean) => void };
}

interface GooglePickerNamespace {
  PickerBuilder: new () => GooglePickerBuilderInstance;
  DocsView: new (viewId?: unknown) => {
    setIncludeFolders?: (include: boolean) => unknown;
    setSelectFolderEnabled?: (enable: boolean) => unknown;
  };
  DocsUploadView: new () => unknown;
  ViewId: {
    DOCS: unknown;
    DOCS_IMAGES: unknown;
    PDFS: unknown;
    SPREADSHEETS: unknown;
    PRESENTATIONS: unknown;
  };
  Feature: {
    MULTISELECT_ENABLED: unknown;
    SUPPORT_DRIVES: unknown;
  };
  Action: {
    PICKED: string;
    CANCEL: string;
  };
}

declare global {
  interface Window {
    gapi?: GapiGlobal;
    google?: {
      picker?: GooglePickerNamespace;
    };
  }
}

let pickerLoadPromise: Promise<void> | null = null;

export function loadGooglePickerApi(): Promise<void> {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return Promise.reject(new Error('Google Picker requires a browser environment.'));
  }
  if (window.google?.picker) {
    return Promise.resolve();
  }
  if (pickerLoadPromise) {
    return pickerLoadPromise;
  }

  pickerLoadPromise = new Promise<void>((resolve, reject) => {
    const loadPickerModule = () => {
      if (!window.gapi) {
        pickerLoadPromise = null;
        reject(new Error('Google API loader (gapi) is unavailable.'));
        return;
      }
      window.gapi.load('picker', {
        callback: () => {
          if (window.google?.picker) {
            resolve();
          } else {
            pickerLoadPromise = null;
            reject(new Error('Google Picker library failed to initialize.'));
          }
        },
        onerror: () => {
          pickerLoadPromise = null;
          reject(new Error('Impossible de charger le module Google Picker.'));
        },
        timeout: 15000,
        ontimeout: () => {
          pickerLoadPromise = null;
          reject(new Error('Délai dépassé lors du chargement de Google Picker.'));
        },
      });
    };

    const existingScript = document.querySelector<HTMLScriptElement>(
      `script[src="${GAPI_SCRIPT_SRC}"]`,
    );
    if (existingScript) {
      if (window.gapi) {
        loadPickerModule();
      } else {
        existingScript.addEventListener('load', loadPickerModule, { once: true });
        existingScript.addEventListener(
          'error',
          () => {
            pickerLoadPromise = null;
            reject(new Error('Échec du chargement de Google API script.'));
          },
          { once: true },
        );
      }
      return;
    }

    const script = document.createElement('script');
    script.src = GAPI_SCRIPT_SRC;
    script.async = true;
    script.defer = true;
    script.onload = loadPickerModule;
    script.onerror = () => {
      pickerLoadPromise = null;
      reject(new Error('Impossible de charger https://apis.google.com/js/api.js.'));
    };
    document.head.appendChild(script);
  });

  return pickerLoadPromise;
}

export interface OpenGooglePickerOptions {
  accessToken: string;
  preset: PickerViewPreset;
  multiselect: boolean;
  title?: string;
  onPicked: (files: PickedDriveFile[]) => void;
  onCancel?: () => void;
}

export async function openGooglePickerDialog(
  options: OpenGooglePickerOptions,
): Promise<void> {
  await loadGooglePickerApi();
  const pickerApi = window.google?.picker;
  if (!pickerApi) {
    throw new Error('Google Picker is not initialized.');
  }

  const pickerOrigin = resolvePickerOrigin(
    window.location.ancestorOrigins,
    window.location.origin,
  );

  // Never call setDeveloperKey per Google Picker integration rule
  const builder = new pickerApi.PickerBuilder()
    .setOAuthToken(options.accessToken)
    .setOrigin(pickerOrigin)
    .setCallback((data: Record<string, unknown>) => {
      if (data.action === pickerApi.Action.PICKED) {
        const rawDocs = Array.isArray(data.docs)
          ? (data.docs as Record<string, unknown>[])
          : [];
        const normalized = rawDocs
          .map((item) => normalizePickedDocument(item, options.preset))
          .filter((item): item is PickedDriveFile => item !== null);
        options.onPicked(normalized);
      } else if (data.action === pickerApi.Action.CANCEL) {
        options.onCancel?.();
      }
    });

  if (options.title) {
    builder.setTitle(options.title);
  }

  if (options.multiselect) {
    builder.enableFeature(pickerApi.Feature.MULTISELECT_ENABLED);
  }
  builder.enableFeature(pickerApi.Feature.SUPPORT_DRIVES);

  if (options.preset === 'docs') {
    builder.addView(pickerApi.ViewId.DOCS);
  } else if (options.preset === 'images') {
    builder.addView(pickerApi.ViewId.DOCS_IMAGES);
  } else if (options.preset === 'pdfs') {
    builder.addView(pickerApi.ViewId.PDFS);
  } else if (options.preset === 'upload') {
    builder.addView(new pickerApi.DocsUploadView());
  } else {
    const docsView = new pickerApi.DocsView(pickerApi.ViewId.DOCS);
    docsView.setIncludeFolders?.(true);
    builder.addView(docsView);
    builder.addView(pickerApi.ViewId.DOCS_IMAGES);
    builder.addView(new pickerApi.DocsUploadView());
  }

  const picker = builder.build();
  picker.setVisible(true);
}

export async function fetchDriveFileMetadata(
  accessToken: string,
  fileId: string,
): Promise<PickedDriveFile> {
  const fields = encodeURIComponent(
    'id,name,mimeType,size,modifiedTime,webViewLink,iconLink,owners(displayName)',
  );
  const resp = await fetch(
    `${DRIVE_API_BASE}/files/${encodeURIComponent(fileId)}?fields=${fields}&supportsAllDrives=true`,
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    },
  );

  if (!resp.ok) {
    let rawMsg = '';
    try {
      const errJson = (await resp.json()) as { error?: { message?: string } };
      rawMsg = errJson.error?.message || '';
    } catch {
      // Ignore parse failure
    }
    throw new GooglePickerApiError(parseGoogleDriveError(resp.status, rawMsg));
  }

  const data = (await resp.json()) as {
    id: string;
    name?: string;
    mimeType?: string;
    size?: string;
    modifiedTime?: string;
    webViewLink?: string;
    iconLink?: string;
    owners?: { displayName?: string }[];
  };

  return {
    id: data.id,
    name: data.name || `Fichier ${data.id}`,
    mimeType: data.mimeType || 'application/octet-stream',
    url: data.webViewLink || `https://drive.google.com/file/d/${encodeURIComponent(data.id)}/view`,
    iconUrl: data.iconLink,
    sizeBytes: data.size ? Number(data.size) : undefined,
    lastEditedUtc: data.modifiedTime ? Date.parse(data.modifiedTime) : undefined,
    ownerDisplayName: data.owners?.[0]?.displayName,
  };
}

export async function deleteDriveFile(accessToken: string, fileId: string): Promise<void> {
  const resp = await fetch(
    `${DRIVE_API_BASE}/files/${encodeURIComponent(fileId)}?supportsAllDrives=true`,
    {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    },
  );

  if (!resp.ok) {
    let rawMsg = '';
    try {
      const errJson = (await resp.json()) as { error?: { message?: string } };
      rawMsg = errJson.error?.message || '';
    } catch {
      // Ignore parse failure
    }
    throw new GooglePickerApiError(parseGoogleDriveError(resp.status, rawMsg));
  }
}
