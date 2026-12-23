import { api } from "../../api/client";
import { LedgerEntryType } from "./ledger";
import type { FinanceSummary, LedgerEntry } from "../../api/types";
import { Async, Badge, PageHead, Stat, useAsync } from "../../ui/Components";
import { fmtDateTime, fmtMoney } from "../../ui/format";
import { IMoney } from "../../ui/Icons";
import { tr } from "../../i18n";

export default function Earnings() {
  const s = useAsync(() => api.get<FinanceSummary>("/api/finance/summary"));
  const l = useAsync(() => api.get<LedgerEntry[]>("/api/finance/ledger"));
  return (
    <>
      <PageHead title={tr("Earnings")} sub={tr("Rewards are recorded once, when a delivery is approved.")} />
      <Async state={s}>{(x) => <div className="grid"><Stat label={tr("Total earnings")} value={fmtMoney(x.totalEarnings)} icon={<IMoney />} /><Stat label={tr("Deductions")} value={fmtMoney(x.totalDeductions)} /><Stat label={tr("Net balance")} value={fmtMoney(x.netBalance)} /></div>}</Async>
      <div className="card" style={{ marginTop: "1rem" }}><h3>{tr("Ledger")}</h3>
        <Async state={l}>{(list) => list.length === 0 ? <p className="muted">{tr("No entries yet.")}</p> : <div className="table-wrap"><table className="table stackable"><thead><tr><th>{tr("Date")}</th><th>{tr("Type")}</th><th>{tr("Reason")}</th><th className="num">{tr("Amount")}</th></tr></thead><tbody>
          {list.map((e) => <tr key={e.id}><td data-label={tr("Date")}>{fmtDateTime(e.createdAt)}</td><td data-label={tr("Type")}><Badge label={e.entryType === LedgerEntryType.Earning ? { text: "Earning", tone: "ok" } : { text: "Deduction", tone: "bad" }} /></td><td data-label={tr("Reason")} className="break">{e.reason}</td><td data-label={tr("Amount")} className="num">{e.entryType === LedgerEntryType.Deduction ? "−" : "+"}{fmtMoney(e.amount)}</td></tr>)}</tbody></table></div>}</Async></div>
    </>
  );
}
