// utils/uploadDoctorPhoto.ts
import { uploadData } from "aws-amplify/storage";

export const uploadDoctorPhoto = async (
  file: File,
  doctorId: string
): Promise<string> => {
  const key = `doctors/${doctorId}/profile.jpg`;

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
