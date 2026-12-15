# Last Orders Bar Company website

Static site (plain HTML and CSS, no build step) for lastordersbarcompany.com.

- `index.html`: home page (services, packages, cocktail teaser, enquiry form)
- `menu.html`: full cocktail menu
- `about.html`: about us
- `styles.css`: shared styles
- `images/`: photos and logo

## Hosting

Cloudflare Pages, connected to this repo. Build command: none. Output directory: `/`.
Every push to `main` redeploys the site.

## Enquiry form

Sends to steven.lock@lastordersbarcompany.com through FormSubmit (formsubmit.co).
The first submission after launch sends an activation email that must be clicked once.

## Availability calendar

The enquiry form shows a calendar (`calendar.js`). Dates and times that are already taken
come from `availability.json`. Every entry shows to visitors simply as "Booked", so never add
a reason or a note to an entry.

```json
{ "date": "2027-01-30" }                                       // booked all day
{ "date": "2026-12-15", "until": "20:00" }                     // booked until 8pm
{ "date": "2027-03-06", "from": "18:00", "until": "23:59" }   // booked from 6pm
```

Start times offered run from 10am to 10pm every 30 minutes. A day where every start time
is taken shows as Booked; a day with some taken shows as Partly booked. Past dates are
greyed out automatically, so old entries can stay or be removed.
