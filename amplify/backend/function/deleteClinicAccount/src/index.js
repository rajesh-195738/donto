const AWS = require("aws-sdk");
const https = require("https");
const aws4 = require("aws4");
const { resolve } = require("dns");

AWS.config.update({ region: process.env.AWS_REGION });

const cognito = new AWS.CognitoIdentityServiceProvider();
const USER_POOL_ID = process.env.AUTH_DONTOWEB5CF06DB6_USERPOOLID;

const endpoint = new URL(process.env.API_DONTOWEB_GRAPHQLAPIENDPOINTOUTPUT);

/* =========================
   GraphQL helper (IAM signed)
========================= */

const graphql = async (query, variables = {}) => {

  const body = JSON.stringify({
    query,
    variables
  });
  await new Promise(resolve => AWS.config.getCredentials(resolve));
  const opts = {
    host: endpoint.hostname,
    path: endpoint.pathname,
    service: "appsync",
    region: process.env.AWS_REGION,
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body
  };

  aws4.sign(opts, AWS.config.credentials);

  return new Promise((resolve, reject) => {

    const req = https.request(opts, res => {

      let data = "";

      res.on("data", chunk => data += chunk);

      res.on("end", () => {

        const json = JSON.parse(data);

        if (json.errors) {
          console.error(JSON.stringify(json.errors, null, 2));
          return reject(new Error(json.errors[0].message));
        }

        resolve(json.data);

      });

    });

    req.on("error", reject);
    req.write(body);
    req.end();

  });
};

/* ============================
   Pagination helper
============================ */

const fetchAll = async (query, variables, path) => {

  let items = [];
  let nextToken = null;

  do {

    const data = await graphql(query, { ...variables, nextToken });

    const result = path.split(".").reduce((o, i) => o[i], data);

    items = items.concat(result.items);
    nextToken = result.nextToken;

  } while (nextToken);

  return items;
};

/* ============================
   Delete list helper
============================ */

const deleteList = async (items, mutation) => {

  if (!items.length) return;

  await Promise.all(
    items.map(i => graphql(mutation, { id: i.id }))
  );

};

/* ============================
   Lambda handler
============================ */

exports.handler = async (event) => {

  try {
      console.log("GraphQL endpoint:", endpoint.href);
    console.log("Region:", process.env.AWS_REGION);
    console.log("Event:", JSON.stringify(event));
    const clinicId = event.arguments.clinicId;

    if (!clinicId) throw new Error("clinicId missing");

    console.log("Deleting clinic:", clinicId);

    /* =====================
       Get clinic
    ===================== */

    const clinicData = await graphql(
`
query GetClinic($clinic_id:String!){
  clinicById(clinic_id:$clinic_id){
    items{
      id
      email
      clinic_id
    }
  }
}
`,
{ clinic_id: clinicId }
    );

    const clinic = clinicData.clinicById.items[0];

    if (!clinic) throw new Error("Clinic not found");

    /* =====================
       FOLLOWS
    ===================== */

    const follows = await fetchAll(
`
query($id:String!,$nextToken:String){
  listFollows(filter:{
    or:[
      {follower_id:{eq:$id}}
      {following_id:{eq:$id}}
    ]
  },nextToken:$nextToken){
    items{id}
    nextToken
  }
}
`,
{ id: clinicId },
"listFollows"
    );

    await deleteList(follows,
`
mutation($id:ID!){
 deleteFollow(input:{id:$id}){id}
}
`);

    /* =====================
       PATIENTS
    ===================== */

    const patients = await fetchAll(
`
query($id:String!,$nextToken:String){
 listPatients(filter:{clinic_no:{eq:$id}},nextToken:$nextToken){
  items{id}
  nextToken
 }
}
`,
{ id: clinicId },
"listPatients"
    );

    await deleteList(patients,
`
mutation($id:ID!){
 deletePatient(input:{id:$id}){id}
}
`);

    /* =====================
       PAYMENTS
    ===================== */

    const payments = await fetchAll(
`
query($id:String!,$nextToken:String){
 listPayments(filter:{clinic_no:{eq:$id}},nextToken:$nextToken){
  items{id}
  nextToken
 }
}
`,
{ id: clinicId },
"listPayments"
    );

    await deleteList(payments,
`
mutation($id:ID!){
 deletePayment(input:{id:$id}){id}
}
`);

    /* =====================
       PUSH TOKENS
    ===================== */

    const tokens = await fetchAll(
`
query($id:String!,$nextToken:String){
 listClinicPushTokens(filter:{clinic_id:{eq:$id}},nextToken:$nextToken){
  items{id}
  nextToken
 }
}
`,
{ id: clinicId },
"listClinicPushTokens"
    );

    await deleteList(tokens,
`
mutation($id:ID!){
 deleteClinicPushToken(input:{id:$id}){id}
}
`);

    /* =====================
       JOBS
    ===================== */

    const jobs = await fetchAll(
`
query($id:String!,$nextToken:String){
 listJobs(filter:{clinic_id:{eq:$id}},nextToken:$nextToken){
  items{id}
  nextToken
 }
}
`,
{ id: clinicId },
"listJobs"
    );

    for (const job of jobs) {

      const apps = await fetchAll(
`
query($job:ID!,$nextToken:String){
 listJobApplications(filter:{job_id:{eq:$job}},nextToken:$nextToken){
  items{id}
  nextToken
 }
}
`,
{ job: job.id },
"listJobApplications"
      );

      await deleteList(apps,
`
mutation($id:ID!){
 deleteJobApplication(input:{id:$id}){id}
}
`);

      await graphql(
`
mutation($id:ID!){
 deleteJob(input:{id:$id}){id}
}
`,
{ id: job.id }
      );
    }

    /* =====================
       REQUESTS
    ===================== */

    const requests = await fetchAll(
`
query($id:String!,$nextToken:String){
 listNewRequests(filter:{clinic_no:{eq:$id}},nextToken:$nextToken){
  items{id}
  nextToken
 }
}
`,
{ id: clinicId },
"listNewRequests"
    );

    await deleteList(requests,
`
mutation($id:ID!){
 deleteNewRequest(input:{id:$id}){id}
}
`);

    /* =====================
       DELETE CLINIC
    ===================== */

    await graphql(
`
mutation($id:ID!){
 deleteClinic(input:{id:$id}){id}
}
`,
{ id: clinic.id }
    );

    /* =====================
       DELETE COGNITO USER
    ===================== */

    await cognito.adminDeleteUser({
      UserPoolId: USER_POOL_ID,
      Username: clinic.email
    }).promise();

    console.log("Clinic deletion complete");

    return true;

  } catch (error) {

    console.error("DELETE ACCOUNT ERROR");
    console.error(error);

    throw new Error(error.message || "Delete failed");
  }

};