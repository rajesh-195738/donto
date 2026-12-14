const AWS = require("aws-sdk");
const s3 = new AWS.S3();
const fs = require("fs");
const { exec } = require("child_process");

exports.handler = async (event) => {

  const record = event.Records[0];
  const bucket = record.s3.bucket.name;
  const key = decodeURIComponent(record.s3.object.key.replace(/\+/g, " "));

  const fileName = key.split("/").pop();
  const filePath = `/tmp/${fileName}`;

  console.log("Scanning file:", key);

  const object = await s3.getObject({
    Bucket: bucket,
    Key: key
  }).promise();

  fs.writeFileSync(filePath, object.Body);

  return new Promise((resolve, reject) => {

    exec(`clamscan ${filePath}`, async (err, stdout) => {

      console.log(stdout);

      if (stdout.includes("FOUND")) {

        console.log("Virus detected");

        await s3.deleteObject({
          Bucket: bucket,
          Key: key
        }).promise();

      } else {

        console.log("File clean");

        await s3.putObjectTagging({
          Bucket: bucket,
          Key: key,
          Tagging: {
            TagSet: [
              { Key: "virusScan", Value: "clean" }
            ]
          }
        }).promise();

      }

      resolve();

    });

  });

};