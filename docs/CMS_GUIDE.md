# CMS guide

Written for the owner, not for a developer. Some of it describes what exists; the table at
the end says which parts are ready today.

## The idea

The website is not a file you edit and upload. Every heading, image and machine is a record
in the database. Change the record, the site changes. No developer, no deployment.

## Pages and sections

A **page** is a URL (`/about`, `/services`). Each page is built from **sections** — a hero,
a division grid, a gallery, a contact block. Sections are ordered; you can disable one
without deleting it, and reorder them later.

Each page and section has **translations**: English, Hindi, Bhojpuri. A page without a
Hindi translation falls back to English rather than showing an empty page.

## Publishing states

| State | What the visitor sees |
|---|---|
| Draft | Nothing. Only you, in the admin. |
| In review | Nothing. Use it when someone else must check the copy. |
| Published | The live page. |
| Scheduled | Nothing until the date and time arrive, then it publishes itself. |
| Archived | Nothing. Kept for history. |

Every publish writes a revision. You can look at an old revision and restore it, and the
audit log records who changed what and when.

## Media

Images go to object storage, not into the database. For each image you can set a title, alt
text (read aloud by screen readers — write what the picture shows) and a category. The
system refuses to delete an image that a page or a machine still uses.

**Never upload a photo of a customer's documents or a number plate you have not been asked
to publish.**

## Machinery

Each machine record holds: name, division, brand, model, horsepower, description,
technical specifications, rate and rate unit, whether an operator and diesel are included,
availability, images, a featured flag, a display order and a booking-enabled switch.

If you do not know a value, leave it empty. An empty horsepower shows nothing on the site.
A guessed one is a lie to a customer.

## Languages

Write Hindi and Bhojpuri yourself, or have someone local write them. Automatic translation
of Bhojpuri reads wrong to a customer from Rohtas, and the site loses trust faster than it
gains reach.

## What works today

| Capability | State |
|---|---|
| Site settings (brand, tagline, location, contact) | Editable in the database; no admin screen yet |
| Machines shown on the website | Reads published machines from the database |
| Page/section/hero/media editing screens | **Not built** — Phase 3 |
| Translation editing screens | **Not built** |
| Revision history and rollback | Tables exist, no UI |
