"use client";

import * as React from "react";

export type Language = "en" | "ha";

type TranslationKey =
  | "language.label"
  | "language.english"
  | "language.hausa"
  | "nav.home"
  | "nav.bills"
  | "nav.motions"
  | "nav.members"
  | "nav.committees"
  | "nav.hearings"
  | "nav.calendar"
  | "nav.documents"
  | "nav.analytics"
  | "chrome.search"
  | "chrome.notifications"
  | "chrome.signIn"
  | "chrome.accessibility"
  | "chrome.contact"
  | "brand.title"
  | "brand.subtitle"
  | "footer.tagline"
  | "footer.description"
  | "footer.explore"
  | "footer.transparency"
  | "footer.sittingCalendar"
  | "footer.hansardArchive"
  | "footer.openData"
  | "footer.foiRequests"
  | "footer.visitAssembly"
  | "footer.writeMember"
  | "footer.pressOffice"
  | "footer.copyright"
  // Home page
  | "home.heroTitle"
  | "home.heroTitleSpan"
  | "home.heroLead"
  | "home.scrollDown"
  | "home.billsIntroduced"
  | "home.billsPassed"
  | "home.motionsFiled"
  | "home.assemblyMembers"
  | "home.latestBills"
  | "home.recentlyIntroduced"
  | "home.viewAll"
  | "home.noBillsYet"
  | "home.seeAll"
  | "home.billsSuffix"
  | "home.recentMotions"
  | "home.onTheFloor"
  | "home.noMotionsYet"
  | "home.allMotions"
  | "home.featuredCommittees"
  | "home.whereWorkGetsDone"
  | "home.allCommittees"
  | "home.lastUpdated"
  | "home.house"
  | "home.cta.badge"
  | "home.cta.title"
  | "home.cta.body"
  | "home.cta.createAccount"
  | "home.cta.browseAll"
  | "home.committee.chair"
  | "home.committee.report"
  | "home.committee.reports"
  | "home.committee.member"
  | "home.committee.members"
  // Stage labels
  | "stage.FIRST_READING"
  | "stage.SECOND_READING"
  | "stage.COMMITTEE_REVIEW"
  | "stage.THIRD_READING"
  | "stage.PASSED"
  | "stage.ASSENTED"
  | "stage.WITHDRAWN"
  | "stage.REJECTED"
  | "stage.DRAFT"
  | "stage.PROPOSED"
  | "stage.DEBATED"
  | "stage.ADOPTED"
  | "stage.PENDING"
  | "stage.SCHEDULED"
  | "stage.ONGOING"
  | "stage.CONCLUDED"
  | "stage.CANCELLED"
  | "stage.HELD"
  | "stage.POSTPONED"
  // Bill detail page
  | "bill.loading"
  | "bill.notFound"
  | "bill.backToBills"
  | "bill.viewDocuments"
  | "bill.follow"
  | "bill.following"
  | "bill.saving"
  | "bill.share"
  | "bill.myBills"
  | "bill.introduced"
  | "bill.currentStage"
  | "bill.sponsoredBy"
  | "bill.lastUpdated"
  | "bill.whatThisMeans"
  | "bill.inPlainLanguage"
  | "bill.legislativeJourney"
  | "bill.stageHistory"
  | "bill.stageSingular"
  | "bill.stagePlural"
  | "bill.noStageHistory"
  | "bill.documents"
  | "bill.fileSingular"
  | "bill.filePlural"
  | "bill.primarySponsor"
  | "bill.stayUpdated"
  | "bill.getNotifiedStart"
  | "bill.getNotifiedEnd"
  | "bill.followThisBill"
  | "bill.followingThisBill"
  | "bill.billDetails"
  | "bill.billNumber"
  | "bill.category"
  | "bill.status"
  | "bill.lastAction"
  | "bill.shareThisBill"
  | "bill.spreadAwareness"
  | "bill.subscribe.billUpdates"
  | "bill.subscribe.followThisBill"
  | "bill.subscribe.copyStart"
  | "bill.subscribe.register"
  | "bill.subscribe.login"
  | "bill.subscribe.name"
  | "bill.subscribe.email"
  | "bill.subscribe.password"
  | "bill.subscribe.subscribing"
  | "bill.subscribe.subscribe"
  | "bill.docs.relatedDocuments"
  | "bill.docs.noDownloads"
  | "bill.docs.back"
  | "bill.docs.open"
  | "bill.share.shareTitle"
  | "bill.share.copyLink"
  | "bill.share.linkCopied"
  | "bill.enquiries.title"
  | "bill.enquiries.emailPlaceholder"
  | "bill.enquiries.messagePlaceholder"
  | "bill.enquiries.send"
  | "bill.enquiries.sent"
  // Bills list page
  | "bills.title"
  | "bills.sortedByRecent"
  | "bills.exportCsv"
  | "bills.subscribe"
  | "bills.filters"
  | "bills.clearAll"
  | "bills.filterStatus"
  | "bills.filterCategory"
  | "bills.searchPlaceholder"
  | "bills.loading"
  | "bills.noMatch"
  | "bills.nonePublished"
  | "bills.showing"
  | "bills.of"
  | "bills.house"
  | "bills.lastUpdated"
  // Members list page
  | "members.title"
  | "members.memberSingular"
  | "members.memberPlural"
  | "members.searchPlaceholder"
  | "members.allParties"
  | "members.clearFilters"
  | "members.loading"
  | "members.principalOfficers"
  | "members.otherMembers"
  | "members.noMatch"
  | "members.nonePublished"
  | "members.sort.nameAsc"
  | "members.sort.nameDesc"
  | "members.sort.constituency"
  // Member detail page
  | "member.loading"
  | "member.notFound"
  | "member.backToMembers"
  | "member.ofHouse"
  | "member.biography"
  | "member.committeeMemberships"
  | "member.sponsoredBills"
  | "member.writeTo"
  | "member.compose.writeToPrefix"
  | "member.compose.mustSignIn"
  | "member.compose.signIn"
  | "member.compose.subject"
  | "member.compose.subjectPlaceholder"
  | "member.compose.message"
  | "member.compose.messagePlaceholderPrefix"
  | "member.compose.priority"
  | "member.compose.normal"
  | "member.compose.high"
  | "member.compose.urgent"
  | "member.compose.sending"
  | "member.compose.send"
  | "member.compose.cancel"
  | "member.compose.sent"
  | "member.compose.viewMessages"
  // Motions page
  | "motions.title"
  | "motions.publishedSuffix"
  | "motions.export"
  | "motions.subscribe"
  | "motions.tabAll"
  | "motions.searchPlaceholder"
  | "motions.loading"
  | "motions.noMatch"
  | "motions.nonePublished"
  // Committees page
  | "committees.title"
  | "committees.sub"
  | "committees.kpis.committees"
  | "committees.kpis.memberships"
  | "committees.kpis.reportsHearings"
  | "committees.loading"
  | "committees.nonePublished"
  | "committees.allLabel"
  | "committees.standing"
  | "committees.chairperson"
  | "committees.stats.members"
  | "committees.stats.hearingsYtd"
  | "committees.stats.reportsIssued"
  | "committees.memberSingular"
  | "committees.memberPlural"
  | "committees.reportSingular"
  | "committees.reportPlural"
  // Hearings list page
  | "hearings.title"
  | "hearings.sub"
  | "hearings.tabAll"
  | "hearings.loading"
  | "hearings.noMatch"
  | "hearings.venueToBeAnnounced"
  | "hearings.submissionSingular"
  | "hearings.submissionPlural"
  // Hearing detail page
  | "hearing.loading"
  | "hearing.notFound"
  | "hearing.details"
  | "hearing.date"
  | "hearing.submissionDeadline"
  | "hearing.committee"
  | "hearing.submissions"
  | "hearing.closed"
  | "hearing.open"
  | "hearing.notSpecified"
  | "hearing.publicParticipation"
  | "hearing.publicParticipationDesc"
  | "hearing.submitMemo"
  | "hearing.submissionsClosed"
  | "hearing.documents"
  | "hearing.venueToBeAnnounced"
  | "hearing.submit.title"
  | "hearing.submit.subject"
  | "hearing.submit.organization"
  | "hearing.submit.phone"
  | "hearing.submit.memorandum"
  | "hearing.submit.pdf"
  | "hearing.submit.submitting"
  | "hearing.submit.submit"
  | "hearing.submit.success"
  // Calendar page
  | "calendar.title"
  | "calendar.sub"
  | "calendar.publishedSittings"
  | "calendar.selectedDate"
  | "calendar.thisMonth"
  | "calendar.clear"
  | "calendar.loading"
  | "calendar.noSittings"
  | "calendar.billSingular"
  | "calendar.billPlural"
  | "calendar.motionSingular"
  | "calendar.motionPlural"
  | "calendar.documentSingular"
  | "calendar.documentPlural"
  | "calendar.venueToBeAnnounced"
  // Sitting detail page
  | "sitting.loading"
  | "sitting.notFound"
  | "sitting.sittingCalendar"
  | "sitting.legislativeBusiness"
  | "sitting.bills"
  | "sitting.motions"
  | "sitting.noBills"
  | "sitting.noMotions"
  | "sitting.documents"
  | "sitting.noDocuments"
  | "sitting.attendance"
  | "sitting.venueToBeAnnounced"
  // Documents page
  | "docs.title"
  | "docs.documentSingular"
  | "docs.documentPlural"
  | "docs.docsSubSuffix"
  | "docs.searchPlaceholder"
  | "docs.allDocuments"
  | "docs.relatedTo"
  | "docs.loading"
  | "docs.noMatch"
  | "docs.nonePublished"
  // Search page
  | "search.title"
  | "search.sub"
  | "search.typePrompt"
  | "search.searching"
  | "search.resultSingular"
  | "search.resultPlural"
  | "search.for"
  | "search.noResults"
  | "search.noResultsHint"
  | "search.topResults"
  | "search.unavailable"
  // Contact page
  | "contact.title"
  | "contact.sub"
  | "contact.sendMessage"
  | "contact.writeTo"
  | "contact.fullName"
  | "contact.yourName"
  | "contact.emailAddress"
  | "contact.subject"
  | "contact.subjectPlaceholder"
  | "contact.message"
  | "contact.messagePlaceholder"
  | "contact.sentTo"
  | "contact.sendBtn"
  | "contact.prepared"
  | "contact.preparedDesc"
  | "contact.sendAnother"
  | "contact.assemblyOffice"
  | "contact.address"
  | "contact.officeHours"
  | "contact.generalEnquiries"
  | "contact.departments"
  | "contact.writeMember"
  | "contact.writeMemberDesc"
  | "contact.browseMembers"
  | "contact.required"
  | "contact.validEmail"
  | "contact.minChars"
  // Accessibility page
  | "a11y.title"
  | "a11y.sub"
  | "a11y.commitment"
  | "a11y.accessibleByDesign"
  | "a11y.commitmentDesc1"
  | "a11y.commitmentDesc2"
  | "a11y.features"
  | "a11y.whatWeSupport"
  | "a11y.bilingual"
  | "a11y.bilingualDesc"
  | "a11y.screenReader"
  | "a11y.screenReaderDesc"
  | "a11y.keyboard"
  | "a11y.keyboardDesc"
  | "a11y.contrast"
  | "a11y.contrastDesc"
  | "a11y.responsive"
  | "a11y.responsiveDesc"
  | "a11y.standards"
  | "a11y.technicalCompliance"
  | "a11y.knownLimitations"
  | "a11y.knownLimitationsDesc1"
  | "a11y.knownLimitationsDesc2"
  | "a11y.reportIssue"
  | "a11y.reportIssueDesc"
  | "a11y.contactUs"
  | "a11y.openGovt"
  | "a11y.openGovtDesc"
  // Account / constituent dashboard
  | "account.loginOrRegister"
  | "account.signInDesc"
  | "account.login"
  | "account.register"
  | "account.name"
  | "account.email"
  | "account.password"
  | "account.constituencyLocation"
  | "account.constituencyDesc"
  | "account.lga"
  | "account.selectLga"
  | "account.ward"
  | "account.selectWard"
  | "account.pollingUnit"
  | "account.selectPollingUnit"
  | "account.pleaseWait"
  | "account.constituentDashboard"
  | "account.logout"
  | "account.navigation"
  | "account.nav.overview"
  | "account.nav.myBills"
  | "account.nav.messages"
  | "account.nav.hearings"
  | "account.nav.subscriptions"
  | "account.nav.profile"
  | "account.nav.security"
  | "account.billsTracked"
  | "account.followingLegislation"
  | "account.awaitingAssent"
  | "account.passedPendingAssent"
  | "account.assented"
  | "account.signedIntoLaw"
  | "account.withdrawn"
  | "account.removedFromConsideration"
  | "account.notifications"
  | "account.unreadSuffix"
  | "account.notifsDesc"
  | "account.trackedBills"
  | "account.trackedSuffix"
  | "account.notFollowingAny"
  | "account.browseBills"
  | "account.unfollow"
  | "account.writeToRep"
  | "account.noPollingUnit"
  | "account.findingRep"
  | "account.priority"
  | "account.normal"
  | "account.high"
  | "account.urgent"
  | "account.subject"
  | "account.subjectPlaceholder"
  | "account.messageLabel"
  | "account.messagePlaceholder"
  | "account.sending"
  | "account.sendMessage"
  | "account.messageHistory"
  | "account.threadSingular"
  | "account.threadPlural"
  | "account.noMessages"
  | "account.selectMessage"
  | "account.you"
  | "account.addFollowup"
  | "account.reply"
  | "account.myHearings"
  | "account.memoranda"
  | "account.noHearings"
  | "account.addSubscription"
  | "account.subscriptionType"
  | "account.subscribeBtn"
  | "account.subscribing"
  | "account.yourSubscriptions"
  | "account.activeSubscriptionSingular"
  | "account.activeSubscriptionPlural"
  | "account.type"
  | "account.details"
  | "account.numBills"
  | "account.added"
  | "account.noSubscriptions"
  | "account.myProfile"
  | "account.constituent"
  | "account.fullName"
  | "account.yourFullName"
  | "account.constituency"
  | "account.locationNote"
  | "account.shortBio"
  | "account.optional"
  | "account.bioPlaceholder"
  | "account.uploading"
  | "account.changePhoto"
  | "account.saveChanges"
  | "account.saving"
  | "account.profileUpdated"
  | "account.security"
  | "account.passwordProtected"
  | "account.passwordDesc";

