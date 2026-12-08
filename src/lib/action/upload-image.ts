type ImgBBResponse = {
  success: boolean;
  data?: {
    url?: string;
  };
  error?: {
    message?: string;
  };
};

/**
 * Uploads an equipment image to ImgBB and returns the public image URL.
 * The upload runs in the browser, so the key must be NEXT_PUBLIC_.
 */
export async function uploadEquipmentImage(file: File): Promise<string> {
  const apiKey = process.env.NEXT_PUBLIC_IMAGE_BB_API;

  if (!apiKey) {
    throw new Error(
      "Image upload is not configured. Add NEXT_PUBLIC_IMAGE_BB_API to your environment variables."
    );
  }

  const formData = new FormData();
  formData.append("image", file);

  const res = await fetch(`https://api.imgbb.com/1/upload?key=${apiKey}`, {
    method: "POST",
    body: formData,
  });

  const result = (await res.json()) as ImgBBResponse;

  if (!result.success || !result.data?.url) {
    throw new Error(
      result.error?.message || "Could not upload the image. Please try again."
    );
  }

  return result.data.url;
}
