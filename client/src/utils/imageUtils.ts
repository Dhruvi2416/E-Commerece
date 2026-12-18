import type React from "react";

/**
 * Local product images already bundled in public/assets/.
 * Used to recover old Firebase Storage URLs (402 errors) without extra hosting cost.
 */
export const LOCAL_PRODUCT_ASSETS = [
  "beauty1.png",
  "beauty2.png",
  "beauty3.png",
  "beauty4.png",
  "electronics1.png",
  "electronics2.png",
  "electronics3.png",
  "electronics4.png",
  "jwellery1.png",
  "jwellery2.png",
  "jwellery3.png",
  "jwellery4.png",
  "kidswear1.png",
  "kidswear2.png",
  "kidswear3.png",
  "kidswear4.png",
  "menwear1.png",
  "menwear2.png",
  "menwear3.png",
  "menwear4.png",
  "purse1.png",
  "purse2.png",
  "purse3.png",
  "purse4.png",
  "shoes1.png",
  "shoes2.png",
  "shoes3.png",
  "shoes4.png",
  "toy1.png",
  "toy2.png",
  "toy3.png",
  "toy4.png",
  "womenwear1.png",
  "womenwear2.png",
  "womenwear3.png",
  "womenwear4.png",
] as const;

const LOCAL_ASSET_SET = new Set<string>(LOCAL_PRODUCT_ASSETS);

const CATEGORY_FALLBACK_IMAGES: Record<string, string[]> = {
  "Women's wear": [
    "/assets/womenwear1.png",
    "/assets/womenwear2.png",
    "/assets/womenwear3.png",
    "/assets/womenwear4.png",
  ],
  "Men's wear": [
    "/assets/menwear1.png",
    "/assets/menwear2.png",
    "/assets/menwear3.png",
    "/assets/menwear4.png",
  ],
  "Kid's wear": [
    "/assets/kidswear1.png",
    "/assets/kidswear2.png",
    "/assets/kidswear3.png",
    "/assets/kidswear4.png",
  ],
  Purses: [
    "/assets/purse1.png",
    "/assets/purse2.png",
    "/assets/purse3.png",
    "/assets/purse4.png",
  ],
  Shoes: [
    "/assets/shoes1.png",
    "/assets/shoes2.png",
    "/assets/shoes3.png",
    "/assets/shoes4.png",
  ],
  Toys: [
    "/assets/toy1.png",
    "/assets/toy2.png",
    "/assets/toy3.png",
    "/assets/toy4.png",
  ],
  Jwellery: [
    "/assets/jwellery1.png",
    "/assets/jwellery2.png",
    "/assets/jwellery3.png",
    "/assets/jwellery4.png",
  ],
  Electronics: [
    "/assets/electronics1.png",
    "/assets/electronics2.png",
    "/assets/electronics3.png",
    "/assets/electronics4.png",
  ],
  "Beauty Products": [
    "/assets/beauty1.png",
    "/assets/beauty2.png",
    "/assets/beauty3.png",
    "/assets/beauty4.png",
  ],
};

const hashSeed = (seed: string | number): number => {
  if (typeof seed === "number") {
    return Math.abs(seed);
  }
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }
  return hash;
};

/** Returns a bundled local asset path for the given product category and optional seed. */
export const getCategoryFallbackImage = (
  category?: string,
  seed: string | number = 0
): string => {
  const candidates = category ? CATEGORY_FALLBACK_IMAGES[category] : undefined;
  if (candidates && candidates.length > 0) {
    return candidates[hashSeed(seed) % candidates.length];
  }
  return "/assets/logo.png";
};

/**
 * Converts Google Drive sharing URLs into the reliable thumbnail endpoint.
 * Supports /file/d/<ID>/view, ?id=<ID>, and uc?export=view&id=<ID> links.
 */
export const normalizeGoogleDriveUrl = (rawUrl: string): string => {
  const trimmed = rawUrl.trim();
  if (!trimmed.includes("drive.google.com")) {
    return trimmed;
  }
  if (trimmed.includes("/thumbnail?")) {
    return trimmed;
  }

  const filePathMatch = trimmed.match(/\/file\/d\/([a-zA-Z0-9_-]+)/);
  const queryIdMatch = trimmed.match(/[?&]id=([a-zA-Z0-9_-]+)/);
  const fileId = filePathMatch?.[1] || queryIdMatch?.[1];

  return fileId
    ? `https://drive.google.com/thumbnail?id=${fileId}&sz=w800`
    : trimmed;
};

