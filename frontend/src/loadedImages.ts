// Images that the browser already has, so they can appear without fading in.
export const loadedImages = new Set<string>();

export function preloadImage(src: string | undefined) {
  if (!src || loadedImages.has(src)) return;
  const image = new Image();
  image.onload = () => loadedImages.add(src);
  image.src = src;
}
