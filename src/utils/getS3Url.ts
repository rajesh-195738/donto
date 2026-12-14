// utils/getS3Url.ts
import { getUrl } from "aws-amplify/storage";
export const getS3Url = async (key: string) => {
  const result = await getUrl({ key });
  return result.url.toString();
};
