import { CONTACT, waLink } from "../config/contact";
import { PLATFORMS } from "./Social";
import { tr } from "../i18n";

const glyph = (key: string) => PLATFORMS.find((p) => p.key === key)!;

function SocialLink({ k, href }: { k: string; href: string }) {
  const p = glyph(k);
  return (
    <a className="plat-ico social-link" href={href} target="_blank" rel="noopener noreferrer" aria-label={p.name} title={p.name} style={{ width: 40, height: 40, background: p.color, color: p.ink }}>
      <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true"><path d={p.path} /></svg>
    </a>
  );
}

/** Al-Alamia's own pages and contact, as icons. Used in the footer. */
export function SocialLinks() {
  const wa = waLink();
  return (
    <span className="plat-row">
      <SocialLink k="facebook" href={CONTACT.facebook} />
      <SocialLink k="instagram" href={CONTACT.instagram} />
      <SocialLink k="tiktok" href={CONTACT.tiktok} />
      {wa && <SocialLink k="whatsapp" href={wa} />}
    </span>
  );
}

/** A one-line "talk to us" box for places where a visitor may hesitate (solution page, project page). */
export function HelpBox({ message }: { message: string }) {
  const wa = waLink(message);
  return (
    <div className="help-box">
      <div><strong>{tr("Not sure? Ask us.")}</strong><div className="small muted">{tr("We reply on WhatsApp, usually within a few hours.")}</div></div>
      {wa ? <a className="btn ghost sm" href={wa} target="_blank" rel="noopener noreferrer">{tr("Chat on WhatsApp")}</a>
          : <a className="btn ghost sm" href={`mailto:${CONTACT.email}`}>{tr("Email us")}</a>}
    </div>
  );
}
