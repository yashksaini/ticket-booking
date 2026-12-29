# Case study — Booking tickets with and without BullMQ

A customer books the last ticket for a show. The booking is saved, but the mail server takes three seconds to accept the confirmation. Should the customer still be looking at a spinner?

**Recommendation:** Return the booking once it has been saved and the email job has been accepted. Show the booking ID immediately so the customer can use it even if the email is late.

[How BullMQ works in this project](./how-bullmq-works.md)

## Case A — Send email inside the request

The inline alternative in the [booking service](../server/src/services/booking.service.ts) is commented out. In that version, the API saves the booking, builds the email, waits for the mail service, and updates the booking on success before responding. This is simple to run and requires no queue infrastructure.

If the mail service stalls, the browser waits even though the booking already exists. A customer who submits again may see “You have already booked this event” before seeing the original confirmation.

## Case B — Queue the confirmation

![Express handles the booking and a separate worker sends the confirmation through a Redis-backed queue.](./media/bullmq-architecture.svg)

In the current implementation, the API awaits `emailQueue.add()` and returns HTTP 201. The worker can be offline at that moment. When it resumes, it can process jobs still waiting in Redis. A successful send updates the booking's `emailSent` flag.

## What changes for the customer?

![Illustrative request times of 3,100 ms inline and 110 ms with BullMQ.](./media/bullmq-comparison.svg)

These are **illustrative calculations**, not benchmark results. Assume 100 ms for booking work, 10 ms to enqueue and 3,000 ms for the mail call. Ignore network overhead, rendering and the final database update.

| Measure | Inline | BullMQ |
| --- | ---: | ---: |
| Time until HTTP 201 | 100 + 3,000 = 3,100 ms | 100 + 10 = 110 ms |
| Time until mail acceptance with an idle worker | 3,100 ms | About 3,110 ms |
| Time saved waiting for the booking response | — | 2,990 ms |

The customer sees the booking almost three seconds sooner. The email itself can take longer. If 100 jobs arrive together and one worker sends them sequentially, the last send finishes about five minutes after processing starts. Inline requests can overlap, so that five-minute estimate applies only to the single-worker scenario.

## What happens when something breaks?

| Incident | Inline | Current BullMQ implementation |
| --- | --- | --- |
| Mail provider rejects the message | The helper returns failure and the API can still return the booking. | The worker returns normally. BullMQ records completion and skips retries. |
| Redis is unavailable | The inline send has no queue dependency. | Enqueuing can stall or fail after MongoDB has saved the booking. |
| Mail succeeds but the flag update throws | The request can fail after the message was sent. | BullMQ can retry the entire job and send a duplicate. |

![The worker must reject for BullMQ to schedule a retry.](./media/bullmq-retries.svg)

### Reliability improvements to consider

- **Missed jobs.** Save an outbox record alongside the booking in one database transaction. A separate process can enqueue pending records when Redis recovers.
- **Missed retries.** Have the worker throw on transient mail failures. Use a stable booking-based idempotency key where the mail provider supports it to limit duplicate sends.
- **Misleading counts.** Track mail errors and old bookings with `emailSent: false` alongside failed jobs. Mail acceptance alone cannot prove inbox delivery.

## Try it locally

Use a development database, an isolated Redis queue and a test mailbox. Start with an empty queue and no running worker.

1. From `server/`, run `npm run dev`. Book a new event through the app with a test user.
2. Inspect the browser network panel for `POST /api/bookings/create`. Expect HTTP 201 and a booking ID. Check that the saved booking has `emailSent: false`.
3. In another terminal under `server/`, run `npm run worker`. Look for the booking ID in the worker logs and check the saved booking again.
4. With working mail settings, expect `emailSent: true` and a confirmation in the test mailbox. If the job completes but the flag stays false, look for `[EMAIL_ERROR]` in the logs.

This exercise demonstrates that the booking can succeed while the worker is stopped. It does not measure the inline alternative.
