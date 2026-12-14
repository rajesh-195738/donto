/* amplify/backend/function/dontoDecrypt/src/index.js */
const AWS = require("aws-sdk");
const crypto = require("crypto");

const ddb = new AWS.DynamoDB.DocumentClient();
const kms = new AWS.KMS();

// Amplify-provided env vars for table names
const FINISHED_TABLE = process.env.API_DONTOWEB_FINISHEDREQUESTTABLE_NAME;
const REQUEST_TABLE  = process.env.API_DONTOWEB_NEWREQUESTTABLE_NAME;
const CLINIC_TABLE   = process.env.API_DONTOWEB_CLINICTABLE_NAME;
const ACCEPTED_TABLE = process.env.API_DONTOWEB_ACCEPTEDREQUESTTABLE_NAME;
const DECLINED_TABLE = process.env.API_DONTOWEB_DECLINEDREQUESTTABLE_NAME;
const FOLLOWUP_TABLE = process.env.API_DONTOWEB_FOLLOWUPTABLE_NAME;
const DOCTOR_TABLE   = process.env.API_DONTOWEB_DOCTORTABLE_NAME;
const PATIENT_TABLE  = process.env.API_DONTOWEB_PATIENTTABLE_NAME;

exports.handler = async (event) => {
  console.log("event:", JSON.stringify(event));
  const doctor_no = event.arguments?.doctor_no;
  if (!doctor_no) return { error: "doctor_no is required" };

  // Query finished requests for doctor
  const finishedRes = await ddb.query({
    TableName: FINISHED_TABLE,
    IndexName: "byDoctor",
    KeyConditionExpression: "doctor_no = :d",
    ExpressionAttributeValues: { ":d": doctor_no }
  }).promise();

  const out = [];
  for (const encItem of finishedRes.Items || []) {
    try {
      const finished = await decryptRecord(encItem);

      // Enrich: request
      if (finished.request_no) {
        const reqItem = await querySingleByIndex(REQUEST_TABLE, "byRequestNo", "request_no", finished.request_no);
        if (reqItem) finished.request = await decryptRecord(reqItem);

        // Also attach accepted/declined/followups arrays for this request
        finished.accepted = await queryAndDecryptList(ACCEPTED_TABLE, "byRequest", "request_no", finished.request_no);
        finished.declined = await queryAndDecryptList(DECLINED_TABLE, "byRequest", "request_no", finished.request_no);
        finished.followups = await queryAndDecryptList(FOLLOWUP_TABLE, "byRequest", "request_no", finished.request_no);

        // If request contains patient_no, fetch patient
        if (finished.request?.patient_no) {
          const pat = await querySingleByIndex(PATIENT_TABLE, undefined, "id", finished.request.patient_no, true /* by pk */);
          if (pat) finished.patient = await decryptRecord(pat);
        }

        // If request contains doctor_id, fetch doctor
        if (finished.request?.doctor_id) {
          const dr = await querySingleByIndex(DOCTOR_TABLE, "byDoctorId", "doctor_id", finished.request.doctor_id);
          if (dr) finished.request.doctor = await decryptRecord(dr);
        }
      }

      // Enrich: clinic
      if (finished.clinic_no) {
        const clinicItem = await querySingleByIndex(CLINIC_TABLE, "byClinicId", "clinic_id", finished.clinic_no);
        if (clinicItem) finished.clinic = await decryptRecord(clinicItem);
      }

      out.push(sanitizeOutput(finished));
    } catch (err) {
      console.error("error processing item:", err);
    }
  }

  return out;
};

/* ---------- helpers ---------- */

// Generic decrypt of an item with envelope encryption fields:
// expects encrypted_key, iv, auth_tag, ciphertext_data
async function decryptRecord(item) {
  if (!item.encrypted_key || !item.ciphertext_data) {
    // item may already be plaintext (during dev). In production all PHI should be encrypted.
    return item;
  }

  const encryptedKey = Buffer.from(item.encrypted_key, "base64");
  const keyRes = await kms.decrypt({ CiphertextBlob: encryptedKey }).promise();
  const dataKey = keyRes.Plaintext; // Buffer

  const iv = Buffer.from(item.iv, "base64");
  const authTag = Buffer.from(item.auth_tag, "base64");
  const ciphertext = Buffer.from(item.ciphertext_data, "base64");

  const decipher = crypto.createDecipheriv("aes-256-gcm", dataKey, iv);
  decipher.setAuthTag(authTag);
  let plain = decipher.update(ciphertext, null, "utf8");
  plain += decipher.final("utf8");

  // wipe sensitive buffer
  try { dataKey.fill(0); } catch (e) { /* ignore */ }

  return JSON.parse(plain);
}

// Query a single item by an index; if indexName undefined, use primary key 'id'
async function querySingleByIndex(tableName, indexName, keyName, keyVal, byPk = false) {
  if (!tableName) return null;
  if (byPk) {
    // Primary key assumed to be "id"
    const res = await ddb.get({ TableName: tableName, Key: { id: keyVal } }).promise();
    return res.Item || null;
  }
  const params = {
    TableName: tableName,
    KeyConditionExpression: `${keyName} = :v`,
    ExpressionAttributeValues: { ":v": keyVal }
  };
  if (indexName) params.IndexName = indexName;
  const res = await ddb.query(params).promise();
  return (res.Items && res.Items[0]) || null;
}

// Query list by index and decrypt each
async function queryAndDecryptList(tableName, indexName, keyName, keyVal) {
  if (!tableName) return [];
  const params = {
    TableName: tableName,
    IndexName: indexName,
    KeyConditionExpression: `${keyName} = :v`,
    ExpressionAttributeValues: { ":v": keyVal }
  };
  const res = await ddb.query(params).promise();
  const arr = [];
  for (const it of res.Items || []) {
    try {
      arr.push(await decryptRecord(it));
    } catch (e) {
      console.error("failed decrypt list item:", e);
    }
  }
  return arr;
}

// Remove or map large internal encryption fields before returning, and keep only allowed fields.
function sanitizeOutput(obj) {
  // remove encrypted_* technical fields from returned payload
  const { encrypted_key, iv, auth_tag, ciphertext_data, ...rest } = obj;
  return rest;
}
