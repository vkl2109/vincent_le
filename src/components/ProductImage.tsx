import { useState } from "react";

export function ProductImage({ link }: { link: URL }) {
  const [failed, setFailed] = useState(false);
  if (failed || !link.hostname.includes(".") || /(?:\.local|\.localhost|\.\d+)$/i.test(link.hostname))
    return null;

  // Only send the product path to the preview service, never tracking or session parameters.
  const page = link.origin + link.pathname;
  const src = link.protocol === "https:" && /\.(?:avif|gif|jpe?g|png|webp)$/i.test(link.pathname)
    ? link.href
    : "https://api.microlink.io/?" + new URLSearchParams({ url: page, embed: "image.url" });

  return (
    <img
      className="wish-image"
      src={src}
      alt=""
      loading="lazy"
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
    />
  );
}
