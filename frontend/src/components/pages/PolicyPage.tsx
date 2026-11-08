export type PolicySection = {
  title: string;
  paragraphs?: string[];
  items?: string[];
};

export type PolicyPageContent = {
  eyebrow: string;
  title: string;
  intro: string;
  lastUpdatedLabel: string;
  lastUpdated: string;
  sections: PolicySection[];
  direction: "rtl" | "ltr";
};

/**
 * Shared, presentational layout for the store's public policy pages.
 * Page-specific copy stays in the locale messages, while the page chrome
 * and accessible document structure remain consistent.
 */
export function PolicyPage({
  eyebrow,
  title,
  intro,
  lastUpdatedLabel,
  lastUpdated,
  sections,
  direction,
}: PolicyPageContent) {
  return (
    <article
      dir={direction}
      className="min-h-screen bg-[var(--bg-primary)] py-12 sm:py-16 lg:py-20"
      style={{ textAlign: direction === "rtl" ? "right" : "left" }}
    >
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <header className="border-b border-[var(--accent-sand)] pb-10 sm:pb-12">
          <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.24em] text-[var(--accent-gold)]">
            {eyebrow}
          </p>
          <h1 className="font-serif text-3xl leading-tight text-[var(--text-primary)] sm:text-4xl lg:text-5xl">
            {title}
          </h1>
          <p className="mt-5 max-w-3xl text-sm leading-7 text-[var(--text-secondary)] sm:text-base">
            {intro}
          </p>
          <p className="mt-5 text-xs text-[var(--text-muted)]">
            <span className="font-medium text-[var(--text-secondary)]">{lastUpdatedLabel}:</span>{" "}
            {lastUpdated}
          </p>
        </header>

        <div className="space-y-10 py-10 sm:space-y-12 sm:py-12">
          {sections.map((section, index) => {
            const headingId = `policy-section-${index}`;

            return (
              <section key={headingId} aria-labelledby={headingId}>
                <h2
                  id={headingId}
                  className="font-serif text-xl font-semibold leading-snug text-[var(--text-primary)] sm:text-2xl"
                >
                  {section.title}
                </h2>

                {section.paragraphs?.length ? (
                  <div className="mt-4 space-y-4 text-sm leading-7 text-[var(--text-secondary)] sm:text-base">
                    {section.paragraphs.map((paragraph, paragraphIndex) => (
                      <p key={`${headingId}-paragraph-${paragraphIndex}`}>{paragraph}</p>
                    ))}
                  </div>
                ) : null}

                {section.items?.length ? (
                  <ul className="mt-4 space-y-3 border-s-2 border-[var(--accent-gold)] ps-5 text-sm leading-7 text-[var(--text-secondary)] sm:text-base">
                    {section.items.map((item, itemIndex) => (
                      <li key={`${headingId}-item-${itemIndex}`} className="ps-1 marker:text-[var(--accent-gold)]">
                        {item}
                      </li>
                    ))}
                  </ul>
                ) : null}
              </section>
            );
          })}
        </div>
      </div>
    </article>
  );
}
