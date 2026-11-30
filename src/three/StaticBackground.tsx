interface StaticBackgroundProps {
  highContrast?: boolean;
}

/**
 * Static CSS gradient + tiled noise.png (4% opacity) fallback background.
 * In high-contrast mode renders solid black with no grain.
 */
export function StaticBackground({ highContrast = false }: StaticBackgroundProps) {
  if (highContrast) {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-10 bg-black"
      />
    );
  }

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10"
      style={{
        background:
          'radial-gradient(circle at 25% 20%, rgba(30, 38, 80, 0.72), transparent 55%), linear-gradient(180deg, var(--ink) 0%, var(--surface) 100%)',
      }}
    >
      <div
        className="h-full w-full opacity-40"
        style={{
          backgroundImage: "url('/noise.png')",
          backgroundRepeat: 'repeat',
        }}
      />
    </div>
  );
}
