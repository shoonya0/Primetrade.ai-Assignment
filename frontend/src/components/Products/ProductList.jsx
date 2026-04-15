import ProductItem from './ProductItem'

/**
 * @param {{
 *   products: Array<{ id: number; name: string; description?: string|null; price: unknown; stock?: number; status?: string }>
 *   loading?: boolean
 *   isAdmin?: boolean
 *   onEdit?: (product: object) => void
 *   onDelete?: (product: object) => void
 * }} props
 */
export default function ProductList({ products, loading, isAdmin, onEdit, onDelete }) {
  if (loading) {
    return (
      <div className="flex min-h-[240px] flex-col items-center justify-center gap-4 rounded-2xl border border-white/10 bg-slate-900/40 py-16">
        <div
          className="h-12 w-12 animate-spin rounded-full border-2 border-indigo-500 border-t-transparent"
          role="status"
          aria-label="Loading products"
        />
        <p className="text-sm text-slate-400">Loading products…</p>
      </div>
    )
  }

  if (!products?.length) {
    return (
      <div className="rounded-2xl border border-dashed border-white/15 bg-slate-900/30 px-6 py-16 text-center">
        <div
          className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-white/5 text-slate-500"
          aria-hidden
        >
          <svg className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M20.25 7.5l-.625 10.632a2.25 2.25 0 01-2.247 2.118H6.622a2.25 2.25 0 01-2.247-2.118L3.75 7.5M10 11.25h4M3.375 7.5h17.25c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125z"
            />
          </svg>
        </div>
        <h3 className="text-lg font-medium text-white">No products yet</h3>
        <p className="mt-2 text-sm text-slate-400">
          {isAdmin
            ? 'Create your first product with the button above.'
            : 'Check back later — the catalog is empty.'}
        </p>
      </div>
    )
  }

  return (
    <>
      {/* Mobile / tablet: cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:hidden">
        {products.map((p) => (
          <ProductItem
            key={p.id}
            product={p}
            isAdmin={isAdmin}
            onEdit={onEdit}
            onDelete={onDelete}
          />
        ))}
      </div>

      {/* Desktop: table */}
      <div className="hidden overflow-hidden rounded-2xl border border-white/10 bg-slate-900/50 shadow-lg backdrop-blur lg:block">
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead>
              <tr className="border-b border-white/10 bg-slate-950/60 text-xs uppercase tracking-wide text-slate-500">
                <th className="px-5 py-4 font-medium">Name</th>
                <th className="px-5 py-4 font-medium">Description</th>
                <th className="px-5 py-4 font-medium">Price</th>
                <th className="px-5 py-4 font-medium">Stock</th>
                <th className="px-5 py-4 font-medium">Status</th>
                {isAdmin && <th className="px-5 py-4 font-medium text-right">Actions</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {products.map((p) => {
                const price = Number(p.price)
                const formatted = Number.isFinite(price) ? `$${price.toFixed(2)}` : '—'
                return (
                  <tr key={p.id} className="transition hover:bg-white/[0.03]">
                    <td className="px-5 py-4 font-medium text-white">{p.name}</td>
                    <td className="max-w-md px-5 py-4 text-slate-400">
                      <span className="line-clamp-2">{p.description?.trim() || '—'}</span>
                    </td>
                    <td className="whitespace-nowrap px-5 py-4 text-emerald-300">{formatted}</td>
                    <td className="px-5 py-4 font-mono text-slate-300">{p.stock ?? '—'}</td>
                    <td className="px-5 py-4">
                      {p.status && (
                        <span className="rounded-md bg-white/10 px-2 py-0.5 text-xs text-slate-300">
                          {p.status}
                        </span>
                      )}
                    </td>
                    {isAdmin && (
                      <td className="whitespace-nowrap px-5 py-4 text-right">
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => onEdit?.(p)}
                            className="rounded-lg border border-indigo-500/40 bg-indigo-500/15 px-3 py-1.5 text-xs font-medium text-indigo-200 transition hover:bg-indigo-500/25"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => onDelete?.(p)}
                            className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-1.5 text-xs font-medium text-rose-200 transition hover:bg-rose-500/20"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>
    </>
  )
}
