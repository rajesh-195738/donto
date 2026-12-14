const { SESClient, SendEmailCommand } = require("@aws-sdk/client-ses");

const ses = new SESClient({
  region: "ap-south-1",
});

exports.handler = async (event) => {
  try {
    const body = JSON.parse(event.body);

    const params = {
      // Sender must be verified in SES in the account this runs in.
      // Set SENDER_EMAIL via `amplify update function`; falls back to the live sender.
      Source: process.env.SENDER_EMAIL || "info@donto.in",
      Destination: {
        ToAddresses: [body.to],
      },
      Message: {
        Subject: {
          Data: body.subject,
        },
        Body: {
          Html: {
            Data: body.html,
          },
        },
      },
    };

    const result = await ses.send(
      new SendEmailCommand(params)
    );

    return {
      statusCode: 200,
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Headers": "*",
      },
      body: JSON.stringify({
        success: true,
        messageId: result.MessageId,
      }),
    };
  } catch (err) {
    console.log(err);

    return {
      statusCode: 500,
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Headers": "*",
      },
      body: JSON.stringify({
        success: false,
        error: err.message,
      }),
    };
  }
};