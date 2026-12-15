import { LogoMark } from "@/components/layout/Logo";

export default function Loading() {
  return (
    <main
      aria-label="Loading page"
      className="relative flex min-h-[70vh] items-center justify-center overflow-hidden px-5 py-20"
    >
      <div className="pointer-events-none absolute inset-0 line-grid opacity-20" />
      <div className="relative w-full max-w-md text-center">
        <LogoMark className="mx-auto size-16 ring-spin" />
        <p className="display mt-6 text-4xl">
          HABESHA <span className="text-acid">IRON</span>
        </p>
        <div className="mx-auto mt-6 h-px w-48 overflow-hidden bg-line">
          <span className="loading-line block h-full w-1/3 bg-acid" />
        </div>
        <p className="micro mt-4 text-muted">Loading the floor</p>
      </div>
    </main>
  );
}
