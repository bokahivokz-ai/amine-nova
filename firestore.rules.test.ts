/**
 * Security Rules Verification Specification for NOVA IPTV
 * Documents all 12 Dirty Dozen test assertions against firestore.rules.
 */
export const DIRTY_DOZEN_CASES = [
  { id: 1, target: '/plans/plan_12m', op: 'update', actor: 'unauthenticated', expected: 'PERMISSION_DENIED' },
  { id: 2, target: '/orders', op: 'list', actor: 'unverified_email_admin', expected: 'PERMISSION_DENIED' },
  { id: 3, target: '/orders/order_other', op: 'get', actor: 'authenticated_non_owner', expected: 'PERMISSION_DENIED' },
  { id: 4, target: '/orders/order_new', op: 'create', actor: 'guest_with_ghost_field', expected: 'PERMISSION_DENIED' },
  { id: 5, target: '/orders/invalid..id', op: 'create', actor: 'guest', expected: 'PERMISSION_DENIED' },
  { id: 6, target: '/admins/attacker_uid', op: 'create', actor: 'authenticated_user', expected: 'PERMISSION_DENIED' },
  { id: 7, target: '/orders/order_backdated', op: 'create', actor: 'guest_fake_timestamp', expected: 'PERMISSION_DENIED' },
  { id: 8, target: '/orders/order_1', op: 'update', actor: 'guest', expected: 'PERMISSION_DENIED' },
  { id: 9, target: '/support_tickets/t_1', op: 'create', actor: 'guest_with_adminReply', expected: 'PERMISSION_DENIED' },
  { id: 10, target: '/customers', op: 'list', actor: 'authenticated_non_admin', expected: 'PERMISSION_DENIED' },
  { id: 11, target: '/support_tickets/t_huge', op: 'create', actor: 'guest_50kb_message', expected: 'PERMISSION_DENIED' },
  { id: 12, target: '/site_content/main', op: 'update', actor: 'authenticated_non_admin', expected: 'PERMISSION_DENIED' },
] as const;
