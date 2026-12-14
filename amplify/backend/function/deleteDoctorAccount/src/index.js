const AWS = require("aws-sdk");
const https = require("https");
const aws4 = require("aws4");

AWS.config.update({ region: process.env.AWS_REGION });

const cognito = new AWS.CognitoIdentityServiceProvider();
const USER_POOL_ID = process.env.AUTH_DONTOWEB5CF06DB6_USERPOOLID;

const endpoint = new URL(process.env.API_DONTOWEB_GRAPHQLAPIENDPOINTOUTPUT);

/* ================= GraphQL helper ================= */

const graphql = async (query, variables = {}) => {

  const body = JSON.stringify({ query, variables });

  await new Promise(resolve => AWS.config.getCredentials(resolve));

  const opts = {
    host: endpoint.hostname,
    path: endpoint.pathname,
    service: "appsync",
    region: process.env.AWS_REGION,
    method: "POST",
    headers: { "Content-Type": "application/json" },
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
          console.error(json.errors);
          reject(new Error(json.errors[0].message));
        }

        resolve(json.data);
      });
    });

    req.on("error", reject);
    req.write(body);
    req.end();

  });

};

/* ================= Fetch helper ================= */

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

/* ================= Delete helper ================= */

const deleteList = async (items, mutation) => {

  if (!items.length) return;

  await Promise.all(
    items.map(i => graphql(mutation, { id: i.id }))
  );

};

/* ================= Lambda ================= */

exports.handler = async (event) => {

  try {

    const doctorId = event.arguments.doctor_id;

    if (!doctorId) throw new Error("doctor_id missing");

    console.log("Deleting doctor:", doctorId);

    /* ================= DOCTOR ================= */

    const doctorData = await graphql(`
      query($doctor_id:String!){
        doctorById(doctor_id:$doctor_id){
          items{
            id
            email
            doctor_id
          }
        }
      }
    `, { doctor_id: doctorId });

    const doctor = doctorData.doctorById.items[0];

    if (!doctor) throw new Error("Doctor not found");

    /* ================= PROJECTS ================= */

    const projects = await fetchAll(`
      query($id:String!,$nextToken:String){
        projectsByDoctor(doctor_id:$id,nextToken:$nextToken){
          items{id}
          nextToken
        }
      }
    `, { id: doctorId }, "projectsByDoctor");

    await deleteList(projects, `
      mutation($id:ID!){
        deleteProject(input:{id:$id}){id}
      }
    `);

    /* ================= FOLLOWS ================= */

    const follows = await fetchAll(`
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
    `, { id: doctorId }, "listFollows");

    await deleteList(follows, `
      mutation($id:ID!){
        deleteFollow(input:{id:$id}){id}
      }
    `);

    /* ================= JOB APPLICATIONS ================= */

    const applications = await fetchAll(`
      query($id:ID!,$nextToken:String){
        applicationsByDoctor(doctor_id:$id,nextToken:$nextToken){
          items{id}
          nextToken
        }
      }
    `, { id: doctorId }, "applicationsByDoctor");

    await deleteList(applications, `
      mutation($id:ID!){
        deleteJobApplication(input:{id:$id}){id}
      }
    `);

    /* ================= PUSH TOKENS ================= */

    const tokens = await fetchAll(`
      query($id:String!,$nextToken:String){
        tokensByDoctor(doctor_id:$id,nextToken:$nextToken){
          items{id}
          nextToken
        }
      }
    `, { id: doctorId }, "tokensByDoctor");

    await deleteList(tokens, `
      mutation($id:ID!){
        deleteDoctorPushToken(input:{id:$id}){id}
      }
    `);

    /* ================= DELETE DOCTOR ================= */

    await graphql(`
      mutation($id:ID!){
        deleteDoctor(input:{id:$id}){id}
      }
    `, { id: doctor.id });

    /* ================= DELETE COGNITO ================= */

    await cognito.adminDeleteUser({
      UserPoolId: USER_POOL_ID,
      Username: doctor.email
    }).promise();

    console.log("Doctor deleted");

    return true;

  } catch (error) {

    console.error("DELETE DOCTOR ERROR");
    console.error(error);

    throw new Error(error.message || "Delete failed");

  }

};