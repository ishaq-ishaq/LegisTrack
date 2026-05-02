"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Icon } from "@/components/klip-chrome";
import { getToken, useApi, useStoredUser } from "./_hooks";
import { ToastProvider } from "./_toast";
import { Sidebar } from "./_sidebar";
import { Dashboard } from "./_sections/dashboard";
import { BillsSection } from "./_sections/bills";
import { MotionsSection } from "./_sections/motions";
import { MembersSection } from "./_sections/members";
import { CommitteesSection } from "./_sections/committees";
import { HearingsSection } from "./_sections/hearings";
import { SessionsSection } from "./_sections/sessions";
import { DocumentsSection } from "./_sections/documents";
import { ConstituentMessagesSection } from "./_sections/constituent-messages";
import { PublicUsersSection } from "./_sections/public-users";
import { UsersSection } from "./_sections/users";
import { AuditSection } from "./_sections/audit";
import { AssembliesSection, PartiesSection, ConstituenciesSection, HouseRolesSection } from "./_sections/reference";

export default function Admin() {
  const router = useRouter();
  const api = useApi();
  const [active, setActive] = useState("dash");
  const [overview, setOverview] = useState<any>(null);
  const [auditLogs, setAuditLogs] = useState<any[]>([]);
  const [assemblyVersion, setAssemblyVersion] = useState(0);

  useEffect(() => {
    const token = getToken();
    if (!token) { router.push("/login"); return; }
    api("/admin/overview").then(setOverview).catch(() => {});
    api("/admin/audit-logs").then(setAuditLogs).catch(() => {});
  }, [assemblyVersion]); // eslint-disable-line

  function logout() {
    localStorage.removeItem("legistrack_token");
    localStorage.removeItem("legistrack_user");
    router.push("/login");
  }

  const user = useStoredUser();
  const isAdmin = user?.role === "ADMIN";

  return (
    <ToastProvider>
      <div className="ad-shell">
        <Sidebar active={active} setActive={setActive} onLogout={logout} onAssemblyChange={() => setAssemblyVersion(v => v + 1)}/>
        <main className="ad-main" key={assemblyVersion}>
          {active === "dash"       && <Dashboard overview={overview} auditLogs={auditLogs} setActive={setActive}/>}
          {active === "bills"      && <BillsSection/>}
          {active === "motions"    && <MotionsSection/>}
          {active === "members"    && <MembersSection/>}
          {active === "committees" && <CommitteesSection/>}
          {active === "hearings"   && <HearingsSection/>}
          {active === "sessions"   && <SessionsSection/>}
          {active === "constituentMessages" && <ConstituentMessagesSection/>}
          {active === "documents"  && <DocumentsSection/>}
          {active === "publicUsers" && (isAdmin ? <PublicUsersSection/> : (
            <div className="ad-empty" style={{ paddingTop: 80 }}>
              <Icon name="shield" size={40}/>
              <p>Public user management is restricted to Administrators.</p>
            </div>
          ))}
          {active === "users"      && (isAdmin ? <UsersSection/> : (
            <div className="ad-empty" style={{ paddingTop: 80 }}>
              <Icon name="shield" size={40}/>
              <p>User management is restricted to Administrators.</p>
            </div>
          ))}
          {active === "parties"        && <PartiesSection/>}
          {active === "assemblies"     && <AssembliesSection/>}
          {active === "constituencies" && <ConstituenciesSection/>}
          {active === "houseRoles"     && <HouseRolesSection/>}
          {active === "audit"          && <AuditSection logs={auditLogs}/>}
        </main>
      </div>
    </ToastProvider>
  );
}
