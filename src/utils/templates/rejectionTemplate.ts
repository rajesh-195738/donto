export const rejectionTemplate = ({
  name,
  reason,
  type,
}: {
  name: string;
  reason: string;
  type: string;
}) => {
  return `
    <div style="font-family: Arial; padding: 20px;">
      <h2 style="color:#dc2626;">
        Verification Rejected
      </h2>

      <p>Dear ${name},</p>

      <p>
        Your ${type} verification request was rejected.
      </p>

      <p>
        <b>Reason:</b>
      </p>

      <div
        style="
          background:#f3f4f6;
          padding:12px;
          border-radius:8px;
          margin-top:10px;
        "
      >
        ${reason}
      </div>

      <br />

      <p>
        Please correct the issue and submit again.
      </p>

      <br />

      <p>Regards,</p>
      <p><b>Donto Team</b></p>
    </div>
  `;
};