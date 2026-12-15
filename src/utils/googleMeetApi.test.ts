import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildSpaceConfigUpdateMask,
  formatMeetDuration,
  normalizeSpaceLookupInput,
  parseGoogleMeetError,
} from './googleMeetApi';

test('normalizeSpaceLookupInput handles full Meet URLs, bare codes, and space resource names', () => {
  assert.equal(normalizeSpaceLookupInput('https://meet.google.com/abc-defg-hij'), 'spaces/abc-defg-hij');
  assert.equal(normalizeSpaceLookupInput('meet.google.com/xyz-1234-uvw?authuser=0'), 'spaces/xyz-1234-uvw');
  assert.equal(normalizeSpaceLookupInput('abc-defg-hij'), 'spaces/abc-defg-hij');
  assert.equal(normalizeSpaceLookupInput('spaces/mySpaceId123'), 'spaces/mySpaceId123');
  assert.equal(normalizeSpaceLookupInput('   '), null);
});

test('buildSpaceConfigUpdateMask builds comma-separated field mask', () => {
  const mask = buildSpaceConfigUpdateMask({
    accessType: 'TRUSTED',
    moderation: 'ON',
    moderationRestrictions: {
      chatRestriction: 'HOSTS_ONLY',
      presentRestriction: 'HOSTS_ONLY',
    },
  });
  assert.equal(
    mask,
    'config.accessType,config.moderation,config.moderationRestrictions.chatRestriction,config.moderationRestrictions.presentRestriction',
  );
});

test('formatMeetDuration formats active, short, and multi-hour meetings', () => {
  assert.equal(formatMeetDuration('2026-12-14T10:00:00Z'), 'En cours');
  assert.equal(formatMeetDuration('2026-12-14T10:00:00Z', '2026-12-14T10:35:00Z'), '35 min');
  assert.equal(formatMeetDuration('2026-12-14T10:00:00Z', '2026-12-14T11:30:00Z'), '1 h 30 min');
  assert.equal(formatMeetDuration(undefined, undefined), '—');
});

test('parseGoogleMeetError classifies 401, 403, 404, and 429 cleanly', () => {
  assert.equal(parseGoogleMeetError(401, 'Unauthorized').kind, 'UNAUTHORIZED');
  assert.equal(parseGoogleMeetError(403, '{"error":{"message":"Forbidden"}}').kind, 'FORBIDDEN');
  assert.equal(parseGoogleMeetError(404, '{}').kind, 'NOT_FOUND');
  assert.equal(parseGoogleMeetError(429, '{}').kind, 'RATE_LIMITED');
});
