// Browser-only preparation. The server still decodes and validates every upload.
export async function preparePhoto(file: File, profile=false, fit:'contain'|'cover'='contain'): Promise<File> {
  if (!file.size || file.size > 30 * 1024 * 1024) throw new Error("photo_size");
  const supported = ["image/jpeg", "image/png", "image/webp"].includes(file.type);
  const heic = /^image\/hei[cf]$/.test(file.type) || /\.hei[cf]$/i.test(file.name);
  if (!supported && !heic) throw new Error("photo_format");
  const url = URL.createObjectURL(file), image = new Image();
  try {
    image.src = url;
    await image.decode();
    const { naturalWidth: width, naturalHeight: height } = image;
    if (!width || !height) throw new Error("photo_format");
    if (profile) {
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = 256;
      const context = canvas.getContext("2d");
      if (!context) throw new Error("photo_format");
      const scale = 256 / (fit==='cover'?Math.min(width,height):Math.max(width,height)), w = width * scale, h = height * scale;
      context.drawImage(image, (256 - w) / 2, (256 - h) / 2, w, h);
      for (const type of ["image/webp", "image/jpeg"]) {
        if(type==="image/jpeg"){
          // Some Safari versions encode PNG when WebP encoding is unavailable.
          context.globalCompositeOperation="destination-over";
          context.fillStyle="#ffffff";context.fillRect(0,0,256,256);
        }
        const blob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, type, 0.8));
        if(blob&&blob.size<=64*1024)return new File([blob], `academy-profile.${blob.type.split("/")[1]}`, {type:blob.type});
      }
      throw new Error("photo_size");
    }
    if (supported && file.size <= 5 * 1024 * 1024 && Math.max(width, height) <= 4096) return file;
    const scale = Math.min(1, 4096 / Math.max(width, height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(width * scale); canvas.height = Math.round(height * scale);
    const context = canvas.getContext("2d");
    if (!context) throw new Error("photo_format");
    context.fillStyle = "#ffffff"; context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    for (const quality of [0.92, 0.82, 0.72]) {
      const blob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, "image/jpeg", quality));
      if (blob && blob.size <= 5 * 1024 * 1024) return new File([blob], "class-photo.jpg", { type: "image/jpeg" });
    }
    throw new Error("photo_size");
  } catch (error) {
    if (heic) throw new Error("photo_heic");
    throw error;
  } finally { URL.revokeObjectURL(url); }
}
