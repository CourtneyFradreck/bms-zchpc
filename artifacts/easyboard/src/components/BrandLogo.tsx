import { brand, brandAssets } from "@/lib/brand";
import { cn } from "@/lib/utils";

/** Official ZCHPC artwork, served locally so branding also works offline. */
export function BrandLogo({ className, white = false }: { className?: string; white?: boolean }) {
  return (
    <img
      src={white ? brandAssets.logoWhite : brandAssets.logo}
      alt={`${brand.name} — ${brand.fullName}`}
      width={white ? 500 : 600}
      height={white ? 500 : 400}
      className={cn("object-contain shrink-0", className)}
    />
  );
}
