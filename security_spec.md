# Security Specification — RehberNot

## 1. Data Invariants
1. Every document across `students`, `meetings`, `appointments`, `studyTasks`, and `annualPlanItems` belongs strictly to one authenticated, email-verified counselor (`ownerId == request.auth.uid`).
2. `ownerId` and `createdAt` are immutable after creation.
3. A `meeting`, `appointment`, or `studyTask` cannot be created referencing a nonexistent `studentId` or a student owned by another user (`existsAfter` + `getAfter` ownership check).
4. All document IDs match `^[a-zA-Z0-9_\-]+$` and are at most 128 characters long.
5. `createdAt` and `updatedAt` must equal `request.time`.
6. No client may read or list documents belonging to another user.
7. Every string field is strictly bounded with `.size()`; `secondaryTopics` array is strictly bounded (`<= 4`) with element type check when non-empty.
8. All writes strictly reject shadow/ghost keys via `keys().hasOnly(...)` on create and `diff(existing()).affectedKeys().hasOnly(...)` on update.

## 2. The "Dirty Dozen" Attack Payloads (All Expected: `PERMISSION_DENIED`)
1. Unauthenticated read of `/students/elif-kaya`.
2. Unverified email user creating a student with `email_verified: false`.
3. Identity spoofing: counselor A creating a student with `ownerId: "counselor-B"`.
4. Shadow field injection: creating a student with extra key `isAdmin: true`.
5. ID poisoning: creating `/students/${"a".repeat(200)}`.
6. Orphaned meeting: creating a meeting with `studentId: "nonexistent-id"`.
7. Cross-tenant link: counselor A creating a meeting pointing to counselor B's `studentId`.
8. Value poisoning on update: updating `studyTasks/task-1` with `{ status: 12345 }`.
9. Immutable field hijack: updating `students/elif-kaya` to change `ownerId` or `createdAt`.
10. Client-forged timestamp: creating a student with `createdAt: new Date("2020-01-01")`.
11. Array flooding: creating a student with `secondaryTopics: ["a","b","c","d","e"]` (size 5 > 4).
12. Blanket query scraping: listing `/students` without `where("ownerId", "==", uid)`.
