# How BullMQ Actually Works

## Introduction

Before learning BullMQ, it is important to understand the problem it solves.

Many backend tasks are slow:

- Sending Emails
- Generating PDFs
- Processing Videos
- Uploading Files
- Sending Notifications

If these tasks run directly inside an API request, users must wait until the task finishes.

---

# Traditional Request Flow

Consider a booking system without BullMQ.

```text id="sy1u5j"
User
  ↓
POST /bookings
  ↓
Create Booking
  ↓
Send Email
  ↓
Return Response
```

If email sending takes 3 seconds:

```text id="6q2rkr"
Booking Creation = 100ms

Email Sending = 3000ms

Total Request Time = 3100ms
```

The user must wait for the email to be sent before receiving a response.

This creates slow APIs and poor user experience.

---

# The BullMQ Solution

BullMQ introduces a Queue between the API and the long-running task.

```text id="8qh1d8"
User
  ↓
API
  ↓
Queue Job
  ↓
Return Response

-----------------

Worker
  ↓
Process Job
  ↓
Send Email
```

The API no longer performs the expensive work itself.

Instead, it delegates the work to a background worker.

---

# Core Components

BullMQ consists of three main parts:

```text id="d1c8r0"
Producer

Queue

Worker
```

---

# Producer

The Producer creates jobs.

In our project:

```text id="wl9f3x"
Booking Service
```

acts as the Producer.

Example:

```ts id="tw1hgs"
await emailQueue.add("send-booking-email", {
  bookingId,
  userEmail,
  eventTitle,
});
```

The Producer does not send emails.

Its only responsibility is:

```text id="r4bl9q"
Create Job
  ↓
Store Job In Queue
```

After that, it immediately returns a response.

---

# Queue

The Queue is a temporary storage area for jobs.

BullMQ stores queue data inside Redis.

Example:

```json id="n2wo6t"
{
  "bookingId": "123",
  "userEmail": "user@gmail.com",
  "eventTitle": "React Meetup"
}
```

This job sits inside Redis until a worker processes it.

Think of the queue as:

```text id="3m9iwl"
Restaurant Order Tray
```

Orders are stored there until cooks pick them up.

---

# Worker

The Worker continuously watches the queue.

Example:

```ts id="ydlm8y"
new Worker("email-queue", async (job) => {
  await sendEmail(job.data);
});
```

Worker responsibilities:

```text id="5zmtto"
Watch Queue
  ↓
Pick Job
  ↓
Execute Job
  ↓
Mark Complete
```

The Worker performs the expensive task.

The API never waits for the Worker.

---

# Complete Flow

When a user books an event:

```text id="r9t3qm"
User
  ↓
POST /bookings
```

The API:

```text id="cvv8kc"
Create Booking
  ↓
Add Job To Queue
  ↓
Return Success
```

Meanwhile:

```text id="dn5y8k"
Worker Picks Job
  ↓
Send Email
  ↓
Update Booking
  ↓
Mark Job Complete
```

The user receives an immediate response while the email is processed in the background.

---

# Why Redis Is Required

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

# Job Lifecycle

Every job moves through states.

Normal flow:

```text id="yvxbr0"
Waiting
   ↓
Active
   ↓
Completed
```

Failure flow:

```text id="fgf4zu"
Waiting
   ↓
Active
   ↓
Failed
```

BullMQ automatically tracks these states.

---

# What Happens During Failure?

Suppose email sending fails.

```text id="6d8zv7"
Worker
  ↓
Send Email
  ↓
Error
```

BullMQ can retry automatically.

Example:

```ts id="13l9x2"
{
  attempts: 3,
  backoff: {
    type: "exponential",
    delay: 2000
  }
}
```

Flow:

```text id="z5igfd"
Attempt 1
   ↓
Failed

Wait 2 Seconds

Attempt 2
   ↓
Failed

Wait 4 Seconds

Attempt 3
   ↓
Failed

Move To Failed Queue
```

No custom retry logic is required.

BullMQ handles it automatically.

---

# Handling High Traffic

Imagine 100 users booking simultaneously.

Without BullMQ:

```text id="szs5kw"
API
 ↓
Send Email
 ↓
Send Email
 ↓
Send Email
 ↓
Send Email
```

The API becomes overloaded.

---

With BullMQ:

```text id="j0ikvi"
API
 ↓
Create 100 Jobs
 ↓
Done
```

Redis:

```text id="ef9tz5"
Job 1
Job 2
Job 3
...
Job 100
```

Workers process jobs independently.

The API remains fast regardless of email processing time.

---

# Producer vs Worker

| Producer           | Worker                   |
| ------------------ | ------------------------ |
| Creates jobs       | Processes jobs           |
| Runs inside API    | Runs in background       |
| Fast               | Can be slow              |
| Returns response   | Executes task            |
| Adds jobs to queue | Consumes jobs from queue |

---

# Single Process Architecture

Development setup:

```text id="sqdrvn"
Node Process

├── API
└── Worker
```

The worker is imported into the server.

Example:

```ts id="qks4d6"
import "./workers/email.worker";
```

Simple and suitable for learning.

---

# Production Architecture

Production systems usually separate API and Worker.

```text id="j1xvru"
Process 1

API Server

-----------------

Process 2

Worker
```

Commands:

```bash id="v0dbi8"
npm run dev
```

```bash id="uw25du"
npm run worker
```

Benefits:

```text id="3tv90u"
API Can Restart

Worker Keeps Running

Jobs Continue Processing
```

This increases reliability.

---

# Real World Examples

The same architecture is used by:

### YouTube

```text id="w93wos"
Upload Video
    ↓
Queue Job
    ↓
Background Video Processing
```

### Instagram

```text id="zsgqkn"
Upload Image
    ↓
Queue Job
    ↓
Generate Thumbnails
```

### LinkedIn

```text id="mjxxkb"
Register User
    ↓
Queue Job
    ↓
Send Welcome Email
```

### Swiggy / Zomato

```text id="q6p92j"
Place Order
    ↓
Queue Job
    ↓
Send Notifications
```

---

# Key Learning

BullMQ separates user-facing requests from expensive background work.

Instead of doing everything inside the request:

```text id="w3kc2h"
Request
  ↓
Heavy Task
  ↓
Response
```

BullMQ changes the flow to:

```text id="1z4n2q"
Request
  ↓
Queue
  ↓
Response

-----------------

Worker
  ↓
Heavy Task
```

This makes applications faster, more scalable, and more reliable.

The core architecture can be summarized as:

```text id="kr6vdb"
Producer
   ↓
Queue (Redis)
   ↓
Worker
   ↓
Task Processing
```

Understanding this pattern is the primary goal of learning BullMQ.
