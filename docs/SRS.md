# Software Requirements Specification

KUSHWAHA GROUP business management platform.
Status: Phase 0–2 implemented (see `PROJECT_STATUS.md`). This document states the
requirement, not the implementation state.

## 1. Business context

| Item | Value |
|---|---|
| Brand | KUSHWAHA GROUP |
| Tagline | Building Rural Progress |
| Descriptor | AGRICULTURE • MACHINERY • ENGINEERING |
| Location | Dinara, Rohtas, Bihar, India |
| Ownership | One family owner. No partnership, no assumed co-owners. |
| Registered legal name | Not stated. Must not be invented. |

Existing assets (do not add to this list without the owner's confirmation):
tractor, a larger tractor, JCB, loader attachment, rotavator, cultivator, straw reaper
(bhusa making), a Scorpio, a welding machine, and a roadside welding workshop.

Agricultural activity: more than 20 acres of **rented** land, wheat and paddy, with
storage and later sale of harvested grain.

**Unknown and must stay configurable:** horsepower, brands and models, rental rates,
customers, employee names, contact numbers, revenue, profit, exact acreage, legal
registration numbers.

## 2. Divisions

| Code | Name | Scope |
|---|---|---|
| AGRO | KUSHWAHA AGRO | Leased land, wheat and paddy cycles, farm expenses, harvest, agricultural profitability |
| MACHINERY | KUSHWAHA MACHINERY | Tractor, big tractor, JCB, loader, rotavator, cultivator, straw reaper rental; utilisation and maintenance |
| ENGINEERING | KUSHWAHA ENGINEERING | Workshop welding and fabrication, trolley and equipment repair, gates, grills, frames, job cards |
| TRADE | KUSHWAHA AGRO TRADE | Wheat and paddy trading, grain inventory, bhusa and fodder, storage and sales |
| INFRA | KUSHWAHA INFRA | JCB excavation, soil loading, land levelling, pond digging, foundation digging, drainage support |

Divisions are data, not code: the owner can add a new division without a release.

Welding is performed **at the workshop**. On-site welding may only be advertised after
an administrator explicitly enables it.

## 3. Actors

| Actor | Needs |
|---|---|
| Public visitor | Understand the business, see real machinery and rates, submit an enquiry without registering |
| Owner | Full control: content, bookings, machinery, finance, users, audit |
| Manager | Run bookings, machinery and content; read users |
| Accountant | Finance records and reports |
| Operator | Read bookings and machinery for field work |
| AI assistant | Answer authorised business questions, never invent figures |

## 4. Functional requirements

### FR-1 Public website
Localised (English, Hindi, Bhojpuri) corporate site: hero, divisions, machinery,
services, agriculture, engineering, trade, infrastructure, gallery, service area,
contact, footer. Only published content is visible. No availability promise before the
owner confirms.

### FR-2 CMS
Pages, sections, hero slides, media library, services, machinery, products, gallery,
testimonials (only when real ones exist), service areas, navigation, footer, contact,
social links, announcements, SEO, translations. Publishing workflow: draft, in review,
published, scheduled, archived, with revisions, rollback and audit trail.

### FR-3 Bookings and enquiries
Public submission with no account: name, phone, village, division, machine or service,
preferred date, land area or quantity, location, instructions. Statuses PENDING,
CONFIRMED, ASSIGNED, IN_PROGRESS, COMPLETED, REJECTED, CANCELLED. Reference number,
status history, admin notes, assignment. Duplicate suppression and phone validation.

### FR-4 ERP
Customers, machinery, maintenance, workshop job cards, farming (landowners, leases,
plots, crop cycles, operations, expenses, harvest), warehouse (lots, movements,
adjustments), products and sales, employees, finance (accounts, transactions,
expenses, invoices, payments, adjustments) with division-wise reporting and
elimination of internal transfers.

### FR-5 AI assistant
Multilingual (including Hinglish) text and voice; Ask AI workspace; business knowledge
grounded in real records; backend tools with confirmation rules; audit of tool use.

### FR-6 Administration
Dashboard with live figures, sidebar modules, search, filters, pagination, drawers,
confirmations, empty states, skeletons, toasts, responsive layout, accessible forms.

## 5. Non-functional requirements

| ID | Requirement |
|---|---|
| NFR-1 | PostgreSQL is the source of truth; Flyway owns the schema; Hibernate never mutates it |
| NFR-2 | No invented business data in code, fixtures or documentation |
| NFR-3 | Money is `BigDecimal` in Java and integer paise in Rust; never `double` |
| NFR-4 | Every admin mutation is audited |
| NFR-5 | Public endpoints expose published data only |
| NFR-6 | The site renders without JavaScript for content pages; forms degrade gracefully |
| NFR-7 | Mobile-first layouts; accessible labels, focus states and error announcements |
| NFR-8 | Passwords hashed with BCrypt 12 (Argon2id documented as the upgrade) |
| NFR-9 | Refresh tokens rotate on every use and are stored hashed |
| NFR-10 | The API starts without object storage or an AI provider and disables those features loudly |

## 6. Out of scope for the first release

Payments collection, GST invoicing, mobile apps, third-party marketplace integration,
multi-tenant support, and public customer accounts.
