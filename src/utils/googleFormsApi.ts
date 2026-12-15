const FORMS_API_BASE = 'https://forms.googleapis.com/v1';
const DRIVE_API_BASE = 'https://www.googleapis.com/drive/v3';

export type FormQuestionKind = 'TEXT' | 'PARAGRAPH' | 'RADIO' | 'CHECKBOX' | 'DROPDOWN';

export interface DriveFormSummary {
  id: string;
  name: string;
  modifiedTime?: string;
  webViewLink?: string;
}

export interface FormChoiceOption {
  value: string;
}

export interface GoogleFormQuestion {
  questionId?: string;
  required?: boolean;
  textQuestion?: {
    paragraph?: boolean;
  };
  choiceQuestion?: {
    type?: 'RADIO' | 'CHECKBOX' | 'DROP_DOWN';
    options?: FormChoiceOption[];
  };
  scaleQuestion?: {
    low?: number;
    high?: number;
    lowLabel?: string;
    highLabel?: string;
  };
}

export interface GoogleFormItem {
  itemId?: string;
  title?: string;
  description?: string;
  questionItem?: {
    question?: GoogleFormQuestion;
  };
}

export interface GoogleFormResource {
  formId: string;
  info?: {
    title?: string;
    documentTitle?: string;
    description?: string;
  };
  settings?: {
    quizSettings?: {
      isQuiz?: boolean;
    };
  };
  responderUri?: string;
  linkedSheetId?: string;
  items?: GoogleFormItem[];
}

export interface GoogleFormAnswerValue {
  questionId?: string;
  textAnswers?: {
    answers?: { value?: string }[];
  };
}

export interface GoogleFormResponse {
  responseId: string;
  createTime?: string;
  lastSubmittedTime?: string;
  respondentEmail?: string;
  answers?: Record<string, GoogleFormAnswerValue>;
}

export interface FormQuestionSummary {
  index: number;
  itemId: string;
  questionId: string;
  title: string;
  required: boolean;
  kindLabel: string;
  options: string[];
}

export interface FormAnswerSummary {
  questionTitle: string;
  values: string[];
}

export interface ParsedFormsError {
  status: number;
  message: string;
  needsReauth: boolean;
}

export class GoogleFormsApiError extends Error {
  readonly parsed: ParsedFormsError;

  constructor(parsed: ParsedFormsError) {
    super(parsed.message);
    this.name = 'GoogleFormsApiError';
    this.parsed = parsed;
  }
}

export function extractFormId(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed) return null;

  const urlMatch = trimmed.match(/\/forms\/d\/(?:e\/)?([a-zA-Z0-9_-]{8,})/);
  if (urlMatch?.[1]) {
    return urlMatch[1];
  }

  if (/^[a-zA-Z0-9_-]{8,}$/.test(trimmed)) {
    return trimmed;
  }

  return null;
}

export function parseGoogleFormsError(status: number, rawMessage?: string): ParsedFormsError {
  const cleanMsg = (rawMessage || '').trim();
  if (status === 401) {
    return {
      status,
      message:
        'Votre session Google Forms a expiré ou les autorisations sont manquantes. Reconnectez-vous avec Google.',
      needsReauth: true,
    };
  }
  if (status === 403) {
    return {
      status,
      message:
        cleanMsg ||
        'Accès refusé par Google Forms ou Google Drive. Vérifiez que les API Google Forms et Google Drive sont activées et autorisées.',
      needsReauth: false,
    };
  }
  if (status === 404) {
    return {
      status,
      message: cleanMsg || 'Formulaire Google Forms introuvable ou inaccessible.',
      needsReauth: false,
    };
  }
  if (status === 429) {
    return {
      status,
      message: 'Quota temporaire Google Forms atteint. Réessayez dans quelques instants.',
      needsReauth: false,
    };
  }
  return {
    status,
    message: cleanMsg || `Erreur Google Forms (${status}).`,
    needsReauth: false,
  };
}

