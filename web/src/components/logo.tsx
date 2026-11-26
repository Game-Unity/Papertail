export function Logo({ className, tile = false }: { className?: string; tile?: boolean }) {
  return (
    <img
      src={`${import.meta.env.BASE_URL}papertail-logo.svg?v=13`}
      className={tile ? `nd-logo-tile ${className ?? ""}` : className}
      aria-hidden="true"
      alt=""
    />
  );
}

export function Wordmark({ className }: { className?: string }) {
  return (
    <span className={className} aria-label="Papertail">Papertail</span>
  );
}
