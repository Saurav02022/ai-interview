import type { ReactNode } from "react";

interface ChildrenProps {
  children: ReactNode;
}

interface SectionHeadingProps {
  gray: string;
  gold: string;
}

interface PageHeaderProps {
  label?: string;
  gray?: string;
  gold?: string;
  description?: string;
  right?: ReactNode;
}

export const GrayTitle = ({ children }: ChildrenProps) => (
  <span className="text-ink">{children}</span>
);
export const BrandTitle = ({ children }: ChildrenProps) => (
  <span className="text-brand">{children}</span>
);
export const GoldTitle = ({ children }: ChildrenProps) => (
  <span className="text-brand">{children}</span>
);
export const SectionLabel = ({ children }: ChildrenProps) => (
  <p className="text-eyebrow inline-flex items-center gap-2 text-brand mb-4">
    <span className="w-4 h-px bg-brand" />
    {children}
  </p>
);
export const SectionHeading = ({ gray, gold }: SectionHeadingProps) => (
  <h2 className="text-display-md text-ink">
    <GrayTitle>{gray}</GrayTitle>
    <br />
    <BrandTitle>{gold}</BrandTitle>
  </h2>
);

export default function PageHeader({ label, gray, gold, description, right }: PageHeaderProps) {
  return (
    <div className="border-b border-hairline px-8 py-10">
      <div className="max-w-6xl mx-auto flex items-center justify-between gap-4">
        <div>
          {label && <SectionLabel>{label}</SectionLabel>}
          <h1 className="text-display-md text-ink mt-1">
            {gray && <GrayTitle>{gray} </GrayTitle>}
            {gold && <BrandTitle>{gold}</BrandTitle>}
          </h1>
          {description && (
            <p className="text-body-sm text-ink-subtle mt-2">{description}</p>
          )}
        </div>
        {right && <div className="shrink-0">{right}</div>}
      </div>
    </div>
  );
}
