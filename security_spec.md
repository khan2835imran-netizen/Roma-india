# Roma India Security Specification (Payload-First TDD)

## 1. Data Invariants
1. **Product Integrity**: Only verified admins (`isAdmin()`) can create, update, or delete `/products/{productId}`. `price` must be `> 0`, `mrp >= price`, `stock >= 0`, `carBrands.size() <= 12`, and `imageUrl.size() <= 450000`.
2. **Order Ownership & State Machine**: A signed-in verified user can create an `/orders/{orderId}` document ONLY with `userId == request.auth.uid`, `status == 'Pending'`, `paymentStatus in ['Pending', 'Paid']`, `items.size() >= 1 && items.size() <= 20`, and `createdAt == request.time`. Customers can only read their own orders (`resource.data.userId == request.auth.uid`) and can only update their order to `status == 'Cancelled'` when existing status is `'Pending'` or `'Confirmed'`. Terminal states (`Delivered`, `Cancelled`) are locked against non-admin updates.
3. **Review Identity**: Signed-in verified users can create `/reviews/{reviewId}` ONLY with `userId == request.auth.uid`, `rating >= 1 && rating <= 5`, and `createdAt == request.time`. Only the review author or admin can delete.
4. **PII Isolation**:
   - `/inquiries/{inquiryId}` accepts public `create` with `status == 'New'` and `createdAt == request.time`, while `get`, `list`, `update`, `delete` are strictly `isAdmin()`.
   - `/users/{userId}/private/{docId}` is strictly isolated to `request.auth.uid == userId` or `isAdmin()`.
5. **StoreConfig & Admin Registry**: `/storeConfig/{configId}` is publicly `get`-readable (`configId == 'main'`) and strictly `isAdmin()` writable. `/admins/{adminId}` is strictly `isAdmin()` readable/writable.

## 2. The "Dirty Dozen" Payloads (Expected: PERMISSION_DENIED)
1. **Shadow Update on Product**: Non-admin sends `{ ...validProduct, isActive: true }` -> Denied (not admin).
2. **Unverified Admin Email Spoof**: User with `email: 'aisraj193@gmail.com'`, `email_verified: false` tries to create product -> Denied (`email_verified == true` required).
3. **Order Identity Spoofing**: User A creates `/orders/ord_1` with `userId: 'user_B'` -> Denied (`userId == request.auth.uid`).
4. **Order Price/Status Tampering**: User A creates `/orders/ord_1` with `status: 'Delivered'` or `totalAmount: 0` -> Denied (`status == 'Pending'` and `totalAmount > 0`).
5. **Order Query Scraping**: Signed-in User B attempts `list` on `/orders` without `where('userId', '==', uid)` -> Denied (`resource.data.userId == request.auth.uid`).
6. **Customer Updating Tracking/Payment**: Order owner tries to update `paymentStatus: 'Paid'` or `totalAmount: 1` -> Denied (`affectedKeys().hasOnly(['status', 'updatedAt'])` and `status == 'Cancelled'`).
7. **Terminal State Bypass**: Order owner tries to cancel an order whose existing `status == 'Delivered'` -> Denied.
8. **ID Poisoning**: Attacker writes `/products/` + 500-char ID or invalid characters `../bad` -> Denied (`isValidId()`).
9. **Inquiry PII Snooping**: Signed-in customer calls `get` or `list` on `/inquiries` -> Denied (`isAdmin()` only).
10. **Self-Admin Escalation**: Customer writes `/admins/{uid}` with `{ uid, role: 'admin' }` -> Denied (`isAdmin()` required).
11. **Profile Cross-Read**: User A reads `/users/user_B/private/info` -> Denied (`userId == request.auth.uid`).
12. **Client Timestamp Forgery**: User creates order with `createdAt` set to yesterday's timestamp instead of `serverTimestamp()` -> Denied (`createdAt == request.time`).
