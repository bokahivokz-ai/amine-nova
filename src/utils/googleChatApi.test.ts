import test from 'node:test';
import assert from 'node:assert/strict';
import {
  formatOrderChatMessage,
  formatSpaceLabel,
  formatTicketChatMessage,
  GOOGLE_CHAT_APP_CONFIG_URL,
  parseGoogleChatError,
} from './googleChatApi';

test('parseGoogleChatError flags 404 unconfigured Chat app with Console link', () => {
  const body = JSON.stringify({
    error: {
      code: 404,
      message:
        'Google Chat app not found. To create a Chat app, you must turn on the Chat API and configure the app in the Google Cloud console.',
      status: 'NOT_FOUND',
    },
  });
  const parsed = parseGoogleChatError(404, body);
  assert.equal(parsed.kind, 'APP_NOT_CONFIGURED');
  assert.equal(parsed.consoleUrl, GOOGLE_CHAT_APP_CONFIG_URL);
  assert.ok(parsed.message.includes('Google Chat app not found'));
});

test('parseGoogleChatError detects 401 and 403 auth/workspace errors', () => {
  assert.equal(parseGoogleChatError(401, '{"error":{"message":"Invalid Credentials"}}').kind, 'UNAUTHORIZED');
  assert.equal(parseGoogleChatError(403, '{"error":{"message":"Permission denied"}}').kind, 'FORBIDDEN_OR_CONSUMER');
  assert.equal(parseGoogleChatError(429, '{"error":{"message":"Rate limit"}}').kind, 'RATE_LIMITED');
});

test('formatSpaceLabel formats named spaces, DMs, and group chats cleanly', () => {
  assert.equal(formatSpaceLabel({ name: 'spaces/abc123', displayName: 'Support VIP' }), 'Support VIP');
  assert.equal(
    formatSpaceLabel({ name: 'spaces/dm_9', spaceType: 'DIRECT_MESSAGE' }),
    'Message direct (dm_9)',
  );
  assert.equal(
    formatSpaceLabel({ name: 'spaces/grp_1', type: 'GROUP_CHAT' }),
    'Discussion de groupe (grp_1)',
  );
});

test('formatTicketChatMessage and formatOrderChatMessage include key fields', () => {
  const ticketMsg = formatTicketChatMessage({
    id: 'tk_1',
    userId: 'u_1',
    name: 'Julien Mercier',
    email: 'julien@example.com',
    subject: 'Activation Smart TV',
    message: 'Besoin d’aide pour LG webOS',
    status: 'open',
  });
  assert.ok(ticketMsg.includes('Activation Smart TV'));
  assert.ok(ticketMsg.includes('Julien Mercier'));

  const orderMsg = formatOrderChatMessage({
    id: 'ord_1',
    orderNumber: 'NV-2026-1042',
    userId: 'u_1',
    customerName: 'Salma Benali',
    customerEmail: 'salma@example.com',
    customerPhone: '+32466000000',
    deviceType: 'Apple TV 4K',
    planId: 'plan_12m',
    planName: 'Offre Annuelle · 12 mois',
    durationMonths: 12,
    amountEur: 80,
    paymentMethod: 'card',
    paymentStatus: 'paid',
    paymentReference: 'NVP-123',
    status: 'active',
    locale: 'fr',
  });
  assert.ok(orderMsg.includes('NV-2026-1042'));
  assert.ok(orderMsg.includes('80 €'));
});
