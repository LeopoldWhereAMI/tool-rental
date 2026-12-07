import Image from "next/image";
import { Image as ImageIcon } from "lucide-react";
import styles from "./ToolThumb.module.css";

interface ToolThumbProps {
  src?: string | null;
  alt: string;
  size?: number;
}

export default function ToolThumb({ src, alt, size = 36 }: ToolThumbProps) {
  return (
    <div className={styles.thumb} style={{ width: size, height: size }}>
      {src ? (
        <Image
          src={src}
          alt={alt}
          fill
          unoptimized
          style={{ objectFit: "cover" }}
          sizes={`${size}px`}
        />
      ) : (
        <ImageIcon size={Math.round(size * 0.5)} color="#64748b" />
      )}
    </div>
  );
}