/**
 * Resolves any stored product image URL:
 * - Maps broken firebasestorage.googleapis.com URLs to matching local /assets/ or category fallback
 * - Normalizes Google Drive share links to embeddable thumbnail URLs
 * - Ensures relative "assets/..." paths work on nested routes
 */
export const resolveProductImage = (
  imageUrl?: string,
  category?: string,
  fallbackSeed: string | number = 0
): string => {
  if (!imageUrl || !imageUrl.trim()) {
    return getCategoryFallbackImage(category, fallbackSeed);
  }

  const trimmed = imageUrl.trim();

  if (trimmed.includes("firebasestorage.googleapis.com")) {
    const objectMatch = trimmed.match(/\/o\/([^?]+)/);
    if (objectMatch?.[1]) {
      const decodedPath = decodeURIComponent(objectMatch[1]);
      const baseName = decodedPath.split("/").pop() || "";
      const strippedPrefix = baseName.replace(/^\d+-/, "");
      if (LOCAL_ASSET_SET.has(strippedPrefix)) {
        return `/assets/${strippedPrefix}`;
      }
      if (LOCAL_ASSET_SET.has(baseName)) {
        return `/assets/${baseName}`;
      }
    }
    return getCategoryFallbackImage(category, fallbackSeed);
  }

  if (trimmed.includes("drive.google.com")) {
    return normalizeGoogleDriveUrl(trimmed);
  }

  if (trimmed.startsWith("assets/")) {
    return `/${trimmed}`;
  }

  return trimmed;
};

/** Shared onError handler for product <img> tags so broken URLs fall back cleanly. */
export const handleProductImageError =
  (category?: string, fallbackSeed: string | number = 0) =>
  (e: React.SyntheticEvent<HTMLImageElement>) => {
    const img = e.currentTarget;
    if (img.dataset.fallbackApplied === "true") {
      return;
    }
    img.dataset.fallbackApplied = "true";
    img.src = getCategoryFallbackImage(category, fallbackSeed);
  };

/** Compresses an image file client-side into a lightweight JPEG data URL for Firestore fallback. */
const compressImageToDataUrl = (file: File): Promise<string> =>
  new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();

    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      const maxDim = 600;
      let { width, height } = img;

      if (width > maxDim || height > maxDim) {
        if (width >= height) {
          height = Math.round((height * maxDim) / width);
          width = maxDim;
        } else {
          width = Math.round((width * maxDim) / height);
          height = maxDim;
        }
      }

      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        reject(new Error("Canvas context unavailable"));
        return;
      }

      ctx.drawImage(img, 0, 0, width, height);
      const dataUrl = canvas.toDataURL("image/jpeg", 0.72);

      // Keep well below Firestore's 1 MiB document size limit
      if (dataUrl.length > 500_000) {
        resolve(canvas.toDataURL("image/jpeg", 0.5));
      } else {
        resolve(dataUrl);
      }
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error("Unable to read image file"));
    };

    img.src = objectUrl;
  });

/**
 * Uploads a product image without Firebase Storage (no billing required):
 * 1. Cloudinary unsigned upload if REACT_APP_CLOUDINARY_CLOUD_NAME + UPLOAD_PRESET are set
 * 2. ImgBB API upload if REACT_APP_IMGBB_API_KEY is set
 * 3. Client-side compressed JPEG data URL fallback stored directly in Firestore
 */
export const uploadProductImage = async (
  file: File
): Promise<{ url: string; provider: "cloudinary" | "imgbb" | "compressed-firestore" }> => {
  const cloudName = process.env.REACT_APP_CLOUDINARY_CLOUD_NAME;
  const uploadPreset = process.env.REACT_APP_CLOUDINARY_UPLOAD_PRESET;

  if (cloudName && uploadPreset) {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("upload_preset", uploadPreset);

    const response = await fetch(
      `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
      { method: "POST", body: formData }
    );
    if (!response.ok) {
      throw new Error("Cloudinary upload failed");
    }
    const data = await response.json();
    return { url: data.secure_url, provider: "cloudinary" };
  }

  const imgbbKey = process.env.REACT_APP_IMGBB_API_KEY;
  if (imgbbKey) {
    const formData = new FormData();
    formData.append("image", file);

    const response = await fetch(
      `https://api.imgbb.com/1/upload?key=${encodeURIComponent(imgbbKey)}`,
      { method: "POST", body: formData }
    );
    if (!response.ok) {
      throw new Error("ImgBB upload failed");
    }
    const data = await response.json();
    return {
      url: data.data?.display_url || data.data?.url,
      provider: "imgbb",
    };
  }

  const compressedUrl = await compressImageToDataUrl(file);
  return { url: compressedUrl, provider: "compressed-firestore" };
};
