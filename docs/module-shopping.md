# Module: Shopping & Stock

Reference: `docs/prd_geral.md` — Módulo 2

---

## Screens & Navigation

```
shopping/
  _layout.tsx     → bottom tab nav with 4 tabs
  index.tsx       → Active shopping lists
  catalog.tsx     → Product catalog + stock levels
  history.tsx     → Finalized purchases
  compare.tsx     → Price comparison across markets
```

---

## Product Catalog (catalog.tsx)

### Product data model
Each product in the catalog has:
- A `stock_unit` that defines how its quantity is measured (e.g. "units", "g", "ml", "kg")
- A `stock_quantity` that is updated by two events only:
  - **Purchase finalization** → increments stock
  - **Meal consumption confirmation** → decrements stock
  - **Manual adjustment** → sets to an explicit value

### Stock level display
Show a visual indicator per product based on `stock_quantity` vs `low_stock_threshold`:
- No threshold set → no indicator
- `stock_quantity <= 0` → "empty" (red)
- `stock_quantity <= low_stock_threshold` → "low" (amber)
- `stock_quantity <= low_stock_threshold * 2` → "medium" (yellow)
- Otherwise → "ok" (green)

### Market prices
- A product can have 0 to N market price entries (`product_market_prices`)
- Displayed as a list under the product detail
- The catalog compare view shows: base price, lowest market price, which market has the lowest price

---

## Shopping Lists (index.tsx)

### List statuses
- `active` → can be edited, items can be checked/unchecked, prices can be edited
- `finalized` → read-only, stored in history

### During shopping (active list detail screen)
- Items display: name, quantity, active price (starts as `reference_price`, user can override with `actual_price`)
- When user edits an item's price, show three options:
  1. Select a market price from `product_market_prices` (if product is linked and has market prices)
  2. Enter a custom price manually
  3. Cancel (keep current price)
- Writing `actual_price` never touches `products.base_price` or `product_market_prices`
- Running total shows: `SUM(actual_price * quantity)` for checked items / `SUM(reference_price * quantity)` for unchecked

### Finalization flow
```
1. User taps "Finalize purchase"
2. Show summary: X checked items (purchased), Y unchecked items (not purchased)
3. Show total = SUM(actual_price ?? reference_price) for checked items only
4. Optional notes field
5. On confirm:
   a. UPDATE shopping_lists SET status = 'finalized', finalized_at = NOW(), total_paid = total, notes = ?
   b. UPDATE shopping_list_items SET purchased = 1 WHERE checked = 1
   c. For each purchased item WHERE product_id IS NOT NULL:
      - UPDATE products SET stock_quantity += quantity
      - INSERT stock_adjustments (type = 'purchase', prev_quantity, new_quantity)
   d. Items without product_id → no stock update
6. Navigate to history
```

Finalization is irreversible. No edit endpoint exists for finalized lists.

### "Use as base" flow
- Creates a new `shopping_lists` record with status `active`
- Copies all items from the source list into `shopping_list_items` with `checked = 0`, `purchased = 0`
- `actual_price` is NOT copied — new list starts fresh with `reference_price` from catalog

---

## Stock (integrated, no dedicated screen)

Stock is managed as part of the catalog view and is affected by shopping and diet events.

### Manual adjustment
- User can open a product and manually set the stock quantity
- This inserts a row in `stock_adjustments` with `adjustment_type = 'manual'`
- The optional `reason` field is shown in the product's stock history

### Low stock shortcut
- Products with `stock_quantity <= low_stock_threshold` show a "Add to next list" button
- This adds the product to the most recently active shopping list (or prompts to create one if none exists)

---

## Price Comparison (compare.tsx)

For each product, compute and display:

```ts
// from product_market_prices
const lowestMarketPrice = Math.min(...marketPrices.map(p => p.price))
const lowestMarket = marketPrices.find(p => p.price === lowestMarketPrice)

// from shopping_list_items (finalized lists only, where product_id matches)
const priceHistory = items
  .filter(i => i.product_id === product.id && i.purchased === 1)
  .map(i => ({ price: i.actual_price ?? i.reference_price, date: list.finalized_at }))

const avgHistoricalPrice = average(priceHistory.map(p => p.price))
const minHistoricalPrice = Math.min(...priceHistory.map(p => p.price))
const maxHistoricalPrice = Math.max(...priceHistory.map(p => p.price))
```

Display: base price, market prices list, historical prices list, stats (min/max/avg).

---

## Selection & Bulk Actions
- **Bulk Selection Mode:** Ativado via "Long Press" em qualquer item do catálogo ou lista de compras.
- **Visual Feedback:** Itens selecionados recebem borda Colorida (Shop Color) e ícone de check.
- **Bulk Deletion:** Possibilidade de excluir múltiplos produtos ou listas simultaneamente após seleção.

## Validation Rules (Safe Creation)
- **Mandatory Fields:** Nome e Limite de Estoque Baixo são obrigatórios para qualquer produto.
- **Default values:** Novo produto inicia com limite de estoque baixo = 3 por padrão.
- **Save Protection:** Botão de salvar (Criar/Editar) só habilita se todos os campos obrigatórios estiverem preenchidos e, no caso de edição, se houver alteração nos dados originais.