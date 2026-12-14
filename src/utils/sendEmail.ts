import { post } from "aws-amplify/api";

export const sendEmail = async ({
  to,
  subject,
  html,
}: {
  to: string;
  subject: string;
  html: string;
}) => {
  try {
    // Endpoint comes from the Amplify config (SESMail API), not a hardcoded URL.
    const restOperation = post({
      apiName: "SESMail",
      path: "/sendEmail",
      options: {
        body: {
          to,
          subject,
          html,
        },
      },
    });

    const { body } = await restOperation.response;
    return await body.json();
  } catch (err) {
    console.error("❌ Email send failed:", err);
  }
};
