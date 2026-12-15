import React, { useCallback, useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  ArrowLeft,
  Check,
  Copy,
  ExternalLink,
  FileText,
  FolderOpen,
  LogOut,
  MessageSquare,
  RefreshCw,
  ShieldCheck,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  clearAccessToken,
  getAccessToken,
  googleSignIn,
  initWorkspaceAuth,
  logout,
} from '../firebase';
import {
  deleteDriveFile,
  fetchDriveFileMetadata,
  formatFileSizeBytes,
  formatPickerShareMessage,
  GooglePickerApiError,
  openGooglePickerDialog,
} from '../utils/googlePickerApi';
import type {
  ParsedPickerError,
  PickedDriveFile,
  PickerViewPreset,
} from '../utils/googlePickerApi';
import type { Locale } from '../types';
import { ChatConfirmDialog } from './ChatConfirmDialog';
import type { PendingChatAction } from './ChatConfirmDialog';

interface GooglePickerWorkspaceProps {
  locale: Locale;
  onExit?: () => void;
  embeddedInAdmin?: boolean;
  onShareToChat?: (messageText: string) => void;
}

export const GooglePickerWorkspace: React.FC<GooglePickerWorkspaceProps> = ({
  locale,
  onExit,
  embeddedInAdmin = false,
  onShareToChat,
}) => {
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  const [needsAuth, setNeedsAuth] = useState(true);
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [authNotice, setAuthNotice] = useState<string | null>(null);

  // Google Picker & Drive state (strictly real user selections, never seeded)
  const [preset, setPreset] = useState<PickerViewPreset>('all');
  const [multiselect, setMultiselect] = useState(true);
  const [isOpeningPicker, setIsOpeningPicker] = useState(false);
  const [pickedFiles, setPickedFiles] = useState<PickedDriveFile[]>([]);
  const [refreshingId, setRefreshingId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [apiError, setApiError] = useState<ParsedPickerError | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  // Mandatory confirmation modal before destructive Drive delete
  const [pendingAction, setPendingAction] = useState<PendingChatAction | null>(null);
  const [actionBusy, setActionBusy] = useState(false);

  const labels = {
    fr: {
      title: 'Documents Google Picker & Drive',
      subtitle:
        'Sélectionnez ou importez des fichiers depuis Google Drive, consultez leurs métadonnées et partagez-les avec le support.',
      back: 'Retour à la boutique',
      connectTitle: 'Connecter Google Picker à AMINE NOVA',
      connectDesc:
        'En vous connectant avec Google, vous autorisez l’application à ouvrir le sélecteur Google Drive pour joindre des justificatifs, factures ou captures d’écran avec votre permission.',
      bullets: [
        'Parcourir vos documents, PDF et images Google Drive en toute sécurité',
        'Téléverser un nouveau document directement vers Google Drive',
        'Actualiser les métadonnées ou partager un lien sur Google Chat',
      ],
      signInBtn: 'Sign in with Google',
      signingIn: 'Connexion en cours...',
      signOut: 'Déconnexion',
      controlsTitle: 'Sélecteur Google Drive',
      presetLabel: 'Type de vue Picker',
      presets: {
        all: 'Tous les fichiers et importation',
        docs: 'Documents Google Docs / Sheets',
        images: 'Images & captures d’écran',
        pdfs: 'Documents PDF',
        upload: 'Importer un fichier vers Drive',
      },
      multiselectLabel: 'Sélection multiple',
      openPickerBtn: 'Ouvrir Google Picker',
      openingPicker: 'Chargement du sélecteur...',
      listTitle: 'Fichiers sélectionnés',
      emptyTitle: 'Aucun fichier sélectionné',
      emptyDesc:
        'Cliquez sur « Ouvrir Google Picker » ci-dessus pour choisir ou importer un fichier depuis votre compte Google Drive.',
      openDrive: 'Ouvrir',
      copyLink: 'Copier le lien',
      copied: 'Copié',
      refreshMeta: 'Actualiser métadonnées',
      shareChat: 'Partager sur Google Chat',
      removeLocal: 'Retirer',
      deleteDrive: 'Supprimer de Drive',
      retry: 'Réessayer',
      reAuth: 'Se reconnecter avec Google',
      cancel: 'Annuler',
    },
    en: {
      title: 'Google Picker & Drive Workspace',
      subtitle:
        'Select or upload files from Google Drive, inspect live file metadata, and share them with support.',
      back: 'Back to storefront',
      connectTitle: 'Connect Google Picker to AMINE NOVA',
      connectDesc:
        'Signing in lets this app open the Google Drive Picker to attach receipts, documents, or screenshots with your permission.',
      bullets: [
        'Browse Google Drive documents, PDFs, and images securely',
        'Upload new files directly through Google Picker DocsUploadView',
        'Refresh live Drive metadata or share links directly to Google Chat',
      ],
      signInBtn: 'Sign in with Google',
      signingIn: 'Signing in...',
      signOut: 'Sign out',
      controlsTitle: 'Google Drive Selector',
      presetLabel: 'Picker view preset',
      presets: {
        all: 'All Drive files & upload',
        docs: 'Google Docs & Sheets',
        images: 'Images & screenshots',
        pdfs: 'PDF documents',
        upload: 'Upload file to Drive',
      },
      multiselectLabel: 'Allow multiple files',
      openPickerBtn: 'Open Google Picker',
      openingPicker: 'Loading Google Picker...',
      listTitle: 'Selected Files',
      emptyTitle: 'No files selected',
      emptyDesc:
        'Click "Open Google Picker" above to select or upload files from your Google Drive.',
      openDrive: 'Open',
      copyLink: 'Copy link',
      copied: 'Copied',
      refreshMeta: 'Refresh metadata',
      shareChat: 'Share to Google Chat',
      removeLocal: 'Remove',
      deleteDrive: 'Delete from Drive',
      retry: 'Retry',
      reAuth: 'Reconnect Google account',
      cancel: 'Cancel',
    },
    ar: {
      title: 'ملفات Google Picker و Drive',
      subtitle:
        'اختر أو ارفع ملفات من Google Drive واطّلع على بياناتها وشاركها مع فريق الدعم.',
      back: 'العودة إلى المتجر',
      connectTitle: 'ربط Google Picker مع AMINE NOVA',
      connectDesc:
        'يتيح تسجيل الدخول فتح أداة Google Picker لاختيار المستندات أو لقطات الشاشة من Google Drive بإذنك.',
      bullets: [
        'استعراض مستندات Google Drive وملفات PDF والصور بأمان',
        'رفع ملف جديد مباشرة إلى Google Drive',
        'تحديث بيانات الملف أو مشاركة الرابط في Google Chat',
      ],
      signInBtn: 'Sign in with Google',
      signingIn: 'جارٍ تسجيل الدخول...',
      signOut: 'تسجيل الخروج',
      controlsTitle: 'محدد ملفات Google Drive',
      presetLabel: 'نوع العرض',
      presets: {
        all: 'جميع الملفات والرفع',
        docs: 'المستندات والجداول',
        images: 'الصور ولقطات الشاشة',
        pdfs: 'ملفات PDF',
        upload: 'رفع ملف إلى Drive',
      },
      multiselectLabel: 'تحديد متعدد',
      openPickerBtn: 'فتح Google Picker',
      openingPicker: 'جارٍ التحميل...',
      listTitle: 'الملفات المحددة',
      emptyTitle: 'لم يتم تحديد أي ملف',
      emptyDesc: 'اضغط على «فتح Google Picker» أعلاه لاختيار أو رفع ملف من Google Drive.',
      openDrive: 'فتح',
      copyLink: 'نسخ الرابط',
      copied: 'تم النسخ',
      refreshMeta: 'تحديث البيانات',
      shareChat: 'مشاركة في Google Chat',
      removeLocal: 'إزالة',
      deleteDrive: 'حذف من Drive',
      retry: 'إعادة المحاولة',
      reAuth: 'إعادة الاتصال عبر Google',
      cancel: 'إلغاء',
    },
  }[locale];

  const notify = (msg: string) => {
    setStatusMessage(msg);
    window.setTimeout(() => setStatusMessage(null), 3500);
  };

  const handlePickerError = useCallback((err: unknown) => {
    if (err instanceof GooglePickerApiError) {
      setApiError(err.parsed);
      if (err.parsed.needsReauth) {
        clearAccessToken();
        setToken(null);
        setNeedsAuth(true);
        setAuthNotice(err.parsed.message);
      }
      return;
    }
    setApiError({
      status: 0,
      message:
        err instanceof Error
          ? err.message
          : 'Impossible d’ouvrir Google Picker ou d’accéder à Google Drive.',
      needsReauth: false,
    });
  }, []);

  useEffect(() => {
    const existing = getAccessToken();
    const unsubscribe = initWorkspaceAuth(
      (signedInUser, accessToken) => {
        setUser(signedInUser);
        setToken(accessToken);
        setNeedsAuth(false);
        setIsCheckingAuth(false);
      },
      () => {
        setUser(null);
        setToken(null);
        setNeedsAuth(true);
        setIsCheckingAuth(false);
      },
    );
    if (existing) {
      setToken(existing);
    }
    return unsubscribe;
  }, []);

  const handleLogin = async () => {
    setIsLoggingIn(true);
    setAuthNotice(null);
    setApiError(null);
    try {
      const result = await googleSignIn();
      if (result) {
        setUser(result.user);
        setToken(result.accessToken);
        setNeedsAuth(false);
      }
    } catch (err) {
      console.error('Google Picker login failed:', err);
      setAuthNotice(
        locale === 'fr'
          ? 'La connexion Google a été annulée ou bloquée par les fenêtres contextuelles.'
          : locale === 'en'
            ? 'Sign-in was cancelled or blocked. Please allow pop-ups and try again.'
            : 'تم إلغاء تسجيل الدخول أو حظره.',
      );
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    setUser(null);
    setToken(null);
    setPickedFiles([]);
    setNeedsAuth(true);
    setApiError(null);
    setStatusMessage(null);
  };

  const handleLaunchPicker = async () => {
    if (!token) return;
    setIsOpeningPicker(true);
    setApiError(null);
    try {
      await openGooglePickerDialog({
        accessToken: token,
        preset,
        multiselect,
        title: labels.title,
        onPicked: (files) => {
          setIsOpeningPicker(false);
          if (files.length === 0) return;
          setPickedFiles((prev) => {
            const byId = new Map<string, PickedDriveFile>();
            for (const f of files) {
              byId.set(f.id, f);
            }
            for (const existing of prev) {
              if (!byId.has(existing.id)) {
                byId.set(existing.id, existing);
              }
            }
            return Array.from(byId.values());
          });
          notify(
            locale === 'fr'
              ? `${files.length} fichier(s) sélectionné(s) depuis Google Drive.`
              : `${files.length} file(s) selected from Google Drive.`,
          );
        },
        onCancel: () => {
          setIsOpeningPicker(false);
        },
      });
    } catch (err) {
      setIsOpeningPicker(false);
      handlePickerError(err);
    }
  };

  const handleRefreshMetadata = async (fileId: string) => {
    if (!token) return;
    setRefreshingId(fileId);
    setApiError(null);
    try {
      const updated = await fetchDriveFileMetadata(token, fileId);
      setPickedFiles((prev) =>
        prev.map((item) =>
          item.id === fileId
            ? { ...item, ...updated, sourcePreset: item.sourcePreset }
            : item,
        ),
      );
      notify(
        locale === 'fr'
          ? 'Métadonnées Google Drive actualisées.'
          : 'Google Drive metadata refreshed.',
      );
    } catch (err) {
      handlePickerError(err);
    } finally {
      setRefreshingId(null);
    }
  };

  const requestDeleteDriveFile = (file: PickedDriveFile) => {
    if (!token) return;
    setPendingAction({
      title:
        locale === 'fr'
          ? 'Supprimer ce fichier de Google Drive ?'
          : 'Delete file from Google Drive?',
      description:
        locale === 'fr'
          ? `Le fichier « ${file.name} » sera supprimé définitivement de votre Google Drive.`
          : `The file "${file.name}" will be permanently deleted from your Google Drive.`,
      preview: `${file.name}\n${file.mimeType}${file.sizeBytes !== undefined ? ` · ${formatFileSizeBytes(file.sizeBytes)}` : ''}`,
      confirmLabel: labels.deleteDrive,
      cancelLabel: labels.cancel,
      destructive: true,
      onConfirm: async () => {
        await deleteDriveFile(token, file.id);
        setPickedFiles((prev) => prev.filter((item) => item.id !== file.id));
        notify(
          locale === 'fr'
            ? `Fichier « ${file.name} » supprimé de Google Drive.`
            : `Deleted "${file.name}" from Google Drive.`,
        );
      },
    });
  };

  const executeConfirmedAction = async () => {
    if (!pendingAction) return;
    setActionBusy(true);
    setApiError(null);
    try {
      await pendingAction.onConfirm();
      setPendingAction(null);
    } catch (err) {
      handlePickerError(err);
      setPendingAction(null);
    } finally {
      setActionBusy(false);
    }
  };

  const handleCopyUrl = async (file: PickedDriveFile) => {
    try {
      await navigator.clipboard.writeText(file.url);
      setCopiedId(file.id);
      window.setTimeout(() => setCopiedId((curr) => (curr === file.id ? null : curr)), 2000);
    } catch {
      notify(file.url);
    }
  };

  const wrapperClass = embeddedInAdmin
    ? 'space-y-6'
    : 'min-h-screen bg-[#080B14] text-white px-4 sm:px-6 lg:px-8 py-8 max-w-7xl mx-auto';

  return (
    <div className={wrapperClass}>
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-white/10">
        <div>
          {!embeddedInAdmin && onExit && (
            <button
              type="button"
              onClick={onExit}
              className="inline-flex items-center gap-2 text-xs text-[#AAB2C5] hover:text-white mb-3"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>{labels.back}</span>
            </button>
          )}
          <div className="flex items-center gap-3">
            <span className="w-10 h-10 rounded-xl bg-[#1769FF]/15 text-[#1769FF] flex items-center justify-center">
              <FolderOpen className="w-5 h-5" aria-hidden="true" />
            </span>
            <div>
              <h1 className="font-display text-2xl font-bold text-white">{labels.title}</h1>
              <p className="text-xs sm:text-sm text-[#AAB2C5]">{labels.subtitle}</p>
            </div>
          </div>
        </div>

        {!needsAuth && user && (
          <div className="flex items-center gap-3">
            <div className="text-end hidden sm:block">
              <p className="text-xs font-semibold text-white">{user.displayName || user.email}</p>
              <p className="text-[11px] text-[#AAB2C5]">{user.email}</p>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="px-3.5 py-2 rounded-xl bg-[#101A35] border border-white/12 text-xs font-medium text-[#AAB2C5] hover:text-white inline-flex items-center gap-1.5"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>{labels.signOut}</span>
            </button>
          </div>
        )}
      </div>

      {/* Checking Auth */}
      {isCheckingAuth ? (
        <div className="rounded-2xl bg-[#101A35]/60 border border-white/10 p-12 flex flex-col items-center justify-center gap-3 my-6">
          <div className="w-8 h-8 rounded-full border-2 border-[#1769FF] border-t-transparent animate-spin" />
          <p className="text-xs text-[#AAB2C5]">Vérification de la session...</p>
        </div>
      ) : needsAuth ? (
        /* Signed-Out Gate (Zero Fake/Seeded Drive Files) */
        <div className="rounded-2xl bg-[#101A35]/70 border border-white/12 p-8 sm:p-10 max-w-2xl mx-auto my-6 space-y-6">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-[#1769FF]/15 text-[#1769FF] flex items-center justify-center shrink-0">
              <FolderOpen className="w-6 h-6" aria-hidden="true" />
            </div>
            <div>
              <h2 className="font-display text-xl font-bold text-white mb-2">
                {labels.connectTitle}
              </h2>
              <p className="text-sm text-[#AAB2C5] leading-relaxed">{labels.connectDesc}</p>
            </div>
          </div>

          <div className="rounded-xl bg-[#080B14]/80 border border-white/10 p-5 space-y-2.5">
            <p className="text-xs font-semibold text-[#1769FF] flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 shrink-0" />
              <span>Google Picker API & Google Drive</span>
            </p>
            <ul className="text-xs text-[#AAB2C5] space-y-2 list-disc list-inside leading-relaxed">
              {labels.bullets.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>

          {authNotice && (
            <div className="rounded-xl bg-rose-500/10 border border-rose-500/30 p-3.5 text-xs text-rose-200">
              {authNotice}
            </div>
          )}

          <div className="flex flex-wrap items-center gap-4 pt-1">
            <button
              type="button"
              onClick={handleLogin}
              disabled={isLoggingIn}
              className="gsi-material-button"
              aria-label={labels.signInBtn}
            >
              <div className="gsi-material-button-state" />
              <div className="gsi-material-button-content-wrapper">
                <div className="gsi-material-button-icon">
                  <svg
                    version="1.1"
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 48 48"
                    style={{ display: 'block' }}
                  >
                    <path
                      fill="#EA4335"
                      d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
                    />
                    <path
                      fill="#4285F4"
                      d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
                    />
                    <path
                      fill="#34A853"
                      d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
                    />
                    <path fill="none" d="M0 0h48v48H0z" />
                  </svg>
                </div>
                <span className="gsi-material-button-contents">
                  {isLoggingIn ? labels.signingIn : labels.signInBtn}
                </span>
                <span style={{ display: 'none' }}>{labels.signInBtn}</span>
              </div>
            </button>
          </div>
        </div>
      ) : (
        /* Authenticated Workspace */
        <div className="space-y-5 pt-4">
          {statusMessage && (
            <div className="rounded-xl bg-[#1769FF]/15 border border-[#1769FF]/40 px-4 py-2.5 text-xs text-white">
              {statusMessage}
            </div>
          )}

          {apiError && (
            <div className="rounded-xl bg-amber-500/10 border border-amber-400/35 p-4 flex flex-wrap items-center justify-between gap-3">
              <div className="space-y-1">
                <p className="text-xs font-semibold text-amber-200">
                  Google Picker / Drive ({apiError.status || 'Erreur'})
                </p>
                <p className="text-xs text-amber-100/90 leading-relaxed">{apiError.message}</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => void handleLaunchPicker()}
                  className="px-3 py-1.5 rounded-lg bg-[#080B14] border border-white/15 text-xs text-white hover:bg-white/5"
                >
                  {labels.retry}
                </button>
                <button
                  type="button"
                  onClick={handleLogin}
                  className="px-3 py-1.5 rounded-lg bg-[#1769FF] text-xs font-medium text-white"
                >
                  {labels.reAuth}
                </button>
              </div>
            </div>
          )}

          {/* Picker Launcher Controls */}
          <div className="rounded-2xl bg-[#101A35]/70 border border-white/10 p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-base font-bold text-white flex items-center gap-2">
                <Upload className="w-4 h-4 text-[#1769FF]" aria-hidden="true" />
                <span>{labels.controlsTitle}</span>
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-end">
              <div className="sm:col-span-6">
                <label
                  htmlFor="picker-preset-select"
                  className="block text-xs text-[#AAB2C5] mb-1.5"
                >
                  {labels.presetLabel}
                </label>
                <select
                  id="picker-preset-select"
                  value={preset}
                  onChange={(e) => setPreset(e.target.value as PickerViewPreset)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#080B14] border border-white/12 text-xs text-white"
                >
                  <option value="all">{labels.presets.all}</option>
                  <option value="docs">{labels.presets.docs}</option>
                  <option value="images">{labels.presets.images}</option>
                  <option value="pdfs">{labels.presets.pdfs}</option>
                  <option value="upload">{labels.presets.upload}</option>
                </select>
              </div>

              <div className="sm:col-span-3 flex items-center pb-2.5">
                <label className="inline-flex items-center gap-2 text-xs text-white cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={multiselect}
                    onChange={(e) => setMultiselect(e.target.checked)}
                    className="rounded border-white/20 bg-[#080B14]"
                  />
                  <span>{labels.multiselectLabel}</span>
                </label>
              </div>

              <div className="sm:col-span-3">
                <button
                  type="button"
                  onClick={() => void handleLaunchPicker()}
                  disabled={isOpeningPicker}
                  className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-[#1769FF] to-[#7957FF] hover:opacity-95 disabled:opacity-60 text-xs sm:text-sm font-semibold text-white inline-flex items-center justify-center gap-2"
                >
                  <FolderOpen className="w-4 h-4 shrink-0" />
                  <span>{isOpeningPicker ? labels.openingPicker : labels.openPickerBtn}</span>
                </button>
              </div>
            </div>
          </div>

          {/* Picked Files Section (Real Empty State Until User Picks Files) */}
          <div className="rounded-2xl bg-[#101A35]/70 border border-white/10 p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-base font-bold text-white">
                {labels.listTitle} ({pickedFiles.length})
              </h2>
            </div>

            {pickedFiles.length === 0 ? (
              <div className="rounded-xl bg-[#080B14]/65 border border-white/10 p-8 text-center space-y-2">
                <FolderOpen className="w-8 h-8 text-[#1769FF]/70 mx-auto" aria-hidden="true" />
                <p className="text-sm font-semibold text-white">{labels.emptyTitle}</p>
                <p className="text-xs text-[#AAB2C5] max-w-md mx-auto leading-relaxed">
                  {labels.emptyDesc}
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {pickedFiles.map((file) => {
                  const isRefreshing = refreshingId === file.id;
                  const isCopied = copiedId === file.id;
                  return (
                    <div
                      key={file.id}
                      className="rounded-xl bg-[#080B14]/80 border border-white/10 p-4 flex flex-col md:flex-row md:items-center justify-between gap-4"
                    >
                      <div className="flex items-start gap-3 min-w-0">
                        <div className="w-10 h-10 rounded-lg bg-[#101A35] border border-white/10 flex items-center justify-center shrink-0">
                          {file.iconUrl ? (
                            <img
                              src={file.iconUrl}
                              alt=""
                              className="w-5 h-5 object-contain"
                            />
                          ) : (
                            <FileText className="w-5 h-5 text-[#1769FF]" aria-hidden="true" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-white truncate">{file.name}</p>
                          <p className="text-[11px] text-[#AAB2C5] font-mono-tabular break-all">
                            {file.mimeType} · {formatFileSizeBytes(file.sizeBytes)}
                            {file.ownerDisplayName ? ` · ${file.ownerDisplayName}` : ''}
                          </p>
                          {file.lastEditedUtc && (
                            <p className="text-[11px] text-[#AAB2C5]/80 mt-0.5">
                              {new Date(file.lastEditedUtc).toLocaleString()}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <a
                          href={file.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-3 py-1.5 rounded-lg bg-[#1769FF] hover:bg-[#1769FF]/90 text-xs font-semibold text-white inline-flex items-center gap-1.5"
                        >
                          <span>{labels.openDrive}</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>

                        <button
                          type="button"
                          onClick={() => void handleCopyUrl(file)}
                          className="px-3 py-1.5 rounded-lg bg-[#101A35] border border-white/12 text-xs text-white hover:bg-white/5 inline-flex items-center gap-1.5"
                        >
                          {isCopied ? (
                            <Check className="w-3.5 h-3.5 text-emerald-400" />
                          ) : (
                            <Copy className="w-3.5 h-3.5 text-[#1769FF]" />
                          )}
                          <span>{isCopied ? labels.copied : labels.copyLink}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => void handleRefreshMetadata(file.id)}
                          disabled={isRefreshing}
                          className="px-3 py-1.5 rounded-lg bg-[#101A35] border border-white/12 text-xs text-white hover:bg-white/5 disabled:opacity-50 inline-flex items-center gap-1.5"
                        >
                          <RefreshCw
                            className={`w-3.5 h-3.5 text-[#7957FF] ${isRefreshing ? 'animate-spin' : ''}`}
                          />
                          <span>{labels.refreshMeta}</span>
                        </button>

                        {onShareToChat && (
                          <button
                            type="button"
                            onClick={() => onShareToChat(formatPickerShareMessage(file))}
                            className="px-3 py-1.5 rounded-lg bg-[#101A35] border border-[#1769FF]/40 text-xs font-medium text-[#1769FF] hover:text-white inline-flex items-center gap-1.5"
                          >
                            <MessageSquare className="w-3.5 h-3.5" />
                            <span>{labels.shareChat}</span>
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() =>
                            setPickedFiles((prev) => prev.filter((item) => item.id !== file.id))
                          }
                          className="px-3 py-1.5 rounded-lg bg-[#101A35] border border-white/12 text-xs text-[#AAB2C5] hover:text-white"
                        >
                          {labels.removeLocal}
                        </button>

                        <button
                          type="button"
                          onClick={() => requestDeleteDriveFile(file)}
                          aria-label={`${labels.deleteDrive} ${file.name}`}
                          className="px-3 py-1.5 rounded-lg bg-rose-600/20 border border-rose-500/40 hover:bg-rose-600/35 text-xs font-semibold text-rose-200 inline-flex items-center gap-1.5"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>{labels.deleteDrive}</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Confirmation Gate for Destructive Drive Operations */}
      <ChatConfirmDialog
        action={pendingAction}
        busy={actionBusy}
        onCancel={() => !actionBusy && setPendingAction(null)}
        onConfirm={() => void executeConfirmedAction()}
      />
    </div>
  );
};
