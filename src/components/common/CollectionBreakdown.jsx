import { formatCurrency } from '../../utils/formatters';

export default function CollectionBreakdown({ summary }) {
  return <section aria-label="Collections by payment method" className="mb-5 rounded-2xl border border-[var(--water-border)] bg-[var(--water-paper)] p-4 md:p-5">
    <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
      <div>
        <h2 className="text-lg font-bold">Collections by payment method</h2>
        <p className="text-xs text-[var(--water-muted)]">Selected period · online includes Easypaisa and JazzCash.</p>
      </div>
      <div className="text-right" data-finance-metric="net-cash-flow">
        <p className="text-xs text-[var(--water-muted)]">Net money movement</p>
        <p className="text-lg font-bold">{formatCurrency(summary.movement)}</p>
      </div>
    </div>
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
      {summary.channels.map((entry) => <div key={entry.key} data-payment-channel={entry.key} className="rounded-xl border border-[var(--water-border)] bg-[var(--water-hover)] p-3">
        <p className="text-sm font-semibold">{entry.label}</p>
        <p className="mt-1 text-xl font-bold" data-finance-metric="collected">{formatCurrency(entry.collected)}</p>
        <p className="text-xs text-[var(--water-muted)]">Collected · {entry.count} {entry.count === 1 ? 'payment' : 'payments'}</p>
        <dl className="mt-3 space-y-1 border-t border-[var(--water-border)] pt-2 text-xs">
          {entry.refunded > 0 && <div className="flex justify-between gap-2"><dt>Refunds paid</dt><dd data-finance-metric="refunded">{formatCurrency(entry.refunded)}</dd></div>}
          <div className="flex justify-between gap-2"><dt>Expenses paid</dt><dd data-finance-metric="spent">{formatCurrency(entry.spent)}</dd></div>
          <div className="flex justify-between gap-2 font-semibold"><dt>Net movement</dt><dd data-finance-metric="movement">{formatCurrency(entry.movement)}</dd></div>
        </dl>
      </div>)}
    </div>
    <p className="mt-3 text-xs text-[var(--water-muted)]">Net movement is collections minus refunds and recorded expenses, not the cash drawer or bank account balance. Net Profit is billed sales minus expenses.</p>
  </section>;
}
