// Links that leave this site say so, for screen readers and sighted users
// alike. They open in the same tab so the Back button works normally.
export default function ExternalLink({ href, children, className }) {
  return (
    <a href={href} className={className} rel="noopener">
      {children}
      <span className="visually-hidden"> (external website)</span>
      <svg className="icon-external" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        <path d="M14 3h7v7h-2V6.41l-9.29 9.3-1.42-1.42 9.3-9.29H14V3zM5 5h6v2H7v10h10v-4h2v6H5V5z" fill="currentColor" />
      </svg>
    </a>
  );
}
