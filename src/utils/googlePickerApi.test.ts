import test from 'node:test';
import assert from 'node:assert/strict';
import {
  formatFileSizeBytes,
  formatPickerShareMessage,
  normalizePickedDocument,
  parseGoogleDriveError,
  resolvePickerOrigin,
} from './googlePickerApi';

test('resolvePickerOrigin uses top ancestor origin when running inside iframe', () => {
  assert.equal(
    resolvePickerOrigin(
      ['https://child.example.com', 'https://aistudio.google.com'],
      'https://localhost:3000',
    ),
    'https://aistudio.google.com',
  );
  assert.equal(resolvePickerOrigin([], 'http://localhost:3000'), 'http://localhost:3000');
});

test('formatFileSizeBytes formats bytes, KB, MB, and invalid inputs', () => {
  assert.equal(formatFileSizeBytes(undefined), '—');
  assert.equal(formatFileSizeBytes(512), '512 o');
  assert.equal(formatFileSizeBytes(2048), '2.0 Ko');
  assert.equal(formatFileSizeBytes(3 * 1024 * 1024), '3.0 Mo');
});

test('normalizePickedDocument extracts valid Drive doc metadata and ignores missing id', () => {
  assert.equal(normalizePickedDocument({ name: 'missing id' }), null);
  const parsed = normalizePickedDocument(
    {
      id: '1abcXYZ',
      name: 'Guide Smart TV.pdf',
      mimeType: 'application/pdf',
      url: 'https://drive.google.com/file/d/1abcXYZ/view',
      sizeBytes: '4096',
    },
    'pdfs',
  );
  assert.deepEqual(parsed, {
    id: '1abcXYZ',
    name: 'Guide Smart TV.pdf',
    mimeType: 'application/pdf',
    url: 'https://drive.google.com/file/d/1abcXYZ/view',
    iconUrl: undefined,
    sizeBytes: 4096,
    lastEditedUtc: undefined,
    sourcePreset: 'pdfs',
  });
});

test('formatPickerShareMessage builds readable chat attachment summary', () => {
  const text = formatPickerShareMessage({
    id: 'file123',
    name: 'Facture_NOVA.pdf',
    mimeType: 'application/pdf',
    sizeBytes: 102400,
    url: 'https://drive.google.com/file/d/file123/view',
  });
  assert.match(text, /Facture_NOVA\.pdf/);
  assert.match(text, /100\.0 Ko/);
  assert.match(text, /https:\/\/drive\.google\.com\/file\/d\/file123\/view/);
});

test('parseGoogleDriveError flags 401 for reauth and formats 403/404 errors', () => {
  const err401 = parseGoogleDriveError(401, 'Invalid Credentials');
  assert.equal(err401.needsReauth, true);

  const err403 = parseGoogleDriveError(403, 'Insufficient Permission');
  assert.equal(err403.needsReauth, false);
  assert.equal(err403.message, 'Insufficient Permission');
});