type I18nContextValue = {
  language: Language;
  setLanguage: (language: Language) => void;
  t: (key: TranslationKey) => string;
};

const STORAGE_KEY = "legistrack_language";

const translations: Record<Language, Record<TranslationKey, string>> = {
  en: {
    "language.label": "Language",
    "language.english": "English",
    "language.hausa": "Hausa",
    "nav.home": "Home",
    "nav.bills": "Bills",
    "nav.motions": "Motions",
    "nav.members": "Members",
    "nav.committees": "Committees",
    "nav.hearings": "Hearings",
    "nav.calendar": "Calendar",
    "nav.documents": "Documents",
    "nav.analytics": "Analytics",
    "chrome.search": "Search",
    "chrome.notifications": "Notifications",
    "chrome.signIn": "Sign in",
    "chrome.accessibility": "Accessibility",
    "chrome.contact": "Contact",
    "brand.title": "Katsina LegisTrack",
    "brand.subtitle": "House of Assembly",
    "footer.tagline": "Track Bills. Follow Motions. Understand the Assembly.",
    "footer.description": "A public window into legislative activity in Katsina State - bills, motions, committees and the members who serve.",
    "footer.explore": "Explore",
    "footer.transparency": "Transparency",
    "footer.sittingCalendar": "Sitting calendar",
    "footer.hansardArchive": "Hansard archive",
    "footer.openData": "Open data & API",
    "footer.foiRequests": "FOI requests",
    "footer.visitAssembly": "Visit the Assembly",
    "footer.writeMember": "Write to a member",
    "footer.pressOffice": "Press office",
    "footer.copyright": "2026 Katsina State House of Assembly",
    // Home page
    "home.heroTitle": "Track Bills. Follow Motions.",
    "home.heroTitleSpan": "Understand the Assembly.",
    "home.heroLead": "Access structured, up-to-date information on bills, motions, committees, and members of the Katsina State House of Assembly in one place.",
    "home.scrollDown": "SCROLL DOWN",
    "home.billsIntroduced": "Bills Introduced",
    "home.billsPassed": "Bills Passed",
    "home.motionsFiled": "Motions Filed",
    "home.assemblyMembers": "Assembly Members",
    "home.latestBills": "Latest Bills",
    "home.recentlyIntroduced": "Recently introduced",
    "home.viewAll": "View all",
    "home.noBillsYet": "No bills published yet.",
    "home.seeAll": "See all",
    "home.billsSuffix": "bills",
    "home.recentMotions": "Recent Motions",
    "home.onTheFloor": "On the floor",
    "home.noMotionsYet": "No motions published yet.",
    "home.allMotions": "All motions",
    "home.featuredCommittees": "Featured Committees",
    "home.whereWorkGetsDone": "Where the work gets done",
    "home.allCommittees": "All committees",
    "home.lastUpdated": "Last Updated:",
    "home.house": "HOUSE",
    "home.cta.badge": "Open Government Initiative",
    "home.cta.title": "Follow every bill from introduction to assent",
    "home.cta.body": "LegisTrack makes Katsina State Assembly records accessible to every citizen. Create a free account to save bills, receive notifications on key votes, and contact your representative directly.",
    "home.cta.createAccount": "Create free account",
    "home.cta.browseAll": "Browse all bills",
    "home.committee.chair": "Chair",
    "home.committee.report": "report",
    "home.committee.reports": "reports",
    "home.committee.member": "member",
    "home.committee.members": "members",
    // Stage labels
    "stage.FIRST_READING": "First Reading",
    "stage.SECOND_READING": "Second Reading",
    "stage.COMMITTEE_REVIEW": "Committee Stage",
    "stage.THIRD_READING": "Third Reading",
    "stage.PASSED": "Passed",
    "stage.ASSENTED": "Assented",
    "stage.WITHDRAWN": "Withdrawn",
    "stage.REJECTED": "Rejected",
    "stage.DRAFT": "Draft",
    "stage.PROPOSED": "Proposed",
    "stage.DEBATED": "Debated",
    "stage.ADOPTED": "Adopted",
    "stage.PENDING": "Pending",
    "stage.SCHEDULED": "Scheduled",
    "stage.ONGOING": "Ongoing",
    "stage.CONCLUDED": "Concluded",
    "stage.CANCELLED": "Cancelled",
    "stage.HELD": "Held",
    "stage.POSTPONED": "Postponed",
    // Bill detail page
    "bill.loading": "Loading bill…",
    "bill.notFound": "Bill not found or not yet published.",
    "bill.backToBills": "← Back to bills",
    "bill.viewDocuments": "View Documents",
    "bill.follow": "Follow Bill",
    "bill.following": "Following",
    "bill.saving": "Saving…",
    "bill.share": "Share",
    "bill.myBills": "My Bills",
    "bill.introduced": "Introduced",
    "bill.currentStage": "Current Stage",
    "bill.sponsoredBy": "Sponsored By",
    "bill.lastUpdated": "Last Updated",
    "bill.whatThisMeans": "What this bill means",
    "bill.inPlainLanguage": "In plain language",
    "bill.legislativeJourney": "Legislative Journey",
    "bill.stageHistory": "Stage History",
    "bill.stageSingular": "stage recorded",
    "bill.stagePlural": "stages recorded",
    "bill.noStageHistory": "No stage history recorded yet.",
    "bill.documents": "Documents",
    "bill.fileSingular": "file",
    "bill.filePlural": "files",
    "bill.primarySponsor": "Primary Sponsor",
    "bill.stayUpdated": "Stay Updated",
    "bill.getNotifiedStart": "Get notified when ",
    "bill.getNotifiedEnd": " advances through a new reading stage or receives updates.",
    "bill.followThisBill": "Follow This Bill",
    "bill.followingThisBill": "Following This Bill",
    "bill.billDetails": "Bill Details",
    "bill.billNumber": "Bill Number",
    "bill.category": "Category",
    "bill.status": "Status",
    "bill.lastAction": "Last Action",
    "bill.shareThisBill": "Share This Bill",
    "bill.spreadAwareness": "Spread awareness about this bill with your community.",
    "bill.subscribe.billUpdates": "Bill Updates",
    "bill.subscribe.followThisBill": "Follow this bill",
    "bill.subscribe.copyStart": "Create a public LegisTrack account or sign in to track progress on ",
    "bill.subscribe.register": "Register",
    "bill.subscribe.login": "Login",
    "bill.subscribe.name": "Name",
    "bill.subscribe.email": "Email address",
    "bill.subscribe.password": "Password",
    "bill.subscribe.subscribing": "Subscribing...",
    "bill.subscribe.subscribe": "Subscribe",
    "bill.docs.relatedDocuments": "Related Documents",
    "bill.docs.noDownloads": "There are no available downloads yet. Check back later.",
    "bill.docs.back": "Back",
    "bill.docs.open": "Open",
    "bill.share.shareTitle": "Share Bill",
    "bill.share.copyLink": "Copy link",
    "bill.share.linkCopied": "Link copied",
    "bill.enquiries.title": "Questions or Enquiries",
    "bill.enquiries.emailPlaceholder": "Your email address",
    "bill.enquiries.messagePlaceholder": "Message",
    "bill.enquiries.send": "Send Message",
    "bill.enquiries.sent": "Message prepared",
    // Bills list page
    "bills.title": "Bills",
    "bills.sortedByRecent": "bills · sorted by most recent.",
    "bills.exportCsv": "Export CSV",
    "bills.subscribe": "Subscribe",
    "bills.filters": "Filters",
    "bills.clearAll": "Clear all",
    "bills.filterStatus": "Status",
    "bills.filterCategory": "Category",
    "bills.searchPlaceholder": "Search bills by title or number…",
    "bills.loading": "Loading bills…",
    "bills.noMatch": "No bills match your filters.",
    "bills.nonePublished": "No bills published yet.",
    "bills.showing": "Showing",
    "bills.of": "of",
    "bills.house": "HOUSE",
    "bills.lastUpdated": "Last Updated:",
    // Members list page
    "members.title": "House Members",
    "members.memberSingular": "member",
    "members.memberPlural": "members",
    "members.searchPlaceholder": "Search by name, constituency or role…",
    "members.allParties": "All parties",
    "members.clearFilters": "Clear filters",
    "members.loading": "Loading members…",
    "members.principalOfficers": "Principal Officers",
    "members.otherMembers": "Other Members",
    "members.noMatch": "No members match your filters.",
    "members.nonePublished": "No members published yet.",
    "members.sort.nameAsc": "Name A–Z",
    "members.sort.nameDesc": "Name Z–A",
    "members.sort.constituency": "Constituency",
    // Member detail page
    "member.loading": "Loading member profile…",
    "member.notFound": "Member not found.",
    "member.backToMembers": "← Back to members",
    "member.ofHouse": "Member of the House",
    "member.biography": "Biography",
    "member.committeeMemberships": "Committee Memberships",
    "member.sponsoredBills": "Sponsored Bills",
    "member.writeTo": "Write to member",
    "member.compose.writeToPrefix": "Write to ",
    "member.compose.mustSignIn": "You must be signed in to write to a member.",
    "member.compose.signIn": "Sign in or register",
    "member.compose.subject": "Subject",
    "member.compose.subjectPlaceholder": "Brief subject line",
    "member.compose.message": "Message",
    "member.compose.messagePlaceholderPrefix": "Write your message to ",
    "member.compose.priority": "Priority",
    "member.compose.normal": "Normal",
    "member.compose.high": "High",
    "member.compose.urgent": "Urgent",
    "member.compose.sending": "Sending…",
    "member.compose.send": "Send message",
    "member.compose.cancel": "Cancel",
    "member.compose.sent": "Message sent. You can track replies in your account.",
    "member.compose.viewMessages": "View my messages",
    // Motions page
    "motions.title": "Motions",
    "motions.publishedSuffix": "published motions in the system.",
    "motions.export": "Export",
    "motions.subscribe": "Subscribe",
    "motions.tabAll": "All",
    "motions.searchPlaceholder": "Search motions or sponsors…",
    "motions.loading": "Loading motions…",
    "motions.noMatch": "No motions match your filters.",
    "motions.nonePublished": "No motions published yet.",
    // Committees page
    "committees.title": "Committees",
    "committees.sub": "Standing committees, memberships, reports and public hearing activity across the selected Assembly.",
    "committees.kpis.committees": "Committees",
    "committees.kpis.memberships": "Memberships",
    "committees.kpis.reportsHearings": "Reports & hearings",
    "committees.loading": "Loading committees…",
    "committees.nonePublished": "No committees published yet.",
    "committees.allLabel": "All committees",
    "committees.standing": "Standing Committee",
    "committees.chairperson": "Chairperson",
    "committees.stats.members": "Members",
    "committees.stats.hearingsYtd": "Hearings YTD",
    "committees.stats.reportsIssued": "Reports issued",
    "committees.memberSingular": "member",
    "committees.memberPlural": "members",
    "committees.reportSingular": "report",
    "committees.reportPlural": "reports",
    // Hearings list page
    "hearings.title": "Public Hearings",
    "hearings.sub": "Follow committee hearings and submit memoranda on published legislative business.",
    "hearings.tabAll": "All",
    "hearings.loading": "Loading public hearings...",
    "hearings.noMatch": "No public hearings match this view.",
    "hearings.venueToBeAnnounced": "Venue to be announced",
    "hearings.submissionSingular": "submission",
    "hearings.submissionPlural": "submissions",
    // Hearing detail page
    "hearing.loading": "Loading hearing...",
    "hearing.notFound": "Public hearing not found.",
    "hearing.details": "Hearing Details",
    "hearing.date": "Date",
    "hearing.submissionDeadline": "Submission deadline",
    "hearing.committee": "Committee",
    "hearing.submissions": "Submissions",
    "hearing.closed": "Closed",
    "hearing.open": "Open",
    "hearing.notSpecified": "Not specified",
    "hearing.publicParticipation": "Public Participation",
    "hearing.publicParticipationDesc": "Logged-in constituents can submit a private memorandum for committee review.",
    "hearing.submitMemo": "Submit Memorandum",
    "hearing.submissionsClosed": "Submissions Closed",
    "hearing.documents": "Documents",
    "hearing.venueToBeAnnounced": "Venue to be announced",
    "hearing.submit.title": "Submit Memorandum",
    "hearing.submit.subject": "Subject",
    "hearing.submit.organization": "Organization (optional)",
    "hearing.submit.phone": "Phone (optional)",
    "hearing.submit.memorandum": "Memorandum",
    "hearing.submit.pdf": "PDF attachment (optional)",
    "hearing.submit.submitting": "Submitting...",
    "hearing.submit.submit": "Submit",
    "hearing.submit.success": "Memorandum submitted successfully.",
    // Calendar page
    "calendar.title": "Sitting Calendar",
    "calendar.sub": "Follow scheduled plenary sittings, order papers, proceedings and related legislative business.",
    "calendar.publishedSittings": "Published Sittings",
    "calendar.selectedDate": "Selected date",
    "calendar.thisMonth": "This month",
    "calendar.clear": "Clear",
    "calendar.loading": "Loading calendar...",
    "calendar.noSittings": "No published sittings for this view.",
    "calendar.billSingular": "bill",
    "calendar.billPlural": "bills",
    "calendar.motionSingular": "motion",
    "calendar.motionPlural": "motions",
    "calendar.documentSingular": "document",
    "calendar.documentPlural": "documents",
    "calendar.venueToBeAnnounced": "Venue to be announced",
    // Sitting detail page
    "sitting.loading": "Loading sitting...",
    "sitting.notFound": "Sitting not found.",
    "sitting.sittingCalendar": "Sitting Calendar",
    "sitting.legislativeBusiness": "Legislative business",
    "sitting.bills": "Bills",
    "sitting.motions": "Motions",
    "sitting.noBills": "No bills linked to this sitting.",
    "sitting.noMotions": "No motions linked to this sitting.",
    "sitting.documents": "Documents",
    "sitting.noDocuments": "No published documents yet.",
    "sitting.attendance": "Attendance",
    "sitting.venueToBeAnnounced": "Venue to be announced",
    // Documents page
    "docs.title": "Documents Archive",
    "docs.documentSingular": "public document",
    "docs.documentPlural": "public documents",
    "docs.docsSubSuffix": "bills, committee reports, and more.",
    "docs.searchPlaceholder": "Search documents by title or filename…",
    "docs.allDocuments": "All documents",
    "docs.relatedTo": "Related to:",
    "docs.loading": "Loading documents…",
    "docs.noMatch": "No documents match your filters.",
    "docs.nonePublished": "No documents published yet.",
    // Search page
    "search.title": "Search legislative records",
    "search.sub": "Search bills, motions, members, committees, sessions and documents within a selected assembly.",
    "search.typePrompt": "Type a keyword above to search across all published legislative records.",
    "search.searching": "Searching...",
    "search.resultSingular": "result",
    "search.resultPlural": "results",
    "search.for": "for",
    "search.noResults": "No results found for",
    "search.noResultsHint": "Try a bill number, sponsor name, constituency, committee, motion reference, or document title.",
    "search.topResults": "Top results",
    "search.unavailable": "Search is temporarily unavailable. Please try again.",
    // Contact page
    "contact.title": "Contact",
    "contact.sub": "Reach the Katsina State House of Assembly. We respond to all enquiries within 5 working days.",
    "contact.sendMessage": "Send a Message",
    "contact.writeTo": "Write to us",
    "contact.fullName": "Full name",
    "contact.yourName": "Your name",
    "contact.emailAddress": "Email address",
    "contact.subject": "Subject",
    "contact.subjectPlaceholder": "What is your message about?",
    "contact.message": "Message",
    "contact.messagePlaceholder": "Write your message here (at least 20 characters)...",
    "contact.sentTo": "Message will be sent to",
    "contact.sendBtn": "Send message",
    "contact.prepared": "Message prepared",
    "contact.preparedDesc": "Your email client should have opened with the message ready to send. We'll respond to your enquiry within 5 working days.",
    "contact.sendAnother": "Send another message",
    "contact.assemblyOffice": "Assembly Office",
    "contact.address": "Address",
    "contact.officeHours": "Office Hours",
    "contact.generalEnquiries": "General enquiries",
    "contact.departments": "Departments",
    "contact.writeMember": "Write to your Member",
    "contact.writeMemberDesc": "Find your constituency representative and contact them directly through their profile.",
    "contact.browseMembers": "Browse members",
    "contact.required": "Required",
    "contact.validEmail": "Valid email required",
    "contact.minChars": "At least 20 characters",
    // Accessibility page
    "a11y.title": "Accessibility",
    "a11y.sub": "Our commitment to making LegisTrack accessible to every citizen of Katsina State.",
    "a11y.commitment": "Our Commitment",
    "a11y.accessibleByDesign": "Accessible by design",
    "a11y.commitmentDesc1": "LegisTrack is built to ensure that every citizen of Katsina State can follow and engage with their legislature, regardless of ability or assistive technology. We are committed to conforming to the Web Content Accessibility Guidelines (WCAG) 2.1 Level AA standard.",
    "a11y.commitmentDesc2": "This accessibility statement was last reviewed on 1 May 2026. We continually test and improve the platform to ensure it meets or exceeds accessibility requirements.",
    "a11y.features": "Features",
    "a11y.whatWeSupport": "What we support",
    "a11y.bilingual": "Bilingual support",
    "a11y.bilingualDesc": "All core content is available in both English and Hausa. Use the language switcher in the top bar to toggle between languages at any time.",
    "a11y.screenReader": "Screen reader compatibility",
    "a11y.screenReaderDesc": "Pages use semantic HTML5 landmarks, ARIA labels, and meaningful alt text to ensure compatibility with NVDA, JAWS, VoiceOver, and TalkBack.",
    "a11y.keyboard": "Keyboard navigation",
    "a11y.keyboardDesc": "All interactive elements — navigation, filters, forms, and modals — are fully reachable and operable using only a keyboard. Focus indicators are clearly visible throughout.",
    "a11y.contrast": "Colour contrast",
    "a11y.contrastDesc": "Text and interactive elements meet or exceed WCAG AA contrast ratios. Status badges and stage labels always include text — never colour alone — to convey meaning.",
    "a11y.responsive": "Responsive design",
    "a11y.responsiveDesc": "The platform adapts to any screen size, from mobile phones to large desktop monitors. Touch targets are sized for comfortable mobile use.",
    "a11y.standards": "Standards",
    "a11y.technicalCompliance": "Technical compliance",
    "a11y.knownLimitations": "Known Limitations",
    "a11y.knownLimitationsDesc1": "Some older PDF documents in the archive may not be fully accessible to screen readers. We are working to remediate these documents over time.",
    "a11y.knownLimitationsDesc2": "Embedded third-party maps and external links are outside our direct control; we aim to provide text-based alternatives where possible.",
    "a11y.reportIssue": "Report an Issue",
    "a11y.reportIssueDesc": "If you encounter an accessibility barrier on LegisTrack, we want to hear about it. We will respond within 5 working days.",
    "a11y.contactUs": "Contact us",
    "a11y.openGovt": "Open Government",
    "a11y.openGovtDesc": "LegisTrack is part of Katsina State's open government initiative. Public legislative information should be accessible to all.",
    // Account / constituent dashboard
    "account.loginOrRegister": "Login or register",
    "account.signInDesc": "Sign in as a constituent or representative. LegisTrack will open the right dashboard for your account.",
    "account.login": "Login",
    "account.register": "Register",
    "account.name": "Name",
    "account.email": "Email address",
    "account.password": "Password",
    "account.constituencyLocation": "Constituency location",
    "account.constituencyDesc": "This determines the member you can write to from your account.",
    "account.lga": "LGA",
    "account.selectLga": "Select LGA",
    "account.ward": "Ward",
    "account.selectWard": "Select ward",
    "account.pollingUnit": "Polling Unit",
    "account.selectPollingUnit": "Select polling unit",
    "account.pleaseWait": "Please wait...",
    "account.constituentDashboard": "Constituent Dashboard",
    "account.logout": "Logout",
    "account.navigation": "Navigation",
    "account.nav.overview": "Overview",
    "account.nav.myBills": "My Bills",
    "account.nav.messages": "Messages",
    "account.nav.hearings": "Hearing Submissions",
    "account.nav.subscriptions": "Subscriptions",
    "account.nav.profile": "My Profile",
    "account.nav.security": "Security",
    "account.billsTracked": "Bills Tracked",
    "account.followingLegislation": "Following legislation",
    "account.awaitingAssent": "Awaiting Assent",
    "account.passedPendingAssent": "Passed, pending assent",
    "account.assented": "Assented",
    "account.signedIntoLaw": "Signed into law",
    "account.withdrawn": "Withdrawn",
    "account.removedFromConsideration": "Removed from consideration",
    "account.notifications": "Notifications",
    "account.unreadSuffix": "unread",
    "account.notifsDesc": "Notifications for bills and hearings you follow will appear here.",
    "account.trackedBills": "Tracked Bills",
    "account.trackedSuffix": "tracked",
    "account.notFollowingAny": "You are not following any bills yet.",
    "account.browseBills": "Browse bills",
    "account.unfollow": "Unfollow",
    "account.writeToRep": "Write to Representative",
    "account.noPollingUnit": "Your account has no polling unit. Please re-register with your LGA, ward, and polling unit.",
    "account.findingRep": "Finding your representative…",
    "account.priority": "Priority",
    "account.normal": "Normal",
    "account.high": "High",
    "account.urgent": "Urgent",
    "account.subject": "Subject",
    "account.subjectPlaceholder": "What should your representative know?",
    "account.messageLabel": "Message",
    "account.messagePlaceholder": "Write clearly and respectfully.",
    "account.sending": "Sending…",
    "account.sendMessage": "Send Message",
    "account.messageHistory": "Message History",
    "account.threadSingular": "thread",
    "account.threadPlural": "threads",
    "account.noMessages": "No messages yet.",
    "account.selectMessage": "Select a message to view the conversation.",
    "account.you": "You",
    "account.addFollowup": "Add a follow-up…",
    "account.reply": "Reply",
    "account.myHearings": "My Hearing Submissions",
    "account.memoranda": "memoranda",
    "account.noHearings": "No hearing memoranda submitted yet.",
    "account.addSubscription": "Add Subscription",
    "account.subscriptionType": "Subscription Type",
    "account.subscribeBtn": "Subscribe",
    "account.subscribing": "Subscribing…",
    "account.yourSubscriptions": "Your Subscriptions",
    "account.activeSubscriptionSingular": "active subscription",
    "account.activeSubscriptionPlural": "active subscriptions",
    "account.type": "Type",
    "account.details": "Details",
    "account.numBills": "# Bills",
    "account.added": "Added",
    "account.noSubscriptions": "No subscriptions yet. Add one above.",
    "account.myProfile": "My Profile",
    "account.constituent": "Constituent",
    "account.fullName": "Full Name",
    "account.yourFullName": "Your full name",
    "account.constituency": "Constituency",
    "account.locationNote": "Location is set at registration and cannot be changed here.",
    "account.shortBio": "Short bio",
    "account.optional": "optional",
    "account.bioPlaceholder": "A few words about yourself…",
    "account.uploading": "Uploading…",
    "account.changePhoto": "Change photo",
    "account.saveChanges": "Save changes",
    "account.saving": "Saving…",
    "account.profileUpdated": "Profile updated successfully.",
    "account.security": "Security",
    "account.passwordProtected": "Password-protected account",
    "account.passwordDesc": "Sessions use JWT authentication. Password change and email verification can be added once mail service is configured.",
  },
  ha: {
    "language.label": "Harshe",
    "language.english": "Turanci",
    "language.hausa": "Hausa",
    "nav.home": "Gida",
    "nav.bills": "Kudirin Doka",
    "nav.motions": "Kuduri",
    "nav.members": "Mambobi",
    "nav.committees": "Kwamitoci",
    "nav.hearings": "Jin Ra'ayin Jama'a",
    "nav.calendar": "Jadawali",
    "nav.documents": "Takardu",
    "nav.analytics": "Nazari",
    "chrome.search": "Bincike",
    "chrome.notifications": "Sanarwa",
    "chrome.signIn": "Shiga",
    "chrome.accessibility": "Saukin Amfani",
    "chrome.contact": "Tuntuba",
    "brand.title": "Katsina LegisTrack",
    "brand.subtitle": "Majalisar Dokokin Jiha",
    "footer.tagline": "Bibiya kudirin doka. Bi kuduri. Fahimci Majalisa.",
    "footer.description": "Taga ce ta jama'a zuwa ayyukan majalisar dokokin Jihar Katsina - kudirin doka, kuduri, kwamitoci da mambobin da ke wakilta.",
    "footer.explore": "Bincika",
    "footer.transparency": "Bayyananniyar Aiki",
    "footer.sittingCalendar": "Jadawalin zama",
    "footer.hansardArchive": "Taskar Hansard",
    "footer.openData": "Bayanan bude & API",
    "footer.foiRequests": "Neman bayanai",
    "footer.visitAssembly": "Ziyarci Majalisa",
    "footer.writeMember": "Rubuta wa memba",
    "footer.pressOffice": "Ofishin yada labarai",
    "footer.copyright": "2026 Majalisar Dokokin Jihar Katsina",
    // Home page
    "home.heroTitle": "Bibiya Kudirin Doka. Bi Kuduri.",
    "home.heroTitleSpan": "Fahimci Majalisa.",
    "home.heroLead": "Samu bayanai masu tsari da na zamani kan kudirin doka, kuduri, kwamitoci, da mambobin Majalisar Dokokin Jihar Katsina a wuri guda.",
    "home.scrollDown": "KASA",
    "home.billsIntroduced": "Kudirin Doka da aka Gabatar",
    "home.billsPassed": "Kudirin Doka da suka Wuce",
    "home.motionsFiled": "Kuduri da aka Gabatar",
    "home.assemblyMembers": "Mambobin Majalisa",
    "home.latestBills": "Sabon Kudirin Doka",
    "home.recentlyIntroduced": "An gabatar kwanan nan",
    "home.viewAll": "Duba duka",
    "home.noBillsYet": "Ba a buga kudirin doka tukuna.",
    "home.seeAll": "Duba duka",
    "home.billsSuffix": "kudirin doka",
    "home.recentMotions": "Kwanan nan Kuduri",
    "home.onTheFloor": "A kan taron",
    "home.noMotionsYet": "Ba a buga kuduri tukuna.",
    "home.allMotions": "Dukan kuduri",
    "home.featuredCommittees": "Kwamitoci na Musamman",
    "home.whereWorkGetsDone": "Inda aikin ke gudana",
    "home.allCommittees": "Dukan kwamitoci",
    "home.lastUpdated": "Sabuntawa ta Ƙarshe:",
    "home.house": "MAJALISAR",
    "home.cta.badge": "Manufar Gwamnatin Bude Kofa",
    "home.cta.title": "Bi kowane kudirin doka daga gabatarwa zuwa amincewa",
    "home.cta.body": "LegisTrack yana sa rikodin Majalisa na Jihar Katsina ya zama sauƙi ga kowane ɗan ƙasa. Ƙirƙiri asusun kyauta don ajiye kudirin doka, karɓar sanarwa kan zaɓen muhimmanci, da tuntuɓar wakilinku kai tsaye.",
    "home.cta.createAccount": "Ƙirƙiri asusun kyauta",
    "home.cta.browseAll": "Duba dukan kudirin doka",
    "home.committee.chair": "Shugaba",
    "home.committee.report": "rahoto",
    "home.committee.reports": "rahoto",
    "home.committee.member": "memba",
    "home.committee.members": "mambobi",
    // Stage labels
    "stage.FIRST_READING": "Karatu na Farko",
    "stage.SECOND_READING": "Karatu na Biyu",
    "stage.COMMITTEE_REVIEW": "Mataki na Kwamiti",
    "stage.THIRD_READING": "Karatu na Uku",
    "stage.PASSED": "Ya Wuce",
    "stage.ASSENTED": "An Amince",
    "stage.WITHDRAWN": "An Janye",
    "stage.REJECTED": "An Ki",
    "stage.DRAFT": "Daftari",
    "stage.PROPOSED": "An Gabatar",
    "stage.DEBATED": "An Yi Muhawara",
    "stage.ADOPTED": "An Ɗauka",
    "stage.PENDING": "Ana Jira",
    "stage.SCHEDULED": "An Shirya",
    "stage.ONGOING": "Ana Ci Gaba",
    "stage.CONCLUDED": "Ya Ƙare",
    "stage.CANCELLED": "An Soke",
    "stage.HELD": "An Yi",
    "stage.POSTPONED": "An Jinkirta",
    // Bill detail page
    "bill.loading": "Ana loda kudirin doka…",
    "bill.notFound": "Ba a sami kudirin doka ba ko ba a buga shi ba tukuna.",
    "bill.backToBills": "← Koma kudirin doka",
    "bill.viewDocuments": "Duba Takardu",
    "bill.follow": "Bi Kudirin Doka",
    "bill.following": "Ana Bibiya",
    "bill.saving": "Ana ajiya…",
    "bill.share": "Raba",
    "bill.myBills": "Kudirin Dokana",
    "bill.introduced": "An Gabatar",
    "bill.currentStage": "Mataki na Yanzu",
    "bill.sponsoredBy": "Mai Tallafawa",
    "bill.lastUpdated": "Sabuntawa ta Ƙarshe",
    "bill.whatThisMeans": "Abin da kudirin doka ke nufi",
    "bill.inPlainLanguage": "Da yaren sauƙi",
    "bill.legislativeJourney": "Tafiyar Majalisar",
    "bill.stageHistory": "Tarihin Mataki",
    "bill.stageSingular": "mataki an yi rikordi",
    "bill.stagePlural": "mataki an yi rikordi",
    "bill.noStageHistory": "Ba a yi rikordin tarihin mataki ba tukuna.",
    "bill.documents": "Takardu",
    "bill.fileSingular": "fayil",
    "bill.filePlural": "fayiloli",
    "bill.primarySponsor": "Babban Mai Tallafawa",
    "bill.stayUpdated": "Kasance Da Sabuntawa",
    "bill.getNotifiedStart": "Samu sanarwa lokacin da ",
    "bill.getNotifiedEnd": " ya ci gaba zuwa mataki sabon karatu ko ya karbi sabuntawa.",
    "bill.followThisBill": "Bi Wannan Kudirin Doka",
    "bill.followingThisBill": "Ana Bibiyar Wannan Kudirin Doka",
    "bill.billDetails": "Cikakkun Bayanai",
    "bill.billNumber": "Lambar Kudirin Doka",
    "bill.category": "Nau'i",
    "bill.status": "Matsayi",
    "bill.lastAction": "Aiki na Ƙarshe",
    "bill.shareThisBill": "Raba Wannan Kudirin Doka",
    "bill.spreadAwareness": "Yada wayar da kai game da wannan kudirin doka a cikin al'ummarka.",
    "bill.subscribe.billUpdates": "Sabuntawar Kudirin Doka",
    "bill.subscribe.followThisBill": "Bi wannan kudirin doka",
    "bill.subscribe.copyStart": "Ƙirƙiri asusu na jama'a na LegisTrack ko shiga don bibiyar ci gaban ",
    "bill.subscribe.register": "Yi Rajista",
    "bill.subscribe.login": "Shiga",
    "bill.subscribe.name": "Suna",
    "bill.subscribe.email": "Adireshin imel",
    "bill.subscribe.password": "Kalmar sirri",
    "bill.subscribe.subscribing": "Ana subscribing...",
    "bill.subscribe.subscribe": "Bi",
    "bill.docs.relatedDocuments": "Takardu masu alaƙa",
    "bill.docs.noDownloads": "Babu sauke-sauke da ake samu tukuna. Duba daga baya.",
    "bill.docs.back": "Koma",
    "bill.docs.open": "Bude",
    "bill.share.shareTitle": "Raba Kudirin Doka",
    "bill.share.copyLink": "Kwafi hanyar haɗi",
    "bill.share.linkCopied": "An kwafi hanyar haɗi",
    "bill.enquiries.title": "Tambayoyi ko Buƙatun Bayani",
    "bill.enquiries.emailPlaceholder": "Adireshin imel ɗinka",
    "bill.enquiries.messagePlaceholder": "Sako",
    "bill.enquiries.send": "Aika Sako",
    "bill.enquiries.sent": "An shirya sako",
    // Bills list page
    "bills.title": "Kudirin Doka",
    "bills.sortedByRecent": "kudirin doka · daidai da na baya-bayan nan.",
    "bills.exportCsv": "Fitar da CSV",
    "bills.subscribe": "Yi Rijista",
    "bills.filters": "Tace",
    "bills.clearAll": "Share duka",
    "bills.filterStatus": "Matsayi",
    "bills.filterCategory": "Nau'i",
    "bills.searchPlaceholder": "Bincika kudirin doka ta take ko lamba…",
    "bills.loading": "Ana loda kudirin doka…",
    "bills.noMatch": "Babu kudirin doka da ya dace da tacewa.",
    "bills.nonePublished": "Ba a buga kudirin doka tukuna.",
    "bills.showing": "Ana nuna",
    "bills.of": "daga",
    "bills.house": "MAJALISAR",
    "bills.lastUpdated": "Sabuntawa ta Ƙarshe:",
    // Members list page
    "members.title": "Mambobin Majalisar",
    "members.memberSingular": "memba",
    "members.memberPlural": "mambobi",
    "members.searchPlaceholder": "Bincika ta suna, mazabu ko mukamin…",
    "members.allParties": "Dukan jam'iyyu",
    "members.clearFilters": "Share tacewa",
    "members.loading": "Ana loda mambobi…",
    "members.principalOfficers": "Manyan Jami'ai",
    "members.otherMembers": "Sauran Mambobi",
    "members.noMatch": "Babu mambobi da suka dace da tacewa.",
    "members.nonePublished": "Ba a buga mambobi tukuna.",
    "members.sort.nameAsc": "Suna A–Z",
    "members.sort.nameDesc": "Suna Z–A",
    "members.sort.constituency": "Mazabu",
    // Member detail page
    "member.loading": "Ana loda bayanin memba…",
    "member.notFound": "Ba a sami memba ba.",
    "member.backToMembers": "← Koma mambobi",
    "member.ofHouse": "Memba na Majalisar",
    "member.biography": "Tarihin Rayuwa",
    "member.committeeMemberships": "Ɗaukar Nauyin Kwamiti",
    "member.sponsoredBills": "Kudirin Doka da Ya Tallafa",
    "member.writeTo": "Rubuta wa memba",
    "member.compose.writeToPrefix": "Rubuta wa ",
    "member.compose.mustSignIn": "Dole ne ka shiga don rubuta wa memba.",
    "member.compose.signIn": "Shiga ko yi rajista",
    "member.compose.subject": "Jigo",
    "member.compose.subjectPlaceholder": "Taƙaicen jigo",
    "member.compose.message": "Sako",
    "member.compose.messagePlaceholderPrefix": "Rubuta sakonka zuwa ",
    "member.compose.priority": "Mahimmanci",
    "member.compose.normal": "Na yau da kullum",
    "member.compose.high": "Mai tsauri",
    "member.compose.urgent": "Na gaggawa",
    "member.compose.sending": "Ana aika…",
    "member.compose.send": "Aika sako",
    "member.compose.cancel": "Soke",
    "member.compose.sent": "An aika sako. Zaka iya bibiyar amsoshi a asusunka.",
    "member.compose.viewMessages": "Duba sakonnana",
    // Motions page
    "motions.title": "Kuduri",
    "motions.publishedSuffix": "kuduri da aka buga a cikin tsarin.",
    "motions.export": "Fitar",
    "motions.subscribe": "Yi Rijista",
    "motions.tabAll": "Duka",
    "motions.searchPlaceholder": "Bincika kuduri ko masu tallafawa…",
    "motions.loading": "Ana loda kuduri…",
    "motions.noMatch": "Babu kuduri da ya dace da tacewa.",
    "motions.nonePublished": "Ba a buga kuduri tukuna.",
    // Committees page
    "committees.title": "Kwamitoci",
    "committees.sub": "Kwamitoci na dindindin, ɗaukar nauyi, rahotanni da ayyukan jin ra'ayin jama'a a fadin Majalisa da aka zaɓa.",
    "committees.kpis.committees": "Kwamitoci",
    "committees.kpis.memberships": "Ɗaukar Nauyi",
    "committees.kpis.reportsHearings": "Rahotanni & jin ra'ayin jama'a",
    "committees.loading": "Ana loda kwamitoci…",
    "committees.nonePublished": "Ba a buga kwamitoci tukuna.",
    "committees.allLabel": "Dukan kwamitoci",
    "committees.standing": "Kwamiti na Dindindin",
    "committees.chairperson": "Shugaban Kwamiti",
    "committees.stats.members": "Mambobi",
    "committees.stats.hearingsYtd": "Jin Ra'ayin Jama'a na Wannan Shekara",
    "committees.stats.reportsIssued": "Rahotanni da aka fitar",
    "committees.memberSingular": "memba",
    "committees.memberPlural": "mambobi",
    "committees.reportSingular": "rahoto",
    "committees.reportPlural": "rahoto",
    // Hearings list page
    "hearings.title": "Jin Ra'ayin Jama'a",
    "hearings.sub": "Bi jin ra'ayin jama'a na kwamiti da kuma shigar da takardun memoranda kan harkokin majalisar da aka buga.",
    "hearings.tabAll": "Duka",
    "hearings.loading": "Ana loda jin ra'ayin jama'a...",
    "hearings.noMatch": "Babu jin ra'ayin jama'a da ya dace da wannan ra'ayi.",
    "hearings.venueToBeAnnounced": "Za a sanar da wuri",
    "hearings.submissionSingular": "shigarwa",
    "hearings.submissionPlural": "shigarwa",
    // Hearing detail page
    "hearing.loading": "Ana loda jin ra'ayin jama'a...",
    "hearing.notFound": "Ba a sami jin ra'ayin jama'a ba.",
    "hearing.details": "Cikakkun Bayanai na Jin Ra'ayin",
    "hearing.date": "Kwanan Wata",
    "hearing.submissionDeadline": "Ƙarshen lokacin shigarwa",
    "hearing.committee": "Kwamiti",
    "hearing.submissions": "Shigarwa",
    "hearing.closed": "An Rufe",
    "hearing.open": "Buɗe",
    "hearing.notSpecified": "Ba a fayyace",
    "hearing.publicParticipation": "Shiga na Jama'a",
    "hearing.publicParticipationDesc": "Mazauna da suka shiga na iya shigar da memorandum na sirri don bita na kwamiti.",
    "hearing.submitMemo": "Shigar da Memorandum",
    "hearing.submissionsClosed": "An Rufe Shigarwa",
    "hearing.documents": "Takardu",
    "hearing.venueToBeAnnounced": "Za a sanar da wuri",
    "hearing.submit.title": "Shigar da Memorandum",
    "hearing.submit.subject": "Jigo",
    "hearing.submit.organization": "Ƙungiya (zaɓi ne)",
    "hearing.submit.phone": "Waya (zaɓi ne)",
    "hearing.submit.memorandum": "Memorandum",
    "hearing.submit.pdf": "Haɗewar PDF (zaɓi ne)",
    "hearing.submit.submitting": "Ana shigarwa...",
    "hearing.submit.submit": "Shigar",
    "hearing.submit.success": "An shigar da memorandum cikin nasara.",
    // Calendar page
    "calendar.title": "Jadawalin Zama",
    "calendar.sub": "Bi zaɓaɓɓun zaman majalisar, takardun umurni, ayyuka da sauran harkokin majalisar da suka danganta.",
    "calendar.publishedSittings": "Zaɓaɓɓun Zamanai",
    "calendar.selectedDate": "Ranar da aka zaɓa",
    "calendar.thisMonth": "Wannan wata",
    "calendar.clear": "Share",
    "calendar.loading": "Ana loda jadawali...",
    "calendar.noSittings": "Babu zamanai da aka buga don wannan ra'ayi.",
    "calendar.billSingular": "kudirin doka",
    "calendar.billPlural": "kudirin doka",
    "calendar.motionSingular": "kuduri",
    "calendar.motionPlural": "kuduri",
    "calendar.documentSingular": "takarda",
    "calendar.documentPlural": "takardu",
    "calendar.venueToBeAnnounced": "Za a sanar da wuri",
    // Sitting detail page
    "sitting.loading": "Ana loda zama...",
    "sitting.notFound": "Ba a sami zama ba.",
    "sitting.sittingCalendar": "Jadawalin Zama",
    "sitting.legislativeBusiness": "Harkokin Majalisar",
    "sitting.bills": "Kudirin Doka",
    "sitting.motions": "Kuduri",
    "sitting.noBills": "Babu kudirin doka da aka haɗa da wannan zama.",
    "sitting.noMotions": "Babu kuduri da aka haɗa da wannan zama.",
    "sitting.documents": "Takardu",
    "sitting.noDocuments": "Ba a buga takardu tukuna.",
    "sitting.attendance": "Halarta",
    "sitting.venueToBeAnnounced": "Za a sanar da wuri",
    // Documents page
    "docs.title": "Taskar Takardu",
    "docs.documentSingular": "takarda ta jama'a",
    "docs.documentPlural": "takardu na jama'a",
    "docs.docsSubSuffix": "kudirin doka, rahotannin kwamiti, da ƙari.",
    "docs.searchPlaceholder": "Bincika takardu ta take ko sunan fayil…",
    "docs.allDocuments": "Dukan takardu",
    "docs.relatedTo": "Mai dangantaka da:",
    "docs.loading": "Ana loda takardu…",
    "docs.noMatch": "Babu takardu da ya dace da tacewa.",
    "docs.nonePublished": "Ba a buga takardu tukuna.",
    // Search page
    "search.title": "Bincika rikodin majalisar",
    "search.sub": "Bincika kudirin doka, kuduri, mambobi, kwamitoci, zamanai da takardu a cikin majalisa da aka zaɓa.",
    "search.typePrompt": "Rubuta kalma a sama don bincika dukan rikodin majalisar da aka buga.",
    "search.searching": "Ana bincike...",
    "search.resultSingular": "sakamako",
    "search.resultPlural": "sakamako",
    "search.for": "na",
    "search.noResults": "Ba a sami sakamako ba na",
    "search.noResultsHint": "Gwada lambar kudirin doka, sunan mai tallafawa, mazabu, kwamiti, lambar kuduri, ko taken takarda.",
    "search.topResults": "Manyan sakamako",
    "search.unavailable": "Bincike bai samuwa a yanzu. Don Allah sake gwadawa.",
    // Contact page
    "contact.title": "Tuntuba",
    "contact.sub": "Tuntuɓi Majalisar Dokokin Jihar Katsina. Muna amsa duk tambayoyi a cikin kwanaki 5 na aiki.",
    "contact.sendMessage": "Aika Sako",
    "contact.writeTo": "Rubuta mana",
    "contact.fullName": "Cikakken Suna",
    "contact.yourName": "Sunanka",
    "contact.emailAddress": "Adireshin imel",
    "contact.subject": "Jigo",
    "contact.subjectPlaceholder": "Me ne sakon naka?",
    "contact.message": "Sako",
    "contact.messagePlaceholder": "Rubuta sakon naka anan (aƙalla haruffa 20)...",
    "contact.sentTo": "Za a aika sako zuwa",
    "contact.sendBtn": "Aika sako",
    "contact.prepared": "An shirya sako",
    "contact.preparedDesc": "Abokin imel ɗinka ya kamata ya buɗe tare da sakon a shirye. Za mu amsa tambayarku a cikin kwanaki 5 na aiki.",
    "contact.sendAnother": "Aika wani sako",
    "contact.assemblyOffice": "Ofishin Majalisa",
    "contact.address": "Adireshi",
    "contact.officeHours": "Awannin Ofis",
    "contact.generalEnquiries": "Tambayoyi na Gaba ɗaya",
    "contact.departments": "Dakunan",
    "contact.writeMember": "Rubuta wa Wakilinka",
    "contact.writeMemberDesc": "Sami wakilin mazabunka ka tuntuɓe shi kai tsaye ta hanyar bayananshi.",
    "contact.browseMembers": "Bincika mambobi",
    "contact.required": "Ana buƙata",
    "contact.validEmail": "Ana buƙatar imel da inganci",
    "contact.minChars": "Aƙalla haruffa 20",
    // Accessibility page
    "a11y.title": "Saukin Amfani",
    "a11y.sub": "Alkawurinmu na sa LegisTrack ya zama sauƙi ga kowane ɗan ƙasar Jihar Katsina.",
    "a11y.commitment": "Alkawurinmu",
    "a11y.accessibleByDesign": "An gina shi da saukin amfani",
    "a11y.commitmentDesc1": "An gina LegisTrack ne don tabbatar da cewa kowane ɗan ƙasar Jihar Katsina zai iya bibiyar majalisa da shiga cikinta, ba tare da la'akari da iyawa ko fasahar taimako ba. Muna da alkawarin bin ka'idodin WCAG 2.1 Matakin AA.",
    "a11y.commitmentDesc2": "An duba wannan sanarwar saukin amfani a ƙarshe a ranar 1 ga Mayu 2026. Muna ci gaba da gwaji da inganta dandalin don tabbatar da cewa ya cika ko ya wuce buƙatun saukin amfani.",
    "a11y.features": "Fasaloli",
    "a11y.whatWeSupport": "Abin da muke tallafawa",
    "a11y.bilingual": "Tallafi na harsuna biyu",
    "a11y.bilingualDesc": "Dukan abun cikin ainihi yana samuwa a cikin Turanci da Hausa. Yi amfani da muyar sauya harshe a mashigin sama don sauya tsakanin harsuna a kowane lokaci.",
    "a11y.screenReader": "Daidaituwa da mai karanta allon",
    "a11y.screenReaderDesc": "Shafukan suna amfani da alamu na HTML5, lakabi na ARIA, da rubutun wuri (alt text) mai ma'ana don tabbatar da daidaituwa da NVDA, JAWS, VoiceOver, da TalkBack.",
    "a11y.keyboard": "Tafiyar da keyboard",
    "a11y.keyboardDesc": "Dukan abubuwan da ake mu'amala da su — hanyar tafiya, tace, fomoci, da modal — za a iya kaiwa gare su da amfani da keyboard kaɗai. Ana iya ganin alamu na mai karanta ba da wahala ba a ko'ina.",
    "a11y.contrast": "Tsayin launi",
    "a11y.contrastDesc": "Rubutu da abubuwan da ake mu'amala da su sun cika ko sun wuce yawan tsayin launi na WCAG AA. Alamun matsayi da lakabi na mataki koyaushe sun haɗa da rubutu — ba launi kaɗai — don isar da ma'ana.",
    "a11y.responsive": "Zanen mai daidaitawa",
    "a11y.responsiveDesc": "Dandalin yana daidaita zuwa kowace girman allon, daga wayoyin hannu zuwa manyan allon kwamfuta. An tsara wuraren taɓawa don amfani mai daɗi a waya.",
    "a11y.standards": "Ka'idoji",
    "a11y.technicalCompliance": "Bin ka'idar fasaha",
    "a11y.knownLimitations": "Iyakoki da aka sani",
    "a11y.knownLimitationsDesc1": "Wasu takardu na PDF na da a cikin taskar na iya rashin isa ga mai karanta allon gaba ɗaya. Muna aiki don gyara waɗannan takardu a hankali.",
    "a11y.knownLimitationsDesc2": "Taswirar ɓangare na uku da aka saka da hanyoyin haɗi na waje suna wajen ikon mu kai tsaye; muna nufin samar da madadin rubutu inda zai yiwu.",
    "a11y.reportIssue": "Bayar da Rahoto kan Matsala",
    "a11y.reportIssueDesc": "Idan ka sami cikas na saukin amfani a LegisTrack, muna son jin game da shi. Za mu amsa a cikin kwanaki 5 na aiki.",
    "a11y.contactUs": "Tuntube mu",
    "a11y.openGovt": "Gwamnatin Bude Kofa",
    "a11y.openGovtDesc": "LegisTrack wani ɓangare ne na manufar gwamnatin bude kofa ta Jihar Katsina. Ya kamata bayanan majalisar na jama'a su zama sauƙi ga kowa.",
    // Account / constituent dashboard
    "account.loginOrRegister": "Shiga ko yi rajista",
    "account.signInDesc": "Shiga a matsayin mazaunin gida ko wakilin jama'a. LegisTrack zai buɗe dashboard ɗin da ya dace ga asusunka.",
    "account.login": "Shiga",
    "account.register": "Yi Rajista",
    "account.name": "Suna",
    "account.email": "Adireshin imel",
    "account.password": "Kalmar sirri",
    "account.constituencyLocation": "Wurin mazabu",
    "account.constituencyDesc": "Wannan yana ƙayyade memban da za ka iya rubuta masa daga asusunka.",
    "account.lga": "LGA",
    "account.selectLga": "Zaɓi LGA",
    "account.ward": "Unguwa",
    "account.selectWard": "Zaɓi unguwa",
    "account.pollingUnit": "Wurin zaɓe",
    "account.selectPollingUnit": "Zaɓi wurin zaɓe",
    "account.pleaseWait": "Don Allah jira...",
    "account.constituentDashboard": "Dashboard ɗin Mazaunin Gida",
    "account.logout": "Fita",
    "account.navigation": "Tafiya",
    "account.nav.overview": "Taƙaitawa",
    "account.nav.myBills": "Kudirin Dokana",
    "account.nav.messages": "Sakonnai",
    "account.nav.hearings": "Shigarwar Jin Ra'ayi",
    "account.nav.subscriptions": "Rijistoci",
    "account.nav.profile": "Bayananki",
    "account.nav.security": "Tsaro",
    "account.billsTracked": "Kudirin Doka da ake Bibiya",
    "account.followingLegislation": "Ana bibiyar doka",
    "account.awaitingAssent": "Ana Jiran Amincewa",
    "account.passedPendingAssent": "Ya wuce, ana jiran amincewa",
    "account.assented": "An Amince",
    "account.signedIntoLaw": "An rattaba hannu a matsayin doka",
    "account.withdrawn": "An Janye",
    "account.removedFromConsideration": "An cire shi daga la'akari",
    "account.notifications": "Sanarwa",
    "account.unreadSuffix": "ba a karanta",
    "account.notifsDesc": "Sanarwa kan kudirin doka da jin ra'ayin jama'a da kake bibiya za su bayyana anan.",
    "account.trackedBills": "Kudirin Doka da ake Bibiya",
    "account.trackedSuffix": "ana bibiya",
    "account.notFollowingAny": "Ba ka bin kowane kudirin doka tukuna.",
    "account.browseBills": "Bincika kudirin doka",
    "account.unfollow": "Daina Bibiya",
    "account.writeToRep": "Rubuta wa Wakilinka",
    "account.noPollingUnit": "Asusunka ba shi da wurin zaɓe. Don Allah sake yin rajista da LGA, unguwanka, da wurin zaɓe.",
    "account.findingRep": "Ana neman wakilinka…",
    "account.priority": "Mahimmanci",
    "account.normal": "Na yau da kullum",
    "account.high": "Mai tsauri",
    "account.urgent": "Na gaggawa",
    "account.subject": "Jigo",
    "account.subjectPlaceholder": "Me kamata wakilinka ya sani?",
    "account.messageLabel": "Sako",
    "account.messagePlaceholder": "Rubuta a fili da girmamawa.",
    "account.sending": "Ana aika…",
    "account.sendMessage": "Aika Sako",
    "account.messageHistory": "Tarihin Sakonnai",
    "account.threadSingular": "jerin tattaunawa",
    "account.threadPlural": "jerin tattaunawa",
    "account.noMessages": "Babu sakonnai tukuna.",
    "account.selectMessage": "Zaɓi sako don ganin tattaunawar.",
    "account.you": "Kai",
    "account.addFollowup": "Ƙara ci gaba…",
    "account.reply": "Amsa",
    "account.myHearings": "Shigarwata ta Jin Ra'ayin Jama'a",
    "account.memoranda": "memoranda",
    "account.noHearings": "Ba a shigar da memoranda na jin ra'ayin jama'a tukuna.",
    "account.addSubscription": "Ƙara Rijista",
    "account.subscriptionType": "Nau'in Rijista",
    "account.subscribeBtn": "Yi Rijista",
    "account.subscribing": "Ana rijista…",
    "account.yourSubscriptions": "Rijistocinka",
    "account.activeSubscriptionSingular": "rijista mai aiki",
    "account.activeSubscriptionPlural": "rijistoci masu aiki",
    "account.type": "Nau'i",
    "account.details": "Bayani",
    "account.numBills": "# Kudirin Doka",
    "account.added": "An Ƙara",
    "account.noSubscriptions": "Babu rijistoci tukuna. Ƙara ɗaya a sama.",
    "account.myProfile": "Bayananki",
    "account.constituent": "Mazaunin Gida",
    "account.fullName": "Cikakken Suna",
    "account.yourFullName": "Cikakken sunanka",
    "account.constituency": "Mazabu",
    "account.locationNote": "An saita wurin a lokacin rajista kuma ba za a iya canza shi anan ba.",
    "account.shortBio": "Taƙaitaccen tarihi",
    "account.optional": "zaɓi ne",
    "account.bioPlaceholder": "Kalimomi kaɗan game da kanka…",
    "account.uploading": "Ana loda…",
    "account.changePhoto": "Canza hoto",
    "account.saveChanges": "Ajiye canje-canje",
    "account.saving": "Ana ajiya…",
    "account.profileUpdated": "An sabunta bayananku cikin nasara.",
    "account.security": "Tsaro",
    "account.passwordProtected": "Asusu mai kalmar sirri",
    "account.passwordDesc": "Zaman suna amfani da JWT authentication. Za a iya ƙara canza kalmar sirri da tabbatar da imel da zarar an saita sabis ɗin saƙon imel.",
  }
};

const I18nContext = React.createContext<I18nContextValue | null>(null);

function isLanguage(value: string | null): value is Language {
  return value === "en" || value === "ha";
}

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = React.useState<Language>("en");

  React.useEffect(() => {
    const storedLanguage = window.localStorage.getItem(STORAGE_KEY);
    if (isLanguage(storedLanguage)) {
      setLanguageState(storedLanguage);
      document.documentElement.lang = storedLanguage;
    }
  }, []);

  const setLanguage = React.useCallback((nextLanguage: Language) => {
    setLanguageState(nextLanguage);
    window.localStorage.setItem(STORAGE_KEY, nextLanguage);
    document.documentElement.lang = nextLanguage;
  }, []);

  const t = React.useCallback((key: TranslationKey) => {
    return translations[language][key] || translations.en[key] || key;
  }, [language]);

  const value = React.useMemo(() => ({ language, setLanguage, t }), [language, setLanguage, t]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const context = React.useContext(I18nContext);
  if (!context) {
    throw new Error("useI18n must be used inside I18nProvider");
  }
  return context;
}
