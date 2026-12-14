import Image, { type ImageProps } from "next/image";

/**
 * An image whose URL comes from the admin dashboard.
 *
 * When the owner has not picked an image yet the setting is empty — we render
 * nothing instead of substituting a photo baked into the code, so the site
 * never shows a picture that is not controllable from the dashboard.
 */
export function SettingImage({
  src,
  ...rest
}: Omit<ImageProps, "src"> & { src: string }) {
  if (!src) return null;
  return <Image src={src} {...rest} />;
}
