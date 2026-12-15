import { v2 as cloudinary, UploadApiResponse } from "cloudinary";

import { getEnv } from "../utils/getEnv.js";

cloudinary.config({
  cloud_name: getEnv("CLOUDINARY_CLOUD_NAME"),
  api_key: getEnv("CLOUDINARY_API_KEY"),
  api_secret: getEnv("CLOUDINARY_API_SECRET"),
});

export function uploadFileToCloudinary(buffer: Buffer, user_id: number) {
  const options = {
    folder: "profiles",
    public_id: `user_${user_id}`, // replace the file when have new upload
    overwrite: true,
    invalidate: true,
  };

  return new Promise<UploadApiResponse>((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      options,
      (error, result) => {
        if (error || !result) return reject(error);
        resolve(result);
      },
    );

    stream.end(buffer);
  });
}

export const destoryProfile = async (user_id: number) => {
  const result = await cloudinary.uploader.destroy(`profiles/user_${user_id}`, {
    invalidate: true, // clear cache
  });

  if (result.result !== "ok" && result.result !== "not found") {
    throw new Error(result.result);
  }
};
