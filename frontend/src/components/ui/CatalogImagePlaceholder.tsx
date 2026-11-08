import { RiImageLine } from "react-icons/ri";

interface CatalogImagePlaceholderProps {
  className?: string;
  iconClassName?: string;
}

/** A deliberate empty visual state when the CMS has no usable catalog image. */
export function CatalogImagePlaceholder({
  className = "",
  iconClassName = "",
}: CatalogImagePlaceholderProps) {
  return (
    <div
      aria-hidden="true"
      className={`absolute inset-0 flex items-center justify-center bg-[var(--bg-secondary)] text-[var(--text-secondary)] ${className}`}
    >
      <RiImageLine className={`h-10 w-10 ${iconClassName}`} />
    </div>
  );
}
