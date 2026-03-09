import nodemailer from 'nodemailer';
import QRCode from 'qrcode';

const smtpUser = process.env.SMTP_USER;
const smtpPass = process.env.SMTP_PASS;
const smtpService = process.env.SMTP_SERVICE || 'gmail';
const mailFrom = process.env.MAIL_FROM || smtpUser;

let transporter = null;

const escapeHtml = (value) =>
  String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

const getStatusBadge = (status) => {
  const normalized = (status || '').toLowerCase();
  if (normalized === 'confirmed') {
    return { bg: '#dcfce7', color: '#166534', label: 'Confirmed' };
  }
  if (normalized === 'pending') {
    return { bg: '#fef3c7', color: '#92400e', label: 'Pending' };
  }
  if (normalized === 'cancelled' || normalized === 'rejected') {
    return { bg: '#fee2e2', color: '#991b1b', label: 'Cancelled' };
  }
  return { bg: '#e5e7eb', color: '#374151', label: status || 'Unknown' };
};

const getTransporter = () => {
  if (!smtpUser || !smtpPass) return null;
  if (transporter) return transporter;

  transporter = nodemailer.createTransport({
    service: smtpService,
    auth: {
      user: smtpUser,
      pass: smtpPass,
    },
  });

  return transporter;
};

export const sendReservationConfirmationEmail = async ({
  to,
  reservationId,
  status,
  stadiumName,
  stadiumAddress,
  date,
  timeSlot,
  numPlayers,
  fullName,
}) => {
  const transport = getTransporter();
  if (!transport || !to) return;

  const qrPayload = {
    reservationId,
    stadiumName,
    stadiumAddress,
    date,
    timeSlot,
    status,
    numPlayers: numPlayers || null,
  };

  const qrBuffer = await QRCode.toBuffer(JSON.stringify(qrPayload), {
    type: 'png',
    width: 280,
    margin: 1,
  });

  const safeName = escapeHtml(fullName || 'there');
  const safeReservationId = escapeHtml(reservationId);
  const safeStadiumName = escapeHtml(stadiumName || '-');
  const safeAddress = escapeHtml(stadiumAddress || '-');
  const safeDate = escapeHtml(date || '-');
  const safeTime = escapeHtml(timeSlot || '-');
  const safePlayers = escapeHtml(numPlayers || '-');
  const badge = getStatusBadge(status);

  const html = `
    <div style="margin:0;padding:24px;background:#f3f6fb;font-family:Arial,Helvetica,sans-serif;color:#1f2937;">
      <div style="max-width:620px;margin:0 auto;background:#ffffff;border:1px solid #dbe3ef;border-radius:14px;overflow:hidden;">
        <div style="padding:20px 24px;background:linear-gradient(135deg,#059669,#10b981);color:#ffffff;">
          <p style="margin:0;font-size:12px;letter-spacing:0.12em;text-transform:uppercase;opacity:0.9;">Daba Foot</p>
          <h2 style="margin:8px 0 4px;font-size:24px;line-height:1.2;">Reservation Created</h2>
          <p style="margin:0;font-size:14px;opacity:0.95;">Your booking details and QR check-in pass are ready.</p>
        </div>

        <div style="padding:22px 24px;">
          <p style="margin:0 0 14px;font-size:15px;color:#111827;">Hi <strong>${safeName}</strong>,</p>
          <p style="margin:0 0 18px;font-size:14px;color:#4b5563;">
            Thank you for your reservation. Please keep this email and present the attached QR code at check-in.
          </p>

          <div style="margin:0 0 16px;padding:14px 16px;border:1px solid #e5e7eb;border-radius:10px;background:#fafafa;">
            <table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;font-size:14px;color:#374151;">
              <tr>
                <td style="padding:6px 0;"><strong>Reservation ID</strong></td>
                <td style="padding:6px 0;text-align:right;">${safeReservationId}</td>
              </tr>
              <tr>
                <td style="padding:6px 0;"><strong>Stadium</strong></td>
                <td style="padding:6px 0;text-align:right;">${safeStadiumName}</td>
              </tr>
              <tr>
                <td style="padding:6px 0;"><strong>Address</strong></td>
                <td style="padding:6px 0;text-align:right;">${safeAddress}</td>
              </tr>
              <tr>
                <td style="padding:6px 0;"><strong>Date</strong></td>
                <td style="padding:6px 0;text-align:right;">${safeDate}</td>
              </tr>
              <tr>
                <td style="padding:6px 0;"><strong>Time</strong></td>
                <td style="padding:6px 0;text-align:right;">${safeTime}</td>
              </tr>
              <tr>
                <td style="padding:6px 0;"><strong>Players</strong></td>
                <td style="padding:6px 0;text-align:right;">${safePlayers}</td>
              </tr>
              <tr>
                <td style="padding:8px 0 4px;"><strong>Status</strong></td>
                <td style="padding:8px 0 4px;text-align:right;">
                  <span style="display:inline-block;padding:4px 10px;border-radius:999px;background:${badge.bg};color:${badge.color};font-size:12px;font-weight:700;">
                    ${badge.label}
                  </span>
                </td>
              </tr>
            </table>
          </div>

          <div style="padding:12px 14px;border-radius:10px;background:#ecfeff;border:1px solid #bae6fd;color:#155e75;font-size:13px;">
            The QR code is attached as a PNG file: <strong>reservation-${safeReservationId}.png</strong>
          </div>
        </div>
      </div>

      <p style="max-width:620px;margin:12px auto 0;text-align:center;color:#6b7280;font-size:12px;">
        This is an automated email from Daba Foot.
      </p>
    </div>
  `;

  await transport.sendMail({
    from: mailFrom,
    to,
    subject: `Reservation ${reservationId} - ${stadiumName || 'Stadium'}`,
    html,
    attachments: [
      {
        filename: `reservation-${reservationId}.png`,
        content: qrBuffer,
        contentType: 'image/png',
      },
    ],
  });
};
