"use client";

import React from "react";
import { Footer, Header, Icon, TopStrip } from "@/components/klip-chrome";
import { useI18n } from "@/lib/i18n";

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
  const { t } = useI18n();

  return (
    <div className="page">
      <TopStrip/>
      <Header/>

      <div className="pg-head">
        <div className="pg-head-inner">
          <nav className="breadcrumb">
            <a href="/">Home</a> <Icon name="chevR" size={12}/> <span>{t("a11y.title")}</span>
          </nav>
          <div className="pg-title-row">
            <div>
              <h1 className="serif">{t("a11y.title")}</h1>
              <p className="pg-sub">{t("a11y.sub")}</p>
            </div>
          </div>
        </div>
      </div>

      <main className="static-page-main">
        <div className="main-grid">

          <div className="col-8" style={{ display: "flex", flexDirection: "column", gap: 18 }}>

            <div className="card" style={{ padding: "26px 28px" }}>
              <div className="ttl-xs" style={{ marginBottom: 6 }}>{t("a11y.commitment")}</div>
              <h2 className="serif" style={{ margin: "0 0 14px", fontSize: 22 }}>{t("a11y.accessibleByDesign")}</h2>
              <p style={{ fontSize: 14, lineHeight: 1.7, color: "var(--ink-600)", margin: "0 0 12px" }}>
                {t("a11y.commitmentDesc1")}
              </p>
              <p style={{ fontSize: 14, lineHeight: 1.7, color: "var(--ink-600)", margin: 0 }}>
                {t("a11y.commitmentDesc2")}
              </p>
            </div>

            <div className="card" style={{ padding: "26px 28px" }}>
              <div className="ttl-xs" style={{ marginBottom: 6 }}>{t("a11y.features")}</div>
              <h2 className="serif" style={{ margin: "0 0 4px", fontSize: 22 }}>{t("a11y.whatWeSupport")}</h2>
              <div style={{ marginTop: 8 }}>
                <FeatureRow icon="language" title={t("a11y.bilingual")} desc={t("a11y.bilingualDesc")}/>
                <FeatureRow icon="eye" title={t("a11y.screenReader")} desc={t("a11y.screenReaderDesc")}/>
                <FeatureRow icon="check" title={t("a11y.keyboard")} desc={t("a11y.keyboardDesc")}/>
                <FeatureRow icon="alert" title={t("a11y.contrast")} desc={t("a11y.contrastDesc")}/>
                <FeatureRow icon="more" title={t("a11y.responsive")} desc={t("a11y.responsiveDesc")}/>
              </div>
            </div>

            <div className="card" style={{ padding: "26px 28px" }}>
              <div className="ttl-xs" style={{ marginBottom: 6 }}>{t("a11y.standards")}</div>
              <h2 className="serif" style={{ margin: "0 0 16px", fontSize: 22 }}>{t("a11y.technicalCompliance")}</h2>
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
              <div className="ttl-xs" style={{ marginBottom: 10 }}>{t("a11y.knownLimitations")}</div>
              <p style={{ fontSize: 13, color: "var(--ink-600)", lineHeight: 1.65, margin: "0 0 12px" }}>
                {t("a11y.knownLimitationsDesc1")}
              </p>
              <p style={{ fontSize: 13, color: "var(--ink-600)", lineHeight: 1.65, margin: 0 }}>
                {t("a11y.knownLimitationsDesc2")}
              </p>
            </div>

            <div className="card" style={{ padding: "22px 24px" }}>
              <div className="ttl-xs" style={{ marginBottom: 10 }}>{t("a11y.reportIssue")}</div>
              <p style={{ fontSize: 13, color: "var(--ink-600)", lineHeight: 1.65, margin: "0 0 16px" }}>
                {t("a11y.reportIssueDesc")}
              </p>
              <a
                href="/contact"
                className="btn btn-primary"
                style={{ display: "flex", alignItems: "center", gap: 8, justifyContent: "center", textDecoration: "none", fontSize: 14 }}
              >
                <Icon name="link" size={15}/> {t("a11y.contactUs")}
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
                  <div style={{ fontWeight: 600, fontSize: 14, color: "var(--green-900)", marginBottom: 6 }}>{t("a11y.openGovt")}</div>
                  <p style={{ fontSize: 13, color: "var(--ink-600)", lineHeight: 1.65, margin: 0 }}>
                    {t("a11y.openGovtDesc")}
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
