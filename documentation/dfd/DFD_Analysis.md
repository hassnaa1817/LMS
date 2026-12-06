# Library Management System — Level 2 DFD Analysis

## Scope and evidence

This DFD describes the implementation in this repository: the React member/staff interface, Express API, Supabase Auth integration, PostgreSQL connection, and supabase/migrations/001_initial_lms_schema.sql. The referenced DFD_Library_Management_System.drawio was used as a Level 1 reference for the Member and Admin actors, but implementation evidence takes precedence. The project contains no Tumbuh.in land assessment, environmental data retrieval, or plant recommendation features.

The diagram decomposes the implemented services into **15 subprocesses across five Level 1 process groups**. The original reference diagram's flows are not fully aligned with the current API (for example, it mentions role management and a generated borrowing report as direct flows). The current schema/API instead supports Admin/Librarian authorization, member profile edits, circulation, CSV reports, and derived UI notifications. No report is persisted by the server.

## External entities

- **Member** — registers/logs in, browses catalog, requests borrowing/return, and views profile, history, and fines.
- **Staff (Admin/Librarian)** — maintains catalog/categories and member profiles, processes circulation, and views reports and operational summaries. Staff privileges are enforced by role checks.
- **Supabase Auth** — external identity service for sign-up, password authentication, refresh, and token/user verification. It is not a library database table in the application schema.

## Data stores

- **D1 Supabase Auth Users** — identities held by Supabase Auth; external to the app's public schema.
- **D2 Profiles** — Auth-linked library profile, contact fields, and role.
- **D3 Books** — bibliographic/title metadata, category reference, and cover URL.
- **D4 Book Copies** — physical inventory, barcode, condition, and availability.
- **D5 Categories** — catalog categories and descriptions.
- **D6 Borrowings** — member, borrowed/due/return dates, notes, and status.
- **D7 Borrowing Items** — association between a borrowing and each physical copy.
- **D8 Fines** — assessed amount, reason, status, and member/borrowing references. The return API inserts a fine only when late and FINE_PER_DAY is greater than zero; the example default is zero.

## Process decomposition and flows

### 1.0 Identity and Profile Management

- **1.1 Register Member Account** — receives full name, email, and password; sends a sign-up request to Supabase Auth; creates a member profile in D2 when Auth returns a user; returns registration status to the member.
- **1.2 Authenticate / Refresh Session** — sends credentials or a refresh token to Supabase Auth, then looks up the linked profile in D2; returns access/refresh tokens and profile data to the client. Later authenticated requests are verified against Auth and the profile role.
- **1.3 Read or Update Profile** — reads the current profile through authenticated requests and writes editable name/phone fields to D2. Staff can retrieve member records; the API does not provision member Auth logins or change passwords.

### 2.0 Catalog and Inventory Management

- **2.1 Browse Catalog and Details** — accepts catalog/detail requests; reads D3, D4, and D5 to return book metadata, category, total stock, and available copies to Member or Staff.
- **2.2 Maintain Books and Copies** — Staff create, update, or delete D3 book metadata and adjust D4 inventory. Book creation and copy-count updates use database transactions; unavailable/history-bearing copies cannot be removed in ways that break active/history constraints.
- **2.3 Maintain Categories** — Staff create, update, or delete D5 category rows; the API returns the resulting category record/status.

### 3.0 Borrowing and Return Processing

- **3.1 Validate and Create Borrowing** — receives selected copy IDs; checks member role/profile in D2, locks and validates availability in D4, enforces the member two-active-borrowing cap, writes D6 and D7, marks D4 copies borrowed, and returns the created borrowing.
- **3.2 Retrieve Borrowing Records** — reads D6 and D7 with member/book/copy details; members are limited to their own records, while staff can inspect records across members; returns history or an individual record.
- **3.3 Process Return and Assess Fine** — verifies an active borrowing in D6, uses D7 to identify copies, updates D6 to returned, marks D4 copies available, and conditionally inserts D8 fine data. Returns a receipt with status, return time, days late, and computed amount.

### 4.0 Member Records and Fines

- **4.1 Retrieve Member Records** — Member reads their own D2 profile; Staff can query the member directory or an individual member. Staff edits update supported profile fields in D2.
- **4.2 Retrieve Borrowing History** — reads D6 and D7 and returns the member's own borrowing/copy history or staff-wide borrowing records.
- **4.3 Retrieve Fine Records** — reads D8 and returns the current member's fines or staff-visible fine records. No fine payment/waiver endpoint is implemented.

### 5.0 Reports and Operational Summaries

- **5.1 Load Operational Data** — Staff interface loads D2–D6 and D8 through the API (the report UI uses member, book/copy, borrowing, and fine data, and category grouping).
- **5.2 Filter and Generate Reports** — filters inventory, borrowing, returns, overdue, and member activity data in the client by date/category and creates a downloadable CSV. It does not create a server-side report record.
- **5.3 Derive Dashboard and Updates** — computes display metrics, low-availability alerts, overdue/borrow/return updates, and latest-registration summaries from loaded records in the UI. These are derived client-side; there is no persisted notification table, notification API, or delivery service.

## Balancing and implementation limits

The group-level inputs/outputs preserve the current Level 1 actors and data categories: Member and Staff requests enter identity/profile, catalog, circulation, member/fine, or report processing and responses return to those actors. Supabase Auth is shown only for authentication flows. Data stores correspond to the schema tables plus the external Auth identity store. The source migration also enables row-level security and the API applies bearer-token and staff-role checks.

The UI includes a study-room screen backed only by hard-coded/in-memory sample data. It is excluded from this data-persistence DFD because there is no API or database store. Notification content is similarly derived from persisted library records rather than stored or delivered. Admin notifications are included only as the implemented derived summary. Fine amounts remain conditional on environment configuration.

## Output files

- Editable Draw.io: documentation/dfd/DFD_Level_2.drawio
- PNG preview: documentation/dfd/DFD_Level_2.png
- PDF: documentation/dfd/DFD_Level_2.pdf
- This analysis: documentation/dfd/DFD_Analysis.md
