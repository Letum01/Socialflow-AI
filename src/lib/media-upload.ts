export const MAX_IMAGE_SIZE = 4 * 1024 * 1024;
export const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

export function validateImage(file: { size: number; type: string }): string | null {
  if (!IMAGE_TYPES.includes(file.type)) return "Chỉ hỗ trợ ảnh JPG, PNG hoặc WebP.";
  if (!file.size) return "File ảnh rỗng.";
  if (file.size > MAX_IMAGE_SIZE) return "Mỗi ảnh không được vượt quá 4 MB.";
  return null;
}

export function matchesImageSignature(bytes: Uint8Array, type: string): boolean {
  if (type === "image/jpeg") return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  if (type === "image/png") return [137, 80, 78, 71, 13, 10, 26, 10].every((value, i) => bytes[i] === value);
  if (type === "image/webp") {
    return String.fromCharCode(...bytes.slice(0, 4)) === "RIFF" && String.fromCharCode(...bytes.slice(8, 12)) === "WEBP";
  }
  return false;
}