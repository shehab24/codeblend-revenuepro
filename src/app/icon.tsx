import { ImageResponse } from "next/og";
import { BrandIcon } from "./brandIcon";

// Browser tab + search-result favicon (Google wants a square, multiple of 48px).
export const size = { width: 192, height: 192 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(<BrandIcon size={192} radius={42} />, size);
}
