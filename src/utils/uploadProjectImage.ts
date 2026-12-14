// uploadProjectImage.ts
import { uploadData } from "aws-amplify/storage";

export const uploadProjectImage = async (
  file: File,
  doctorId: string,
  projectId: string,
  type: "pre-op" | "post-op"
) => {
  const key = `projects/${doctorId}/${projectId}/${type}.jpg`;

  await uploadData({
    key,
    data: file,
    options: {
      contentType: file.type,
    },
  });

  // ✅ RETURN KEY, NOT URL
  return key;
};
