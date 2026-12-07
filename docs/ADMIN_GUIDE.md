# Admin guide

## Signing in

1. Open `/login` on the admin app.
2. Enter the email and password the owner created. There is no sign-up: accounts are made
   by the owner only.

The session lasts as long as the refresh cookie (30 days by default). Closing the browser
does not sign you out; "Sign out" does.

## Dashboard

Four numbers, all read live from the database: pending bookings, total bookings, machines
available, published pages. Below them, the five most recent bookings.

If a number is zero, it is zero — the platform does not invent sample figures. An empty
dashboard means nobody has submitted an enquiry yet.

## Bookings

The list shows reference, customer, division and machine, preferred date and status.
Filter by status at the top right.

**Change a status** with the dropdown in the last column. Only legal moves are accepted:

- Pending → Confirmed, Rejected, Cancelled
- Confirmed → Assigned, In Progress, Cancelled
- Assigned → In Progress, Cancelled
- In Progress → Completed, Cancelled
- Completed, Rejected, Cancelled are final

Every change is recorded with who did it and when, and appears in the audit log.

### Working an enquiry properly

1. Read the enquiry. Call the customer before promising anything.
2. Agree the rate, the machine and the date.
3. Move it to Confirmed. Only then is the machine committed.
4. Assign and start it when work begins; complete it when the work is finished.
5. Reject with a note when you cannot take the job, so the record explains itself later.

## Machinery

Read-only today: name, division, brand and model, horsepower, rate and availability. Rates
appear exactly as entered. An empty field means the owner has not filled it in yet.

## Users and permissions

Lists accounts with their roles. Permissions are enforced by the API: if a button is
missing, your role does not include that permission.

| Role | Can do |
|---|---|
| Owner | Everything |
| Manager | Bookings, machinery, content, read users |
| Accountant | Finance and reports |
| Operator | Read bookings and machinery |

## Audit log

An append-only record: when, who, what action, which record. Nothing can be edited or
deleted from here — that is the point.

## Problems

- **"Your session expired"** — sign in again. Nothing was lost.
- **"You do not have permission"** — ask the owner to review your role.
- **Empty list where you expect rows** — check the status filter, then check whether the
  record was actually saved.
