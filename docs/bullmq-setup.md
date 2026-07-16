# BullMQ Setup Documentation

## Project Goal

Move email sending from the API request cycle into a background worker using BullMQ and Redis.

### Before BullMQ

```text
Create Booking
    ↓
Send Email
    ↓
Return Response

Total Time ≈ 3 Seconds
```

### After BullMQ

```text
Create Booking
    ↓
Add Job To Queue
    ↓
Return Response

Total Time ≈ 50-150ms

------------------

Worker
    ↓
Send Email
    ↓
Update Booking
```

---

# What is BullMQ?

BullMQ is a Redis-based job queue for Node.js.

It allows applications to process time-consuming tasks in the background without blocking API responses.

Examples:

- Sending Emails
- Notifications
- Video Processing
- Report Generation
- Payment Processing
- Scheduled Jobs

---

# Installation

```bash
npm install bullmq ioredis
```

---

# Redis Configuration

## Environment Variables

```env
REDIS_URL=redis://<username>:<password><host>:<port>

```

---

## Redis Connection

```ts
// src/config/bullmq.ts

import IORedis from "ioredis";

export const bullRedisConnection = new IORedis(process.env.REDIS_URL!, {
  maxRetriesPerRequest: null,
  enableReadyCheck: false,
});
```

---

# Queue Setup

## Email Queue

```ts
// src/queues/email.queue.ts

import { Queue } from "bullmq";
import { bullRedisConnection } from "../config/bullmq";

export const emailQueue = new Queue("email-queue", {
  connection: bullRedisConnection,
});
```

---

# Job Payload

```ts
// src/types/email-job.ts

export interface EmailJobData {
  bookingId: string;
  userEmail: string;
  userName: string;
  eventTitle: string;
}
```

---

# Adding Jobs To Queue

Instead of sending emails directly inside the booking service:

```ts
await sendMail(...);
```

Use:

```ts
await emailQueue.add(
  "send-booking-email",
  {
    bookingId: booking._id.toString(),
    userEmail: user.email,
    userName: user.name,
    eventTitle: event.title,
  },
  {
    attempts: 3,
    backoff: {
      type: "exponential",
      delay: 2000,
    },
  },
);
```

---

# Worker Setup

## Email Worker

```ts
// src/workers/email.worker.ts

import { Worker } from "bullmq";
import { bullRedisConnection } from "../config/bullmq";

export const emailWorker = new Worker(
  "email-queue",
  async (job) => {
    console.log("Processing Job");
    console.log(job.data);
  },
  {
    connection: bullRedisConnection,
  },
);
```

---

# Sending Email Inside Worker

```ts
await sendMail({
  to: userEmail,
  subject: "Booking Confirmation",
  html: bookingConfirmationTemplate({
    name: userName,
    bookingId,
    userEmail,
    eventTitle,
  }),
});
```

---

# Update Booking Status

After email is sent:

```ts
await BookingModel.findByIdAndUpdate(bookingId, {
  emailSent: true,
});
```

---

# Worker Events

Useful for monitoring jobs.

```ts
emailWorker.on("completed", (job) => {
  console.log(`Job ${job.id} completed`);
});

emailWorker.on("failed", (job, err) => {
  console.log(`Job ${job?.id} failed`);
  console.log(err.message);
});
```

---

# Load Worker

Start worker when backend starts.

```ts
import "./workers/email.worker";
```

---

# Folder Structure

```text
src

config/
└── bullmq.ts

queues/
└── email.queue.ts

workers/
└── email.worker.ts

types/
└── email-job.d.ts

services/
└── booking.service.ts
```

---

# Job Flow

```text
User Books Event
        ↓
Create Booking
        ↓
Add Job To Queue
        ↓
Return Success

====================

Worker Picks Job
        ↓
Send Email
        ↓
Update Booking
        ↓
Mark Job Complete
```

---

# Retry Strategy

```ts
{
  attempts: 3,
  backoff: {
    type: "exponential",
    delay: 2000,
  }
}
```

### Retry Behavior

```text
Attempt 1
   ↓ Failed

Wait 2 Seconds

Attempt 2
   ↓ Failed

Wait 4 Seconds

Attempt 3
   ↓ Failed

Job Marked Failed
```

---

# Benefits Learned

## 1. Faster APIs

Email sending no longer blocks requests.

## 2. Background Processing

Heavy tasks run separately from user requests.

## 3. Retry Mechanism

Failed jobs can automatically retry.

## 4. Reliability

Jobs survive temporary service failures.

## 5. Production Architecture

Same pattern used for:

- Emails
- Notifications
- Video Processing
- File Generation
- Data Synchronization

---

# Key Learning

BullMQ separates user-facing requests from time-consuming background work.

```text
Request
   ↓
Queue
   ↓
Worker
   ↓
Task Processing
```

This pattern is one of the most commonly used backend architectures in modern applications.
