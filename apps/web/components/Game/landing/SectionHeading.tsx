export function SectionHeading({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="font-rush text-rush-ink p-0 text-4xl leading-tight font-normal text-balance sm:text-5xl">
      {children}
    </h2>
  );
}
