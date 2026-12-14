import { uploadData, getUrl } from "aws-amplify/storage";

export type UploadedClinicDoc = {
  type: string;
  s3Key: string;
  url: string;
};

export async function uploadClinicDocument(
  file: File,
  clinicEmail: string,
  docType: string
): Promise<UploadedClinicDoc> {
  const fileExtension = file.name.split(".").pop();
  const timestamp = Date.now();

  const s3Key = `clinics/${clinicEmail}/${docType.replace(
    /\s+/g,
    "_"
  )}_${timestamp}.${fileExtension}`;

  await uploadData({
    key: s3Key,
    data: file,
    options: {
      contentType: file.type,
    },
  }).result;

  const { url } = await getUrl({ key: s3Key });

  return {
    type: docType,
    s3Key,
    url: url.toString(),
  };
}