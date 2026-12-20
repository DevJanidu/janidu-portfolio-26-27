import { cn } from "@/lib/utils";

export function SectionHeading({
  label,
  command,
  title,
  description,
  className,
}: {
  label?: string;
  command?: string;
  title: string;
  description?: string;
  className?: string;
}) {
  const eyebrowText = label ?? command;
  return (
    <div className={cn("max-w-3xl", className)}>
      {eyebrowText ? (
        <p className="section-label">{eyebrowText}</p>
      ) : null}
      <h2 className="type-h2 mt-2 text-foreground">
        {title}
      </h2>
      {description ? (
        <p className="type-lead prose-width mt-3 text-slate-700">
          {description}
        </p>
      ) : null}
    </div>
  );
}
