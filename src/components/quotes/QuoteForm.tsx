"use client";

import { useState, useEffect, FormEvent } from "react";
import { Quote, QuoteFormData, Category } from "@/types";
import { Input, Textarea } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { CategorySelector } from "./CategorySelector";
import { validateCategories } from "@/lib/categories";
import { isValidUrl } from "@/lib/utils";
import { ImageIcon, ExternalLink } from "lucide-react";

interface QuoteFormProps {
  initialData?: Quote;
  onSubmit: (data: QuoteFormData) => Promise<void>;
  onCancel: () => void;
}

interface FormErrors {
  anime?: string;
  author?: string;
  quote?: string;
  categories?: string;
  imageUrl?: string;
}

const EMPTY_FORM: QuoteFormData = {
  anime: "",
  author: "",
  quote: "",
  categories: null,
  imageUrl: null,
};

export function QuoteForm({ initialData, onSubmit, onCancel }: QuoteFormProps) {
  const [form, setForm] = useState<QuoteFormData>(
    initialData
      ? {
          anime: initialData.anime,
          author: initialData.author,
          quote: initialData.quote,
          categories: initialData.categories,
          imageUrl: initialData.imageUrl,
        }
      : EMPTY_FORM
  );
  const [errors, setErrors] = useState<FormErrors>({});
  const [loading, setLoading] = useState(false);
  const [imagePreviewError, setImagePreviewError] = useState(false);

  useEffect(() => {
    setImagePreviewError(false);
  }, [form.imageUrl]);

  function setField<K extends keyof QuoteFormData>(key: K, value: QuoteFormData[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: undefined }));
  }

  function validate(): FormErrors {
    const e: FormErrors = {};
    if (!form.anime.trim()) e.anime = "El nombre del anime es requerido.";
    if (!form.author.trim()) e.author = "El autor es requerido.";
    if (!form.quote.trim()) e.quote = "La frase es requerida.";
    else if (form.quote.trim().length < 10) e.quote = "La frase debe tener al menos 10 caracteres.";

    if (form.categories && form.categories.length > 0) {
      const catError = validateCategories(form.categories);
      if (catError) e.categories = catError;
    }

    if (form.imageUrl && form.imageUrl.trim() && !isValidUrl(form.imageUrl)) {
      e.imageUrl = "La URL no es válida. Debe comenzar con http:// o https://";
    }

    return e;
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setLoading(true);
    try {
      await onSubmit({
        anime: form.anime.trim(),
        author: form.author.trim(),
        quote: form.quote.trim(),
        categories: form.categories && form.categories.length > 0 ? form.categories : null,
        imageUrl: form.imageUrl && form.imageUrl.trim() ? form.imageUrl.trim() : null,
      });
    } finally {
      setLoading(false);
    }
  }

  const hasValidImageUrl = form.imageUrl != null && form.imageUrl.trim() !== "" && isValidUrl(form.imageUrl);

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input
          label="Anime *"
          placeholder="Ej: Fullmetal Alchemist"
          value={form.anime}
          onChange={(e) => setField("anime", e.target.value)}
          error={errors.anime}
        />
        <Input
          label="Autor *"
          placeholder="Ej: Edward Elric"
          value={form.author}
          onChange={(e) => setField("author", e.target.value)}
          error={errors.author}
        />
      </div>

      <Textarea
        label="Frase *"
        placeholder="Escribe la frase aquí..."
        rows={4}
        value={form.quote}
        onChange={(e) => setField("quote", e.target.value)}
        error={errors.quote}
      />

      <CategorySelector
        selected={form.categories ?? []}
        onChange={(cats) => setField("categories", cats.length > 0 ? cats as Category[] : null)}
        error={errors.categories}
      />

      <div className="flex flex-col gap-2">
        <Input
          label="URL de imagen (Cloudinary)"
          placeholder="https://res.cloudinary.com/..."
          value={form.imageUrl ?? ""}
          onChange={(e) => setField("imageUrl", e.target.value || null)}
          error={errors.imageUrl}
          leftIcon={<ImageIcon className="w-4 h-4" />}
          hint="Opcional. URL directa de la imagen desde Cloudinary."
        />

        {/* Image Preview */}
        {hasValidImageUrl && (
          <div className="relative rounded-lg overflow-hidden bg-gray-800 border border-gray-700">
            {!imagePreviewError ? (
              <div className="relative group">
                <img
                  src={form.imageUrl!}
                  alt="Preview"
                  className="w-full h-auto object-cover"
                  onError={() => setImagePreviewError(true)}
                />
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <a
                    href={form.imageUrl!}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-white text-xs flex items-center gap-1"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <ExternalLink className="w-3.5 h-3.5" /> Ver original
                  </a>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-24 gap-2 text-gray-500">
                <ImageIcon className="w-6 h-6" />
                <p className="text-xs">No se pudo cargar la imagen</p>
              </div>
            )}
          </div>
        )}
      </div>

      <div className="flex justify-end gap-3 pt-2 border-t border-gray-800">
        <Button variant="outline" type="button" onClick={onCancel} disabled={loading}>
          Cancelar
        </Button>
        <Button type="submit" loading={loading}>
          {initialData ? "Guardar cambios" : "Crear quote"}
        </Button>
      </div>
    </form>
  );
}
