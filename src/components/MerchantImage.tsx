import { useQuery } from "@tanstack/react-query";
import { ImageOff } from "lucide-react";
import { getPublishedImageUrl } from "@/lib/public-images.functions";

/** Only paths already attached to public stores/listings can be signed by visitors. */
export function MerchantImage({ path, alt, className }: {
  path: string;
  alt: string;
  className: string;
}) {
  const { data: url, isError } = useQuery({
    queryKey: ["merchant-image", path],
    queryFn: () => getPublishedImageUrl({ data: path }),
    staleTime: 8 * 60 * 1000,
    refetchInterval: 8 * 60 * 1000,
    retry: 1,
  });

  return (
    <div className={`overflow-hidden bg-muted ${className}`}>
      {url ? (
        <img src={url} alt={alt} loading="lazy" className="h-full w-full object-cover" />
      ) : (
        <div className="grid h-full w-full place-items-center text-muted-foreground" role="img" aria-label={isError ? `Foto indisponível: ${alt}` : `Carregando foto: ${alt}`}>
          {isError && <ImageOff className="h-6 w-6" aria-hidden="true" />}
        </div>
      )}
    </div>
  );
}