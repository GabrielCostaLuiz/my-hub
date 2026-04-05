# Module: Bills

Reference: `docs/prd_geral.md` — Módulo 3

---

## Screens & Navigation

```
bills/
  _layout.tsx     → bottom tab nav with 4 tabs
  index.tsx       → Monthly view (default tab)
  manage.tsx      → All bills (active + archived)
  summary.tsx     → 3-month projection
  history.tsx     → Payment history
```

---

## Bill Types

### Recurring (`recurrence_type = 'recurring'`)
- Generates one occurrence per month indefinitely from `start_month` forward
- Stops generating if `is_active = 0`
- Example: Academia R$168, vence dia 10, todo mês

### Installment (`recurrence_type = 'installment'`)
- Generates exactly `installment_count` occurrences starting from `start_month`
- Automatically becomes inactive after all installments are generated
- Example: Tênis 3x → generates jan, feb, mar then stops
- `installment_count` must be > 0 for this type

---

## Month String Format

All month values are stored as `YYYY-MM` strings (e.g. `"2026-04"`).

```ts
// Convert month string to human-readable
const formatMonth = (month: string) => {
  const [year, m] = month.split('-')
  const date = new Date(Number(year), Number(m) - 1)
  return date.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })
}

// Get current month string
const currentMonth = () => {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
}
```

---

## Generating Monthly Occurrences

Occurrences are not stored upfront — they are computed on the fly and only inserted into `bill_payments` when the user interacts with them (marks as paid, adds a note, etc.).

### Query to get bills for a given month
```ts
const getBillsForMonth = (month: string): BillOccurrence[] => {
  return bills.filter(bill => {
    if (bill.start_month > month) return false  // hasn't started yet
    if (!bill.is_active && bill.recurrence_type === 'recurring') return false

    if (bill.recurrence_type === 'installment') {
      const [sy, sm] = bill.start_month.split('-').map(Number)
      const [ty, tm] = month.split('-').map(Number)
      const monthsElapsed = (ty - sy) * 12 + (tm - sm)
      return monthsElapsed >= 0 && monthsElapsed < bill.installment_count
    }

    return true  // recurring and active
  })
}
```

### Installment label
For installment bills, always show which installment this month represents:
```ts
const getInstallmentNumber = (bill: Bill, month: string): number => {
  const [sy, sm] = bill.start_month.split('-').map(Number)
  const [ty, tm] = month.split('-').map(Number)
  return (ty - sy) * 12 + (tm - sm) + 1
}
// Display: "Parcela 2/3"
```

---

## Payment Marking

When the user marks a bill as paid for a specific month:

```
1. Check if a bill_payments row already exists for (bill_id, month)
2. If not → INSERT with status = 'paid', paid_at = NOW(), amount_paid = ?
3. If yes → UPDATE status = 'paid', paid_at = NOW(), amount_paid = ?
```

Marking as paid **never** touches the `bills` table. The bill definition is immutable after creation (only `is_active` can be toggled).

### Payment status logic
For each bill occurrence in a month:
- If `bill_payments` row exists with `status = 'paid'` → paid
- If `due_day` is set and today's date > due_day of current month and no payment → overdue
- Otherwise → pending

---

## Monthly View (index.tsx)

- Default to current month on open
- Navigation: left/right arrows to move between months
- Show total for the month = SUM(amount) of all occurrences
- Show totals grouped by category
- Each bill item shows: name, value, due day, installment info (if applicable), payment status badge
- Tapping a bill item opens a sheet to mark as paid (with amount_paid field pre-filled with bill.amount, editable)

---

## 3-Month Projection (summary.tsx)

Compute for current month, next month, and month after:
```ts
const projection = [0, 1, 2].map(offset => {
  const [y, m] = currentMonth().split('-').map(Number)
  const date = new Date(y, m - 1 + offset)
  const month = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
  const occurrences = getBillsForMonth(month)
  const total = occurrences.reduce((sum, b) => sum + b.amount, 0)
  return { month, occurrences, total }
})
```

Also show: list of bills ending soon (installments with 1-2 occurrences remaining).