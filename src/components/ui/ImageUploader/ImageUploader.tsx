// "use client";

// import {
//   deleteInventoryImage,
//   uploadInventoryImage,
// } from "@/services/storageService";
// import { ImagePlus, Loader2, X } from "lucide-react";
// import { useEffect, useRef, useState } from "react";
// import { toast } from "sonner";
// import Image from "next/image";
// import styles from "./ImageUploader.module.css";

// type ImageUploaderProps = {
//   inventoryId: string;
//   currentImageUrl?: string | null;
//   onUploadSuccess: (url: string) => Promise<void>;
// };

// export default function ImageUploader({
//   inventoryId,
//   onUploadSuccess,
//   currentImageUrl,
// }: ImageUploaderProps) {
//   const [uploading, setUploading] = useState(false);
//   const [isImageLoading, setIsImageLoading] = useState(true);
//   const [preview, setPreview] = useState<string | null>(
//     currentImageUrl || null,
//   );
//   const fileInputRef = useRef<HTMLInputElement>(null);

//   useEffect(() => {
//     setPreview(currentImageUrl || null);
//     setIsImageLoading(true);
//   }, [currentImageUrl]);

//   const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
//     const file = e.target.files?.[0];
//     if (!file) return;

//     // Ограничение 5МБ
//     if (file.size > 5 * 1024 * 1024) {
//       toast.error("Файл слишком большой (макс. 5МБ)");
//       return;
//     }

//     try {
//       setUploading(true);
//       const url = await uploadInventoryImage(file);
//       const freshUrl = `${url}?t=${Date.now()}`;

//       setPreview(freshUrl);
//       await onUploadSuccess(url);
//       toast.success("Изображение загружено");
//     } catch (error) {
//       const errorMessage =
//         error instanceof Error ? error.message : "Неизвестная ошибка";
//       toast.error("Ошибка загрузки: ");
//       console.error("Ошибка загрузки: " + errorMessage);
//     } finally {
//       setUploading(false);
//     }
//   };

//   const handleRemove = async (e: React.MouseEvent) => {
//     e.preventDefault();

//     if (!inventoryId) {
//       throw new Error("Нет ID инструмента");
//     }

//     if (preview) {
//       try {
//         setUploading(true);
//         await deleteInventoryImage(inventoryId);
//         setPreview(null);

//         if (fileInputRef.current) {
//           fileInputRef.current.value = "";
//         }
//         toast.success("Изображение  удалено");
//       } catch (error) {
//         console.error("Ошибка при удалении:", error);
//         toast.error("Ошибка при физическом удалении файла");
//       } finally {
//         setUploading(false);
//       }
//     }
//   };

//   return (
//     <div className={styles.uploaderWrapper}>
//       {preview ? (
//         <div className={styles.imagePreviewContainer}>
//           <Image
//             src={preview}
//             alt="Инструмент"
//             className={`${styles.previewImage} ${
//               isImageLoading ? styles.imgLoading : styles.imgLoaded
//             }`}
//             fill
//             sizes="(max-width: 768px) 100vw, 300px"
//             onLoad={() => setIsImageLoading(false)}
//             // unoptimized
//           />
//           {uploading && (
//             <div className={styles.overlayLoader}>
//               <Loader2 className={styles.spinner} />
//             </div>
//           )}
//           <button
//             type="button"
//             onClick={handleRemove}
//             className={styles.removeBtn}
//             title="Удалить фото"
//           >
//             <X size={16} />
//           </button>
//         </div>
//       ) : (
//         <label className={styles.dropzone}>
//           <input
//             type="file"
//             ref={fileInputRef}
//             accept="image/png, image/jpeg, image/webp"
//             hidden
//             onChange={handleFileChange}
//             disabled={uploading}
//           />
//           {uploading ? (
//             <div className={styles.loadingState}>
//               <Loader2 className={styles.spinner} />
//               <span>Загрузка...</span>
//             </div>
//           ) : (
//             <div className={styles.placeholderState}>
//               <ImagePlus size={40} strokeWidth={1.5} />
//               <span>Нажмите, чтобы добавить фото</span>
//               <small>JPG, PNG или WebP (до 5МБ)</small>
//             </div>
//           )}
//         </label>
//       )}
//     </div>
//   );
// }
"use client";

