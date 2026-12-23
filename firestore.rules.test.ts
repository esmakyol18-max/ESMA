/**
 * Payload-First Security TDD Spec Verification Plan for RehberNot Firestore Rules.
 * Run against the Firestore Emulator when testing locally with @firebase/rules-unit-testing.
 */

export const DIRTY_DOZEN_CASES = [
  { id: 1, name: 'Unauthenticated read of /students/elif-kaya', expected: 'PERMISSION_DENIED' },
  { id: 2, name: 'Unverified email user creating student', expected: 'PERMISSION_DENIED' },
  { id: 3, name: 'Identity spoofing via mismatched ownerId', expected: 'PERMISSION_DENIED' },
  { id: 4, name: 'Shadow field injection (isAdmin: true)', expected: 'PERMISSION_DENIED' },
  { id: 5, name: 'ID poisoning (>128 chars)', expected: 'PERMISSION_DENIED' },
  { id: 6, name: 'Orphaned meeting referencing missing studentId', expected: 'PERMISSION_DENIED' },
  { id: 7, name: 'Cross-tenant meeting linked to another user student', expected: 'PERMISSION_DENIED' },
  { id: 8, name: 'Value poisoning on studyTask.status update', expected: 'PERMISSION_DENIED' },
  { id: 9, name: 'Immutable ownerId / createdAt hijack on update', expected: 'PERMISSION_DENIED' },
  { id: 10, name: 'Client-forged createdAt timestamp', expected: 'PERMISSION_DENIED' },
  { id: 11, name: 'Array flooding on secondaryTopics (>4 entries)', expected: 'PERMISSION_DENIED' },
  { id: 12, name: 'Blanket list query without ownerId filter', expected: 'PERMISSION_DENIED' },
] as const;
