# StepUp Firestore Security Specification

## 1. Data Invariants
1. **Owner Isolation for Private Workspaces (`users/{userId}`)**: Only the authenticated, email-verified user whose UID equals `userId` may read or mutate their workspace, `familyMembers`, or `applications`.
2. **Master Gate on Subcollections**: Every write/read in `users/{userId}/familyMembers/{memberId}` and `users/{userId}/applications/{applicationId}` verifies parent workspace ownership via `get(/databases/$(database)/documents/users/$(userId)).data.ownerId == request.auth.uid`.
3. **Immutable Ownership & Timestamps**: `ownerId` and `createdAt` can never change after creation; `createdAt == request.time` on create and `updatedAt == request.time` on update.
4. **Public Visibility & Non-Blanket Queries**: `jobs` and `socialPosts` enforce `isSignedIn()` and explicit `resource.data.visibility == 'public'` checks on `list` queries.
5. **Atomic Likes Sync**: Creating or deleting `socialPosts/{postId}/likes/{likeUserId}` must happen atomically in the same batch that increments/decrements `likesCount` on `socialPosts/{postId}` (enforced via `existsAfter` and `getAfter`).
6. **Strict Payload Boundaries**: Every string, array, and numeric field is bounded in `isValid*` helpers, and `keys().hasOnly(...)` / `affectedKeys().hasOnly(...)` block shadow fields.

## 2. "Dirty Dozen" Adversarial Payloads (All Must Return PERMISSION_DENIED)
1. **Unauthenticated Job Write**: Creating `/jobs/job-1` with `request.auth == null`.
2. **Identity Spoofing on Social Post**: User `alice` creating `/socialPosts/post-1` with `ownerId: "bob"`.
3. **Unverified Email Bypass**: User with `request.auth.token.email_verified == false` attempting to create `/jobs/job-2`.
4. **Shadow Field Injection on Profile**: Updating `/users/alice` with `affectedKeys` including `isVerifiedAdmin: true`.
5. **ID Poisoning**: Creating `/jobs/` with document ID containing `$` or exceeding 128 chars.
6. **Denial-of-Wallet Oversized String**: Creating `/socialPosts/post-2` with `caption` > 600 chars or `attachmentDataUrl` > 650,000 chars.
7. **Array Flooding**: Updating `/users/alice` with `savedJobIds` array containing 51 entries (> 50 limit).
8. **Cross-User Application Read (PII Leak)**: User `bob` reading `/users/alice/applications/app-1` containing applicant contact phone/email.
9. **Client Timestamp Forgery**: Creating `/jobs/job-3` with a backdated `createdAt` timestamp instead of `request.time`.
10. **Immortal Field Mutation**: Owner updating `/socialPosts/post-1` and changing `ownerId` or `createdAt`.
11. **Standalone Like Count Inflation**: Updating `likesCount` on `/socialPosts/post-1` from `0` to `999` without atomic `likes/{uid}` batch write.
12. **Orphaned Family Member**: Creating `/users/alice/familyMembers/fam-1` when parent `/users/alice` does not exist or belongs to another UID.
