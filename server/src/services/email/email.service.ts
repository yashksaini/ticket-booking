import { logger } from "../../utils/logger";
import { transporter } from "./email.config";
import { EmailResponse, SendMailOptions } from "./email.types";

export const sendMail = async ({
  to,
  subject,
  html,
}: SendMailOptions): Promise<EmailResponse> => {
  try {
    const info = await transporter.sendMail({
      from: `"Ticket Bookings" <${process.env.EMAIL_FROM}>`,
      to,
      subject,
      html,
    });

    logger.info("[EMAIL_SENT]", {
      to,
      subject,
      messageId: info.messageId,
    });

    return {
      success: true,
      messageid: info.messageId,
    };
  } catch (error: any) {
    logger.error("[EMAIL_ERROR]", {
      to,
      subject,
      error: error instanceof Error ? error.message : "Unknown Error",
      stack: error instanceof Error ? error.stack : undefined,
    });

    return {
      success: false,
      messageid: "",
      error: error?.message,
    };

    // Optional: wrap error (cleaner for upper layers)
    throw new Error("Failed to send email");
  }
};
