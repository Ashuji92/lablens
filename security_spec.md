# Lablens Firestore Security Specification

## 1. Data Invariants
1. A `PartnerProfile` document at `/partners/{partnerId}` can only be read or created by the authenticated, email-verified user whose `request.auth.uid == partnerId`.
2. `PartnerProfile.uid` is immutable and must match `partnerId` and `request.auth.uid`.
3. `PartnerProfile.role` must strictly be `'doctor'` or `'clinic'` and cannot be escalated to `'admin'` or arbitrary values.
4. `SavedEstimate` documents under `/partners/{partnerId}/estimates/{estimateId}` require the parent `PartnerProfile` to exist (`exists(...)`), `ownerId == request.auth.uid == partnerId`, and valid numeric/string bounds.
5. `createdAt` is immutable and must equal `request.time` on creation. `updatedAt` must equal `request.time` on creation and updates.
6. No unauthenticated reads or blanket `list` queries are permitted on PII-bearing partner collections.

## 2. The "Dirty Dozen" Payloads (Expected: PERMISSION_DENIED)
1. Unauthenticated read on `/partners/user123`.
2. Authenticated user `alice` reading `/partners/bob` (cross-tenant PII access).
3. Unverified email user (`email_verified: false`) creating `/partners/alice`.
4. User `alice` creating `/partners/alice` with `uid: "bob"` (identity spoofing).
5. User `alice` creating `/partners/alice` with `role: "admin"` (privilege escalation).
6. User `alice` creating `/partners/alice` with extra ghost field `isAdmin: true` (shadow field injection).
7. User `alice` creating `/partners/alice` with `fullName` > 100 chars (resource poisoning).
8. User `alice` updating `/partners/alice` to change `createdAt` or `uid` (immortal field mutation).
9. User `alice` creating `/partners/alice` with fake past `createdAt` instead of `request.time` (temporal spoofing).
10. User `alice` creating `/partners/bob/estimates/est1` (cross-tenant subcollection write).
11. User `alice` creating `/partners/alice/estimates/est1` with `summaryText` > 2000 chars or negative `totalMrp`.
12. User `alice` running a collection-wide `list` query on `/partners` without `partnerId == request.auth.uid`.
