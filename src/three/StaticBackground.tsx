interface StaticBackgroundProps {
  highContrast?: boolean;
}

/**
 * Crisp pure-white base background with an ultra-subtle geometric micro-dot pattern.
 * In high-contrast mode renders solid black with zero texture.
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
      className="pointer-events-none fixed inset-0 -z-10 bg-[var(--bg)]"
    >
      <div
        className="h-full w-full opacity-35"
        style={{
          backgroundImage: 'radial-gradient(var(--border) 1px, transparent 1px)',
          backgroundSize: '28px 28px',
        }}
      />
    </div>
  );
}
