import type { IframeHTMLAttributes } from "react";

export function IFrame({
  src,
  ...props
}: IframeHTMLAttributes<HTMLIFrameElement>) {
  return (
    <iframe
      style={{ border: "none" }}
      width="100%"
      height="100%"
      loading="lazy"
      // React 19 warns on src="" (the placeholder panels have no URL yet).
      src={src || undefined}
      {...props}
    />
  );
}
