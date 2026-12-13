# Security Specification — The Bistro Table

## 1. Data Invariants
1. **Menu Items (`/menuItems/{dishId}`)**: Publicly readable catalog (`get`, `list`), strictly writable only by verified administrators (`isAdmin()`). Document IDs must match `^[a-zA-Z0-9_-]+$` (`<= 128` chars), prices are positive numbers in INR (`1..100000`), and discounts are bounded (`0..85`).
2. **Restaurant Settings (`/settings/storeOffer`, `/settings/restaurantInfo`)**: Publicly readable (`get`), writable only by verified administrators (`isAdmin()`), with strict schema allowlists and bounded string lengths.
3. **Guest Reviews (`/reviews/{reviewId}`)**: Publicly readable (`get`, `list`), creatable only by verified signed-in users (`request.auth.token.email_verified == true`) where `authorUid == request.auth.uid` and `createdAt == request.time`. Reviews cannot be hijacked by another user (`authorUid` and `createdAt` are immutable).
4. **Table Reservations (`/reservations/{reservationId}`)**: Contain guest booking metadata and are strictly private (`get`, `list` only when `resource.data.userId == request.auth.uid` or `isAdmin()`). Reservations must start with `status == 'confirmed'`, `createdAt == request.time`, and `userId == request.auth.uid`. Guests can only transition their own active reservation to `'cancelled'` (terminal state lock prevents non-admins from reverting `'cancelled'`).
5. **Admins (`/admins/{adminUid}`)**: Never self-assignable via client writes; only manageable by existing verified admins.

## 2. Dirty Dozen Adversarial Payloads (All Must Return PERMISSION_DENIED)
1. **Unauthenticated Menu Write**: Anonymous user creates `/menuItems/hacked-dish` -> DENIED (`!isAdmin()`).
2. **Shadow Field Injection on Reservation**: Signed-in user creates `/reservations/r1` with extra field `isVipApproved: true` -> DENIED (`keys().hasOnly(...)`).
3. **Email Spoofing (`email_verified: false`)**: Attacker with `email: 'yuva93873@gmail.com'` and `email_verified: false` writes `/settings/storeOffer` -> DENIED (`request.auth.token.email_verified == true`).
4. **Cross-Tenant Reservation Read**: Signed-in user B calls `get(/reservations/userA_res)` -> DENIED (`existing().userId != request.auth.uid`).
5. **Blanket Reservation List Scrape**: Signed-in user queries `/reservations` without `where('userId', '==', uid)` -> DENIED (`resource.data.userId == request.auth.uid` fails on list).
6. **Identity Spoofing on Review**: User A creates `/reviews/rev1` with `authorUid: 'userB'` -> DENIED (`incoming().authorUid == request.auth.uid`).
7. **Timestamp Forgery on Reservation**: User A creates `/reservations/r2` with backdated `createdAt` != `request.time` -> DENIED (`incoming().createdAt == request.time`).
8. **Terminal State Bypass on Reservation**: User A updates a `'cancelled'` reservation back to `'confirmed'` -> DENIED (`existing().status != 'cancelled'`).
9. **ID Poisoning**: User A writes `/reviews/` with a 200-char or `/` containing ID -> DENIED (`isValidId()`).
10. **Value Poisoning (Denial of Wallet)**: User A creates `/reviews/rev2` with 20KB `comment` string -> DENIED (`comment.size() <= 800`).
11. **Privilege Escalation**: Signed-in user creates `/admins/{ownUid}` -> DENIED (`!isAdmin()`).
12. **Immutable Field Mutation**: User A updates `/reviews/rev1` trying to change `authorUid` or `createdAt` -> DENIED (`affectedKeys().hasOnly(...)` & immutability check).
