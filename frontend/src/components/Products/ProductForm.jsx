import { useEffect, useState } from 'react'
import { toast } from 'react-toastify'
import { createProduct, updateProduct } from '../../api/products'
import { getErrorMessage } from '../../utils/errors'

const emptyForm = () => ({
  name: '',
  description: '',
  price: '',
  stock: '',
})

function validate(values) {
  const errors = {}
  const name = values.name?.trim() ?? ''
  if (!name) errors.name = 'Name is required'

  const priceNum = parseFloat(values.price)
  if (values.price === '' || values.price == null) {
    errors.price = 'Price is required'
  } else if (Number.isNaN(priceNum) || priceNum <= 0) {
    errors.price = 'Price must be greater than 0'
  }

  const stockNum = parseInt(String(values.stock), 10)
  if (values.stock === '' || values.stock == null) {
    errors.stock = 'Stock is required'
  } else if (Number.isNaN(stockNum) || stockNum < 0) {
    errors.stock = 'Stock must be 0 or greater'
  }

  return errors
}

/**
 * Modal-friendly product form (create / edit).
 *
 * @param {{
 *   open: boolean
 *   onClose: () => void
 *   mode: 'create' | 'edit'
 *   product?: { id: number; name?: string; description?: string|null; price?: unknown; stock?: number } | null
 *   onSaved?: (product: object) => void
 * }} props
 */
export default function ProductForm({ open, onClose, mode, product, onSaved }) {
  const [values, setValues] = useState(emptyForm)
  const [fieldErrors, setFieldErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (!open) return
    if (mode === 'edit' && product) {
      setValues({
        name: product.name ?? '',
        description: product.description ?? '',
        price: product.price != null ? String(product.price) : '',
        stock: product.stock != null ? String(product.stock) : '',
      })
    } else {
      setValues(emptyForm())
    }
    setFieldErrors({})
  }, [open, mode, product])

  if (!open) return null

  const handleChange = (e) => {
    const { name, value } = e.target
    setValues((v) => ({ ...v, [name]: value }))
    if (fieldErrors[name]) {
      setFieldErrors((err) => {
        const next = { ...err }
        delete next[name]
        return next
      })
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const errors = validate(values)
    setFieldErrors(errors)
    if (Object.keys(errors).length > 0) {
      toast.error('Please fix the highlighted fields.')
      return
    }

    const payload = {
      name: values.name.trim(),
      description: values.description.trim() || null,
      price: parseFloat(values.price),
      stock: parseInt(String(values.stock), 10),
    }

    setSubmitting(true)
    try {
      let saved
      if (mode === 'edit' && product?.id != null) {
        saved = await updateProduct(product.id, payload)
        toast.success('Product updated')
      } else {
        saved = await createProduct(payload)
        toast.success('Product created')
      }
      onSaved?.(saved)
      onClose()
    } catch (err) {
      toast.error(getErrorMessage(err))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-4 backdrop-blur-sm sm:items-center"
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-form-title"
      onClick={() => !submitting && onClose()}
    >
      <div
        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-white/10 bg-slate-900 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-white/10 px-6 py-4">
          <h2 id="product-form-title" className="text-lg font-semibold text-white">
            {mode === 'edit' ? 'Edit product' : 'New product'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="rounded-lg p-2 text-slate-400 transition hover:bg-white/10 hover:text-white"
            aria-label="Close"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 px-6 py-5">
          <div>
            <label htmlFor="product-name" className="mb-1 block text-sm font-medium text-slate-300">
              Name <span className="text-rose-400">*</span>
            </label>
            <input
              id="product-name"
              name="name"
              value={values.name}
              onChange={handleChange}
              autoComplete="off"
              className="w-full rounded-xl border border-white/10 bg-slate-950/80 px-4 py-2.5 text-white placeholder:text-slate-500 focus:border-indigo-500/50 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
              placeholder="Product name"
            />
            {fieldErrors.name && <p className="mt-1 text-xs text-rose-400">{fieldErrors.name}</p>}
          </div>

          <div>
            <label htmlFor="product-description" className="mb-1 block text-sm font-medium text-slate-300">
              Description
            </label>
            <textarea
              id="product-description"
              name="description"
              value={values.description}
              onChange={handleChange}
              rows={3}
              className="w-full resize-y rounded-xl border border-white/10 bg-slate-950/80 px-4 py-2.5 text-white placeholder:text-slate-500 focus:border-indigo-500/50 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
              placeholder="Optional description"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="product-price" className="mb-1 block text-sm font-medium text-slate-300">
                Price <span className="text-rose-400">*</span>
              </label>
              <input
                id="product-price"
                name="price"
                type="number"
                step="0.01"
                min="0.01"
                value={values.price}
                onChange={handleChange}
                className="w-full rounded-xl border border-white/10 bg-slate-950/80 px-4 py-2.5 text-white placeholder:text-slate-500 focus:border-indigo-500/50 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
                placeholder="0.00"
              />
              {fieldErrors.price && <p className="mt-1 text-xs text-rose-400">{fieldErrors.price}</p>}
            </div>
            <div>
              <label htmlFor="product-stock" className="mb-1 block text-sm font-medium text-slate-300">
                Stock <span className="text-rose-400">*</span>
              </label>
              <input
                id="product-stock"
                name="stock"
                type="number"
                step="1"
                min="0"
                value={values.stock}
                onChange={handleChange}
                className="w-full rounded-xl border border-white/10 bg-slate-950/80 px-4 py-2.5 text-white placeholder:text-slate-500 focus:border-indigo-500/50 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
                placeholder="0"
              />
              {fieldErrors.stock && <p className="mt-1 text-xs text-rose-400">{fieldErrors.stock}</p>}
            </div>
          </div>

          <div className="flex flex-col-reverse gap-2 border-t border-white/10 pt-4 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="rounded-xl border border-white/15 px-4 py-2.5 text-sm font-medium text-slate-300 transition hover:bg-white/10"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-violet-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 transition hover:opacity-95 disabled:opacity-60"
            >
              {submitting && (
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
              )}
              {mode === 'edit' ? 'Save changes' : 'Create product'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
