export default function ProviderName({ name, className = "" }: { name: string; className?: string }) {
  const isNook = name === "Nook";
  return (
    <span className={`font-semibold ${isNook ? "text-brand" : "text-ink/80"} ${className}`}>
      {isNook ? "nook" : name}
    </span>
  );
}
