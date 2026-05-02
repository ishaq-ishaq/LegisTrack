"use client";

import React from "react";
import { Footer, Header, Icon, TopStrip } from "@/components/klip-chrome";

const FeatureRow = ({ icon, title, desc }: { icon: string; title: string; desc: string }) => (
  <div style={{ display: "flex", gap: 14, padding: "16px 0", borderBottom: "1px solid var(--line-2)" }}>
    <div style={{
      width: 36, height: 36, borderRadius: 8, background: "var(--green-50)",
      display: "flex", alignItems: "center", justifyContent: "center",
      color: "var(--green-700)", flexShrink: 0,
    }}>
      <Icon name={icon} size={18}/>
    </div>
    <div>
      <div style={{ fontWeight: 600, fontSize: 14, color: "var(--ink-900)", marginBottom: 4 }}>{title}</div>
      <div style={{ fontSize: 13, color: "var(--ink-500)", lineHeight: 1.6 }}>{desc}</div>
    </div>
  </div>
);

export default function AccessibilityPage() {
  return (
    <div className="page">
      <TopStrip/>
      <Header/>

      <div className="pg-head">
        <div className="pg-head-inner">
          <nav className="breadcrumb">
            <a href="/">Home</a> <Icon name="chevR" size={12}/> <span>Accessibility</span>
          </nav>
          <div className="pg-title-row">
            <div>
              <h1 className="serif">Accessibility</h1>
              <p className="pg-sub">Our commitment to making LegisTrack accessible to every citizen of Katsina State.</p>
            </div>
          </div>
        </div>
      </div>

      <main className="static-page-main">
        <div className="main-grid">

          <div className="col-8" style={{ display: "flex", flexDirection: "column", gap: 18 }}>

            <div className="card" style={{ padding: "26px 28px" }}>
              <div className="ttl-xs" style={{ marginBottom: 6 }}>Our Commitment</div>
              <h2 className="serif" style={{ margin: "0 0 14px", fontSize: 22 }}>Accessible by design</h2>
              <p style={{ fontSize: 14, lineHeight: 1.7, color: "var(--ink-600)", margin: "0 0 12px" }}>
                LegisTrack is built to ensure that every citizen of Katsina State can follow and engage with their legislature, regardless of ability or assistive technology. We are committed to conforming to the Web Content Accessibility Guidelines (WCAG) 2.1 Level AA standard.
              </p>
              <p style={{ fontSize: 14, lineHeight: 1.7, color: "var(--ink-600)", margin: 0 }}>
                This accessibility statement was last reviewed on <strong>1 May 2026</strong>. We continually test and improve the platform to ensure it meets or exceeds accessibility requirements.
              </p>
            </div>

            <div className="card" style={{ padding: "26px 28px" }}>
              <div className="ttl-xs" style={{ marginBottom: 6 }}>Features</div>
              <h2 className="serif" style={{ margin: "0 0 4px", fontSize: 22 }}>What we support</h2>
              <div style={{ marginTop: 8 }}>
                <FeatureRow
                  icon="language"
                  title="Bilingual support"
                  desc="All core content is available in both English and Hausa. Use the language switcher in the top bar to toggle between languages at any time."
                />
                <FeatureRow
                  icon="eye"
                  title="Screen reader compatibility"
                  desc="Pages use semantic HTML5 landmarks, ARIA labels, and meaningful alt text to ensure compatibility with NVDA, JAWS, VoiceOver, and TalkBack."
                />
                <FeatureRow
                  icon="check"
                  title="Keyboard navigation"
                  desc="All interactive elements — navigation, filters, forms, and modals — are fully reachable and operable using only a keyboard. Focus indicators are clearly visible throughout."
                />
                <FeatureRow
                  icon="alert"
                  title="Colour contrast"
                  desc="Text and interactive elements meet or exceed WCAG AA contrast ratios. Status badges and stage labels always include text — never colour alone — to convey meaning."
                />
                <FeatureRow
                  icon="more"
                  title="Responsive design"
                  desc="The platform adapts to any screen size, from mobile phones to large desktop monitors. Touch targets are sized for comfortable mobile use."
                />
              </div>
            </div>

            <div className="card" style={{ padding: "26px 28px" }}>
              <div className="ttl-xs" style={{ marginBottom: 6 }}>Standards</div>
              <h2 className="serif" style={{ margin: "0 0 16px", fontSize: 22 }}>Technical compliance</h2>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 12 }}>
                {[
                  { label: "WCAG standard", value: "2.1 Level AA" },
                  { label: "Testing method", value: "Manual + automated audits" },
                  { label: "Last reviewed", value: "1 May 2026" },
                  { label: "Next review", value: "1 November 2026" },
                ].map(({ label, value }) => (
                  <div key={label} style={{ background: "var(--green-25)", borderRadius: 8, padding: "14px 16px" }}>
                    <div style={{ fontSize: 12, color: "var(--ink-500)", marginBottom: 4 }}>{label}</div>
                    <div style={{ fontSize: 14, fontWeight: 600, color: "var(--ink-900)" }}>{value}</div>
                  </div>
                ))}
              </div>
            </div>

          </div>

          <aside className="col-4" style={{ display: "flex", flexDirection: "column", gap: 18, alignSelf: "start" }}>

            <div className="card" style={{ padding: "22px 24px" }}>
              <div className="ttl-xs" style={{ marginBottom: 10 }}>Known Limitations</div>
              <p style={{ fontSize: 13, color: "var(--ink-600)", lineHeight: 1.65, margin: "0 0 12px" }}>
                Some older PDF documents in the archive may not be fully accessible to screen readers. We are working to remediate these documents over time.
              </p>
              <p style={{ fontSize: 13, color: "var(--ink-600)", lineHeight: 1.65, margin: 0 }}>
                Embedded third-party maps and external links are outside our direct control; we aim to provide text-based alternatives where possible.
              </p>
            </div>

            <div className="card" style={{ padding: "22px 24px" }}>
              <div className="ttl-xs" style={{ marginBottom: 10 }}>Report an Issue</div>
              <p style={{ fontSize: 13, color: "var(--ink-600)", lineHeight: 1.65, margin: "0 0 16px" }}>
                If you encounter an accessibility barrier on LegisTrack, we want to hear about it. We will respond within 5 working days.
              </p>
              <a
                href="/contact"
                className="btn btn-primary"
                style={{ display: "flex", alignItems: "center", gap: 8, justifyContent: "center", textDecoration: "none", fontSize: 14 }}
              >
                <Icon name="link" size={15}/> Contact us
              </a>
              <div style={{ marginTop: 12, fontSize: 12, color: "var(--ink-400)", textAlign: "center" }}>
                Or email <a href="mailto:access@ktsha.gov.ng" style={{ color: "var(--green-700)" }}>access@ktsha.gov.ng</a>
              </div>
            </div>

            <div className="card" style={{ padding: "22px 24px", background: "var(--green-25)", border: "1px solid var(--green-100)" }}>
              <div style={{ display: "flex", gap: 12, alignItems: "start" }}>
                <div style={{ color: "var(--green-700)", flexShrink: 0, marginTop: 2 }}>
                  <Icon name="shield" size={20}/>
                </div>
                <div>
                  <div style={{ fontWeight: 600, fontSize: 14, color: "var(--green-900)", marginBottom: 6 }}>Open Government</div>
                  <p style={{ fontSize: 13, color: "var(--ink-600)", lineHeight: 1.65, margin: 0 }}>
                    LegisTrack is part of Katsina State's open government initiative. Public legislative information should be accessible to all.
                  </p>
                </div>
              </div>
            </div>

          </aside>

        </div>
      </main>

      <Footer/>
    </div>
  );
}
