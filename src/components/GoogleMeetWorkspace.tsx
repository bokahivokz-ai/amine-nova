import React, { useCallback, useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  ArrowLeft,
  CalendarClock,
  Check,
  Copy,
  ExternalLink,
  Film,
  LogOut,
  MessageSquare,
  PhoneOff,
  Plus,
  RefreshCw,
  Search,
  Settings2,
  ShieldCheck,
  Users,
  Video,
} from 'lucide-react';
import {
  clearAccessToken,
  getAccessToken,
  googleSignIn,
  initWorkspaceAuth,
  logout,
} from '../firebase';
import {
  createMeetSpace,
  endActiveConference,
  formatMeetDuration,
  getMeetSpace,
  GoogleMeetApiError,
  listConferenceParticipants,
  listConferenceRecordings,
  listConferenceRecords,
  updateMeetSpaceConfig,
} from '../utils/googleMeetApi';
import type {
  ConferenceParticipant,
  ConferenceRecord,
  ConferenceRecording,
  MeetAccessType,
  MeetEntryPointAccess,
  MeetModerationMode,
  MeetRestrictionType,
  MeetSpace,
  ParsedMeetError,
} from '../utils/googleMeetApi';
import type { Locale } from '../types';
import { ChatConfirmDialog } from './ChatConfirmDialog';
import type { PendingChatAction } from './ChatConfirmDialog';

interface GoogleMeetWorkspaceProps {
  locale: Locale;
  onExit?: () => void;
  embeddedInAdmin?: boolean;
  initialContextNote?: string | null;
  onClearContextNote?: () => void;
  onShareToChat?: (messageText: string) => void;
}

