"use client";

import { useCallback, type ComponentProps } from "react";

export interface ObjectUrlImageProps extends Omit<ComponentProps<"img">, "src" | "ref"> {
  file: Blob;
  alt: string;
}

export function ObjectUrlImage({ file, alt, ...props }: ObjectUrlImageProps) {
  const attach = useCallback(
    (img: HTMLImageElement | null) => {
      if (!img) return;
      const url = URL.createObjectURL(file);
      img.src = url;
      return () => URL.revokeObjectURL(url);
    },
    [file],
  );

  // eslint-disable-next-line @next/next/no-img-element -- object URL previews cannot go through next/image
  return <img ref={attach} alt={alt} {...props} />;
}
