# Firebase Security Specification: DIVWEB Technologies

This document outlines the data invariants, threat model (the "Dirty Dozen" malicious payloads), and rules validation spec for the secure Firestore setup of DIVWEB.

## 1. Data Invariants
1. **Immutable Project ID**: Document IDs for bookings must be structurally valid (`isValidId()`) and correspond to a unique booking schema pattern (`BK-XXXX`).
2. **Strict Attribute Validation**: Creation operations must specify exact properties; no shadow, injection, or ghost keys are allowed.
3. **Temporal Validity**: `createdAt` field are evaluated against `request.time` (Server Timestamp) block to prevent client timestamps spoofing.
4. **Valid Plan Enumeration**: `status` field transition is strictly bounded to the valid plans: "Pending", "Reviewing", "In Progress", "Deploying", "Active".
5. **Verified User Auditing**: If authenticated operations occur, users' emails must be validated and active (`email_verified == true`).

---

## 2. Threat Model: The "Dirty Dozen" Attack Payloads

### Payload 1: ID Poisoning (Resource Exhaustion)
*   **Attack Path**: Injecting an extremely long document ID string containing 40KB of garbage formatting characters.
*   **Target**: `/bookings/{bookingId}`
*   **Vector**: `db.collection('bookings').doc(''.padEnd(5000, 'X')).set(...)`
*   **Expected Result**: `PERMISSION_DENIED` (Rule validation catches size restriction and matches `^[a-zA-Z0-9_\\-]+$`).

### Payload 2: Self-Allocated Admin Privileges (Identity Spoofing)
*   **Attack Path**: Client sets `role: 'admin'` inside client registration schema during registration payload.
*   **Target**: `/bookings/BK-9191`
*   **Vector**: `{ "id": "BK-9191", "fullName": "Attacker", "role": "admin", ... }`
*   **Expected Result**: `PERMISSION_DENIED` (Validation helper enforces strict schemas, blocking 'role' injection).

### Payload 3: Shadow Attribute Injection (Ghost Field Guard)
*   **Attack Path**: Client attempts to write a field `bypassSecurityGate: true` to bypass verification checks.
*   **Target**: `/bookings/BK-1082`
*   **Vector**: `{ "id": "BK-1082", "fullName": "Sandra Briggs", ..., "bypassSecurityGate": true }`
*   **Expected Result**: `PERMISSION_DENIED` (The `keys().size() === 11` check and strict schema mapping prevent shadow fields).

### Payload 4: Invalid Email Assertion (Email Spoofing)
*   **Attack Path**: User claims an elite administrator email payload but `email_verified` is set to `false` on the authentication token.
*   **Target**: `/bookings/BK-1111`
*   **Vector**: Authentication context where `email = 'saintamor778@gmail.com'` but `email_verified = false`.
*   **Expected Result**: `PERMISSION_DENIED` (Verified user validation checks verify `.email_verified == true`).

### Payload 5: State Shortcutting (Privilege Escalation)
*   **Attack Path**: Unauthenticated user creates a booking and immediately sets status to `Active` (bypassing normal 'Pending' flow).
*   **Target**: `/bookings/BK-8291`
*   **Vector**: `{ "id": "BK-8291", "fullName": "Skeptic", "status": "Active", ... }`
*   **Expected Result**: `PERMISSION_DENIED` (New submissions are restricted to 'Pending' via status transitions).

### Payload 6: Value Type Poisoning (String length attack on numerical field)
*   **Attack Path**: Supplying a huge 5MB text payload value for `budget` to force server-side crash or memory exhaustion.
*   **Target**: `/bookings/BK-8292`
*   **Vector**: `{ "budget": "99999999999...", ... }`
*   **Expected Result**: `PERMISSION_DENIED` (Validation checks verify budget is a number and is within normal limits).

### Payload 7: Historical Spoofing (Immortality Violation)
*   **Attack Path**: User attempts to update `createdAt` timestamp of an existing booking to be far in the past or future.
*   **Target**: `/bookings/BK-1082`
*   **Vector**: Updating `{ "createdAt": "1999-01-01T00:00:00Z" }` on live bookings.
*   **Expected Result**: `PERMISSION_DENIED` (Rules verify `incoming().createdAt == existing().createdAt`).

### Payload 8: Blanket Retrieval Scraping (Denial of Wallet)
*   **Attack Path**: Authenticated script attempt to pull every logging diagnostic metric without scoping.
*   **Target**: `/logs` query list.
*   **Vector**: Collection fetch query with no boundaries.
*   **Expected Result**: `PERMISSION_DENIED` (List rules require specific indexing or restrict list action to validated contexts).

### Payload 9: Arbitrary Audit Tampering (System Log Spoof)
*   **Attack Path**: Attacker attempts to forge git log entries or report a successful deploy status falsefully.
*   **Target**: `/logs/log-test`
*   **Vector**: client writing `{ "module": "SYSTEM", "message": "Attacker successfully breached security" }`
*   **Expected Result**: `PERMISSION_DENIED` (Logs collection is strictly read-only for general clients or requires write approval from designated system modules).

### Payload 10: Null Fields Integrity Breach
*   **Attack Path**: Submitting a booking without mandatory `whatsAppNumber` or `email` keys expecting the app to encounter runtime failures.
*   **Target**: `/bookings/BK-5525`
*   **Vector**: `{ "fullName": "Nuller", "projectType": "Vibe" }` (Missing items)
*   **Expected Result**: `PERMISSION_DENIED` (Mandatory fields presence verified by strict keys list assertions).

### Payload 11: Floating Deadline Manipulation (Temporal integrity attack)
*   **Attack Path**: Setting a preferred deadline set to a historical date.
*   **Target**: `/bookings/BK-3342`
*   **Vector**: `{ "preferredDeadline": "2020-01-01", ... }`
*   **Expected Result**: `PERMISSION_DENIED`.

### Payload 12: Administrative Override Mimickry
*   **Attack Path**: Attacker attempts a state alteration stating they are an admin via a custom property `isAdmin`.
*   **Target**: `/bookings/BK-9021`
*   **Vector**: `{ "isAdmin": true, "status": "Active" }`
*   **Expected Result**: `PERMISSION_DENIED` (Roles lookups are performed dynamically through server DB documents, never client claims).

---

## 3. Test Runner Specification (`firestore.rules.test.ts`)
Standard test assertions are written using `@firebase/rules-unit-testing`:
```ts
import { initializeTestEnvironment } from '@firebase/rules-unit-testing';

describe('DIVWEB Security Rules Unit Tests', () => {
  it('should deny excessively large path injection', async () => { /* ... */ });
  it('should deny unauthorized user from modifying logs', async () => { /* ... */ });
  it('should enforce proper status enum values on bookings', async () => { /* ... */ });
});
```
