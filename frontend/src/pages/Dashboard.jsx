import { useEffect, useState } from 'react'
import { toast } from 'react-toastify'
import { listProducts } from '../api/products'
import { useAuth } from '../hooks/useAuth'
import { getErrorMessage } from '../utils/errors'

function formatDate(iso) {
  if (!iso) return '—'
  try {
    return new Date(iso).toLocaleString(undefined, {
      dateStyle: 'medium',
      timeStyle: 'short',
    })
  } catch {
    return iso
  }
}

export default function Dashboard() {
  const { user, refreshUser } = useAuth()
  const [products, setProducts] = useState(null)
  const [productsLoading, setProductsLoading] = useState(true)
  const [productsError, setProductsError] = useState(null)

  useEffect(() => {
    refreshUser().catch(() => {})
  }, [refreshUser])

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      setProductsLoading(true)
      setProductsError(null)
      try {
        const data = await listProducts({ page: 1, limit: 8 })
        if (!cancelled) setProducts(data)
      } catch (e) {
        if (!cancelled) {
          setProductsError(getErrorMessage(e))
          toast.error(getErrorMessage(e))
        }
      } finally {
        if (!cancelled) setProductsLoading(false)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [])

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <div className="mb-10">
        <h1 className="text-3xl font-semibold tracking-tight text-white">Dashboard</h1>
        <p className="mt-2 text-slate-400">
          Signed-in profile from the API and a sample of protected product data.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-white/10 bg-slate-900/50 p-6 shadow-lg backdrop-blur">
          <h2 className="text-lg font-medium text-white">Your account</h2>
          <dl className="mt-4 space-y-3 text-sm">
            <div className="flex justify-between gap-4 border-b border-white/5 pb-3">
              <dt className="text-slate-500">Email</dt>
              <dd className="truncate font-medium text-slate-200" title={user?.email}>
                {user?.email ?? '—'}
              </dd>
            </div>
            <div className="flex justify-between gap-4 border-b border-white/5 pb-3">
              <dt className="text-slate-500">User ID</dt>
              <dd className="font-mono text-slate-200">{user?.id ?? '—'}</dd>
            </div>
            <div className="flex justify-between gap-4 border-b border-white/5 pb-3">
              <dt className="text-slate-500">Role</dt>
              <dd>
                <span className="rounded-full bg-indigo-500/20 px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wide text-indigo-200">
                  {user?.role ?? '—'}
                </span>
              </dd>
            </div>
            <div className="flex justify-between gap-4 border-b border-white/5 pb-3">
              <dt className="text-slate-500">Verified</dt>
              <dd className="text-slate-200">{user?.is_verified ? 'Yes' : 'No'}</dd>
            </div>
            <div className="flex justify-between gap-4 border-b border-white/5 pb-3">
              <dt className="text-slate-500">Active</dt>
              <dd className="text-slate-200">{user?.is_active !== false ? 'Yes' : 'No'}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-slate-500">Created</dt>
              <dd className="text-slate-200">{formatDate(user?.created_at)}</dd>
            </div>
          </dl>
        </section>

        <section className="rounded-2xl border border-white/10 bg-slate-900/50 p-6 shadow-lg backdrop-blur">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="text-lg font-medium text-white">Products (sample)</h2>
              <p className="mt-1 text-sm text-slate-500">
                Fetched from <code className="rounded bg-white/5 px-1">GET /api/v1/products</code> — JWT required.
              </p>
            </div>
          </div>

          {productsLoading && (
            <div className="mt-6 flex items-center gap-3 text-sm text-slate-400">
              <span className="h-5 w-5 animate-spin rounded-full border-2 border-indigo-500 border-t-transparent" />
              Loading products…
            </div>
          )}

          {!productsLoading && productsError && (
            <p className="mt-6 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
              {productsError}
            </p>
          )}

          {!productsLoading && !productsError && products?.items?.length === 0 && (
            <p className="mt-6 text-sm text-slate-400">No products yet. Create some via the API (admin).</p>
          )}

          {!productsLoading && !productsError && products?.items?.length > 0 && (
            <div className="mt-4 overflow-x-auto rounded-xl border border-white/5">
              <table className="min-w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-white/10 bg-slate-950/50 text-xs uppercase tracking-wide text-slate-500">
                    <th className="px-4 py-3 font-medium">Name</th>
                    <th className="px-4 py-3 font-medium">Price</th>
                    <th className="px-4 py-3 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {products.items.map((p) => (
                    <tr key={p.id} className="hover:bg-white/[0.03]">
                      <td className="px-4 py-3 font-medium text-slate-200">{p.name}</td>
                      <td className="px-4 py-3 text-slate-300">${Number(p.price).toFixed(2)}</td>
                      <td className="px-4 py-3">
                        <span className="rounded-md bg-white/5 px-2 py-0.5 text-xs text-slate-300">
                          {p.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
