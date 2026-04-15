import { useCallback, useEffect, useState } from 'react'
import { toast } from 'react-toastify'
import { deleteProduct, getProducts } from '../api/products'
import ProductForm from '../components/Products/ProductForm'
import ProductList from '../components/Products/ProductList'
import { useAuth } from '../hooks/useAuth'
import { getErrorMessage } from '../utils/errors'

export default function ProductsPage() {
  const { user } = useAuth()
  const isAdmin = user?.role === 'ADMIN'

  const [list, setList] = useState(null)
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(1)
  const limit = 12

  const [formOpen, setFormOpen] = useState(false)
  const [formMode, setFormMode] = useState('create')
  const [editingProduct, setEditingProduct] = useState(null)

  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const loadProducts = useCallback(async () => {
    setLoading(true)
    try {
      const data = await getProducts({ page, limit })
      setList(data)
    } catch (e) {
      toast.error(getErrorMessage(e))
      setList({ items: [], total: 0, page: 1, limit, pages: 0 })
    } finally {
      setLoading(false)
    }
  }, [page, limit])

  useEffect(() => {
    loadProducts()
  }, [loadProducts])

  useEffect(() => {
    if (!loading && list?.items?.length === 0 && page > 1) {
      setPage(1)
    }
  }, [loading, list, page])

  const items = list?.items ?? []

  const openCreate = () => {
    setFormMode('create')
    setEditingProduct(null)
    setFormOpen(true)
  }

  const openEdit = (product) => {
    setFormMode('edit')
    setEditingProduct(product)
    setFormOpen(true)
  }

  const closeForm = () => {
    setFormOpen(false)
    setEditingProduct(null)
  }

  const handleSaved = () => {
    loadProducts()
  }

  const confirmDelete = async () => {
    if (!deleteTarget?.id) return
    setDeleting(true)
    try {
      await deleteProduct(deleteTarget.id)
      toast.success(`“${deleteTarget.name}” deleted`)
      setDeleteTarget(null)
      await loadProducts()
    } catch (e) {
      toast.error(getErrorMessage(e))
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-white">Products</h1>
          <p className="mt-2 text-slate-400">
            Browse the catalog{isAdmin ? ' — as an admin you can manage inventory.' : '.'}
          </p>
        </div>
        {isAdmin && (
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-violet-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 transition hover:opacity-95"
          >
            <span className="text-lg leading-none">+</span>
            Add product
          </button>
        )}
      </div>

      <ProductList
        products={items}
        loading={loading}
        isAdmin={isAdmin}
        onEdit={isAdmin ? openEdit : undefined}
        onDelete={isAdmin ? (p) => setDeleteTarget(p) : undefined}
      />

      {list && list.pages > 1 && (
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6">
          <p className="text-sm text-slate-500">
            Page {list.page} of {list.pages} · {list.total} products
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={page <= 1 || loading}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="rounded-lg border border-white/15 px-4 py-2 text-sm font-medium text-slate-200 transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Previous
            </button>
            <button
              type="button"
              disabled={page >= (list.pages || 1) || loading}
              onClick={() => setPage((p) => p + 1)}
              className="rounded-lg border border-white/15 px-4 py-2 text-sm font-medium text-slate-200 transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      )}

      <ProductForm
        open={formOpen}
        onClose={closeForm}
        mode={formMode}
        product={editingProduct}
        onSaved={handleSaved}
      />

      {deleteTarget && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          role="alertdialog"
          aria-modal="true"
          aria-labelledby="delete-title"
          onClick={() => !deleting && setDeleteTarget(null)}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-white/10 bg-slate-900 p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 id="delete-title" className="text-lg font-semibold text-white">
              Delete product?
            </h2>
            <p className="mt-2 text-sm text-slate-400">
              This will permanently remove <span className="font-medium text-slate-200">“{deleteTarget.name}”</span>.
              This action cannot be undone.
            </p>
            <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setDeleteTarget(null)}
                className="rounded-xl border border-white/15 px-4 py-2.5 text-sm font-medium text-slate-300 transition hover:bg-white/10"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={confirmDelete}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-rose-500/50 bg-rose-600/90 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-rose-600 disabled:opacity-60"
              >
                {deleting && (
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                )}
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
