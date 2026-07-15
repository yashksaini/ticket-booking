# Email Setup Guide (Node.js + Nodemailer)

## Goal

Create a reusable email system that can be used for:

- Booking confirmations
- Welcome emails
- Password reset emails
- Invitation emails
- Notifications

---

# 1. Install Dependencies

```bash
npm install nodemailer
npm install -D @types/nodemailer
```

---

# 2. Environment Variables

Create email configuration in `.env`.

```env
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587

SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password

EMAIL_FROM=your-email@gmail.com
```

---

# 3. Create Email Config

File:

```text
src/services/email/email.config.ts
```

Purpose:

- Configure SMTP connection
- Export transporter

```ts
import nodemailer from "nodemailer";

export const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT),
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});
```

---

# 4. Create Types

File:

```text
src/services/email/email.types.ts
```

```ts
export interface SendMailOptions {
  to: string;
  subject: string;
  html: string;
}

export interface EmailResponse {
  success: boolean;
  messageid: string;
  error?: string;
}
```

Purpose:

- Shared email interfaces
- Better TypeScript support

---

# 5. Create Email Service

File:

```text
src/services/email/email.service.ts
```

Purpose:

- Single function responsible for sending emails
- Centralized logging
- Consistent response structure

Responsibilities:

1. Receive email payload
2. Send email through transporter
3. Log success
4. Log failure
5. Return standardized response

Example Usage:

```ts
await sendMail({
  to: user.email,
  subject: "Booking Confirmed",
  html: template,
});
```

---

# 6. Create Email Templates

Folder:

```text
src/services/email/templates
```

Examples:

```text
bookingConfirmation.template.ts

inviteUser.template.ts

welcome.template.ts

passwordReset.template.ts
```

Purpose:

- Separate business logic from email UI
- Reusable templates

Example:

```ts
bookingConfirmationTemplate({
  name,
  bookingId,
  userEmail,
  eventTitle,
});
```

Returns:

```html
<h4>Booking Confirmed</h4>
```

---

# 7. Create Template Builder Pattern

Controller / Service should not contain HTML.

Bad:

```ts
const html = `
<h1>Hello</h1>
`;
```

Good:

```ts
const html = bookingConfirmationTemplate({
  name,
  bookingId,
  userEmail,
  eventTitle,
});
```

---

# 8. Send Email

Example:

```ts
await sendMail({
  to: user.email,
  subject: "Booking Confirmed",
  html,
});
```

Flow:

```text
Controller
    ↓
Service
    ↓
Template
    ↓
sendMail()
    ↓
SMTP
    ↓
Recipient
```

---

# 9. Logging

Successful email:

```ts
logger.info("[EMAIL_SENT]");
```

Failed email:

```ts
logger.error("[EMAIL_ERROR]");
```

Store:

- Recipient
- Subject
- Message ID
- Error Stack

Useful for production debugging.

---

# 10. Future BullMQ Integration

Current Flow:

```text
API
  ↓
Send Email
  ↓
Response
```

Production Flow:

```text
API
  ↓
Queue Job
  ↓
Response
  ↓
Worker
  ↓
Send Email
```

Worker will call:

```ts
await sendMail({
  to,
  subject,
  html,
});
```

This keeps APIs fast and scalable.

---

# Folder Structure

```text
src/

services/

└── email
    ├── email.config.ts
    ├── email.service.ts
    ├── email.types.ts

    └── templates
        ├── bookingConfirmation.template.ts
        ├── inviteUser.template.ts
        ├── welcome.template.ts
        └── passwordReset.template.ts
```

---

# Benefits

- Reusable
- Type-safe
- Centralized
- Easy to test
- Queue friendly
- Production ready
- Easy to extend for future projects

This email module can be reused in every MERN project that requires notifications, invitations, confirmations, password resets, or background email processing.
