# How BullMQ Actually Works

When someone books a ticket, they need to know whether the booking succeeded. The confirmation email can arrive later. BullMQ lets the API hand that work to another Node.js process through Redis.

[Read the case study comparing inline and queued email](./bullmq-case-study.md)

## Traditional request flow

If the API awaits the mail server, the customer waits too. In this example, booking takes 100 ms and sending takes another 3 seconds.

![Inline email takes 3,100 ms before the response. Enqueuing takes the illustrated total to 110 ms.](./media/bullmq-comparison.svg)

## The BullMQ solution

The API waits for Redis to accept the job. The worker can then pick it up independently, even before the browser receives the response.

![Express saves a booking and queues a job. Redis acknowledges it and the worker sends mail and updates MongoDB.](./media/bullmq-architecture.svg)

## Core components

### Producer

The [booking service](../server/src/services/booking.service.ts) creates a MongoDB booking, looks up the user and event, then adds a job. The first argument names the **job**. The [queue](../server/src/queues/email.queue.ts) itself is named `email-queue`.

```ts
await emailQueue.add(
  "send-booking-id",
  {
    bookingId: String(booking._id),
    userEmail: user.email,
    userName: user.name,
    eventTitle: event.title,
  },
  { attempts: 3, backoff: { type: "exponential", delay: 2000 } },
);
```

### Queue

Redis holds the job data and state. If the worker is offline, accepted jobs can wait there until a worker connects. How well they survive a Redis restart depends on Redis persistence.

### Worker

The [email worker](../server/src/workers/email.worker.ts) listens to `email-queue`. It renders the confirmation, calls `sendMail`, and sets `emailSent` to true when the mail helper reports success.

### Complete flow

1. The client sends `POST /api/bookings/create` with an event ID.
2. The [controller](../server/src/controllers/booking.ts) checks for an existing booking and calls the producer.
3. After the queue accepts the job, the controller returns HTTP 201 with the booking.
4. Independently, the worker processes the job. The HTTP response does not confirm inbox delivery.

## Why Redis Is Required

BullMQ uses Redis as its storage engine.

Redis stores:

```text id="x63lwn"
Waiting Jobs

Active Jobs

Completed Jobs

Failed Jobs

Delayed Jobs
```

Without Redis, BullMQ cannot function.

Redis acts as the communication layer between Producers and Workers.

---

## Job lifecycle and failures

A worker claims a **waiting** job, making it **active**. If the processor resolves, BullMQ marks it **completed**. If it throws, the job can be **delayed** for a retry or end up **failed**.

![Successful sends and caught mail errors both complete in this worker. Only rejected processing triggers retries.](./media/bullmq-retries.svg)

**Why might a completed job have `emailSent: false`?** The [mail helper](../server/src/services/email/email.service.ts) catches transport errors and returns `{ success: false, ... }`. The worker skips the database update and returns normally. BullMQ sees a completed job.

For errors that do escape the worker, the configured three attempts include the first run. After the first failure BullMQ schedules a retry in 2 seconds, then another in 4 seconds. If all three attempts throw, the job remains failed.

## Handling high traffic

For 100 successful bookings the API submits 100 jobs. A worker processing one email at a time at 3 seconds per email would need about 5 minutes to clear that burst. Customers can see their bookings sooner, but the last email may arrive much later. Track the oldest waiting job as well as API response time.

## Producer vs Worker

| Producer           | Worker                   |
| ------------------ | ------------------------ |
| Creates jobs       | Processes jobs           |
| Runs inside API    | Runs in background       |
| Fast               | Can be slow              |
| Returns response   | Executes task            |
| Adds jobs to queue | Consumes jobs from queue |

---

## Running the API and worker

This project starts the API and worker separately, including during development. With MongoDB, Redis and mail configured, run these commands in two terminals from `server/`.

```bash
# Terminal 1
npm run dev
```

```bash
# Terminal 2
npm run worker
```

The [worker entry point](../server/src/worker.ts) loads the email processor and connects to MongoDB. Restarting the API leaves the separate worker running.

## Other uses

The same pattern works for generating ticket PDFs, resizing event posters and sending reminders. Keep the work required to confirm the booking in the request. Queue tasks that can finish later.
