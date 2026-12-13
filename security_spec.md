# NOVA IPTV Security Specification (Phase 0)

## 1. Data Invariants
1. **Default-Deny Catch-All**: All unspecified Firestore paths reject reads and writes.
2. **Catalog Integrity (`plans`, `site_content`)**: Public visitors can read plans and site content, but only verified admins (`isAdmin()`) can create, update, or delete catalog plans or CMS content.
3. **Order & PII Isolation (`orders`)**: Orders contain customer PII (`customerName`, `customerEmail`, `customerPhone`). Unauthenticated users and non-owners cannot `get` or `list` any order. Only `isAdmin()` or the authenticated verified owner (`resource.data.userId == request.auth.uid`) may read an order.
4. **Order Integrity on Create**: An order creation payload must satisfy `isValidId(orderId)`, strict `hasAll`/`hasOnly` field checks, valid `paymentMethod`/`paymentStatus`/`status` enums, `createdAt == request.time`, `updatedAt == request.time`, and valid `userId` (`request.auth.uid` for signed-in users or `'guest'` for unauthenticated checkout).
5. **CRM Isolation (`customers`)**: Customer CRM records are accessible (`get`, `list`, `create`, `update`, `delete`) exclusively to `isAdmin()`.
6. **Support Ticket Isolation (`support_tickets`)**: Guests or signed-in users can create a support ticket with `status == 'open'`, `createdAt == request.time`, and bounded message lengths; only `isAdmin()` or the verified owner can read them, and only `isAdmin()` can update `status`/`adminReply` or delete tickets.
7. **Admin Verification (`isAdmin`)**: Requires `request.auth != null && request.auth.token.email_verified == true` and either the bootstrapped admin email (`cowinbo@gmail.com`) or a matching `/admins/{uid}` document.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Unauthenticated Plan Tampering**: Anonymous user attempts `update` on `/plans/plan_12m` changing `priceEur` from `80` to `1`. -> `PERMISSION_DENIED`.
2. **Unverified Admin Email Spoof**: Signed-in user with `email: "cowinbo@gmail.com"` and `email_verified: false` attempts to list `/orders`. -> `PERMISSION_DENIED`.
3. **PII Order Scraping**: Authenticated non-admin user attempts `list` on `/orders` without owner filter or reading another user's `orderId`. -> `PERMISSION_DENIED`.
4. **Shadow Field Injection on Order**: Checkout payload includes extra ghost field `{ isVerified: true, discountOverride: 100 }`. -> `PERMISSION_DENIED` (`hasOnly` rejection).
5. **ID Poisoning**: Creating `/orders/` with a 500-character ID or invalid characters (`../admin`). -> `PERMISSION_DENIED` (`isValidId` rejection).
6. **Self-Assigned Admin Escalation**: Regular user tries to create `/admins/{uid}` with `{ role: 'admin' }`. -> `PERMISSION_DENIED`.
7. **Backdated Order Timestamp**: Client submits `createdAt` from client clock instead of `request.time`. -> `PERMISSION_DENIED`.
8. **Guest Order Status Escalation**: Unauthenticated user submits `/orders/{id}` with `status: 'cancelled'` or tries to `update` an existing order. -> `PERMISSION_DENIED`.
9. **Support Ticket Reply Spoof**: User submits `/support_tickets/{id}` with `status: 'resolved'` and pre-filled `adminReply`. -> `PERMISSION_DENIED`.
10. **CRM Customer Enumeration**: Non-admin signed-in user tries to `list` or `get` `/customers`. -> `PERMISSION_DENIED`.
11. **Oversized String Exhaustion (Denial of Wallet)**: Client submits a 50KB `message` in `/support_tickets` or 5KB `customerName` in `/orders`. -> `PERMISSION_DENIED`.
12. **Site Content Defacement**: Non-admin user attempts to `update` `/site_content/main` to inject a malicious WhatsApp number. -> `PERMISSION_DENIED`.
