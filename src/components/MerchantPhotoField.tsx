import { useEffect, useRef, useState } from "react";
import { ImagePlus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { MerchantImage } from "@/components/MerchantImage";
import { validateMerchantImageFiles } from "@/lib/merchant-images";

export function MerchantPhotoField({ label, path, file, onChange, onRemove }: {
  label: string;
  path: string | null;
  file: File | null;
  onChange: (file: File) => void;
  onRemove: () => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    if (!file) { setPreview(null); return; }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);
  return <div className="space-y-3">
    <p className="text-sm font-medium">{label}</p>
    {preview ? <img src={preview} alt={label} className="aspect-[16/7] max-h-52 w-full rounded-lg object-cover" /> : path ? <MerchantImage path={path} alt={label} className="aspect-[16/7] max-h-52 w-full rounded-lg" /> : <div className="grid h-32 place-items-center rounded-lg border border-dashed bg-muted text-muted-foreground"><ImagePlus className="h-8 w-8" aria-hidden="true" /></div>}
    <input ref={input} aria-label={label} type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={(event) => {
      const files = Array.from(event.target.files ?? []);
      try { validateMerchantImageFiles(files); const selected = files[0]; if (selected) onChange(selected); setError(""); }
      catch (e) { setError(e instanceof Error ? e.message : "Imagem inválida."); }
      event.target.value = "";
    }} />
    <div className="flex items-center gap-2"><Button type="button" variant="outline" onClick={() => input.current?.click()}><ImagePlus />{file || path ? "Substituir foto" : "Adicionar foto"}</Button>{(file || path) && <Button type="button" variant="ghost" size="icon" title="Remover foto" aria-label="Remover foto" onClick={onRemove}><Trash2 /></Button>}<span className="text-xs text-muted-foreground">JPG, PNG ou WebP · até 5 MB</span></div>
    {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
  </div>;
}