import { Link } from "react-router-dom";

export function Mark({ size = 36 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" role="img" aria-label="Al-Alamia">
      <rect width="64" height="64" rx="15" fill="#242944" />
      <path d="M14 52V30a18 18 0 0 1 36 0v22" fill="none" stroke="#C9A15F" strokeWidth="5" strokeLinecap="round" />
      <circle cx="25" cy="34" r="4.5" fill="#B9CBEA" /><circle cx="39" cy="34" r="4.5" fill="#C9A15F" />
      <path d="M18 52c0-6 3-9 7-9s7 3 7 9M32 52c0-6 3-9 7-9s7 3 7 9" fill="none" stroke="#F6F2EF" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}
export function Logo({ to = "/" }: { to?: string }) {
  return (
    <Link className="logo" to={to}>
      <Mark />
      <span className="word">Al-Alamia<small>Managed online presence</small></span>
    </Link>
  );
}
export function Gate() {
  return (
    <svg viewBox="0 0 160 190" width="62%" role="img" aria-label="">
      <path d="M20 180V80a60 60 0 0 1 120 0v100" fill="none" stroke="#C9A15F" strokeWidth="7" strokeLinecap="round" />
      <circle cx="62" cy="122" r="13" fill="#B9CBEA" /><circle cx="98" cy="122" r="13" fill="#C9A15F" />
      <path d="M38 180c0-18 10-28 24-28s24 10 24 28M74 180c0-18 10-28 24-28s24 10 24 28" fill="none" stroke="#F6F2EF" strokeWidth="6" strokeLinecap="round" />
    </svg>
  );
}
