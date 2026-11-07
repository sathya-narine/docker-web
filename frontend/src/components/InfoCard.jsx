export default function InfoCard({ title, headingLevel = 2, children, id }) {
  const Heading = `h${headingLevel}`;
  const headingId = id ? `${id}-title` : undefined;
  return (
    <section className="card" aria-labelledby={headingId} id={id}>
      <Heading id={headingId} className="card__title">{title}</Heading>
      {children}
    </section>
  );
}
