export const bookingConfirmationTemplate = ({
  name,
  bookingId,
  userEmail,
  eventTitle,
}: {
  name: string;
  bookingId: string;
  userEmail: string;
  eventTitle: string;
}) => {
  return `
    <h4>Booking Confirmed, ${name}! 🎉</h4>

    <p>Your booking has been successfully confirmed for the event:</p>

    <h5>${eventTitle}</h5>

    <div
      style="
        padding:12px;
        margin:15px 0;
        border:1px solid #e5e7eb;
        border-radius:6px;
        background:#f9fafb;
      "
    >
      <p style="margin:0 0 8px 0;">
        <strong>Booking ID:</strong> ${bookingId}
      </p>

      <p style="margin:0;">
        <strong>Email:</strong> ${userEmail}
      </p>
    </div>

    <p>
      Please keep your booking ID safe. It may be required for future
      communication regarding this event.
    </p>

    <hr />

    <p
      style="
        color:#666;
        font-size:12px;
        margin-top:15px;
      "
    >
      This is an automated confirmation email. If you did not make this
      booking, please contact support.
    </p>
  `;
};
