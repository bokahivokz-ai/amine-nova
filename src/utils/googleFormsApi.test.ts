import test from 'node:test';
import assert from 'node:assert/strict';
import {
  extractFormId,
  extractQuestionSummaries,
  formatFormResponseAnswers,
  formatFormShareMessage,
  parseGoogleFormsError,
} from './googleFormsApi';

test('extractFormId handles bare IDs, edit URLs, and viewform URLs cleanly', () => {
  assert.equal(extractFormId('1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgvE2upms'), '1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgvE2upms');
  assert.equal(
    extractFormId('https://docs.google.com/forms/d/1FAIpQLSe_abc123XYZ/edit'),
    '1FAIpQLSe_abc123XYZ',
  );
  assert.equal(
    extractFormId('https://docs.google.com/forms/d/e/1FAIpQLSd_xyz987654/viewform?usp=sf_link'),
    '1FAIpQLSd_xyz987654',
  );
  assert.equal(extractFormId('bad id with spaces'), null);
  assert.equal(extractFormId(''), null);
});

test('extractQuestionSummaries normalizes text and choice questions', () => {
  const summary = extractQuestionSummaries({
    formId: 'form_1',
    items: [
      {
        itemId: 'i1',
        title: 'Votre appareil IPTV',
        questionItem: {
          question: {
            questionId: 'q1',
            required: true,
            choiceQuestion: {
              type: 'RADIO',
              options: [{ value: 'Smart TV' }, { value: 'Fire Stick' }],
            },
          },
        },
      },
      {
        itemId: 'i2',
        title: 'Commentaire',
        questionItem: {
          question: {
            questionId: 'q2',
            required: false,
            textQuestion: { paragraph: true },
          },
        },
      },
    ],
  });

  assert.equal(summary.length, 2);
  assert.equal(summary[0]?.kindLabel, 'Choix multiple');
  assert.deepEqual(summary[0]?.options, ['Smart TV', 'Fire Stick']);
  assert.equal(summary[0]?.required, true);
  assert.equal(summary[1]?.kindLabel, 'Paragraphe');
});

test('formatFormResponseAnswers maps answer IDs to question titles', () => {
  const questions = extractQuestionSummaries({
    formId: 'form_1',
    items: [
      {
        itemId: 'i1',
        title: 'Formule choisie',
        questionItem: {
          question: { questionId: 'q_plan', textQuestion: { paragraph: false } },
        },
      },
    ],
  });

  const rows = formatFormResponseAnswers(
    {
      responseId: 'resp_1',
      answers: {
        q_plan: {
          questionId: 'q_plan',
          textAnswers: { answers: [{ value: '12 Mois · 80 €' }] },
        },
      },
    },
    questions,
  );

  assert.deepEqual(rows, [
    { questionTitle: 'Formule choisie', values: ['12 Mois · 80 €'] },
  ]);
});

test('formatFormShareMessage builds readable summary with responder link', () => {
  const msg = formatFormShareMessage({
    formId: 'form_1',
    info: { title: 'Satisfaction Client AMINE NOVA' },
    responderUri: 'https://docs.google.com/forms/d/form_1/viewform',
    items: [
      { itemId: 'i1', title: 'Note', questionItem: { question: { questionId: 'q1' } } },
    ],
  });
  assert.match(msg, /Satisfaction Client AMINE NOVA/);
  assert.match(msg, /Questions : 1/);
  assert.match(msg, /https:\/\/docs\.google\.com\/forms\/d\/form_1\/viewform/);
});

test('parseGoogleFormsError flags 401 for reauth and classifies 403/404', () => {
  const unauth = parseGoogleFormsError(401);
  assert.equal(unauth.needsReauth, true);
  assert.equal(unauth.status, 401);

  const forbidden = parseGoogleFormsError(403, 'Forms API disabled');
  assert.equal(forbidden.needsReauth, false);
  assert.equal(forbidden.message, 'Forms API disabled');

  const notFound = parseGoogleFormsError(404);
  assert.equal(notFound.status, 404);
});
