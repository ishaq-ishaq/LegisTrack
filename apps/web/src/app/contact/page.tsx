"use client";

import React from "react";
import { Footer, Header, Icon, TopStrip } from "@/components/klip-chrome";
import { useI18n } from "@/lib/i18n";

const InfoBlock = ({ icon, label, value, href }: { icon: string; label: string; value: string; href?: string }) => (
  <div style={{ display: "flex", gap: 12, padding: "14px 0", borderBottom: "1px solid var(--line-2)" }}>
    <div style={{
      width: 32, height: 32, borderRadius: 8, background: "var(--green-50)",
      display: "flex", alignItems: "center", justifyContent: "center",
      color: "var(--green-700)", flexShrink: 0,
    }}>
      <Icon name={icon} size={16}/>
    </div>
    <div>
      <div style={{ fontSize: 11, color: "var(--ink-400)", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 3 }}>{label}</div>
      {href
        ? <a href={href} style={{ fontSize: 14, color: "var(--green-700)", fontWeight: 500, textDecoration: "none" }}>{value}</a>
        : <div style={{ fontSize: 14, color: "var(--ink-900)", fontWeight: 500 }}>{value}</div>
      }
    </div>
  </div>
);

const DeptRow = ({ name, desc, email }: { name: string; desc: string; email: string }) => (
  <a
    href={`mailto:${email}`}
    style={{ display: "flex", flexDirection: "column", gap: 2, padding: "13px 14px", background: "var(--green-25)", borderRadius: 8, textDecoration: "none" }}
  >
    <div style={{ fontWeight: 600, fontSize: 13, color: "var(--green-900)" }}>{name}</div>
    <div style={{ fontSize: 12, color: "var(--ink-500)" }}>{desc}</div>
    <div style={{ fontSize: 12, color: "var(--green-700)", marginTop: 2 }}>{email}</div>
  </a>
);

const inputStyle = (hasError: boolean): React.CSSProperties => ({
  padding: "10px 14px",
  border: `1px solid ${hasError ? "var(--err)" : "var(--line)"}`,
  borderRadius: 8,
  fontSize: 14,
  fontFamily: "inherit",
  background: "var(--card)",
  color: "var(--ink-900)",
  outline: "none",
  width: "100%",
  boxSizing: "border-box",
});

