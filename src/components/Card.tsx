import type { ReactNode } from 'react';

type CardProps = {
  className?: string;
  title?: string;
  description?: string;
  noPadding?: boolean;
  children: ReactNode;
};

export default function Card({
  className = '',
  title,
  description,
  noPadding = false,
  children,
}: CardProps) {
  if (!title) {
    return (
      <section className={`rounded-lg border border-line bg-white shadow-soft ${className}`}>
        {children}
      </section>
    );
  }

  return (
    <section className={`rounded-lg border border-line bg-white shadow-soft ${className}`}>
      <div className="border-b border-line px-5 py-4">
        <h2 className="text-lg font-semibold text-ink">{title}</h2>
        {description ? <p className="mt-1 text-sm text-zinc-500">{description}</p> : null}
      </div>
      <div className={noPadding ? '' : 'p-5'}>{children}</div>
    </section>
  );
}
