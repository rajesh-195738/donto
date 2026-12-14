export const approvalTemplate = ({
  name,
  type,
}: {
  name: string;
  type: string;
}) => {
  return `
    <div style="font-family: Arial; padding: 20px;">
      <h2 style="color:#2563eb;">
        Welcome to Donto 🎉
      </h2>

      <p>Dear ${name},</p>

      <p>
        Your ${type} account has been successfully approved.
      </p>

      <p>
        You can now access all Donto services and features.
      </p>

      <br />

      <p>Regards,</p>
      <p><b>Donto Team</b></p>
    </div>
  `;
};