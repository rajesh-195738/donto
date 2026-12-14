export const welcomeTemplate = ({
  name,
}: {
  name: string;
}) => {
  return `
    <div style="font-family: Arial; padding: 20px;">
      <h2>Welcome to Donto 👋</h2>

      <p>Hello ${name},</p>

      <p>
        Thank you for registering with Donto.
      </p>

      <p>
        We are excited to have you onboard.
      </p>

      <br />

      <p>Regards,</p>
      <p><b>Donto Team</b></p>
    </div>
  `;
};