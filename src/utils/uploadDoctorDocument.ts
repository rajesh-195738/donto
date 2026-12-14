import { uploadData } from "aws-amplify/storage";

export type UploadedDoc = {
  type: string;
  s3Key: string;
};

export async function uploadDoctorDocument(
  file: File,
  doctorEmail: string,
  docType: string
): Promise<UploadedDoc> {
  const fileExtension = file.name.split(".").pop() || "file";
  const timestamp = Date.now();

  // sanitize email (avoid special chars in S3 path)
  const safeEmail = doctorEmail.replace(/[@.]/g, "_");

  const s3Key = `doctors/${safeEmail}/${docType.replace(
    /\s+/g,
    "_"
  )}_${timestamp}.${fileExtension}`;

  await uploadData({
    key: s3Key,
    data: file,
    options: {
      contentType: file.type,
      accessLevel: "protected", // 🔥 secure (not public)
    },
  }).result;

  return {
    type: docType,
    s3Key,
  };
}