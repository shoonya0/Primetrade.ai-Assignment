/**
 * @param {{
 *   product: { id: number; name: string; description?: string|null; price: unknown; stock?: number; status?: string }
 *   isAdmin?: boolean
 *   onEdit?: (product: object) => void
 *   onDelete?: (product: object) => void
 * }} props
 */

export default function ProductItem({ product, isAdmin, onEdit, onDelete }) {
  const price = Number(product.price)
  const formatted = Number.isFinite(price) ? price.toFixed(2) : '—'

  return (
    <article className="flex flex-col rounded-xl border border-white/10 bg-slate-900/60 p-4 shadow-lg backdrop-blur transition hover:border-indigo-500/30">
      <div className="flex flex-1 flex-col gap-2">
        <h3 className="text-base font-semibold text-white">{product.name}</h3>
        <p className="line-clamp-3 flex-1 text-sm text-slate-400">
          {product.description?.trim() ? product.description : 'No description'}
        </p>
        <div className="mt-2 flex flex-wrap items-center gap-2 text-sm">
          <span className="font-medium text-emerald-300">${formatted}</span>
          <span className="text-slate-500">·</span>
          <span className="text-slate-300">
            Stock: <span className="font-mono">{product.stock ?? '—'}</span>
          </span>
          {product.status && (
            <span className="ml-auto rounded-md bg-white/10 px-2 py-0.5 text-xs uppercase tracking-wide text-slate-300">
              {product.status}
            </span>
          )}
        </div>
      </div>
      {isAdmin && (onEdit || onDelete) && (
        <div className="mt-4 flex flex-wrap gap-2 border-t border-white/10 pt-4">
          {onEdit && (
            <button
              type="button"
              onClick={() => onEdit(product)}
              className="flex-1 rounded-lg border border-indigo-500/40 bg-indigo-500/15 px-3 py-2 text-sm font-medium text-indigo-200 transition hover:bg-indigo-500/25"
            >
              Edit
            </button>
          )}
          {onDelete && (
            <button
              type="button"
              onClick={() => onDelete(product)}
              className="flex-1 rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-sm font-medium text-rose-200 transition hover:bg-rose-500/20"
            >
              Delete
            </button>
          )}
        </div>
      )}
    </article>
  )
}
