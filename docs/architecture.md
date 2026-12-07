# HarvestBridge Architecture

## System shape

HarvestBridge is one unified, layered modular monolith:

- One responsive React and TypeScript web portal. The driver's tracking
  interface is a responsive part of this portal, not a separate mobile app.
- One Node.js, Express, and TypeScript REST API.
- One authoritative PostgreSQL database accessed through Prisma.
- JWT access and refresh token authentication.

The frontend and backend are separate deployable workspaces in this repository.
Backend modules share one API process and database, and communicate through
service-level interfaces. Modules should not call another module's repository
directly.

## Layers and code organization

The API request path is:

1. Express route
2. Authentication, authorization, and request-validation middleware
3. Controller (HTTP translation only)
4. Service (use case and business-rule orchestration)
5. Repository (Prisma persistence)
6. PostgreSQL

DTOs define validated inputs and response shapes. Shared infrastructure owns
configuration, logging, errors, database connectivity, and cross-cutting
middleware. The frontend is organized by feature and uses reusable components.
Frontend visibility is not an authorization boundary; the API must enforce
roles, ownership, and assignments.

Planned backend modules are identity/access, organizations/coordination,
crops/inventory, marketplace/requests, quotations, freight, storage, orders
and reservations, shipments/tracking, delivery, payments/receipts, disputes,
and reporting. The codebase and roadmap are unified; no modules or phases are
assigned to individual group members.

## Project responsibility

Israt handles HarvestBridge as one unified project, including every frontend
and backend module, database design, integration, testing, and documentation.
Implementation is organized by architecture and delivery phase, never by
individual group-member ownership.

## Critical domain invariants

- Buyer purchase requests do not reserve crop inventory.
- Only the coordinator assigned to the plan may confirm its accepted quotation.
- Confirmation is a single PostgreSQL transaction. Lock the shipment plan,
  accepted quotation versions, crop lots in stable ID order, trip, and storage
  bay-day rows in stable ID order. Recheck net produce, gross truck weight,
  crate positions, and each requested storage day before committing any
  reservations. Failure rolls back every reservation.
- Confirmation retries use a unique submission key per cooperative. A
  successful retry returns the same committed order IDs; key reuse with a
  different request is rejected.
- Cancellation uses the same plan lock. Unused reservations are released once.
  If dispatch wins, the coordinator records the resolution; collected stock
  and occupied storage remain in custody until physical release is confirmed.
- Storage capacity is modeled per bay and day, including crate positions and
  gross kilograms. Crop eligibility and intake checklists both reference the
  same facility-profile ID and version.
- The three farmer-selected terms are cash on delivery, produce advance, and
  freight-only advance. For either advance term, the relevant order-line
  payment must be recorded before that line is released for collection.
- GPS fixes include latitude, longitude, accuracy, capture time, and
  server-received time. Only the assigned coordinator can see the latest
  vehicle position; buyers see only their own shipment milestones. A fix is
  stale after 60 seconds; no fix is shown as “Location Unavailable.” Older
  fixes cannot overwrite newer ones. Tracking closes on completion,
  cancellation, or driver stop-sharing.
- Delivery independently records dispatched, delivered, accepted, rejected,
  and shortage quantities.
- Payment references are unique. Accepted quotation versions and historical
  financial records are preserved.
- HTML and CSV receipts use one committed receipt data set and shared
  financial calculations. The Factory Method selects the format exporter.

## Required patterns and principles

These are system design choices, not group-member assignments.

- Builder is used where validated domain construction has meaningful required
  and optional inputs, such as crop posts and buyer requests.
- Abstract Factory composes compatible freight-pooling, trip-reservation,
  and storage-booking components for a logistics plan.
- Factory Method selects HTML or CSV receipt generation.
- SOLID principles are applied throughout module services and boundaries;
  extension points should avoid changing stable orchestration for new policies
  or receipt formats.

## Foundation and implementation sequence

1. Confirm domain semantics and Appendix A acceptance fixtures.
2. Establish monorepo workspaces, configuration, shared middleware, logging,
   validation, Prisma, and the test harness.
3. Implement identity, roles, cooperative assignments, and authorization.
4. Implement crop posts/lots, farmer payment terms, buyer requests, and
   immutable quotation versions.
5. Implement freight pooling, vehicle/trip capacity, facility profiles,
   versioned eligibility/intake checks, and bay-day storage capacity.
6. Implement coordinator confirmation, atomic/idempotent reservations, and
   cancellation/dispatch races.
7. Implement shipment milestones, GPS restrictions, and delivery quantities.
8. Implement payment gates, disputes, and snapshot-based HTML/CSV receipts.
9. Implement reports, operational documentation, hardening, and end-to-end
   and load acceptance tests.

## Appendix A acceptance scenario

- Farmer inventory is 900 kg: 400 kg tomatoes on cash-on-delivery terms,
  300 kg on a 30% produce advance, and 200 kg on freight-only advance.
- Buyer demand is 800 kg: Buyer A requests 500 kg and Buyer B requests 300 kg.
- 100 kg remains unallocated. Net produce loaded is 800 kg; packaging weighs
  80 kg; gross truck load is 880 kg.
- The shared truck fare is BDT 4,000, with 1,000 kg gross and 50-crate
  capacity. Freight allocation is BDT 2,500 to Buyer A and BDT 1,500 to
  Buyer B.
- Buyer B alone uses storage: 15 crate positions, 330 gross kg, and BDT 300.
- Expected outstanding balances are BDT 43,250 for Buyer A and BDT 28,800 for
  Buyer B.

## Measurable quality targets

- Search: 20 searches/second at p95 no more than 500 ms.
- Reservation reliability: 10 of 50 competing plans reserve a 1,000 kg lot.
- Storage availability: at least 119 of 120 storage probes succeed.
- Receipt scalability: at least 20 exports/second on one instance and 35 on
  two instances.
- Maintainability: adding CSV can require editing at most one existing startup
  file.

Load-test datasets, probe semantics, and runtime environment must be recorded
with measurements so results are repeatable.
