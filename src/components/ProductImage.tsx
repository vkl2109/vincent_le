import { useState } from "react";

export function ProductImage({ src }: { src: string }) {
  const [failed, setFailed] = useState(false);
  const url = URL.parse(src);
  if (failed || !url || url.protocol !== "https:" || url.username || url.password || url.port)
    return null;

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