export const GoogleMeetWorkspace: React.FC<GoogleMeetWorkspaceProps> = ({
  locale,
  onExit,
  embeddedInAdmin = false,
  initialContextNote,
  onClearContextNote,
  onShareToChat,
}) => {
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  const [needsAuth, setNeedsAuth] = useState(true);
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [authNotice, setAuthNotice] = useState<string | null>(null);

  // Live Google Meet API state (never pre-populated with fake data)
  const [activeSpace, setActiveSpace] = useState<MeetSpace | null>(null);
  const [conferences, setConferences] = useState<ConferenceRecord[]>([]);
  const [selectedConference, setSelectedConference] = useState<ConferenceRecord | null>(null);
  const [participants, setParticipants] = useState<ConferenceParticipant[]>([]);
  const [recordings, setRecordings] = useState<ConferenceRecording[]>([]);

  const [loadingConferences, setLoadingConferences] = useState(false);
  const [loadingSpace, setLoadingSpace] = useState(false);
  const [loadingDetails, setLoadingDetails] = useState(false);
  const [apiError, setApiError] = useState<ParsedMeetError | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [copiedUri, setCopiedUri] = useState(false);

  // Create & Lookup state
  const [createAccessType, setCreateAccessType] = useState<MeetAccessType>('TRUSTED');
  const [createEntryAccess, setCreateEntryAccess] = useState<MeetEntryPointAccess>('ALL');
  const [lookupInput, setLookupInput] = useState('');
  const [contextNote, setContextNote] = useState<string | null>(null);

  // Editable space settings state
  const [editAccessType, setEditAccessType] = useState<MeetAccessType>('TRUSTED');
  const [editModeration, setEditModeration] = useState<MeetModerationMode>('OFF');
  const [editChatRestriction, setEditChatRestriction] =
    useState<MeetRestrictionType>('NO_RESTRICTION');
  const [editPresentRestriction, setEditPresentRestriction] =
    useState<MeetRestrictionType>('NO_RESTRICTION');

  // Mandatory confirmation modal before every mutating/destructive call
  const [pendingAction, setPendingAction] = useState<PendingChatAction | null>(null);
  const [actionBusy, setActionBusy] = useState(false);

  const labels = {
    fr: {
      title: 'Visioconférence Google Meet',
      subtitle:
        'Créez des salles Google Meet pour le support client, ajustez les paramètres d’accès et consultez l’historique de vos conférences.',
      back: 'Retour à la boutique',
      connectTitle: 'Connecter Google Meet à AMINE NOVA',
      connectDesc:
        'En vous connectant avec Google, vous autorisez l’application à créer des réunions Google Meet, ajuster leurs paramètres d’accès et consulter l’historique de vos conférences avec votre permission.',
      bullets: [
        'Créer instantanément une salle Google Meet avec lien et code dédiés',
        'Configurer les accès (Ouvert, Fiable, Restreint) et la modération hôte',
        'Consulter les conférences passées, participants et enregistrements',
      ],
      signInBtn: 'Sign in with Google',
      signingIn: 'Connexion en cours...',
      signOut: 'Déconnexion',
      createCardTitle: 'Créer une salle Google Meet',
      accessLabel: 'Niveau d’accès',
      entryLabel: 'Points d’entrée',
      createBtn: 'Créer une réunion',
      lookupPlaceholder: 'Code ou lien Google Meet (ex. abc-defg-hij)',
      lookupBtn: 'Charger',
      activeRoomTitle: 'Salle Google Meet active',
      noActiveRoom:
        'Créez une nouvelle salle ou saisissez un code Google Meet pour consulter et modifier ses paramètres.',
      joinLink: 'Rejoindre dans Google Meet',
      copyLink: 'Copier le lien',
      copied: 'Copié',
      shareChat: 'Partager sur Google Chat',
      settingsTitle: 'Paramètres de la salle',
      saveSettings: 'Enregistrer les paramètres',
      endCallBtn: 'Terminer la conférence en cours',
      recordsTitle: 'Conférences récentes',
      noRecords: 'Aucune conférence Google Meet trouvée sur ce compte.',
      participantsTitle: 'Participants',
      noParticipants: 'Aucun participant enregistré pour cette session.',
      recordingsTitle: 'Enregistrements',
      noRecordings: 'Aucun enregistrement disponible pour cette session.',
      retry: 'Réessayer',
      reAuth: 'Se reconnecter avec Google',
      confirm: 'Confirmer',
      cancel: 'Annuler',
    },
    en: {
      title: 'Google Meet Workspace',
      subtitle:
        'Create Google Meet support rooms, configure meeting access and moderation settings, and inspect past conferences.',
      back: 'Back to storefront',
      connectTitle: 'Connect Google Meet to AMINE NOVA',
      connectDesc:
        'Signing in lets this app create Google Meet spaces, adjust room settings, and view conference history with your permission.',
      bullets: [
        'Create a live Google Meet space and shareable join link in one step',
        'Adjust access levels (Open, Trusted, Restricted) and host moderation',
        'Inspect past conference records, participant lists, and recordings',
      ],
      signInBtn: 'Sign in with Google',
      signingIn: 'Signing in...',
      signOut: 'Sign out',
      createCardTitle: 'Create Google Meet Space',
      accessLabel: 'Access type',
      entryLabel: 'Entry points',
      createBtn: 'Create meeting',
      lookupPlaceholder: 'Google Meet link or code (e.g. abc-defg-hij)',
      lookupBtn: 'Load',
      activeRoomTitle: 'Selected Google Meet Space',
      noActiveRoom:
        'Create a new Google Meet room or look up a meeting code to manage its settings.',
      joinLink: 'Open in Google Meet',
      copyLink: 'Copy link',
      copied: 'Copied',
      shareChat: 'Share to Google Chat',
      settingsTitle: 'Room Access & Moderation',
      saveSettings: 'Update settings',
      endCallBtn: 'End active conference',
      recordsTitle: 'Recent Conferences',
      noRecords: 'No Google Meet conference records returned for this account.',
      participantsTitle: 'Participants',
      noParticipants: 'No participants returned for this conference.',
      recordingsTitle: 'Recordings',
      noRecordings: 'No recordings available for this conference.',
      retry: 'Retry',
      reAuth: 'Reconnect Google account',
      confirm: 'Confirm',
      cancel: 'Cancel',
    },
    ar: {
      title: 'اجتماعات Google Meet',
      subtitle:
        'أنشئ غرف Google Meet للدعم الفني، واضبط إعدادات الوصول والإشراف، واستعرض سجل الاجتماعات.',
      back: 'العودة إلى المتجر',
      connectTitle: 'ربط Google Meet مع AMINE NOVA',
      connectDesc:
        'يتيح تسجيل الدخول للتطبيق إنشاء غرف Google Meet وتعديل إعدادات الأمان وعرض سجل الاجتماعات بإذنك.',
      bullets: [
        'إنشاء غرفة Google Meet فورية مع رابط انضمام مباشر',
        'تعديل صلاحيات الدخول والإشراف للغرفة',
        'مراجعة الاجتماعات السابقة وقائمة المشاركين والتسجيلات',
      ],
      signInBtn: 'Sign in with Google',
      signingIn: 'جارٍ تسجيل الدخول...',
      signOut: 'تسجيل الخروج',
      createCardTitle: 'إنشاء غرفة Google Meet',
      accessLabel: 'مستوى الوصول',
      entryLabel: 'نقاط الدخول',
      createBtn: 'إنشاء اجتماع',
      lookupPlaceholder: 'رابط أو رمز Google Meet',
      lookupBtn: 'تحميل',
      activeRoomTitle: 'غرفة Google Meet المحددة',
      noActiveRoom: 'أنشئ غرفة جديدة أو أدخل رمز اجتماع لإدارة الإعدادات.',
      joinLink: 'فتح في Google Meet',
      copyLink: 'نسخ الرابط',
      copied: 'تم النسخ',
      shareChat: 'مشاركة في Google Chat',
      settingsTitle: 'إعدادات الغرفة والإشراف',
      saveSettings: 'حفظ الإعدادات',
      endCallBtn: 'إنهاء الاجتماع النشط',
      recordsTitle: 'الاجتماعات الأخيرة',
      noRecords: 'لم يتم العثور على اجتماعات Google Meet لهذا الحساب.',
      participantsTitle: 'المشاركون',
      noParticipants: 'لا توجد بيانات مشاركين لهذا الاجتماع.',
      recordingsTitle: 'التسجيلات',
      noRecordings: 'لا توجد تسجيلات متاحة لهذا الاجتماع.',
      retry: 'إعادة المحاولة',
      reAuth: 'إعادة الاتصال عبر Google',
      confirm: 'تأكيد',
      cancel: 'إلغاء',
    },
  }[locale];

  useEffect(() => {
    if (initialContextNote) {
      setContextNote(initialContextNote);
      onClearContextNote?.();
    }
  }, [initialContextNote, onClearContextNote]);

  const syncSpaceConfigForm = (space: MeetSpace) => {
    setEditAccessType(space.config?.accessType || 'TRUSTED');
    setEditModeration(space.config?.moderation || 'OFF');
    setEditChatRestriction(
      space.config?.moderationRestrictions?.chatRestriction || 'NO_RESTRICTION',
    );
    setEditPresentRestriction(
      space.config?.moderationRestrictions?.presentRestriction || 'NO_RESTRICTION',
    );
  };

  const handleMeetError = useCallback((err: unknown) => {
    if (err instanceof GoogleMeetApiError) {
      setApiError(err.parsed);
      if (err.parsed.kind === 'UNAUTHORIZED') {
        clearAccessToken();
        setToken(null);
        setNeedsAuth(true);
        setAuthNotice(err.parsed.message);
      }
      return;
    }
    setApiError({
      kind: 'API_ERROR',
      status: 0,
      message: err instanceof Error ? err.message : 'Erreur lors de l’appel Google Meet.',
    });
  }, []);

  const loadConferenceHistory = useCallback(
    async (activeToken: string) => {
      setLoadingConferences(true);
      setApiError(null);
      try {
        const list = await listConferenceRecords(activeToken);
        setConferences(list);
      } catch (err) {
        handleMeetError(err);
      } finally {
        setLoadingConferences(false);
      }
    },
    [handleMeetError],
  );

  const loadConferenceDetails = useCallback(
    async (activeToken: string, record: ConferenceRecord) => {
      setSelectedConference(record);
      setLoadingDetails(true);
      try {
        const [parts, recs] = await Promise.all([
          listConferenceParticipants(activeToken, record.name).catch(() => []),
          listConferenceRecordings(activeToken, record.name).catch(() => []),
        ]);
        setParticipants(parts);
        setRecordings(recs);
      } catch (err) {
        handleMeetError(err);
      } finally {
        setLoadingDetails(false);
      }
    },
    [handleMeetError],
  );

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

  useEffect(() => {
    if (!needsAuth && token) {
      void loadConferenceHistory(token);
    }
  }, [needsAuth, token, loadConferenceHistory]);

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
      console.error('Google Meet login failed:', err);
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
    setActiveSpace(null);
    setConferences([]);
    setSelectedConference(null);
    setParticipants([]);
    setRecordings([]);
    setNeedsAuth(true);
    setApiError(null);
  };

  const notify = (msg: string) => {
    setStatusMessage(msg);
    window.setTimeout(() => setStatusMessage(null), 3500);
  };

  const executeConfirmedAction = async () => {
    if (!pendingAction) return;
    setActionBusy(true);
    setApiError(null);
    try {
      await pendingAction.onConfirm();
      setPendingAction(null);
    } catch (err) {
      handleMeetError(err);
      setPendingAction(null);
    } finally {
      setActionBusy(false);
    }
  };

  const handleLookupSpace = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !lookupInput.trim()) return;
    setLoadingSpace(true);
    setApiError(null);
    try {
      const space = await getMeetSpace(token, lookupInput);
      setActiveSpace(space);
      syncSpaceConfigForm(space);
    } catch (err) {
      handleMeetError(err);
    } finally {
      setLoadingSpace(false);
    }
  };

  const requestCreateSpace = (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setPendingAction({
      title: locale === 'fr' ? 'Créer une salle Google Meet ?' : 'Create Google Meet room?',
      description:
        locale === 'fr'
          ? `Une nouvelle conférence Google Meet (${createAccessType}) sera créée sur votre compte.`
          : `A new Google Meet space (${createAccessType}) will be created on your account.`,
      preview: contextNote || undefined,
      confirmLabel: labels.createBtn,
      cancelLabel: labels.cancel,
      onConfirm: async () => {
        const created = await createMeetSpace(token, {
          accessType: createAccessType,
          entryPointAccess: createEntryAccess,
        });
        setActiveSpace(created);
        syncSpaceConfigForm(created);
        notify('Salle Google Meet créée.');
      },
    });
  };

  const requestUpdateSpaceConfig = (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !activeSpace) return;
    const targetName = activeSpace.name;
    setPendingAction({
      title:
        locale === 'fr'
          ? 'Mettre à jour les paramètres Google Meet ?'
          : 'Update Google Meet settings?',
      description:
        locale === 'fr'
          ? `Les règles d’accès (${editAccessType}) et de modération (${editModeration}) de ${activeSpace.meetingCode || targetName} seront modifiées.`
          : `Access (${editAccessType}) and moderation (${editModeration}) settings for ${activeSpace.meetingCode || targetName} will be updated.`,
      confirmLabel: labels.confirm,
      cancelLabel: labels.cancel,
      onConfirm: async () => {
        const updated = await updateMeetSpaceConfig(token, targetName, {
          accessType: editAccessType,
          moderation: editModeration,
          ...(editModeration === 'ON'
            ? {
                moderationRestrictions: {
                  chatRestriction: editChatRestriction,
                  presentRestriction: editPresentRestriction,
                },
              }
            : {}),
        });
        setActiveSpace(updated);
        syncSpaceConfigForm(updated);
        notify('Paramètres Google Meet mis à jour.');
      },
    });
  };

  const requestEndConference = () => {
    if (!token || !activeSpace) return;
    const targetName = activeSpace.name;
    setPendingAction({
      title:
        locale === 'fr'
          ? 'Terminer la conférence en cours ?'
          : 'End the active Google Meet call?',
      description:
        locale === 'fr'
          ? `Tous les participants connectés à ${activeSpace.meetingCode || targetName} seront déconnectés immédiatement.`
          : `All participants currently in ${activeSpace.meetingCode || targetName} will be disconnected immediately.`,
      confirmLabel: labels.endCallBtn,
      cancelLabel: labels.cancel,
      destructive: true,
      onConfirm: async () => {
        await endActiveConference(token, targetName);
        const refreshed = await getMeetSpace(token, targetName);
        setActiveSpace(refreshed);
        await loadConferenceHistory(token);
        notify('Conférence terminée.');
      },
    });
  };

  const copyMeetingUrl = async (uri: string) => {
    try {
      await navigator.clipboard.writeText(uri);
      setCopiedUri(true);
      window.setTimeout(() => setCopiedUri(false), 2000);
    } catch {
      notify(uri);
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
            <span className="w-10 h-10 rounded-xl bg-[#7957FF]/15 text-[#7957FF] flex items-center justify-center">
              <Video className="w-5 h-5" aria-hidden="true" />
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
        <div className="rounded-2xl bg-[#101A35]/60 border border-white/10 p-12 flex flex-col items-center justify-center gap-3">
          <div className="w-8 h-8 rounded-full border-2 border-[#7957FF] border-t-transparent animate-spin" />
          <p className="text-xs text-[#AAB2C5]">Vérification de la session...</p>
        </div>
      ) : needsAuth ? (
        /* Signed-Out Gate (Zero Fake/Seeded Meeting Data) */
        <div className="rounded-2xl bg-[#101A35]/70 border border-white/12 p-8 sm:p-10 max-w-2xl mx-auto my-6 space-y-6">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-[#7957FF]/15 text-[#7957FF] flex items-center justify-center shrink-0">
              <Video className="w-6 h-6" aria-hidden="true" />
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
              <span>Google Meet REST API v2</span>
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
          {contextNote && (
            <div className="rounded-xl bg-[#7957FF]/15 border border-[#7957FF]/40 px-4 py-3 text-xs text-white flex items-center justify-between gap-3">
              <span>{contextNote}</span>
              <button
                type="button"
                onClick={() => setContextNote(null)}
                className="text-[#AAB2C5] hover:text-white underline shrink-0"
              >
                Fermer
              </button>
            </div>
          )}

          {statusMessage && (
            <div className="rounded-xl bg-[#1769FF]/15 border border-[#1769FF]/40 px-4 py-2.5 text-xs text-white">
              {statusMessage}
            </div>
          )}

          {apiError && (
            <div className="rounded-xl bg-amber-500/10 border border-amber-400/35 p-4 flex flex-wrap items-center justify-between gap-3">
              <div className="space-y-1">
                <p className="text-xs font-semibold text-amber-200">
                  Google Meet ({apiError.status || 'Erreur'})
                </p>
                <p className="text-xs text-amber-100/90 leading-relaxed">{apiError.message}</p>
              </div>
              <div className="flex items-center gap-2">
                {token && (
                  <button
                    type="button"
                    onClick={() => void loadConferenceHistory(token)}
                    className="px-3 py-1.5 rounded-lg bg-[#080B14] border border-white/15 text-xs text-white hover:bg-white/5"
                  >
                    {labels.retry}
                  </button>
                )}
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

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Left Column: Create Space, Lookup Space, & Settings */}
            <div className="lg:col-span-6 space-y-5">
              {/* Create Meet Room Card */}
              <form
                onSubmit={requestCreateSpace}
                className="rounded-2xl bg-[#101A35]/70 border border-white/10 p-5 space-y-4"
              >
                <div className="flex items-center gap-2.5">
                  <Plus className="w-4 h-4 text-[#1769FF]" aria-hidden="true" />
                  <h2 className="font-display text-base font-bold text-white">
                    {labels.createCardTitle}
                  </h2>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs text-[#AAB2C5] mb-1.5">
                      {labels.accessLabel}
                    </label>
                    <select
                      value={createAccessType}
                      onChange={(e) => setCreateAccessType(e.target.value as MeetAccessType)}
                      className="w-full px-3 py-2 rounded-xl bg-[#080B14] border border-white/12 text-xs text-white"
                    >
                      <option value="OPEN">OPEN (Lien direct)</option>
                      <option value="TRUSTED">TRUSTED (Organisation + invités)</option>
                      <option value="RESTRICTED">RESTRICTED (Invités uniquement)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs text-[#AAB2C5] mb-1.5">
                      {labels.entryLabel}
                    </label>
                    <select
                      value={createEntryAccess}
                      onChange={(e) =>
                        setCreateEntryAccess(e.target.value as MeetEntryPointAccess)
                      }
                      className="w-full px-3 py-2 rounded-xl bg-[#080B14] border border-white/12 text-xs text-white"
                    >
                      <option value="ALL">Tous points d’entrée</option>
                      <option value="CREATOR_APP_ONLY">Application créatrice uniquement</option>
                    </select>
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-[#1769FF] to-[#7957FF] hover:opacity-95 text-xs sm:text-sm font-semibold text-white inline-flex items-center justify-center gap-2"
                >
                  <Video className="w-4 h-4" />
                  <span>{labels.createBtn}</span>
                </button>
              </form>

              {/* Lookup Existing Space */}
              <form
                onSubmit={handleLookupSpace}
                className="rounded-2xl bg-[#101A35]/70 border border-white/10 p-5 flex gap-2.5"
              >
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-[#AAB2C5] absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={lookupInput}
                    onChange={(e) => setLookupInput(e.target.value)}
                    placeholder={labels.lookupPlaceholder}
                    className="w-full ps-9 pe-3 py-2.5 rounded-xl bg-[#080B14] border border-white/12 text-xs text-white placeholder-[#AAB2C5]/40 focus:outline-none focus:border-[#1769FF]"
                  />
                </div>
                <button
                  type="submit"
                  disabled={!lookupInput.trim() || loadingSpace}
                  className="px-4 py-2.5 rounded-xl bg-[#1769FF] hover:bg-[#1769FF]/90 disabled:opacity-50 text-xs font-semibold text-white shrink-0"
                >
                  {loadingSpace ? '...' : labels.lookupBtn}
                </button>
              </form>

              {/* Active Room Details & Settings */}
              <div className="rounded-2xl bg-[#101A35]/70 border border-white/10 p-5 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-display text-base font-bold text-white">
                    {labels.activeRoomTitle}
                  </h2>
                  {activeSpace?.activeConference?.conferenceRecord && (
                    <span className="px-2.5 py-0.5 rounded-md bg-emerald-500/20 text-emerald-300 text-[11px] font-semibold">
                      En direct
                    </span>
                  )}
                </div>

                {!activeSpace ? (
                  <p className="text-xs text-[#AAB2C5] leading-relaxed">{labels.noActiveRoom}</p>
                ) : (
                  <div className="space-y-4">
                    <div className="rounded-xl bg-[#080B14]/85 border border-white/10 p-4 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <p className="text-[11px] text-[#AAB2C5]">Code / Espace</p>
                          <p className="font-mono-tabular text-sm font-bold text-white">
                            {activeSpace.meetingCode || activeSpace.name}
                          </p>
                        </div>
                        {activeSpace.meetingUri && (
                          <div className="flex flex-wrap items-center gap-2">
                            <button
                              type="button"
                              onClick={() => void copyMeetingUrl(activeSpace.meetingUri!)}
                              className="px-3 py-1.5 rounded-lg bg-[#101A35] border border-white/12 text-xs text-white hover:bg-white/5 inline-flex items-center gap-1.5"
                            >
                              {copiedUri ? (
                                <Check className="w-3.5 h-3.5 text-emerald-400" />
                              ) : (
                                <Copy className="w-3.5 h-3.5 text-[#1769FF]" />
                              )}
                              <span>{copiedUri ? labels.copied : labels.copyLink}</span>
                            </button>
                            <a
                              href={activeSpace.meetingUri}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="px-3 py-1.5 rounded-lg bg-[#1769FF] hover:bg-[#1769FF]/90 text-xs font-semibold text-white inline-flex items-center gap-1.5"
                            >
                              <span>{labels.joinLink}</span>
                              <ExternalLink className="w-3.5 h-3.5" />
                            </a>
                          </div>
                        )}
                      </div>

                      {activeSpace.meetingUri && (
                        <p className="font-mono-tabular text-xs text-[#1769FF] break-all">
                          {activeSpace.meetingUri}
                        </p>
                      )}

                      {onShareToChat && activeSpace.meetingUri && (
                        <button
                          type="button"
                          onClick={() =>
                            onShareToChat(
                              `📹 Réunion Google Meet AMINE NOVA\nLien : ${activeSpace.meetingUri}${
                                contextNote ? `\nContexte : ${contextNote}` : ''
                              }`,
                            )
                          }
                          className="w-full py-2 px-3 rounded-lg bg-[#101A35] border border-[#1769FF]/40 text-xs font-medium text-[#1769FF] hover:text-white inline-flex items-center justify-center gap-1.5"
                        >
                          <MessageSquare className="w-3.5 h-3.5" />
                          <span>{labels.shareChat}</span>
                        </button>
                      )}
                    </div>

                    {/* Room Settings Form */}
                    <form onSubmit={requestUpdateSpaceConfig} className="space-y-3 pt-1">
                      <p className="text-xs font-semibold text-white flex items-center gap-1.5">
                        <Settings2 className="w-3.5 h-3.5 text-[#7957FF]" />
                        <span>{labels.settingsTitle}</span>
                      </p>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[11px] text-[#AAB2C5] mb-1">Accès</label>
                          <select
                            value={editAccessType}
                            onChange={(e) => setEditAccessType(e.target.value as MeetAccessType)}
                            className="w-full px-3 py-2 rounded-lg bg-[#080B14] border border-white/12 text-xs text-white"
                          >
                            <option value="OPEN">OPEN</option>
                            <option value="TRUSTED">TRUSTED</option>
                            <option value="RESTRICTED">RESTRICTED</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-[11px] text-[#AAB2C5] mb-1">Modération</label>
                          <select
                            value={editModeration}
                            onChange={(e) =>
                              setEditModeration(e.target.value as MeetModerationMode)
                            }
                            className="w-full px-3 py-2 rounded-lg bg-[#080B14] border border-white/12 text-xs text-white"
                          >
                            <option value="OFF">Désactivée (OFF)</option>
                            <option value="ON">Activée (ON)</option>
                          </select>
                        </div>
                      </div>

                      {editModeration === 'ON' && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div>
                            <label className="block text-[11px] text-[#AAB2C5] mb-1">
                              Chat en réunion
                            </label>
                            <select
                              value={editChatRestriction}
                              onChange={(e) =>
                                setEditChatRestriction(e.target.value as MeetRestrictionType)
                              }
                              className="w-full px-3 py-2 rounded-lg bg-[#080B14] border border-white/12 text-xs text-white"
                            >
                              <option value="NO_RESTRICTION">Tous les participants</option>
                              <option value="HOSTS_ONLY">Hôtes uniquement</option>
                            </select>
                          </div>
                          <div>
                            <label className="block text-[11px] text-[#AAB2C5] mb-1">
                              Partage d’écran
                            </label>
                            <select
                              value={editPresentRestriction}
                              onChange={(e) =>
                                setEditPresentRestriction(e.target.value as MeetRestrictionType)
                              }
                              className="w-full px-3 py-2 rounded-lg bg-[#080B14] border border-white/12 text-xs text-white"
                            >
                              <option value="NO_RESTRICTION">Tous les participants</option>
                              <option value="HOSTS_ONLY">Hôtes uniquement</option>
                            </select>
                          </div>
                        </div>
                      )}

                      <div className="flex flex-wrap items-center gap-2.5 pt-1">
                        <button
                          type="submit"
                          className="px-4 py-2 rounded-xl bg-[#1769FF] hover:bg-[#1769FF]/90 text-xs font-semibold text-white"
                        >
                          {labels.saveSettings}
                        </button>
                        {activeSpace.activeConference?.conferenceRecord && (
                          <button
                            type="button"
                            onClick={requestEndConference}
                            className="px-4 py-2 rounded-xl bg-rose-600/20 border border-rose-500/40 hover:bg-rose-600/35 text-xs font-semibold text-rose-200 inline-flex items-center gap-1.5"
                          >
                            <PhoneOff className="w-3.5 h-3.5" />
                            <span>{labels.endCallBtn}</span>
                          </button>
                        )}
                      </div>
                    </form>
                  </div>
                )}
              </div>
            </div>

            {/* Right Column: Live Conference Records & Participant/Recording Details */}
            <div className="lg:col-span-6 rounded-2xl bg-[#101A35]/70 border border-white/10 p-5 flex flex-col gap-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <CalendarClock className="w-4 h-4 text-[#7957FF]" aria-hidden="true" />
                  <h2 className="font-display text-base font-bold text-white">
                    {labels.recordsTitle}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => token && void loadConferenceHistory(token)}
                  aria-label="Rafraîchir l’historique Meet"
                  className="p-1.5 rounded-lg bg-[#080B14] border border-white/10 text-[#AAB2C5] hover:text-white"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${loadingConferences ? 'animate-spin' : ''}`} />
                </button>
              </div>

              {loadingConferences ? (
                <div className="space-y-2.5">
                  {[1, 2, 3].map((k) => (
                    <div key={k} className="h-14 rounded-xl bg-[#080B14]/70 animate-pulse" />
                  ))}
                </div>
              ) : conferences.length === 0 ? (
                <div className="rounded-xl bg-[#080B14]/60 border border-white/10 p-6 text-center text-xs text-[#AAB2C5]">
                  {labels.noRecords}
                </div>
              ) : (
                <div className="space-y-2 max-h-[260px] overflow-y-auto pr-1">
                  {conferences.map((rec) => {
                    const selected = selectedConference?.name === rec.name;
                    return (
                      <button
                        key={rec.name}
                        type="button"
                        onClick={() => token && void loadConferenceDetails(token, rec)}
                        className={`w-full text-start p-3 rounded-xl border transition-colors ${
                          selected
                            ? 'bg-[#1769FF]/20 border-[#1769FF]'
                            : 'bg-[#080B14]/75 border-white/10 hover:border-white/25'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono-tabular text-xs font-semibold text-white truncate">
                            {rec.space || rec.name}
                          </span>
                          <span className="text-[11px] font-mono-tabular text-[#1769FF]">
                            {formatMeetDuration(rec.startTime, rec.endTime)}
                          </span>
                        </div>
                        {rec.startTime && (
                          <p className="text-[11px] text-[#AAB2C5] mt-1">
                            {new Date(rec.startTime).toLocaleString()}
                          </p>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}

              {selectedConference && (
                <div className="rounded-xl bg-[#080B14]/80 border border-white/10 p-4 space-y-4">
                  {loadingDetails ? (
                    <p className="text-xs text-[#AAB2C5]">Chargement des détails...</p>
                  ) : (
                    <>
                      <div>
                        <p className="text-xs font-semibold text-white flex items-center gap-1.5 mb-2">
                          <Users className="w-3.5 h-3.5 text-[#1769FF]" />
                          <span>
                            {labels.participantsTitle} ({participants.length})
                          </span>
                        </p>
                        {participants.length === 0 ? (
                          <p className="text-xs text-[#AAB2C5]">{labels.noParticipants}</p>
                        ) : (
                          <div className="flex flex-wrap gap-1.5">
                            {participants.map((p) => (
                              <span
                                key={p.name}
                                className="px-2.5 py-1 rounded-lg bg-[#101A35] border border-white/10 text-[11px] text-white"
                              >
                                {p.signedinUser?.displayName ||
                                  p.anonymousUser?.displayName ||
                                  p.phoneUser?.displayName ||
                                  p.name}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>

                      <div>
                        <p className="text-xs font-semibold text-white flex items-center gap-1.5 mb-2">
                          <Film className="w-3.5 h-3.5 text-[#7957FF]" />
                          <span>
                            {labels.recordingsTitle} ({recordings.length})
                          </span>
                        </p>
                        {recordings.length === 0 ? (
                          <p className="text-xs text-[#AAB2C5]">{labels.noRecordings}</p>
                        ) : (
                          <div className="space-y-1.5">
                            {recordings.map((r) => (
                              <div
                                key={r.name}
                                className="flex items-center justify-between gap-2 text-xs text-[#AAB2C5]"
                              >
                                <span>{r.state || 'RECORDING'}</span>
                                {r.driveDestination?.exportUri && (
                                  <a
                                    href={r.driveDestination.exportUri}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-[#1769FF] underline inline-flex items-center gap-1"
                                  >
                                    <span>Drive</span>
                                    <ExternalLink className="w-3 h-3" />
                                  </a>
                                )}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <ChatConfirmDialog
        action={pendingAction}
        busy={actionBusy}
        onCancel={() => !actionBusy && setPendingAction(null)}
        onConfirm={() => void executeConfirmedAction()}
      />
    </div>
  );
};
