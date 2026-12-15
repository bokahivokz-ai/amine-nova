import React, { useCallback, useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  ArrowLeft,
  Check,
  ClipboardList,
  Copy,
  ExternalLink,
  FilePlus2,
  Inbox,
  LogOut,
  MessageSquare,
  Plus,
  RefreshCw,
  Search,
  Settings2,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import {
  clearAccessToken,
  getAccessToken,
  googleSignIn,
  initWorkspaceAuth,
  logout,
} from '../firebase';
import {
  addQuestionToGoogleForm,
  createGoogleForm,
  deleteQuestionFromGoogleForm,
  extractFormId,
  extractQuestionSummaries,
  formatFormResponseAnswers,
  formatFormShareMessage,
  getGoogleForm,
  GoogleFormsApiError,
  listDriveForms,
  listGoogleFormResponses,
  updateGoogleFormInfo,
} from '../utils/googleFormsApi';
import type {
  DriveFormSummary,
  FormQuestionKind,
  GoogleFormResource,
  GoogleFormResponse,
  ParsedFormsError,
} from '../utils/googleFormsApi';
import type { Locale } from '../types';
import { ChatConfirmDialog } from './ChatConfirmDialog';
import type { PendingChatAction } from './ChatConfirmDialog';

interface GoogleFormsWorkspaceProps {
  locale: Locale;
  onExit?: () => void;
  embeddedInAdmin?: boolean;
  onShareToChat?: (messageText: string) => void;
}

export const GoogleFormsWorkspace: React.FC<GoogleFormsWorkspaceProps> = ({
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

  // Live Google Forms & Drive API state (strictly zero mocked data)
  const [driveForms, setDriveForms] = useState<DriveFormSummary[]>([]);
  const [activeForm, setActiveForm] = useState<GoogleFormResource | null>(null);
  const [responses, setResponses] = useState<GoogleFormResponse[]>([]);
  const [rightTab, setRightTab] = useState<'questions' | 'responses' | 'settings'>('questions');

  const [loadingList, setLoadingList] = useState(false);
  const [loadingForm, setLoadingForm] = useState(false);
  const [loadingResponses, setLoadingResponses] = useState(false);
  const [apiError, setApiError] = useState<ParsedFormsError | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [copiedUri, setCopiedUri] = useState(false);

  // Form create & lookup
  const [newFormTitle, setNewFormTitle] = useState('');
  const [lookupInput, setLookupInput] = useState('');

  // Add question form state
  const [qTitle, setQTitle] = useState('');
  const [qKind, setQKind] = useState<FormQuestionKind>('TEXT');
  const [qRequired, setQRequired] = useState(false);
  const [qOptionsInput, setQOptionsInput] = useState('Option 1, Option 2');

  // Edit form metadata state
  const [editTitle, setEditTitle] = useState('');
  const [editDescription, setEditDescription] = useState('');

  // Mandatory confirmation dialog for every mutating/destructive API call
  const [pendingAction, setPendingAction] = useState<PendingChatAction | null>(null);
  const [actionBusy, setActionBusy] = useState(false);

  const labels = {
    fr: {
      title: 'Formulaires Google Forms',
      subtitle:
        'Créez des questionnaires client, gérez les questions et consultez les réponses Google Forms en direct.',
      back: 'Retour à la boutique',
      connectTitle: 'Connecter Google Forms à AMINE NOVA',
      connectDesc:
        'En vous connectant avec Google, vous autorisez l’application à lire et modifier vos Google Forms et consulter leurs réponses avec votre permission.',
      bullets: [
        'Lister vos formulaires Google Forms existants depuis Google Drive',
        'Créer de nouveaux formulaires, ajouter ou retirer des questions',
        'Consulter les réponses soumises et partager le lien sur Google Chat',
      ],
      signInBtn: 'Sign in with Google',
      signingIn: 'Connexion en cours...',
      signOut: 'Déconnexion',
      createTitle: 'Nouveau formulaire',
      createPlaceholder: 'Titre du formulaire (ex. Enquête satisfaction IPTV)',
      createBtn: 'Créer un formulaire',
      lookupPlaceholder: 'Lien Google Forms ou ID du formulaire',
      lookupBtn: 'Charger',
      myFormsTitle: 'Mes formulaires Drive',
      noForms: 'Aucun formulaire Google Forms trouvé sur ce compte.',
      noActiveForm:
        'Sélectionnez un formulaire dans la liste ou créez-en un nouveau pour gérer ses questions et réponses.',
      openResponder: 'Ouvrir le formulaire',
      copyLink: 'Copier le lien',
      copied: 'Copié',
      shareChat: 'Partager sur Google Chat',
      tabQuestions: 'Questions',
      tabResponses: 'Réponses',
      tabSettings: 'Paramètres',
      noQuestions: 'Ce formulaire ne contient aucune question pour le moment.',
      addQuestionTitle: 'Ajouter une question',
      questionLabel: 'Intitulé de la question',
      questionPlaceholder: 'Ex. Quel appareil utilisez-vous principalement ?',
      kindLabel: 'Type de question',
      optionsLabel: 'Choix (séparés par des virgules)',
      requiredLabel: 'Réponse obligatoire',
      addQuestionBtn: 'Ajouter la question',
      deleteQuestion: 'Supprimer',
      noResponses: 'Aucune réponse enregistrée pour ce formulaire.',
      editTitleLabel: 'Titre du formulaire',
      editDescLabel: 'Description',
      saveInfoBtn: 'Enregistrer les informations',
      retry: 'Réessayer',
      reAuth: 'Se reconnecter avec Google',
      confirm: 'Confirmer',
      cancel: 'Annuler',
    },
    en: {
      title: 'Google Forms Workspace',
      subtitle:
        'Create customer surveys, manage form questions, and inspect live Google Forms responses.',
      back: 'Back to storefront',
      connectTitle: 'Connect Google Forms to AMINE NOVA',
      connectDesc:
        'Signing in lets this app list, create, and edit Google Forms and inspect form responses with your permission.',
      bullets: [
        'Browse existing Google Forms stored in your Google Drive',
        'Create new forms and add or remove questions via Forms API',
        'Inspect live form submissions and share response links to Google Chat',
      ],
      signInBtn: 'Sign in with Google',
      signingIn: 'Signing in...',
      signOut: 'Sign out',
      createTitle: 'Create New Form',
      createPlaceholder: 'Form title (e.g. IPTV Feedback Survey)',
      createBtn: 'Create form',
      lookupPlaceholder: 'Google Forms URL or form ID',
      lookupBtn: 'Load',
      myFormsTitle: 'Your Google Forms',
      noForms: 'No Google Forms files found on this Google account.',
      noActiveForm:
        'Select a form from the list or create a new one to edit questions and inspect responses.',
      openResponder: 'Open form',
      copyLink: 'Copy link',
      copied: 'Copied',
      shareChat: 'Share to Google Chat',
      tabQuestions: 'Questions',
      tabResponses: 'Responses',
      tabSettings: 'Settings',
      noQuestions: 'This form does not contain any questions yet.',
      addQuestionTitle: 'Add a Question',
      questionLabel: 'Question prompt',
      questionPlaceholder: 'e.g. Which streaming device do you use?',
      kindLabel: 'Question type',
      optionsLabel: 'Options (comma-separated)',
      requiredLabel: 'Required question',
      addQuestionBtn: 'Add question',
      deleteQuestion: 'Delete',
      noResponses: 'No responses submitted for this form yet.',
      editTitleLabel: 'Form title',
      editDescLabel: 'Description',
      saveInfoBtn: 'Save form info',
      retry: 'Retry',
      reAuth: 'Reconnect Google account',
      confirm: 'Confirm',
      cancel: 'Cancel',
    },
    ar: {
      title: 'نماذج Google Forms',
      subtitle:
        'أنشئ استبيانات العملاء وأدر الأسئلة واطلع على ردود Google Forms مباشرة.',
      back: 'العودة إلى المتجر',
      connectTitle: 'ربط Google Forms مع AMINE NOVA',
      connectDesc:
        'يتيح تسجيل الدخول قراءة وتعديل نماذج Google Forms والاطلاع على الردود بإذنك.',
      bullets: [
        'استعراض نماذج Google Forms من Google Drive',
        'إنشاء نماذج جديدة وإضافة الأسئلة أو حذفها',
        'مراجعة الردود ومشاركة رابط النموذج في Google Chat',
      ],
      signInBtn: 'Sign in with Google',
      signingIn: 'جارٍ تسجيل الدخول...',
      signOut: 'تسجيل الخروج',
      createTitle: 'نموذج جديد',
      createPlaceholder: 'عنوان النموذج',
      createBtn: 'إنشاء نموذج',
      lookupPlaceholder: 'رابط أو معرف Google Forms',
      lookupBtn: 'تحميل',
      myFormsTitle: 'نماذجي في Drive',
      noForms: 'لم يتم العثور على نماذج Google Forms في هذا الحساب.',
      noActiveForm: 'اختر نموذجاً من القائمة أو أنشئ نموذجاً جديداً لإدارة الأسئلة والردود.',
      openResponder: 'فتح النموذج',
      copyLink: 'نسخ الرابط',
      copied: 'تم النسخ',
      shareChat: 'مشاركة في Google Chat',
      tabQuestions: 'الأسئلة',
      tabResponses: 'الردود',
      tabSettings: 'الإعدادات',
      noQuestions: 'لا توجد أسئلة في هذا النموذج حتى الآن.',
      addQuestionTitle: 'إضافة سؤال',
      questionLabel: 'نص السؤال',
      questionPlaceholder: 'مثال: ما الجهاز الذي تستخدمه؟',
      kindLabel: 'نوع السؤال',
      optionsLabel: 'الخيارات (مفصولة بفاصلة)',
      requiredLabel: 'سؤال إجباري',
      addQuestionBtn: 'إضافة السؤال',
      deleteQuestion: 'حذف',
      noResponses: 'لا توجد ردود مسجلة لهذا النموذج.',
      editTitleLabel: 'عنوان النموذج',
      editDescLabel: 'الوصف',
      saveInfoBtn: 'حفظ المعلومات',
      retry: 'إعادة المحاولة',
      reAuth: 'إعادة الاتصال عبر Google',
      confirm: 'تأكيد',
      cancel: 'إلغاء',
    },
  }[locale];

  const notify = (msg: string) => {
    setStatusMessage(msg);
    window.setTimeout(() => setStatusMessage(null), 3500);
  };

  const syncFormEditorFields = (form: GoogleFormResource) => {
    setEditTitle(form.info?.title || '');
    setEditDescription(form.info?.description || '');
  };

  const handleFormsError = useCallback((err: unknown) => {
    if (err instanceof GoogleFormsApiError) {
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
      message: err instanceof Error ? err.message : 'Erreur lors de l’appel Google Forms.',
      needsReauth: false,
    });
  }, []);

  const loadFormsList = useCallback(
    async (activeToken: string) => {
      setLoadingList(true);
      setApiError(null);
      try {
        const files = await listDriveForms(activeToken);
        setDriveForms(files);
      } catch (err) {
        handleFormsError(err);
      } finally {
        setLoadingList(false);
      }
    },
    [handleFormsError],
  );

  const loadFormAndResponses = useCallback(
    async (activeToken: string, formId: string) => {
      setLoadingForm(true);
      setLoadingResponses(true);
      setApiError(null);
      try {
        const form = await getGoogleForm(activeToken, formId);
        setActiveForm(form);
        syncFormEditorFields(form);
        const resps = await listGoogleFormResponses(activeToken, form.formId).catch(() => []);
        setResponses(resps);
      } catch (err) {
        handleFormsError(err);
      } finally {
        setLoadingForm(false);
        setLoadingResponses(false);
      }
    },
    [handleFormsError],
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
      void loadFormsList(token);
    }
  }, [needsAuth, token, loadFormsList]);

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
      console.error('Google Forms login failed:', err);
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
    setDriveForms([]);
    setActiveForm(null);
    setResponses([]);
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
      handleFormsError(err);
      setPendingAction(null);
    } finally {
      setActionBusy(false);
    }
  };

  const handleLookupForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    const parsedId = extractFormId(lookupInput);
    if (!parsedId) {
      setApiError({
        status: 400,
        message:
          locale === 'fr'
            ? 'Veuillez saisir un lien ou un identifiant Google Forms valide.'
            : 'Please enter a valid Google Forms URL or form ID.',
        needsReauth: false,
      });
      return;
    }
    void loadFormAndResponses(token, parsedId);
  };

  const requestCreateForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    const cleanTitle = newFormTitle.trim() || 'Formulaire AMINE NOVA';
    setPendingAction({
      title: locale === 'fr' ? 'Créer un formulaire Google Forms ?' : 'Create new Google Form?',
      description:
        locale === 'fr'
          ? `Un nouveau formulaire intitulé « ${cleanTitle} » sera créé sur votre Google Drive.`
          : `A new Google Form titled "${cleanTitle}" will be created in your Google Drive.`,
      confirmLabel: labels.createBtn,
      cancelLabel: labels.cancel,
      onConfirm: async () => {
        const created = await createGoogleForm(token, cleanTitle);
        setActiveForm(created);
        syncFormEditorFields(created);
        setResponses([]);
        setNewFormTitle('');
        setRightTab('questions');
        await loadFormsList(token);
        notify('Formulaire Google Forms créé.');
      },
    });
  };

  const requestAddQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !activeForm || !qTitle.trim()) return;
    const targetId = activeForm.formId;
    const currentCount = activeForm.items?.length || 0;
    const parsedOptions = qOptionsInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    setPendingAction({
      title: locale === 'fr' ? 'Ajouter cette question ?' : 'Add question to form?',
      description:
        locale === 'fr'
          ? `La question « ${qTitle.trim()} » sera ajoutée au formulaire.`
          : `The question "${qTitle.trim()}" will be added to this Google Form.`,
      confirmLabel: labels.addQuestionBtn,
      cancelLabel: labels.cancel,
      onConfirm: async () => {
        const updated = await addQuestionToGoogleForm(token, targetId, {
          title: qTitle.trim(),
          kind: qKind,
          required: qRequired,
          options: parsedOptions,
          locationIndex: currentCount,
        });
        setActiveForm(updated);
        syncFormEditorFields(updated);
        setQTitle('');
        notify('Question ajoutée au formulaire.');
      },
    });
  };

  const requestDeleteQuestion = (index: number, title: string) => {
    if (!token || !activeForm) return;
    const targetId = activeForm.formId;
    setPendingAction({
      title: locale === 'fr' ? 'Supprimer cette question ?' : 'Delete question?',
      description:
        locale === 'fr'
          ? `La question « ${title} » sera retirée du formulaire Google Forms.`
          : `The question "${title}" will be permanently removed from this Google Form.`,
      confirmLabel: labels.deleteQuestion,
      cancelLabel: labels.cancel,
      destructive: true,
      onConfirm: async () => {
        const updated = await deleteQuestionFromGoogleForm(token, targetId, index);
        setActiveForm(updated);
        syncFormEditorFields(updated);
        notify('Question supprimée.');
      },
    });
  };

  const requestUpdateFormInfo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !activeForm || !editTitle.trim()) return;
    const targetId = activeForm.formId;
    setPendingAction({
      title: locale === 'fr' ? 'Mettre à jour le formulaire ?' : 'Update form details?',
      description:
        locale === 'fr'
          ? `Le titre et la description de « ${editTitle.trim()} » seront modifiés.`
          : `Title and description of "${editTitle.trim()}" will be updated.`,
      confirmLabel: labels.saveInfoBtn,
      cancelLabel: labels.cancel,
      onConfirm: async () => {
        const updated = await updateGoogleFormInfo(
          token,
          targetId,
          editTitle,
          editDescription,
        );
        setActiveForm(updated);
        syncFormEditorFields(updated);
        await loadFormsList(token);
        notify('Informations du formulaire enregistrées.');
      },
    });
  };

  const copyResponderLink = async (uri: string) => {
    try {
      await navigator.clipboard.writeText(uri);
      setCopiedUri(true);
      window.setTimeout(() => setCopiedUri(false), 2000);
    } catch {
      notify(uri);
    }
  };

  const questionSummaries = activeForm ? extractQuestionSummaries(activeForm) : [];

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
              <ClipboardList className="w-5 h-5" aria-hidden="true" />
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

      {/* Auth Gate */}
      {isCheckingAuth ? (
        <div className="rounded-2xl bg-[#101A35]/60 border border-white/10 p-12 flex flex-col items-center justify-center gap-3 my-6">
          <div className="w-8 h-8 rounded-full border-2 border-[#7957FF] border-t-transparent animate-spin" />
          <p className="text-xs text-[#AAB2C5]">Vérification de la session...</p>
        </div>
      ) : needsAuth ? (
        <div className="rounded-2xl bg-[#101A35]/70 border border-white/12 p-8 sm:p-10 max-w-2xl mx-auto my-6 space-y-6">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-[#7957FF]/15 text-[#7957FF] flex items-center justify-center shrink-0">
              <ClipboardList className="w-6 h-6" aria-hidden="true" />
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
              <span>Google Forms API v1 & Google Drive</span>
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
                  Google Forms ({apiError.status || 'Erreur'})
                </p>
                <p className="text-xs text-amber-100/90 leading-relaxed">{apiError.message}</p>
              </div>
              <div className="flex items-center gap-2">
                {token && (
                  <button
                    type="button"
                    onClick={() => void loadFormsList(token)}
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
            {/* Left Column: Create, Lookup, & Drive Forms List */}
            <div className="lg:col-span-5 space-y-5">
              {/* Create Form */}
              <form
                onSubmit={requestCreateForm}
                className="rounded-2xl bg-[#101A35]/70 border border-white/10 p-5 space-y-3"
              >
                <h2 className="font-display text-base font-bold text-white flex items-center gap-2">
                  <FilePlus2 className="w-4 h-4 text-[#1769FF]" aria-hidden="true" />
                  <span>{labels.createTitle}</span>
                </h2>
                <input
                  type="text"
                  value={newFormTitle}
                  onChange={(e) => setNewFormTitle(e.target.value)}
                  placeholder={labels.createPlaceholder}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#080B14] border border-white/12 text-xs text-white placeholder-[#AAB2C5]/40 focus:outline-none focus:border-[#1769FF]"
                />
                <button
                  type="submit"
                  className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-[#1769FF] to-[#7957FF] hover:opacity-95 text-xs sm:text-sm font-semibold text-white inline-flex items-center justify-center gap-2"
                >
                  <Plus className="w-4 h-4" />
                  <span>{labels.createBtn}</span>
                </button>
              </form>

              {/* Lookup by ID or URL */}
              <form
                onSubmit={handleLookupForm}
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
                  disabled={!lookupInput.trim() || loadingForm}
                  className="px-4 py-2.5 rounded-xl bg-[#1769FF] hover:bg-[#1769FF]/90 disabled:opacity-50 text-xs font-semibold text-white shrink-0"
                >
                  {loadingForm ? '...' : labels.lookupBtn}
                </button>
              </form>

              {/* Drive Forms List */}
              <div className="rounded-2xl bg-[#101A35]/70 border border-white/10 p-5 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-display text-base font-bold text-white">
                    {labels.myFormsTitle} ({driveForms.length})
                  </h2>
                  <button
                    type="button"
                    onClick={() => token && void loadFormsList(token)}
                    aria-label="Rafraîchir la liste des formulaires"
                    className="p-1.5 rounded-lg bg-[#080B14] border border-white/10 text-[#AAB2C5] hover:text-white"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${loadingList ? 'animate-spin' : ''}`} />
                  </button>
                </div>

                {loadingList ? (
                  <div className="space-y-2.5">
                    {[1, 2, 3].map((k) => (
                      <div key={k} className="h-14 rounded-xl bg-[#080B14]/70 animate-pulse" />
                    ))}
                  </div>
                ) : driveForms.length === 0 ? (
                  <div className="rounded-xl bg-[#080B14]/60 border border-white/10 p-6 text-center text-xs text-[#AAB2C5]">
                    {labels.noForms}
                  </div>
                ) : (
                  <div className="space-y-2 max-h-[340px] overflow-y-auto pr-1">
                    {driveForms.map((item) => {
                      const selected = activeForm?.formId === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => token && void loadFormAndResponses(token, item.id)}
                          className={`w-full text-start p-3 rounded-xl border transition-colors ${
                            selected
                              ? 'bg-[#1769FF]/20 border-[#1769FF]'
                              : 'bg-[#080B14]/75 border-white/10 hover:border-white/25'
                          }`}
                        >
                          <p className="text-xs font-semibold text-white truncate">{item.name}</p>
                          {item.modifiedTime && (
                            <p className="text-[11px] text-[#AAB2C5] mt-1">
                              {new Date(item.modifiedTime).toLocaleString()}
                            </p>
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            {/* Right Column: Selected Form Details, Questions, Responses & Settings */}
            <div className="lg:col-span-7 rounded-2xl bg-[#101A35]/70 border border-white/10 p-5 sm:p-6 space-y-5">
              {loadingForm ? (
                <div className="space-y-3 py-8">
                  <div className="h-8 w-1/2 rounded-lg bg-[#080B14]/80 animate-pulse" />
                  <div className="h-24 rounded-xl bg-[#080B14]/70 animate-pulse" />
                </div>
              ) : !activeForm ? (
                <div className="rounded-xl bg-[#080B14]/65 border border-white/10 p-10 text-center space-y-2">
                  <ClipboardList
                    className="w-8 h-8 text-[#7957FF]/75 mx-auto"
                    aria-hidden="true"
                  />
                  <p className="text-xs sm:text-sm text-[#AAB2C5] max-w-md mx-auto leading-relaxed">
                    {labels.noActiveForm}
                  </p>
                </div>
              ) : (
                <div className="space-y-5">
                  {/* Form Header & Actions */}
                  <div className="rounded-xl bg-[#080B14]/85 border border-white/10 p-4 space-y-3">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h2 className="font-display text-lg font-bold text-white truncate">
                          {activeForm.info?.title || 'Sans titre'}
                        </h2>
                        {activeForm.info?.description && (
                          <p className="text-xs text-[#AAB2C5] mt-1 leading-relaxed">
                            {activeForm.info.description}
                          </p>
                        )}
                      </div>
                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        {activeForm.responderUri && (
                          <>
                            <button
                              type="button"
                              onClick={() => void copyResponderLink(activeForm.responderUri!)}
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
                              href={activeForm.responderUri}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="px-3 py-1.5 rounded-lg bg-[#1769FF] hover:bg-[#1769FF]/90 text-xs font-semibold text-white inline-flex items-center gap-1.5"
                            >
                              <span>{labels.openResponder}</span>
                              <ExternalLink className="w-3.5 h-3.5" />
                            </a>
                          </>
                        )}
                        {onShareToChat && (
                          <button
                            type="button"
                            onClick={() => onShareToChat(formatFormShareMessage(activeForm))}
                            className="px-3 py-1.5 rounded-lg bg-[#101A35] border border-[#1769FF]/40 text-xs font-medium text-[#1769FF] hover:text-white inline-flex items-center gap-1.5"
                          >
                            <MessageSquare className="w-3.5 h-3.5" />
                            <span>{labels.shareChat}</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Inner Navigation Tabs */}
                  <div className="flex flex-wrap items-center gap-2 border-b border-white/10 pb-3">
                    <button
                      type="button"
                      onClick={() => setRightTab('questions')}
                      className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors ${
                        rightTab === 'questions'
                          ? 'bg-[#1769FF] text-white'
                          : 'bg-[#080B14] border border-white/10 text-[#AAB2C5] hover:text-white'
                      }`}
                    >
                      {labels.tabQuestions} ({questionSummaries.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => setRightTab('responses')}
                      className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors inline-flex items-center gap-1.5 ${
                        rightTab === 'responses'
                          ? 'bg-[#1769FF] text-white'
                          : 'bg-[#080B14] border border-white/10 text-[#AAB2C5] hover:text-white'
                      }`}
                    >
                      <Inbox className="w-3.5 h-3.5" />
                      <span>
                        {labels.tabResponses} ({responses.length})
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setRightTab('settings')}
                      className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors inline-flex items-center gap-1.5 ${
                        rightTab === 'settings'
                          ? 'bg-[#1769FF] text-white'
                          : 'bg-[#080B14] border border-white/10 text-[#AAB2C5] hover:text-white'
                      }`}
                    >
                      <Settings2 className="w-3.5 h-3.5" />
                      <span>{labels.tabSettings}</span>
                    </button>
                  </div>

                  {/* Tab 1: Questions */}
                  {rightTab === 'questions' && (
                    <div className="space-y-5">
                      {questionSummaries.length === 0 ? (
                        <div className="rounded-xl bg-[#080B14]/60 border border-white/10 p-6 text-center text-xs text-[#AAB2C5]">
                          {labels.noQuestions}
                        </div>
                      ) : (
                        <div className="space-y-2.5">
                          {questionSummaries.map((q) => (
                            <div
                              key={q.itemId}
                              className="rounded-xl bg-[#080B14]/80 border border-white/10 p-4 flex items-start justify-between gap-3"
                            >
                              <div className="min-w-0 space-y-1">
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className="text-xs font-semibold text-white">
                                    {q.index + 1}. {q.title}
                                  </span>
                                  {q.required && (
                                    <span className="px-2 py-0.5 rounded bg-rose-500/20 text-rose-200 text-[10px] font-semibold">
                                      Obligatoire
                                    </span>
                                  )}
                                  <span className="px-2 py-0.5 rounded bg-[#101A35] text-[#1769FF] text-[10px] font-medium">
                                    {q.kindLabel}
                                  </span>
                                </div>
                                {q.options.length > 0 && (
                                  <p className="text-[11px] text-[#AAB2C5]">
                                    {q.options.join(' · ')}
                                  </p>
                                )}
                              </div>

                              <button
                                type="button"
                                onClick={() => requestDeleteQuestion(q.index, q.title)}
                                aria-label={`${labels.deleteQuestion} ${q.title}`}
                                className="p-2 rounded-lg bg-[#101A35] border border-white/10 text-[#AAB2C5] hover:text-rose-400 shrink-0"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}

                      {/* Add Question Card */}
                      <form
                        onSubmit={requestAddQuestion}
                        className="rounded-xl bg-[#080B14]/85 border border-white/10 p-4 space-y-3"
                      >
                        <p className="text-xs font-semibold text-white flex items-center gap-1.5">
                          <Plus className="w-3.5 h-3.5 text-[#1769FF]" />
                          <span>{labels.addQuestionTitle}</span>
                        </p>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div>
                            <label className="block text-[11px] text-[#AAB2C5] mb-1">
                              {labels.questionLabel}
                            </label>
                            <input
                              type="text"
                              required
                              value={qTitle}
                              onChange={(e) => setQTitle(e.target.value)}
                              placeholder={labels.questionPlaceholder}
                              className="w-full px-3 py-2 rounded-lg bg-[#101A35] border border-white/12 text-xs text-white"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] text-[#AAB2C5] mb-1">
                              {labels.kindLabel}
                            </label>
                            <select
                              value={qKind}
                              onChange={(e) => setQKind(e.target.value as FormQuestionKind)}
                              className="w-full px-3 py-2 rounded-lg bg-[#101A35] border border-white/12 text-xs text-white"
                            >
                              <option value="TEXT">Réponse courte</option>
                              <option value="PARAGRAPH">Paragraphe</option>
                              <option value="RADIO">Choix multiple</option>
                              <option value="CHECKBOX">Cases à cocher</option>
                              <option value="DROPDOWN">Liste déroulante</option>
                            </select>
                          </div>
                        </div>

                        {(qKind === 'RADIO' || qKind === 'CHECKBOX' || qKind === 'DROPDOWN') && (
                          <div>
                            <label className="block text-[11px] text-[#AAB2C5] mb-1">
                              {labels.optionsLabel}
                            </label>
                            <input
                              type="text"
                              value={qOptionsInput}
                              onChange={(e) => setQOptionsInput(e.target.value)}
                              className="w-full px-3 py-2 rounded-lg bg-[#101A35] border border-white/12 text-xs text-white"
                            />
                          </div>
                        )}

                        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                          <label className="inline-flex items-center gap-2 text-xs text-white cursor-pointer">
                            <input
                              type="checkbox"
                              checked={qRequired}
                              onChange={(e) => setQRequired(e.target.checked)}
                            />
                            <span>{labels.requiredLabel}</span>
                          </label>
                          <button
                            type="submit"
                            className="px-4 py-2 rounded-xl bg-[#1769FF] hover:bg-[#1769FF]/90 text-xs font-semibold text-white"
                          >
                            {labels.addQuestionBtn}
                          </button>
                        </div>
                      </form>
                    </div>
                  )}

                  {/* Tab 2: Live Responses */}
                  {rightTab === 'responses' && (
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <p className="text-xs font-semibold text-[#AAB2C5]">
                          {responses.length} réponse(s)
                        </p>
                        <button
                          type="button"
                          onClick={() =>
                            token && void loadFormAndResponses(token, activeForm.formId)
                          }
                          className="px-3 py-1.5 rounded-lg bg-[#080B14] border border-white/10 text-xs text-[#AAB2C5] hover:text-white inline-flex items-center gap-1.5"
                        >
                          <RefreshCw
                            className={`w-3.5 h-3.5 ${loadingResponses ? 'animate-spin' : ''}`}
                          />
                          <span>Actualiser</span>
                        </button>
                      </div>

                      {loadingResponses ? (
                        <div className="space-y-2">
                          {[1, 2].map((k) => (
                            <div
                              key={k}
                              className="h-20 rounded-xl bg-[#080B14]/70 animate-pulse"
                            />
                          ))}
                        </div>
                      ) : responses.length === 0 ? (
                        <div className="rounded-xl bg-[#080B14]/60 border border-white/10 p-6 text-center text-xs text-[#AAB2C5]">
                          {labels.noResponses}
                        </div>
                      ) : (
                        <div className="space-y-3 max-h-[380px] overflow-y-auto pr-1">
                          {responses.map((resp) => {
                            const answers = formatFormResponseAnswers(resp, questionSummaries);
                            return (
                              <div
                                key={resp.responseId}
                                className="rounded-xl bg-[#080B14]/85 border border-white/10 p-4 space-y-2.5"
                              >
                                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#AAB2C5]">
                                  <span className="font-mono-tabular text-white">
                                    {resp.respondentEmail || resp.responseId}
                                  </span>
                                  {resp.lastSubmittedTime && (
                                    <span>
                                      {new Date(resp.lastSubmittedTime).toLocaleString()}
                                    </span>
                                  )}
                                </div>
                                <div className="space-y-1.5 border-t border-white/10 pt-2">
                                  {answers.map((ans, idx) => (
                                    <div key={idx} className="text-xs">
                                      <span className="text-[#AAB2C5]">{ans.questionTitle}: </span>
                                      <span className="text-white font-medium">
                                        {ans.values.join(', ')}
                                      </span>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Tab 3: Edit Form Info */}
                  {rightTab === 'settings' && (
                    <form
                      onSubmit={requestUpdateFormInfo}
                      className="rounded-xl bg-[#080B14]/85 border border-white/10 p-4 space-y-4"
                    >
                      <div>
                        <label className="block text-xs text-[#AAB2C5] mb-1.5">
                          {labels.editTitleLabel}
                        </label>
                        <input
                          type="text"
                          required
                          value={editTitle}
                          onChange={(e) => setEditTitle(e.target.value)}
                          className="w-full px-3.5 py-2.5 rounded-xl bg-[#101A35] border border-white/12 text-xs text-white"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-[#AAB2C5] mb-1.5">
                          {labels.editDescLabel}
                        </label>
                        <textarea
                          rows={3}
                          value={editDescription}
                          onChange={(e) => setEditDescription(e.target.value)}
                          className="w-full px-3.5 py-2.5 rounded-xl bg-[#101A35] border border-white/12 text-xs text-white"
                        />
                      </div>
                      <button
                        type="submit"
                        className="px-4 py-2.5 rounded-xl bg-[#1769FF] hover:bg-[#1769FF]/90 text-xs font-semibold text-white"
                      >
                        {labels.saveInfoBtn}
                      </button>
                    </form>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Confirmation Gate for Mutating / Destructive Forms API Calls */}
      <ChatConfirmDialog
        action={pendingAction}
        busy={actionBusy}
        onCancel={() => !actionBusy && setPendingAction(null)}
        onConfirm={() => void executeConfirmedAction()}
      />
    </div>
  );
};
