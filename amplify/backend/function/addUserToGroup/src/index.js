const {
  CognitoIdentityProviderClient,
  AdminAddUserToGroupCommand,
} = require("@aws-sdk/client-cognito-identity-provider");

const client = new CognitoIdentityProviderClient({});

exports.handler = async (event) => {
  console.log("EVENT:", JSON.stringify(event, null, 2));

  const userPoolId = event.userPoolId;
  const username = event.userName;

  // 🔥 normalize
  const userTypeRaw = event.request.userAttributes["custom:userType"];
  const userType = userTypeRaw?.toLowerCase();

  console.log("userType:", userType);

  let groupName = "";

  if (userType === "doctor") groupName = "Doctor";
  else if (userType === "clinic") groupName = "Clinic";
  else if (userType === "admin") groupName = "Admin";

  console.log("groupName:", groupName);

  if (!groupName) {
    console.warn("⚠️ No group assigned");
    return event;
  }

  try {
    await client.send(
      new AdminAddUserToGroupCommand({
        UserPoolId: userPoolId,
        Username: username,
        GroupName: groupName,
      })
    );

    console.log(`✅ Added ${username} to ${groupName}`);
  } catch (err) {
    console.error("❌ Error adding user to group:", err);
  }

  return event;
};