# Ticket Booking

Create an event, book a ticket, and receive a confirmation by email. I built this full-stack TypeScript project to explore how a booking API can respond while a separate worker handles email delivery and retries.

[Run locally](#run-locally) · [Try a booking](#try-a-booking) · [System diagrams](#system-diagrams) · [Architecture decisions](#architecture-decisions) · [What I learned](#what-i-learned)


## Demo Video


https://github.com/user-attachments/assets/a6cfb663-9d75-4d01-a22f-353d535bd0b2


> **Use test accounts and an inbox you control.** The worker sends real email, and any signed-in user can currently request attendee names and email addresses. See [Privacy and limitations](#privacy-and-limitations).

## What I implemented

- **Accounts** — Register and sign in with a JWT that carries the account role.
- **Attendee dashboard** — Browse events, confirm a booking, and see which events you've already booked.
- **My Bookings** — Revisit your booking history from the dashboard.
- **Admin dashboard** — Create and delete events, open event details, and review the attendee list.
- **Email confirmations** — Send the event title and booking ID through Nodemailer, with up to three delivery attempts through BullMQ.

The client uses React, React Router, Redux Toolkit, Tailwind CSS, and Vite. The Express API uses Zod for input validation and Mongoose for MongoDB access. Redis holds jobs shared by the API and email worker.

## System diagrams

Select a diagram to enlarge it or follow its caption for implementation notes.

<table>
  <tr>
    <td width="50%" valign="top">
      <a href="docs/media/role-based-control.svg"><img src="docs/media/role-based-control.svg" alt="How user and admin roles affect access" width="100%"></a>
      <br><a href="docs/role-based-control.md">01 · Role-based access</a>
    </td>
    <td width="50%" valign="top">
      <a href="docs/media/bullmq-comparison.svg"><img src="docs/media/bullmq-comparison.svg" alt="Sending email during a request compared with using a queue" width="100%"></a>
      <br><a href="docs/bullmq-case-study.md">02 · Moving email out of the booking request</a>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <a href="docs/media/bullmq-architecture.svg"><img src="docs/media/bullmq-architecture.svg" alt="How the API, Redis queue, and worker exchange jobs" width="100%"></a>
      <br><a href="docs/how-bullmq-works.md">03 · BullMQ architecture</a>
    </td>
    <td width="50%" valign="top">
      <a href="docs/media/bullmq-retries.svg"><img src="docs/media/bullmq-retries.svg" alt="Retry timing after a failed email job" width="100%"></a>
      <br><a href="docs/bullmq-worker.md">04 · Worker and retries</a>
    </td>
  </tr>
</table>

## Run locally

You'll need Node.js 24, npm, a MongoDB Atlas cluster, a running Redis instance, and SMTP credentials.

### 1. Clone and install

```bash
git clone https://github.com/yashksaini/ticket-booking.git
cd ticket-booking
npm ci --prefix server
npm ci --prefix client
```

### 2. Configure the API and worker

Create `server/.env`. Both processes read this file. Replace the placeholders and keep credentials out of Git.

```dotenv
PORT=8000
CLIENT_URL=http://localhost:5173
DB_USERNAME=your_database_user
DB_PASSWORD=your_encoded_password
DB_CLUSTER=cluster0.example.mongodb.net
DB_NAME=ticket_booking
JWT_SECRET=replace_with_a_random_secret
REDIS_URL=redis://127.0.0.1:6379
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_account@gmail.com
SMTP_PASS=your_app_password
EMAIL_FROM=your_account@gmail.com
```

- **MongoDB** — Give the database user read and write access and allow your development IP in Atlas. Use only the cluster hostname for `DB_CLUSTER`. The [connection helper](server/src/config/db.ts) builds the URI, so percent-encode special characters in the username and password.
- **Redis** — The example assumes local Redis on port 6379. For a hosted instance, use its connection URL. See the [BullMQ setup notes](docs/bullmq-setup.md).
- **Email** — The example uses a [Gmail app password](docs/nodemailer-gmail.md). For another provider, supply its SMTP settings and an authorized sender address.

Generate a value for `JWT_SECRET` locally.

```bash
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

### 3. Start the three processes

Run each command in a separate terminal from the repository root.

| Process | Command | What to check |
| --- | --- | --- |
| Express API | `npm run dev --prefix server` | [localhost:8000](http://localhost:8000) returns “Backend with TypeScript is running” |
| Email worker | `npm run worker --prefix server` | The terminal logs “Worker Started” |
| React client | `npm run dev --prefix client` | [localhost:5173](http://localhost:5173) opens the sign-in page |

If you change the API port, update [the client URLs](client/src/constants.ts). If Vite uses another port, update `CLIENT_URL` and restart the API.

## Try a booking

1. [Register](http://localhost:5173/register) an organizer account. New accounts default to `user`.
2. In Atlas, open the `users` collection in your development database. Find the organizer by email and change its `role` to `admin`. Sign out and back in so the new JWT includes the updated role.
3. Open the [admin dashboard](http://localhost:5173/admin/dashboard). Create **TypeScript Meetup** at **Community Hall** with a future date and the description “A hands-on introduction to TypeScript.”
4. In a private browser window, register a second account with an inbox you control. Open the [attendee dashboard](http://localhost:5173/app/dashboard), select the meetup, and confirm the booking.
5. Check [My Bookings](http://localhost:5173/app/bookings) and the confirmation email. In the organizer window, open the event details and verify that the attendee appears.

**Try pausing the worker.** Leave Redis and the API running, stop the worker, and book a second event. The booking should appear in your history while the email waits in Redis. Restart the worker and watch for “Job Completed” in the terminal.

## Architecture decisions

| Decision | Why it matters |
| --- | --- |
| [Queue email after saving the booking](server/src/services/booking.service.ts) | The API waits for Redis to accept the job. The attendee can see the booking before SMTP responds. |
| [Retry failed jobs](server/src/workers/email.worker.ts) | After the first failure, BullMQ waits about two seconds before the next attempt and four seconds before the last one. |
| [Track delivery on the booking](server/src/schemas/booking.schema.ts) | The worker checks `emailSent` before sending and sets it after SMTP accepts the message. This helps it skip jobs that already succeeded. |
| [Check admin privileges in Express](server/src/routes/event.routes.ts) | The API verifies the role before creating or deleting an event, even when a caller bypasses the dashboard. |

## What I learned

Stopping the worker makes the boundary between booking and delivery easy to see. A booking can succeed while its email is still waiting. That also changes how I debug a missing confirmation. I check the booking in MongoDB, then the queue and worker logs, then the SMTP response.

## Privacy and limitations

- The [attendee list route](server/src/routes/booking.routes.ts) checks authentication only. Restrict it to authorized organizers before collecting real attendee details.
- The [booking controller](server/src/controllers/booking.ts) checks for an existing booking before inserting. Concurrent requests can still create duplicates because the database lacks a unique index on `userId` and `eventId`.
- Saving a booking and adding its email job are separate writes. If Redis fails after MongoDB succeeds, a booking can exist without a queued confirmation. A worker crash after sending but before updating `emailSent` can also cause a repeat email.
- The app does not process payments, assign seats, or enforce event capacity.