export function extractQuestionSummaries(form: GoogleFormResource): FormQuestionSummary[] {
  const items = form.items || [];
  const results: FormQuestionSummary[] = [];

  items.forEach((item, index) => {
    const q = item.questionItem?.question;
    if (!q) return;

    let kindLabel = 'Question';
    let options: string[] = [];

    if (q.textQuestion) {
      kindLabel = q.textQuestion.paragraph ? 'Paragraphe' : 'Réponse courte';
    } else if (q.choiceQuestion) {
      const cType = q.choiceQuestion.type;
      kindLabel =
        cType === 'CHECKBOX'
          ? 'Cases à cocher'
          : cType === 'DROP_DOWN'
            ? 'Liste déroulante'
            : 'Choix multiple';
      options = (q.choiceQuestion.options || [])
        .map((opt) => opt.value?.trim())
        .filter((val): val is string => Boolean(val));
    } else if (q.scaleQuestion) {
      kindLabel = `Échelle (${q.scaleQuestion.low ?? 1} - ${q.scaleQuestion.high ?? 5})`;
    }

    results.push({
      index,
      itemId: item.itemId || `item_${index}`,
      questionId: q.questionId || item.itemId || `q_${index}`,
      title: item.title?.trim() || `Question ${index + 1}`,
      required: Boolean(q.required),
      kindLabel,
      options,
    });
  });

  return results;
}

export function formatFormResponseAnswers(
  response: GoogleFormResponse,
  questions: FormQuestionSummary[],
): FormAnswerSummary[] {
  const answersMap = response.answers || {};
  const questionById = new Map<string, FormQuestionSummary>();
  for (const q of questions) {
    questionById.set(q.questionId, q);
  }

  return Object.entries(answersMap).map(([qId, answerObj]) => {
    const qMeta = questionById.get(qId);
    const values = (answerObj.textAnswers?.answers || [])
      .map((a) => a.value?.trim())
      .filter((v): v is string => Boolean(v));

    return {
      questionTitle: qMeta?.title || `Question (${qId})`,
      values: values.length > 0 ? values : ['—'],
    };
  });
}

export function formatFormShareMessage(form: GoogleFormResource): string {
  const title = form.info?.title?.trim() || 'Formulaire Google Forms AMINE NOVA';
  const count = extractQuestionSummaries(form).length;
  const parts = [`Formulaire Google Forms : ${title}`, `Questions : ${count}`];
  if (form.responderUri) {
    parts.push(`Lien de réponse : ${form.responderUri}`);
  }
  return parts.join('\n');
}

async function parseErrorResponse(resp: Response): Promise<GoogleFormsApiError> {
  let rawMsg = '';
  try {
    const json = (await resp.json()) as { error?: { message?: string } };
    rawMsg = json.error?.message || '';
  } catch {
    // Ignore parse error
  }
  return new GoogleFormsApiError(parseGoogleFormsError(resp.status, rawMsg));
}

export async function listDriveForms(accessToken: string): Promise<DriveFormSummary[]> {
  const q = encodeURIComponent(
    "mimeType='application/vnd.google-apps.form' and trashed=false",
  );
  const fields = encodeURIComponent('files(id,name,modifiedTime,webViewLink)');
  const resp = await fetch(
    `${DRIVE_API_BASE}/files?q=${q}&fields=${fields}&orderBy=modifiedTime%20desc&pageSize=25&supportsAllDrives=true&includeItemsFromAllDrives=true`,
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    },
  );
  if (!resp.ok) {
    throw await parseErrorResponse(resp);
  }
  const data = (await resp.json()) as { files?: DriveFormSummary[] };
  return data.files || [];
}

export async function getGoogleForm(
  accessToken: string,
  formId: string,
): Promise<GoogleFormResource> {
  const safeId = encodeURIComponent(formId.trim());
  const resp = await fetch(`${FORMS_API_BASE}/forms/${safeId}`, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });
  if (!resp.ok) {
    throw await parseErrorResponse(resp);
  }
  return (await resp.json()) as GoogleFormResource;
}

