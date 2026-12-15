import React, { useCallback, useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  ArrowLeft,
  CheckCheck,
  Edit3,
  ExternalLink,
  Hash,
  LogOut,
  MessageSquare,
  Plus,
  RefreshCw,
  Send,
  ShieldAlert,
  Trash2,
  UserPlus,
  Users,
} from 'lucide-react';
import {
  clearAccessToken,
  getAccessToken,
  googleSignIn,
  initWorkspaceAuth,
  logout,
} from '../firebase';
import {
  addMember,
  createMessage,
  createReaction,
  createSpace,
  deleteMessage,
  deleteSpace,
  formatSpaceLabel,
  GOOGLE_CHAT_APP_CONFIG_URL,
  GoogleChatApiError,
  listMembers,
  listMessages,
  listSpaces,
  markSpaceRead,
  removeMember,
  updateMessage,
  updateSpaceDisplayName,
} from '../utils/googleChatApi';
import type {
  ChatMembership,
  ChatMessage,
  ChatSpace,
  ParsedChatError,
} from '../utils/googleChatApi';
import type { Locale } from '../types';
import { ChatConfirmDialog } from './ChatConfirmDialog';
import type { PendingChatAction } from './ChatConfirmDialog';

interface GoogleChatWorkspaceProps {
  locale: Locale;
  onExit?: () => void;
  embeddedInAdmin?: boolean;
  initialDraftMessage?: string | null;
  onClearDraft?: () => void;
}

const QUICK_EMOJIS = ['👍', '✅', '❤️', '🎉', '👀'];