import {
  deleteInventoryImage,
  uploadInventoryImage,
} from "@/services/storageService";
import { ImagePlus, Loader2, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import Image from "next/image";
import type { Area } from "react-easy-crop";

import styles from "./ImageUploader.module.css";
import ImageCropModal from "./ImageCropModal/ImageCropModal";
import { cropImage } from "./cropImage";

type ImageUploaderProps = {
  inventoryId: string;
  currentImageUrl?: string | null;
  onUploadSuccess: (url: string) => Promise<void>;
};

export default function ImageUploader({
  inventoryId,
  onUploadSuccess,
  currentImageUrl,
}: ImageUploaderProps) {
  const [uploading, setUploading] = useState(false);
  const [isImageLoading, setIsImageLoading] = useState(true);
  const [preview, setPreview] = useState<string | null>(
    currentImageUrl || null,
  );
  const [source, setSource] = useState<{ url: string; name: string } | null>(
    null,
  );
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setPreview(currentImageUrl || null);
    setIsImageLoading(true);
  }, [currentImageUrl]);

  // Освобождаем память после закрытия редактора
  useEffect(() => {
    if (!source) return;
    return () => URL.revokeObjectURL(source.url);
  }, [source]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    // Чтобы тот же файл можно было выбрать повторно
    e.target.value = "";
    if (!file) return;

    // Ограничение 5МБ
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Файл слишком большой (макс. 5МБ)");
      return;
    }

    setSource({ url: URL.createObjectURL(file), name: file.name });
  };

  const handleCropConfirm = async (area: Area) => {
    if (!source) return;

    try {
      setUploading(true);
      const file = await cropImage(source.url, area, source.name);
      const url = await uploadInventoryImage(file);
      await onUploadSuccess(url);

      setIsImageLoading(true);
      setPreview(`${url}?t=${Date.now()}`);
      setSource(null);
      toast.success("Изображение загружено");
    } catch (error) {
      console.error("Ошибка загрузки:", error);
      toast.error("Ошибка загрузки изображения");
    } finally {
      setUploading(false);
    }
  };

  const handleRemove = async (e: React.MouseEvent) => {
    e.preventDefault();

    if (!inventoryId) {
      toast.error("Нет ID инструмента");
      return;
    }

    if (preview) {
      try {
        setUploading(true);
        await deleteInventoryImage(inventoryId);
        setPreview(null);
        toast.success("Изображение удалено");
      } catch (error) {
        console.error("Ошибка при удалении:", error);
        toast.error("Ошибка при физическом удалении файла");
      } finally {
        setUploading(false);
      }
    }
  };

  return (
    <div className={styles.uploaderWrapper}>
      {preview ? (
        <div className={styles.imagePreviewContainer}>
          <Image
            src={preview}
            alt="Инструмент"
            className={`${styles.previewImage} ${
              isImageLoading ? styles.imgLoading : styles.imgLoaded
            }`}
            fill
            sizes="(max-width: 768px) 100vw, 300px"
            onLoad={() => setIsImageLoading(false)}
          />
          {uploading && (
            <div className={styles.overlayLoader}>
              <Loader2 className={styles.spinner} />
            </div>
          )}
          <button
            type="button"
            onClick={handleRemove}
            className={styles.removeBtn}
            title="Удалить фото"
            disabled={uploading}
          >
            <X size={16} />
          </button>
        </div>
      ) : (
        <label className={styles.dropzone}>
          <input
            type="file"
            ref={fileInputRef}
            accept="image/png, image/jpeg, image/webp"
            hidden
            onChange={handleFileChange}
            disabled={uploading}
          />
          <div className={styles.placeholderState}>
            <ImagePlus size={40} strokeWidth={1.5} />
            <span>Нажмите, чтобы добавить фото</span>
            <small>JPG, PNG или WebP (до 5МБ)</small>
            <small>Лучше горизонтальное 4:3, от 1200×900</small>
            <small>Вертикальное фото можно вместить целиком в редакторе</small>
          </div>
        </label>
      )}

      {source && (
        <ImageCropModal
          src={source.url}
          saving={uploading}
          onCancel={() => setSource(null)}
          onConfirm={handleCropConfirm}
        />
      )}
    </div>
  );
}
