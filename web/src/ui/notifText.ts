import { isRtl } from "../i18n";

/** Notification texts are written by the server in English; here they are shown in the reader's language. */
const TITLES: Record<string, string> = {
  "Your delivery was approved": "تمت الموافقة على تسليمك",
  "Changes requested on your delivery": "مطلوب تعديلات على تسليمك",
  "Your delivery was not accepted": "لم يتم قبول تسليمك",
  "New meeting request": "طلب اجتماع جديد",
  "Your meeting was accepted": "تم قبول اجتماعك",
  "Your meeting request was declined": "تم رفض طلب الاجتماع",
  "Freelancer waiting for approval": "مستقل ينتظر الموافقة",
  "Track change needs approval": "تغيير المسار يحتاج موافقة",
  "New support ticket": "تذكرة دعم جديدة",
  "New reply on your support ticket": "رد جديد على تذكرة الدعم",
  "New message on a support ticket": "رسالة جديدة على تذكرة دعم",
  "New project request": "طلب مشروع جديد",
  "Your project has a price": "تم تحديد سعر لمشروعك",
  "Your project was updated": "تم تحديث مشروعك",
  "Payment update": "تحديث الدفع",
  "Your profile was approved": "تمت الموافقة على ملفك",
  "Your profile was not approved": "لم تتم الموافقة على ملفك",
  "Task offer accepted": "تم قبول عرض المهمة",
  "Task offer declined": "تم رفض عرض المهمة",
  "New task offer": "عرض مهمة جديد",
  "New marketing subscription": "اشتراك تسويق جديد",
  "A task was assigned to you": "تم إسناد مهمة إليك",
};

const EXACT: Record<string, string> = {
  "Great work! The reward was added to your earnings.": "عمل رائع! أُضيفت المكافأة إلى أرباحك.",
  "Please open the task, read the feedback and send a new version.": "افتح المهمة واقرأ الملاحظات ثم أرسل نسخة جديدة.",
  "Open the task to see the details.": "افتح المهمة لعرض التفاصيل.",
  "Please propose another time from the Meetings page.": "من فضلك اقترح موعدًا آخر من صفحة الاجتماعات.",
  "A freelancer completed their profile and is waiting for approval.": "أكمل مستقل ملفه الشخصي وهو في انتظار الموافقة.",
  "A freelancer changed their track and is waiting for approval.": "غيّر مستقل مساره وهو في انتظار الموافقة.",
  "Welcome aboard! You can now receive task offers.": "أهلًا بك! يمكنك الآن استلام عروض المهام.",
  "Your profile was not approved this time. Review it, update it, and contact support if you have questions.": "لم تتم الموافقة على ملفك هذه المرة. راجعه وحدّثه وتواصل مع الدعم لو عندك أسئلة.",
  "You have a new task offer. Open Offers to accept or decline it.": "لديك عرض مهمة جديد. افتح العروض لقبوله أو رفضه.",
  "Open My tasks to read the brief and the deadline.": "افتح مهامي لقراءة الوصف والموعد النهائي.",
};

const PATTERNS: [RegExp, (m: RegExpMatchArray) => string][] = [
  [/^Feedback: ([\s\S]*)$/, (m) => `الملاحظات: ${m[1]}`],
  [/^A client asked for a meeting on project #(\d+)\.$/, (m) => `طلب عميل اجتماعًا بخصوص المشروع رقم ${m[1]}.`],
  [/^The meeting on (.+) UTC is confirmed\.(?: Join link: (.+))?$/, (m) => `تم تأكيد الاجتماع بتاريخ ${m[1]} بتوقيت UTC.${m[2] ? ` رابط الانضمام: ${m[2]}` : ""}`],
  [/^(A freelancer|A client) opened a ticket: "([\s\S]*)"\.$/, (m) => `${m[1] === "A client" ? "عميل" : "مستقل"} فتح تذكرة: "${m[2]}".`],
  [/^Support replied to ["“]([\s\S]*?)["”]\.$/, (m) => `ردّ الدعم على "${m[1]}".`],
  [/^The user replied on support ticket #(\d+)\.$/, (m) => `ردّ المستخدم على تذكرة الدعم رقم ${m[1]}.`],
  [/^A client requested a new project: "([\s\S]*)" \(#(\d+)\)\.$/, (m) => `طلب عميل مشروعًا جديدًا: "${m[1]}" (رقم ${m[2]}).`],
  [/^"([\s\S]*)" is now under review by our team\.$/, (m) => `"${m[1]}" قيد المراجعة لدى فريقنا الآن.`],
  [/^A price of (.+) was set for "([\s\S]*)"\. Open the project to review it\.$/, (m) => `تم تحديد سعر ${m[1]} للمشروع "${m[2]}". افتح المشروع لمراجعته.`],
  [/^A price was set for "([\s\S]*)"\. Open the project to review it\.$/, (m) => `تم تحديد سعر للمشروع "${m[1]}". افتح المشروع لمراجعته.`],
  [/^Work on "([\s\S]*)" has started\.$/, (m) => `بدأ العمل على "${m[1]}".`],
  [/^"([\s\S]*)" is completed\.$/, (m) => `اكتمل "${m[1]}".`],
  [/^"([\s\S]*)" was cancelled\.$/, (m) => `تم إلغاء "${m[1]}".`],
  [/^The status of "([\s\S]*)" changed\.$/, (m) => `تغيّرت حالة "${m[1]}".`],
  [/^We received the full payment for "([\s\S]*)"\. Thank you!$/, (m) => `استلمنا الدفعة كاملة للمشروع "${m[1]}". شكرًا لك!`],
  [/^We recorded (.+) of (.+) (\S+) for "([\s\S]*)"\.$/, (m) => `سجّلنا ${m[1]} من ${m[2]} ${m[3]} للمشروع "${m[4]}".`],
  [/^A freelancer (accepted|declined) the offer for task #(\d+)\.$/, (m) => `${m[1] === "accepted" ? "قبل" : "رفض"} مستقل عرض المهمة رقم ${m[2]}.`],
  [/^A client subscribed project #(\d+) to "([\s\S]*)"\.$/, (m) => `اشترك عميل بالمشروع رقم ${m[1]} في "${m[2]}".`],
];

export function notifTitle(t: string): string { return isRtl() ? TITLES[t] ?? t : t; }
export function notifMessage(m: string): string {
  if (!isRtl()) return m;
  if (EXACT[m]) return EXACT[m];
  for (const [re, f] of PATTERNS) { const x = m.match(re); if (x) return f(x); }
  return m;
}
