"use client";

import { useState } from "react";
import { createPortal } from "react-dom";
import Cropper, { type Area } from "react-easy-crop";

import styles from "./ImageCropModal.module.css";
import { CROP_ASPECT } from "../cropImage";

type Props = {
  src: string;
  saving: boolean;
  onCancel: () => void;
  onConfirm: (area: Area) => void;
};

export default function ImageCropModal({
  src,
  saving,
  onCancel,
  onConfirm,
}: Props) {
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [fitZoom, setFitZoom] = useState(1);
  const [area, setArea] = useState<Area | null>(null);

  return createPortal(
    <div className={styles.overlay} role="dialog" aria-modal="true">
      <div className={styles.modal}>
        <div className={styles.cropArea}>
          <Cropper
            image={src}
            crop={crop}
            zoom={zoom}
            aspect={CROP_ASPECT}
            minZoom={fitZoom}
            maxZoom={3}
            restrictPosition={false}
            onCropChange={setCrop}
            onZoomChange={setZoom}
            onCropComplete={(_, pixels) => setArea(pixels)}
            onMediaLoaded={({ naturalWidth, naturalHeight }) => {
              const ratio = naturalWidth / naturalHeight;
              // Масштаб, при котором фото видно целиком
              setFitZoom(Math.min(ratio / CROP_ASPECT, CROP_ASPECT / ratio));
            }}
          />
        </div>

        <input
          type="range"
          aria-label="Масштаб"
          min={fitZoom}
          max={3}
          step={0.01}
          value={zoom}
          onChange={(e) => setZoom(Number(e.target.value))}
        />

        <div className={styles.actions}>
          <button
            type="button"
            onClick={() => {
              setZoom(fitZoom);
              setCrop({ x: 0, y: 0 });
            }}
            disabled={saving}
          >
            Вместить целиком
          </button>
          <button type="button" onClick={onCancel} disabled={saving}>
            Отмена
          </button>
          <button
            type="button"
            className={styles.primary}
            onClick={() => area && onConfirm(area)}
            disabled={!area || saving}
          >
            {saving ? "Загрузка…" : "Сохранить"}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