export const GoogleChatWorkspace: React.FC<GoogleChatWorkspaceProps> = ({
  locale,
  onExit,
  embeddedInAdmin = false,
  initialDraftMessage,
  onClearDraft,
}) => {
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  const [needsAuth, setNeedsAuth] = useState(true);
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [authNotice, setAuthNotice] = useState<string | null>(null);

  // Google Chat API data state (strictly populated from live API responses)
  const [spaces, setSpaces] = useState<ChatSpace[]>([]);
  const [selectedSpace, setSelectedSpace] = useState<ChatSpace | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [members, setMembers] = useState<ChatMembership[]>([]);
  const [loadingSpaces, setLoadingSpaces] = useState(false);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [loadingMembers, setLoadingMembers] = useState(false);
  const [apiError, setApiError] = useState<ParsedChatError | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  // Composer & management state
  const [newSpaceName, setNewSpaceName] = useState('');
  const [renamingSpace, setRenamingSpace] = useState(false);
  const [renameSpaceValue, setRenameSpaceValue] = useState('');
  const [messageText, setMessageText] = useState('');
  const [editingMessageName, setEditingMessageName] = useState<string | null>(null);
  const [editingMessageText, setEditingMessageText] = useState('');
  const [membersDrawerOpen, setMembersDrawerOpen] = useState(false);
  const [newMemberEmail, setNewMemberEmail] = useState('');

  // Mandatory confirmation dialog for every mutating/destructive action
  const [pendingAction, setPendingAction] = useState<PendingChatAction | null>(null);
  const [actionBusy, setActionBusy] = useState(false);

  const labels = {
    fr: {
      title: 'Espace Google Chat',
      subtitle: 'Connectez votre compte Google Workspace pour lire vos espaces, envoyer des messages et coordonner le support client.',
      back: 'Retour à la boutique',
      connectTitle: 'Connecter Google Chat à AMINE NOVA',
      connectDesc:
        'La connexion autorise l’application à accéder à Google Chat (avec votre permission) pour consulter vos espaces, publier des messages, gérer les membres et partager des tickets ou commandes.',
      prereqTitle: 'Prérequis Google Chat API',
      prereq1: 'Un compte Google Workspace Business ou Enterprise avec accès à Google Chat (les comptes @gmail.com grand public ne sont pas pris en charge par l’API Google Chat).',
      prereq2: 'Une application Google Chat configurée une fois dans la console Google Cloud.',
      openConsole: 'Configurer l’application Google Chat dans Google Cloud',
      signInBtn: 'Sign in with Google',
      signingIn: 'Connexion en cours...',
      spaces: 'Espaces Google Chat',
      noSpaces: 'Aucun espace Google Chat trouvé sur ce compte.',
      newSpacePlaceholder: 'Nom du nouvel espace...',
      createSpace: 'Créer',
      selectSpacePrompt: 'Sélectionnez un espace dans la liste pour afficher les messages.',
      noMessages: 'Aucun message dans cet espace pour le moment.',
      composerPlaceholder: 'Écrire un message pour cet espace...',
      send: 'Envoyer',
      members: 'Membres',
      addMemberPlaceholder: 'membre@entreprise.com',
      addMember: 'Ajouter',
      noMembers: 'Aucun membre retourné pour cet espace.',
      markRead: 'Marquer comme lu',
      reAuth: 'Se reconnecter avec Google',
      retry: 'Réessayer',
      signOut: 'Déconnexion',
      confirm: 'Confirmer',
      cancel: 'Annuler',
    },
    en: {
      title: 'Google Chat Workspace',
      subtitle: 'Connect your Google Workspace account to browse spaces, send messages, and coordinate customer support.',
      back: 'Back to storefront',
      connectTitle: 'Connect Google Chat to AMINE NOVA',
      connectDesc:
        'Connecting lets this app access Google Chat (with your permission) to browse spaces, send messages, manage members, and share orders or support tickets.',
      prereqTitle: 'Google Chat API Prerequisites',
      prereq1: 'A Business or Enterprise Google Workspace account with access to Google Chat (consumer @gmail.com accounts are not supported by the Google Chat API).',
      prereq2: 'A Google Chat app configured once on the Google Cloud Console page.',
      openConsole: 'Configure Google Chat app in Google Cloud Console',
      signInBtn: 'Sign in with Google',
      signingIn: 'Signing in...',
      spaces: 'Google Chat Spaces',
      noSpaces: 'No Google Chat spaces found for this account.',
      newSpacePlaceholder: 'New space display name...',
      createSpace: 'Create',
      selectSpacePrompt: 'Select a space on the left to view and send messages.',
      noMessages: 'No messages in this space yet.',
      composerPlaceholder: 'Write a message to this space...',
      send: 'Send',
      members: 'Members',
      addMemberPlaceholder: 'teammate@company.com',
      addMember: 'Add',
      noMembers: 'No members returned for this space.',
      markRead: 'Mark as read',
      reAuth: 'Reconnect Google account',
      retry: 'Retry',
      signOut: 'Sign out',
      confirm: 'Confirm',
      cancel: 'Cancel',
    },
    ar: {
      title: 'مساحة عمل Google Chat',
      subtitle: 'اربط حساب Google Workspace لقراءة المساحات وإرسال الرسائل وتنسيق الدعم الفني.',
      back: 'العودة إلى المتجر',
      connectTitle: 'ربط Google Chat مع AMINE NOVA',
      connectDesc:
        'يتيح الاتصال للتطبيق الوصول إلى Google Chat (بإذنك) لاستعراض المساحات وإرسال الرسائل وإدارة الأعضاء ومشاركة التذاكر والطلبات.',
      prereqTitle: 'متطلبات Google Chat API',
      prereq1: 'حساب Google Workspace للأعمال أو المؤسسات مع تفعيل Google Chat (حسابات @gmail.com العادية غير مدعومة).',
      prereq2: 'إعداد تطبيق Google Chat مرة واحدة في Google Cloud Console.',
      openConsole: 'إعداد تطبيق Google Chat في Google Cloud',
      signInBtn: 'Sign in with Google',
      signingIn: 'جارٍ تسجيل الدخول...',
      spaces: 'مساحات Google Chat',
      noSpaces: 'لم يتم العثور على مساحات Google Chat لهذا الحساب.',
      newSpacePlaceholder: 'اسم المساحة الجديدة...',
      createSpace: 'إنشاء',
      selectSpacePrompt: 'اختر مساحة لعرض الرسائل وإرسالها.',
      noMessages: 'لا توجد رسائل في هذه المساحة بعد.',
      composerPlaceholder: 'اكتب رسالة لهذه المساحة...',
      send: 'إرسال',
      members: 'الأعضاء',
      addMemberPlaceholder: 'member@company.com',
      addMember: 'إضافة',
      noMembers: 'لا يوجد أعضاء معروضون لهذه المساحة.',
      markRead: 'تحديد كمقروء',
      reAuth: 'إعادة الاتصال عبر Google',
      retry: 'إعادة المحاولة',
      signOut: 'تسجيل الخروج',
      confirm: 'تأكيد',
      cancel: 'إلغاء',
    },
  }[locale];

  useEffect(() => {
    if (initialDraftMessage) {
      setMessageText(initialDraftMessage);
      onClearDraft?.();
    }
  }, [initialDraftMessage, onClearDraft]);

  const handleChatError = useCallback((err: unknown) => {
    if (err instanceof GoogleChatApiError) {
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
      message: err instanceof Error ? err.message : 'Erreur lors de l’appel à Google Chat.',
    });
  }, []);

  const loadSpaces = useCallback(
    async (activeToken: string) => {
      setLoadingSpaces(true);
      setApiError(null);
      try {
        const fetched = await listSpaces(activeToken);
        setSpaces(fetched);
        setSelectedSpace((prev) => {
          if (prev && fetched.some((s) => s.name === prev.name)) {
            return fetched.find((s) => s.name === prev.name) || prev;
          }
          return fetched[0] || null;
        });
      } catch (err) {
        handleChatError(err);
      } finally {
        setLoadingSpaces(false);
      }
    },
    [handleChatError],
  );

  const loadSpaceDetails = useCallback(
    async (activeToken: string, spaceName: string) => {
      setLoadingMessages(true);
      setLoadingMembers(true);
      setApiError(null);
      try {
        const [msgs, mems] = await Promise.all([
          listMessages(activeToken, spaceName),
          listMembers(activeToken, spaceName).catch(() => []),
        ]);
        setMessages(msgs);
        setMembers(mems);
      } catch (err) {
        handleChatError(err);
      } finally {
        setLoadingMessages(false);
        setLoadingMembers(false);
      }
    },
    [handleChatError],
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
      void loadSpaces(token);
    }
  }, [needsAuth, token, loadSpaces]);

  useEffect(() => {
    if (!needsAuth && token && selectedSpace?.name) {
      void loadSpaceDetails(token, selectedSpace.name);
    } else {
      setMessages([]);
      setMembers([]);
    }
  }, [needsAuth, token, selectedSpace?.name, loadSpaceDetails]);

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
      console.error('Google Chat login failed:', err);
      setAuthNotice(
        locale === 'fr'
          ? 'La connexion Google a été annulée ou bloquée par les fenêtres contextuelles.'
          : locale === 'en'
            ? 'Sign-in was cancelled or blocked. Please allow pop-ups and try again.'
            : 'تم إلغاء تسجيل الدخول أو حظره. يرجى السماح بالنوافذ المنبثقة.',
      );
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    setUser(null);
    setToken(null);
    setSpaces([]);
    setSelectedSpace(null);
    setMessages([]);
    setMembers([]);
    setNeedsAuth(true);
    setApiError(null);
  };

  const executeConfirmedAction = async () => {
    if (!pendingAction) return;
    setActionBusy(true);
    setApiError(null);
    try {
      await pendingAction.onConfirm();
      setPendingAction(null);
    } catch (err) {
      handleChatError(err);
      setPendingAction(null);
    } finally {
      setActionBusy(false);
    }
  };

  const notify = (text: string) => {
    setStatusMessage(text);
    window.setTimeout(() => setStatusMessage(null), 3500);
  };

  // Confirmed action triggers
  const requestCreateSpace = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = newSpaceName.trim();
    if (!clean || !token) return;
    setPendingAction({
      title: locale === 'fr' ? 'Créer un espace Google Chat ?' : 'Create Google Chat space?',
      description:
        locale === 'fr'
          ? `Un nouvel espace « ${clean} » sera créé dans votre organisation Google Chat.`
          : `A new Google Chat space "${clean}" will be created in your workspace.`,
      confirmLabel: labels.confirm,
      cancelLabel: labels.cancel,
      onConfirm: async () => {
        const created = await createSpace(token, clean);
        setNewSpaceName('');
        await loadSpaces(token);
        if (created?.name) setSelectedSpace(created);
        notify(`Espace « ${clean} » créé.`);
      },
    });
  };

  const requestRenameSpace = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSpace || !renameSpaceValue.trim() || !token) return;
    const nextName = renameSpaceValue.trim();
    const spaceName = selectedSpace.name;
    setPendingAction({
      title: locale === 'fr' ? 'Renommer l’espace ?' : 'Rename space?',
      description:
        locale === 'fr'
          ? `L’espace « ${formatSpaceLabel(selectedSpace)} » sera renommé en « ${nextName} ».`
          : `Space "${formatSpaceLabel(selectedSpace)}" will be renamed to "${nextName}".`,
      confirmLabel: labels.confirm,
      cancelLabel: labels.cancel,
      onConfirm: async () => {
        await updateSpaceDisplayName(token, spaceName, nextName);
        setRenamingSpace(false);
        await loadSpaces(token);
        notify('Nom de l’espace mis à jour.');
      },
    });
  };

  const requestDeleteSpace = () => {
    if (!selectedSpace || !token) return;
    const target = selectedSpace;
    setPendingAction({
      title: locale === 'fr' ? 'Supprimer cet espace ?' : 'Delete this space?',
      description:
        locale === 'fr'
          ? `Voulez-vous vraiment supprimer définitivement l’espace « ${formatSpaceLabel(target)} » et tous ses messages ?`
          : `Permanently delete space "${formatSpaceLabel(target)}" and its messages? This cannot be undone.`,
      confirmLabel: locale === 'fr' ? 'Supprimer' : 'Delete',
      cancelLabel: labels.cancel,
      destructive: true,
      onConfirm: async () => {
        await deleteSpace(token, target.name);
        setSelectedSpace(null);
        await loadSpaces(token);
        notify('Espace supprimé.');
      },
    });
  };

  const requestSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = messageText.trim();
    if (!clean || !selectedSpace || !token) return;
    const targetSpace = selectedSpace;
    setPendingAction({
      title: locale === 'fr' ? 'Envoyer le message dans Google Chat ?' : 'Send Google Chat message?',
      description:
        locale === 'fr'
          ? `Ce message sera publié dans « ${formatSpaceLabel(targetSpace)} ».`
          : `This message will be posted to "${formatSpaceLabel(targetSpace)}".`,
      preview: clean,
      confirmLabel: labels.send,
      cancelLabel: labels.cancel,
      onConfirm: async () => {
        await createMessage(token, targetSpace.name, clean);
        setMessageText('');
        await loadSpaceDetails(token, targetSpace.name);
        notify('Message envoyé dans Google Chat.');
      },
    });
  };

  const requestUpdateMessage = (msgName: string) => {
    const clean = editingMessageText.trim();
    if (!clean || !selectedSpace || !token) return;
    const spaceName = selectedSpace.name;
    setPendingAction({
      title: locale === 'fr' ? 'Modifier ce message ?' : 'Update this message?',
      description:
        locale === 'fr'
          ? 'Le contenu du message sera mis à jour dans Google Chat.'
          : 'The message content will be updated in Google Chat.',
      preview: clean,
      confirmLabel: labels.confirm,
      cancelLabel: labels.cancel,
      onConfirm: async () => {
        await updateMessage(token, msgName, clean);
        setEditingMessageName(null);
        setEditingMessageText('');
        await loadSpaceDetails(token, spaceName);
        notify('Message modifié.');
      },
    });
  };

  const requestDeleteMessage = (msg: ChatMessage) => {
    if (!selectedSpace || !token) return;
    const spaceName = selectedSpace.name;
    setPendingAction({
      title: locale === 'fr' ? 'Supprimer ce message ?' : 'Delete this message?',
      description:
        locale === 'fr'
          ? 'Ce message sera définitivement supprimé de la conversation Google Chat.'
          : 'This message will be permanently deleted from the Google Chat space.',
      preview: msg.text || '',
      confirmLabel: locale === 'fr' ? 'Supprimer' : 'Delete',
      cancelLabel: labels.cancel,
      destructive: true,
      onConfirm: async () => {
        await deleteMessage(token, msg.name);
        await loadSpaceDetails(token, spaceName);
        notify('Message supprimé.');
      },
    });
  };

  const requestReaction = (msg: ChatMessage, emoji: string) => {
    if (!selectedSpace || !token) return;
    const spaceName = selectedSpace.name;
    setPendingAction({
      title: locale === 'fr' ? 'Ajouter une réaction ?' : 'Add reaction?',
      description:
        locale === 'fr'
          ? `Ajouter la réaction ${emoji} au message sélectionné ?`
          : `Add reaction ${emoji} to this message?`,
      preview: msg.text || '',
      confirmLabel: labels.confirm,
      cancelLabel: labels.cancel,
      onConfirm: async () => {
        await createReaction(token, msg.name, emoji);
        await loadSpaceDetails(token, spaceName);
      },
    });
  };

  const requestAddMember = (e: React.FormEvent) => {
    e.preventDefault();
    const email = newMemberEmail.trim();
    if (!email || !selectedSpace || !token) return;
    const target = selectedSpace;
    setPendingAction({
      title: locale === 'fr' ? 'Ajouter un membre ?' : 'Add member?',
      description:
        locale === 'fr'
          ? `Inviter ${email} dans l’espace « ${formatSpaceLabel(target)} » ?`
          : `Add ${email} to "${formatSpaceLabel(target)}"?`,
      confirmLabel: labels.addMember,
      cancelLabel: labels.cancel,
      onConfirm: async () => {
        await addMember(token, target.name, email);
        setNewMemberEmail('');
        await loadSpaceDetails(token, target.name);
        notify(`${email} ajouté à l’espace.`);
      },
    });
  };

  const requestRemoveMember = (membership: ChatMembership) => {
    if (!selectedSpace || !token) return;
    const target = selectedSpace;
    const label = membership.member?.displayName || membership.member?.name || membership.name;
    setPendingAction({
      title: locale === 'fr' ? 'Retirer ce membre ?' : 'Remove member?',
      description:
        locale === 'fr'
          ? `Retirer ${label} de l’espace « ${formatSpaceLabel(target)} » ?`
          : `Remove ${label} from "${formatSpaceLabel(target)}"?`,
      confirmLabel: locale === 'fr' ? 'Retirer' : 'Remove',
      cancelLabel: labels.cancel,
      destructive: true,
      onConfirm: async () => {
        await removeMember(token, membership.name);
        await loadSpaceDetails(token, target.name);
        notify('Membre retiré.');
      },
    });
  };

  const handleMarkRead = async () => {
    if (!selectedSpace || !token) return;
    try {
      await markSpaceRead(token, selectedSpace.name);
      notify('Espace marqué comme lu.');
    } catch (err) {
      handleChatError(err);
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
              <MessageSquare className="w-5 h-5" aria-hidden="true" />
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

      {/* Checking Auth State */}
      {isCheckingAuth ? (
        <div className="rounded-2xl bg-[#101A35]/60 border border-white/10 p-12 flex flex-col items-center justify-center gap-3">
          <div className="w-8 h-8 rounded-full border-2 border-[#1769FF] border-t-transparent animate-spin" />
          <p className="text-xs text-[#AAB2C5]">Vérification de la session...</p>
        </div>
      ) : needsAuth ? (
        /* Signed-Out Gate (Mandatory per Workspace Skill — zero fake/seeded data) */
        <div className="rounded-2xl bg-[#101A35]/70 border border-white/12 p-8 sm:p-10 max-w-2xl mx-auto my-6 space-y-6">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-[#1769FF]/15 text-[#1769FF] flex items-center justify-center shrink-0">
              <MessageSquare className="w-6 h-6" aria-hidden="true" />
            </div>
            <div>
              <h2 className="font-display text-xl font-bold text-white mb-2">
                {labels.connectTitle}
              </h2>
              <p className="text-sm text-[#AAB2C5] leading-relaxed">{labels.connectDesc}</p>
            </div>
          </div>

          <div className="rounded-xl bg-[#080B14]/80 border border-white/10 p-5 space-y-3">
            <p className="text-xs font-semibold text-[#1769FF] flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 shrink-0" />
              <span>{labels.prereqTitle}</span>
            </p>
            <ul className="text-xs text-[#AAB2C5] space-y-2 list-disc list-inside leading-relaxed">
              <li>{labels.prereq1}</li>
              <li>
                {labels.prereq2}{' '}
                <a
                  href={GOOGLE_CHAT_APP_CONFIG_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#1769FF] underline inline-flex items-center gap-1 hover:text-white"
                >
                  <span>{labels.openConsole}</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </li>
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
        <div className="space-y-4 pt-4">
          {statusMessage && (
            <div className="rounded-xl bg-[#1769FF]/15 border border-[#1769FF]/40 px-4 py-2.5 text-xs text-white">
              {statusMessage}
            </div>
          )}

          {apiError && (
            <div className="rounded-xl bg-amber-500/10 border border-amber-400/35 p-4 space-y-2">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-1">
                  <p className="text-xs font-semibold text-amber-200">
                    {apiError.kind === 'APP_NOT_CONFIGURED'
                      ? 'Configuration Google Chat requise (HTTP 404)'
                      : `Google Chat (${apiError.status || 'Erreur'})`}
                  </p>
                  <p className="text-xs text-amber-100/90 leading-relaxed">{apiError.message}</p>
                  {apiError.consoleUrl && (
                    <a
                      href={apiError.consoleUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1769FF] underline hover:text-white pt-1"
                    >
                      <span>{labels.openConsole}</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  {token && (
                    <button
                      type="button"
                      onClick={() => void loadSpaces(token)}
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
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 min-h-[540px]">
            {/* Left Sidebar: Spaces */}
            <aside className="lg:col-span-4 rounded-2xl bg-[#101A35]/70 border border-white/10 p-4 flex flex-col justify-between gap-4">
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-display text-sm font-semibold text-white">{labels.spaces}</h2>
                  <button
                    type="button"
                    onClick={() => token && void loadSpaces(token)}
                    aria-label="Rafraîchir les espaces"
                    className="p-1.5 rounded-lg bg-[#080B14] border border-white/10 text-[#AAB2C5] hover:text-white"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${loadingSpaces ? 'animate-spin' : ''}`} />
                  </button>
                </div>

                <form onSubmit={requestCreateSpace} className="flex gap-2">
                  <input
                    type="text"
                    value={newSpaceName}
                    onChange={(e) => setNewSpaceName(e.target.value)}
                    placeholder={labels.newSpacePlaceholder}
                    maxLength={80}
                    className="flex-1 px-3 py-2 rounded-xl bg-[#080B14] border border-white/12 text-xs text-white placeholder-[#AAB2C5]/40 focus:outline-none focus:border-[#1769FF]"
                  />
                  <button
                    type="submit"
                    className="px-3 py-2 rounded-xl bg-[#1769FF] hover:bg-[#1769FF]/90 text-xs font-semibold text-white inline-flex items-center gap-1 shrink-0"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>{labels.createSpace}</span>
                  </button>
                </form>

                {loadingSpaces ? (
                  <div className="space-y-2 pt-2">
                    {[1, 2, 3].map((k) => (
                      <div key={k} className="h-11 rounded-xl bg-[#080B14]/70 animate-pulse" />
                    ))}
                  </div>
                ) : spaces.length === 0 ? (
                  <div className="rounded-xl bg-[#080B14]/60 border border-white/10 p-5 text-center text-xs text-[#AAB2C5]">
                    {labels.noSpaces}
                  </div>
                ) : (
                  <div className="space-y-1.5 max-h-[380px] overflow-y-auto pr-1">
                    {spaces.map((sp) => {
                      const active = selectedSpace?.name === sp.name;
                      return (
                        <button
                          key={sp.name}
                          type="button"
                          onClick={() => {
                            setSelectedSpace(sp);
                            setRenamingSpace(false);
                          }}
                          className={`w-full text-start px-3 py-2.5 rounded-xl border transition-colors flex items-center gap-2.5 ${
                            active
                              ? 'bg-[#1769FF] border-[#1769FF] text-white'
                              : 'bg-[#080B14]/70 border-white/8 text-[#AAB2C5] hover:text-white hover:border-white/20'
                          }`}
                        >
                          <Hash className="w-3.5 h-3.5 shrink-0 opacity-80" />
                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-semibold truncate">{formatSpaceLabel(sp)}</p>
                            <p className="text-[10px] opacity-75 truncate">
                              {sp.spaceType || sp.type || 'SPACE'}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </aside>

            {/* Main Chat Stream */}
            <section className="lg:col-span-8 rounded-2xl bg-[#101A35]/70 border border-white/10 flex flex-col overflow-hidden">
              {!selectedSpace ? (
                <div className="flex-1 flex items-center justify-center p-10 text-center text-sm text-[#AAB2C5]">
                  {labels.selectSpacePrompt}
                </div>
              ) : (
                <>
                  {/* Space Header */}
                  <div className="px-5 py-3.5 bg-[#080B14]/65 border-b border-white/10 flex flex-wrap items-center justify-between gap-3">
                    {renamingSpace ? (
                      <form onSubmit={requestRenameSpace} className="flex items-center gap-2 flex-1">
                        <input
                          type="text"
                          value={renameSpaceValue}
                          onChange={(e) => setRenameSpaceValue(e.target.value)}
                          className="px-3 py-1.5 rounded-lg bg-[#080B14] border border-white/15 text-xs text-white flex-1"
                        />
                        <button
                          type="submit"
                          className="px-3 py-1.5 rounded-lg bg-[#1769FF] text-xs font-semibold text-white"
                        >
                          OK
                        </button>
                        <button
                          type="button"
                          onClick={() => setRenamingSpace(false)}
                          className="px-2.5 py-1.5 rounded-lg bg-white/5 text-xs text-[#AAB2C5]"
                        >
                          {labels.cancel}
                        </button>
                      </form>
                    ) : (
                      <div className="flex items-center gap-2 min-w-0">
                        <Hash className="w-4 h-4 text-[#1769FF] shrink-0" />
                        <h3 className="font-display text-base font-bold text-white truncate">
                          {formatSpaceLabel(selectedSpace)}
                        </h3>
                      </div>
                    )}

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => void handleMarkRead()}
                        title={labels.markRead}
                        className="px-2.5 py-1.5 rounded-lg bg-[#101A35] border border-white/10 text-[11px] text-[#AAB2C5] hover:text-white inline-flex items-center gap-1"
                      >
                        <CheckCheck className="w-3.5 h-3.5 text-[#1769FF]" />
                        <span className="hidden sm:inline">{labels.markRead}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setMembersDrawerOpen((v) => !v)}
                        className="px-2.5 py-1.5 rounded-lg bg-[#101A35] border border-white/10 text-[11px] text-[#AAB2C5] hover:text-white inline-flex items-center gap-1"
                      >
                        <Users className="w-3.5 h-3.5 text-[#7957FF]" />
                        <span>
                          {labels.members} ({members.length})
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setRenameSpaceValue(formatSpaceLabel(selectedSpace));
                          setRenamingSpace(true);
                        }}
                        aria-label="Renommer l’espace"
                        className="p-1.5 rounded-lg bg-[#101A35] border border-white/10 text-[#AAB2C5] hover:text-white"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={requestDeleteSpace}
                        aria-label="Supprimer l’espace"
                        className="p-1.5 rounded-lg bg-[#101A35] border border-white/10 text-[#AAB2C5] hover:text-rose-400"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Optional Members Panel */}
                  {membersDrawerOpen && (
                    <div className="px-5 py-4 bg-[#080B14]/90 border-b border-white/10 space-y-3">
                      <form onSubmit={requestAddMember} className="flex flex-wrap gap-2">
                        <input
                          type="email"
                          required
                          value={newMemberEmail}
                          onChange={(e) => setNewMemberEmail(e.target.value)}
                          placeholder={labels.addMemberPlaceholder}
                          className="flex-1 min-w-[200px] px-3 py-1.5 rounded-lg bg-[#101A35] border border-white/12 text-xs text-white"
                        />
                        <button
                          type="submit"
                          className="px-3 py-1.5 rounded-lg bg-[#7957FF] text-xs font-semibold text-white inline-flex items-center gap-1"
                        >
                          <UserPlus className="w-3.5 h-3.5" />
                          <span>{labels.addMember}</span>
                        </button>
                      </form>

                      {loadingMembers ? (
                        <p className="text-xs text-[#AAB2C5]">Chargement des membres...</p>
                      ) : members.length === 0 ? (
                        <p className="text-xs text-[#AAB2C5]">{labels.noMembers}</p>
                      ) : (
                        <div className="flex flex-wrap gap-2">
                          {members.map((m) => (
                            <div
                              key={m.name}
                              className="px-2.5 py-1 rounded-lg bg-[#101A35] border border-white/10 text-xs text-white inline-flex items-center gap-2"
                            >
                              <span>{m.member?.displayName || m.member?.name || m.name}</span>
                              <button
                                type="button"
                                onClick={() => requestRemoveMember(m)}
                                aria-label="Retirer ce membre"
                                className="text-[#AAB2C5] hover:text-rose-400"
                              >
                                <Trash2 className="w-3 h-3" />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Messages Feed */}
                  <div className="flex-1 p-5 space-y-3 overflow-y-auto max-h-[380px]">
                    {loadingMessages ? (
                      <div className="space-y-3">
                        {[1, 2, 3].map((k) => (
                          <div key={k} className="h-16 rounded-xl bg-[#080B14]/70 animate-pulse" />
                        ))}
                      </div>
                    ) : messages.length === 0 ? (
                      <div className="rounded-xl bg-[#080B14]/50 border border-white/10 p-8 text-center text-xs text-[#AAB2C5]">
                        {labels.noMessages}
                      </div>
                    ) : (
                      messages.map((msg) => {
                        const isEditing = editingMessageName === msg.name;
                        return (
                          <div
                            key={msg.name}
                            className="rounded-xl bg-[#080B14]/75 border border-white/8 p-3.5 space-y-2"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <div className="flex items-center gap-2 text-xs">
                                <span className="font-semibold text-white">
                                  {msg.sender?.displayName || msg.sender?.name || 'Membre'}
                                </span>
                                {msg.createTime && (
                                  <span className="text-[11px] text-[#AAB2C5]">
                                    {new Date(msg.createTime).toLocaleString()}
                                  </span>
                                )}
                              </div>
                              <div className="flex items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setEditingMessageName(msg.name);
                                    setEditingMessageText(msg.text || '');
                                  }}
                                  aria-label="Modifier le message"
                                  className="p-1 rounded text-[#AAB2C5] hover:text-white"
                                >
                                  <Edit3 className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => requestDeleteMessage(msg)}
                                  aria-label="Supprimer le message"
                                  className="p-1 rounded text-[#AAB2C5] hover:text-rose-400"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>

                            {isEditing ? (
                              <div className="flex gap-2">
                                <input
                                  type="text"
                                  value={editingMessageText}
                                  onChange={(e) => setEditingMessageText(e.target.value)}
                                  className="flex-1 px-3 py-1.5 rounded-lg bg-[#101A35] border border-white/15 text-xs text-white"
                                />
                                <button
                                  type="button"
                                  onClick={() => requestUpdateMessage(msg.name)}
                                  className="px-3 py-1.5 rounded-lg bg-[#1769FF] text-xs font-semibold text-white"
                                >
                                  OK
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setEditingMessageName(null)}
                                  className="px-2.5 py-1.5 rounded-lg bg-white/5 text-xs text-[#AAB2C5]"
                                >
                                  {labels.cancel}
                                </button>
                              </div>
                            ) : (
                              <p className="text-sm text-white/95 whitespace-pre-wrap leading-relaxed">
                                {msg.text || msg.formattedText || ''}
                              </p>
                            )}

                            {/* Reactions Bar */}
                            <div className="flex flex-wrap items-center gap-1.5 pt-1">
                              {msg.emojiReactionSummaries?.map((r, idx) => (
                                <span
                                  key={`${r.emoji?.unicode || idx}`}
                                  className="px-2 py-0.5 rounded-md bg-[#101A35] border border-white/10 text-[11px] text-white"
                                >
                                  {r.emoji?.unicode} {r.reactionCount || 1}
                                </span>
                              ))}
                              {QUICK_EMOJIS.map((em) => (
                                <button
                                  key={em}
                                  type="button"
                                  onClick={() => requestReaction(msg, em)}
                                  className="px-1.5 py-0.5 rounded bg-white/5 hover:bg-white/15 text-[11px] transition-colors"
                                  aria-label={`Réagir avec ${em}`}
                                >
                                  {em}
                                </button>
                              ))}
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>

                  {/* Message Composer */}
                  <form
                    onSubmit={requestSendMessage}
                    className="p-4 bg-[#080B14]/75 border-t border-white/10 flex flex-col sm:flex-row gap-2.5"
                  >
                    <textarea
                      rows={2}
                      value={messageText}
                      onChange={(e) => setMessageText(e.target.value)}
                      placeholder={labels.composerPlaceholder}
                      className="flex-1 px-3.5 py-2.5 rounded-xl bg-[#101A35] border border-white/12 text-sm text-white placeholder-[#AAB2C5]/40 focus:outline-none focus:border-[#1769FF] resize-none"
                    />
                    <button
                      type="submit"
                      disabled={!messageText.trim()}
                      className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#1769FF] to-[#7957FF] hover:opacity-95 disabled:opacity-50 text-xs font-semibold text-white inline-flex items-center justify-center gap-2 shrink-0"
                    >
                      <Send className="w-4 h-4" />
                      <span>{labels.send}</span>
                    </button>
                  </form>
                </>
              )}
            </section>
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
