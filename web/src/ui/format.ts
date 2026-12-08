import { ApprovalStatus, MeetingStatus, OfferStatus, ProjectStatus, ReviewDecision, SubmissionStatus, SubscriptionStatus, SupportPriority, SupportStatus, TaskStatus } from "../api/types";
import { isRtl, tr } from "../i18n";

type Tone = "ok" | "warn" | "bad" | "gold" | "";
export interface Label { text: string; tone: Tone }

// Latin digits in both languages, so amounts and dates read the same everywhere.
const locale = () => (isRtl() ? "ar-EG-u-nu-latn" : "en-GB");
export const fmtDate = (v?: string | null) => (v ? new Intl.DateTimeFormat(locale(), { day: "2-digit", month: "short", year: "numeric" }).format(new Date(v)) : "—");
export const fmtDateTime = (v?: string | null) => (v ? new Intl.DateTimeFormat(locale(), { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }).format(new Date(v)) : "—");
export function fmtMoney(v: number | null | undefined, currency = "EGP") {
  if (v === null || v === undefined) return "—";
  return `${new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 }).format(v)} ${currency}`;
}
export function fmtSize(b: number) { return b > 1048576 ? `${(b / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1024))} KB`; }

const map = (m: Record<number, Label>) => (n: number): Label => { const l = m[n]; return l ? { ...l, text: tr(l.text) } : { text: `Status ${n}`, tone: "" }; };

export const projectStatus = map({
  [ProjectStatus.Pending]: { text: "Pending review", tone: "warn" }, [ProjectStatus.UnderReview]: { text: "Under review", tone: "" },
  [ProjectStatus.PriceSet]: { text: "Price set", tone: "gold" }, [ProjectStatus.InProgress]: { text: "In progress", tone: "" },
  [ProjectStatus.Completed]: { text: "Completed", tone: "ok" }, [ProjectStatus.Cancelled]: { text: "Cancelled", tone: "bad" },
});
export const taskStatus = map({
  [TaskStatus.Draft]: { text: "Draft", tone: "" }, [TaskStatus.Published]: { text: "Published", tone: "gold" }, [TaskStatus.Assigned]: { text: "Assigned", tone: "" },
  [TaskStatus.Submitted]: { text: "Submitted", tone: "warn" }, [TaskStatus.RevisionRequested]: { text: "Revision requested", tone: "warn" },
  [TaskStatus.Completed]: { text: "Completed", tone: "ok" }, [TaskStatus.Cancelled]: { text: "Cancelled", tone: "bad" },
});
export const submissionStatus = map({
  [SubmissionStatus.Submitted]: { text: "Awaiting review", tone: "warn" }, [SubmissionStatus.Approved]: { text: "Approved", tone: "ok" },
  [SubmissionStatus.RevisionRequested]: { text: "Revision requested", tone: "warn" }, [SubmissionStatus.Rejected]: { text: "Rejected", tone: "bad" },
});
export const decisionLabel = map({
  [ReviewDecision.Approved]: { text: "Approved", tone: "ok" }, [ReviewDecision.RevisionRequested]: { text: "Revision requested", tone: "warn" }, [ReviewDecision.Rejected]: { text: "Rejected", tone: "bad" },
});
export const supportStatus = map({
  [SupportStatus.Open]: { text: "Open", tone: "warn" }, [SupportStatus.InProgress]: { text: "In progress", tone: "" }, [SupportStatus.Closed]: { text: "Closed", tone: "ok" },
});
export const priorityLabel = map({
  [SupportPriority.Low]: { text: "Low", tone: "" }, [SupportPriority.Medium]: { text: "Medium", tone: "" }, [SupportPriority.High]: { text: "High", tone: "warn" }, [SupportPriority.Urgent]: { text: "Urgent", tone: "bad" },
});
export const meetingStatus = map({
  [MeetingStatus.Pending]: { text: "Awaiting reply", tone: "warn" }, [MeetingStatus.Accepted]: { text: "Accepted", tone: "ok" }, [MeetingStatus.Rejected]: { text: "Declined", tone: "bad" },
});
export const subscriptionStatus = map({
  [SubscriptionStatus.Active]: { text: "Active", tone: "ok" }, [SubscriptionStatus.Expired]: { text: "Expired", tone: "" }, [SubscriptionStatus.Cancelled]: { text: "Cancelled", tone: "bad" },
});
export const offerStatus = map({
  [OfferStatus.Pending]: { text: "Waiting for you", tone: "gold" }, [OfferStatus.Accepted]: { text: "Accepted", tone: "ok" }, [OfferStatus.Declined]: { text: "Declined", tone: "" },
  [OfferStatus.Expired]: { text: "Expired", tone: "" }, [OfferStatus.Closed]: { text: "Taken by someone else", tone: "" },
});
export const approvalLabel = map({
  [ApprovalStatus.Pending]: { text: "Awaiting approval", tone: "warn" }, [ApprovalStatus.Approved]: { text: "Approved", tone: "ok" }, [ApprovalStatus.Rejected]: { text: "Rejected", tone: "bad" },
});

/** The project status flow is one step at a time: the next allowed status for the admin. */
export const nextProjectStatuses = (s: number): number[] =>
  s === ProjectStatus.Pending ? [ProjectStatus.UnderReview, ProjectStatus.Cancelled]
  : s === ProjectStatus.UnderReview ? [ProjectStatus.PriceSet, ProjectStatus.Cancelled]
  : s === ProjectStatus.PriceSet ? [ProjectStatus.InProgress, ProjectStatus.Cancelled]
  : s === ProjectStatus.InProgress ? [ProjectStatus.Completed, ProjectStatus.Cancelled] : [];