export async function createGoogleForm(
  accessToken: string,
  title: string,
): Promise<GoogleFormResource> {
  const cleanTitle = title.trim() || 'Formulaire AMINE NOVA';
  const resp = await fetch(`${FORMS_API_BASE}/forms`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      info: {
        title: cleanTitle,
        documentTitle: cleanTitle,
      },
    }),
  });
  if (!resp.ok) {
    throw await parseErrorResponse(resp);
  }
  return (await resp.json()) as GoogleFormResource;
}

export async function updateGoogleFormInfo(
  accessToken: string,
  formId: string,
  title: string,
  description: string,
): Promise<GoogleFormResource> {
  const safeId = encodeURIComponent(formId.trim());
  const resp = await fetch(`${FORMS_API_BASE}/forms/${safeId}:batchUpdate`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      includeFormInResponse: true,
      requests: [
        {
          updateFormInfo: {
            info: {
              title: title.trim(),
              description: description.trim(),
            },
            updateMask: 'title,description',
          },
        },
      ],
    }),
  });
  if (!resp.ok) {
    throw await parseErrorResponse(resp);
  }
  const data = (await resp.json()) as { form?: GoogleFormResource };
  return data.form || getGoogleForm(accessToken, formId);
}

export async function addQuestionToGoogleForm(
  accessToken: string,
  formId: string,
  params: {
    title: string;
    kind: FormQuestionKind;
    required: boolean;
    options?: string[];
    locationIndex: number;
  },
): Promise<GoogleFormResource> {
  const safeId = encodeURIComponent(formId.trim());
  const cleanTitle = params.title.trim();

  let questionPayload: Record<string, unknown>;
  if (params.kind === 'TEXT' || params.kind === 'PARAGRAPH') {
    questionPayload = {
      required: params.required,
      textQuestion: {
        paragraph: params.kind === 'PARAGRAPH',
      },
    };
  } else {
    const cleanOptions = (params.options || [])
      .map((s) => s.trim())
      .filter(Boolean)
      .map((value) => ({ value }));
    const choiceType =
      params.kind === 'CHECKBOX'
        ? 'CHECKBOX'
        : params.kind === 'DROPDOWN'
          ? 'DROP_DOWN'
          : 'RADIO';
    questionPayload = {
      required: params.required,
      choiceQuestion: {
        type: choiceType,
        options: cleanOptions.length > 0 ? cleanOptions : [{ value: 'Option 1' }],
      },
    };
  }

  const resp = await fetch(`${FORMS_API_BASE}/forms/${safeId}:batchUpdate`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      includeFormInResponse: true,
      requests: [
        {
          createItem: {
            item: {
              title: cleanTitle,
              questionItem: {
                question: questionPayload,
              },
            },
            location: {
              index: Math.max(0, params.locationIndex),
            },
          },
        },
      ],
    }),
  });
  if (!resp.ok) {
    throw await parseErrorResponse(resp);
  }
  const data = (await resp.json()) as { form?: GoogleFormResource };
  return data.form || getGoogleForm(accessToken, formId);
}

export async function deleteQuestionFromGoogleForm(
  accessToken: string,
  formId: string,
  locationIndex: number,
): Promise<GoogleFormResource> {
  const safeId = encodeURIComponent(formId.trim());
  const resp = await fetch(`${FORMS_API_BASE}/forms/${safeId}:batchUpdate`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      includeFormInResponse: true,
      requests: [
        {
          deleteItem: {
            location: {
              index: Math.max(0, locationIndex),
            },
          },
        },
      ],
    }),
  });
  if (!resp.ok) {
    throw await parseErrorResponse(resp);
  }
  const data = (await resp.json()) as { form?: GoogleFormResource };
  return data.form || getGoogleForm(accessToken, formId);
}

export async function listGoogleFormResponses(
  accessToken: string,
  formId: string,
): Promise<GoogleFormResponse[]> {
  const safeId = encodeURIComponent(formId.trim());
  const resp = await fetch(
    `${FORMS_API_BASE}/forms/${safeId}/responses?pageSize=25`,
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    },
  );
  if (!resp.ok) {
    throw await parseErrorResponse(resp);
  }
  const data = (await resp.json()) as { responses?: GoogleFormResponse[] };
  return data.responses || [];
}
