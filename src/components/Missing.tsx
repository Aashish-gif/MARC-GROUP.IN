/** A visible gap for a fact the client still has to give us. */
export function Missing({ children }: { children: React.ReactNode }) {
  return <span className="inline-block rounded-md border border-dashed border-current px-2 py-0.5 text-[0.92em] opacity-80">[{children}]</span>;
}
