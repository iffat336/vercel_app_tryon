import type { PhotoTryOnOverlay, ProductImage, TryOnAvatar } from "@/types/store";

function garmentStyle(avatar: TryOnAvatar, overlay: PhotoTryOnOverlay, accent: string) {
  const common = {
    left: "50%",
    transform: `translateX(-50%) translateY(${overlay.offsetY}px) scale(${overlay.scale})`,
    opacity: overlay.opacity,
    borderColor: accent,
    backgroundColor: `${accent}33`,
  } as const;

  switch (avatar.garmentZone) {
    case "bra":
      return {
        ...common,
        top: "22%",
        width: `${34 * overlay.widthScale}%`,
        height: "18%",
        borderRadius: "44% 44% 24% 24%",
        borderWidth: "2px",
      };
    case "leggings":
      return {
        ...common,
        top: "30%",
        width: `${36 * overlay.widthScale}%`,
        height: "54%",
        borderRadius: "18% 18% 10% 10%",
        borderWidth: "2px",
      };
    case "shorts":
      return {
        ...common,
        top: "38%",
        width: `${38 * overlay.widthScale}%`,
        height: "22%",
        borderRadius: "18% 18% 12% 12%",
        borderWidth: "2px",
      };
    case "footwear":
      return {
        ...common,
        top: "72%",
        width: `${42 * overlay.widthScale}%`,
        height: "12%",
        borderRadius: "40%",
        borderWidth: "2px",
      };
    default:
      return {
        ...common,
        top: "18%",
        width: `${40 * overlay.widthScale}%`,
        height: avatar.garmentZone === "set" ? "58%" : "30%",
        borderRadius: avatar.garmentZone === "set" ? "22% 22% 12% 12%" : "22% 22% 12% 12%",
        borderWidth: "2px",
      };
  }
}

export function TryOnPhotoPreview({
  accent,
  avatar,
  image,
  overlay,
  photoDataUrl,
}: {
  accent: string;
  avatar: TryOnAvatar;
  image: ProductImage;
  overlay?: PhotoTryOnOverlay;
  photoDataUrl?: string;
}) {
  if (!photoDataUrl || !overlay?.enabled) {
    return (
      <div className="rounded-[0.35rem] border border-dashed border-white/10 bg-[#111111] p-8 text-center text-sm leading-7 text-white/36">
        Upload a front-facing photo to unlock the photo try-on preview.
      </div>
    );
  }

  const style = garmentStyle(avatar, overlay, accent);

  return (
    <div className="space-y-4">
      <div className="relative overflow-hidden rounded-[0.35rem] bg-[#111111]">
        <img alt="Customer upload preview" className="aspect-[4/5] h-full w-full object-cover" src={photoDataUrl} />
        <div
          className="absolute border shadow-[0_0_32px_rgba(157,133,255,0.18)] backdrop-blur-[1px]"
          style={style}
        />
        <div className="absolute inset-x-0 bottom-0 bg-[linear-gradient(180deg,transparent_0%,rgba(0,0,0,0.84)_100%)] px-5 pb-4 pt-20">
          <div className="editorial-kicker text-[#cbbeff]">Photo Preview</div>
          <div className="mt-2 text-sm leading-7 text-white/48">{overlay.note}</div>
        </div>
      </div>
      <div className="flex items-center gap-4 rounded-[0.35rem] bg-[#151515] p-4">
        <img alt={image.alt} className="h-20 w-20 rounded-[0.25rem] object-cover" src={image.src} />
        <div>
          <div className="editorial-kicker text-white/28">Selected Piece</div>
          <div className="mt-2 text-sm leading-7 text-white/45">
            The garment overlay is driven by the selected product and your body input profile.
          </div>
        </div>
      </div>
    </div>
  );
}
