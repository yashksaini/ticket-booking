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