export default function ContactPage() {
  const { t } = useI18n();
  const [form, setForm] = React.useState({ name: "", email: "", subject: "", message: "" });
  const [sent, setSent] = React.useState(false);
  const [errors, setErrors] = React.useState<Record<string, string>>({});

  const set = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm(prev => ({ ...prev, [key]: e.target.value }));
    setErrors(prev => ({ ...prev, [key]: "" }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (!form.name.trim()) errs.name = t("contact.required");
    if (!form.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errs.email = t("contact.validEmail");
    if (!form.subject.trim()) errs.subject = t("contact.required");
    if (form.message.trim().length < 20) errs.message = t("contact.minChars");
    if (Object.keys(errs).length) { setErrors(errs); return; }

    const subject = encodeURIComponent(form.subject);
    const body = encodeURIComponent(`Name: ${form.name}\nEmail: ${form.email}\n\n${form.message}`);
    window.location.href = `mailto:info@ktsha.gov.ng?subject=${subject}&body=${body}`;
    setSent(true);
  };

  return (
    <div className="page">
      <TopStrip/>
      <Header/>

      <div className="pg-head">
        <div className="pg-head-inner">
          <nav className="breadcrumb">
            <a href="/">Home</a> <Icon name="chevR" size={12}/> <span>{t("contact.title")}</span>
          </nav>
          <div className="pg-title-row">
            <div>
              <h1 className="serif">{t("contact.title")}</h1>
              <p className="pg-sub">{t("contact.sub")}</p>
            </div>
          </div>
        </div>
      </div>

      <main className="static-page-main">
        <div className="main-grid">

          <section className="card col-8" style={{ padding: "28px 30px" }}>
            {sent ? (
              <div style={{ textAlign: "center", padding: "52px 24px" }}>
                <div style={{
                  width: 56, height: 56, borderRadius: "50%", background: "var(--ok-bg)",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  margin: "0 auto 18px", color: "var(--ok)",
                }}>
                  <Icon name="check" size={28}/>
                </div>
                <h2 className="serif" style={{ margin: "0 0 10px" }}>{t("contact.prepared")}</h2>
                <p style={{ fontSize: 14, color: "var(--ink-500)", maxWidth: 380, margin: "0 auto 24px", lineHeight: 1.65 }}>
                  {t("contact.preparedDesc")}
                </p>
                <button
                  className="btn btn-ghost"
                  onClick={() => { setSent(false); setForm({ name: "", email: "", subject: "", message: "" }); }}
                >
                  {t("contact.sendAnother")}
                </button>
              </div>
            ) : (
              <>
                <div className="ttl-xs" style={{ marginBottom: 6 }}>{t("contact.sendMessage")}</div>
                <h2 className="serif" style={{ margin: "0 0 22px", fontSize: 22 }}>{t("contact.writeTo")}</h2>
                <form onSubmit={handleSubmit} noValidate style={{ display: "flex", flexDirection: "column", gap: 18 }}>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18 }}>
                    <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                      <label htmlFor="contact-name" style={{ fontSize: 13, fontWeight: 600, color: "var(--ink-700)" }}>{t("contact.fullName")}</label>
                      <input id="contact-name" type="text" placeholder={t("contact.yourName")} value={form.name} onChange={set("name")} style={inputStyle(!!errors.name)}/>
                      {errors.name && <span style={{ fontSize: 12, color: "var(--err)" }}>{errors.name}</span>}
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                      <label htmlFor="contact-email" style={{ fontSize: 13, fontWeight: 600, color: "var(--ink-700)" }}>{t("contact.emailAddress")}</label>
                      <input id="contact-email" type="email" placeholder="you@example.com" value={form.email} onChange={set("email")} style={inputStyle(!!errors.email)}/>
                      {errors.email && <span style={{ fontSize: 12, color: "var(--err)" }}>{errors.email}</span>}
                    </div>
                  </div>

                  <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                    <label htmlFor="contact-subject" style={{ fontSize: 13, fontWeight: 600, color: "var(--ink-700)" }}>{t("contact.subject")}</label>
                    <input id="contact-subject" type="text" placeholder={t("contact.subjectPlaceholder")} value={form.subject} onChange={set("subject")} style={inputStyle(!!errors.subject)}/>
                    {errors.subject && <span style={{ fontSize: 12, color: "var(--err)" }}>{errors.subject}</span>}
                  </div>

                  <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                    <label htmlFor="contact-message" style={{ fontSize: 13, fontWeight: 600, color: "var(--ink-700)" }}>{t("contact.message")}</label>
                    <textarea
                      id="contact-message"
                      placeholder={t("contact.messagePlaceholder")}
                      value={form.message}
                      onChange={set("message")}
                      rows={6}
                      style={{ ...inputStyle(!!errors.message), resize: "vertical" }}
                    />
                    {errors.message && <span style={{ fontSize: 12, color: "var(--err)" }}>{errors.message}</span>}
                  </div>

                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}>
                    <p style={{ fontSize: 12, color: "var(--ink-400)", margin: 0 }}>
                      {t("contact.sentTo")} <span style={{ color: "var(--ink-600)" }}>info@ktsha.gov.ng</span>
                    </p>
                    <button type="submit" className="btn btn-gold" style={{ display: "flex", alignItems: "center", gap: 8, minWidth: 160 }}>
                      {t("contact.sendBtn")} <Icon name="arrow" size={14}/>
                    </button>
                  </div>
                </form>
              </>
            )}
          </section>

          <aside className="col-4" style={{ display: "flex", flexDirection: "column", gap: 18, alignSelf: "start" }}>

            <div className="card" style={{ padding: "22px 24px" }}>
              <div className="ttl-xs" style={{ marginBottom: 12 }}>{t("contact.assemblyOffice")}</div>
              <InfoBlock
                icon="building"
                label={t("contact.address")}
                value="Government House Road, Katsina, Katsina State"
              />
              <InfoBlock
                icon="clock"
                label={t("contact.officeHours")}
                value="Monday – Friday, 8:00 – 17:00 WAT"
              />
              <InfoBlock
                icon="link"
                label={t("contact.generalEnquiries")}
                value="info@ktsha.gov.ng"
                href="mailto:info@ktsha.gov.ng"
              />
            </div>

            <div className="card" style={{ padding: "22px 24px" }}>
              <div className="ttl-xs" style={{ marginBottom: 12 }}>{t("contact.departments")}</div>
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                <DeptRow name="Clerk's Office" desc="Parliamentary procedure, official records" email="clerk@ktsha.gov.ng"/>
                <DeptRow name="Press & Media" desc="Journalists, media accreditation" email="press@ktsha.gov.ng"/>
                <DeptRow name="Public Petitions" desc="Formal petitions to the Assembly" email="petitions@ktsha.gov.ng"/>
                <DeptRow name="FOI Requests" desc="Freedom of information requests" email="foi@ktsha.gov.ng"/>
                <DeptRow name="Accessibility" desc="Report an accessibility barrier" email="access@ktsha.gov.ng"/>
              </div>
            </div>

            <div className="card" style={{ padding: "20px 22px", background: "var(--green-25)", border: "1px solid var(--green-100)" }}>
              <div style={{ display: "flex", gap: 10, alignItems: "start" }}>
                <div style={{ color: "var(--green-700)", flexShrink: 0, marginTop: 2 }}>
                  <Icon name="users" size={18}/>
                </div>
                <div>
                  <div style={{ fontWeight: 600, fontSize: 13, color: "var(--green-900)", marginBottom: 5 }}>{t("contact.writeMember")}</div>
                  <p style={{ fontSize: 13, color: "var(--ink-600)", lineHeight: 1.6, margin: "0 0 12px" }}>
                    {t("contact.writeMemberDesc")}
                  </p>
                  <a href="/members" className="btn btn-ghost" style={{ fontSize: 13, padding: "7px 14px", display: "inline-flex", alignItems: "center", gap: 6, textDecoration: "none" }}>
                    {t("contact.browseMembers")} <Icon name="arrow" size={13}/>
                  </a>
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
