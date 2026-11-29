import { useState } from 'react';
import { recipeImage, type Recipe } from './planData';

/** Foto de receta con carga diferida y marcador elegante si no hay imagen o falla. */
export default function RecipeImage({ r, label, className = '' }: { r: Recipe | null | undefined; label: string; className?: string }) {
  const src = recipeImage(r);
  const [failed, setFailed] = useState(false);
  if (!src || failed)
    return (
      <div className={`rimg rimg-ph ${className}`} role="img" aria-label={`${label} (sin fotografía)`}>
        <span>{label.trim()[0] ?? '·'}</span>
      </div>
    );
  return (
    <img className={`rimg ${className}`} src={src} alt={r?.image_alt ?? label} loading="lazy" decoding="async" onError={() => setFailed(true)} />
  );
}
