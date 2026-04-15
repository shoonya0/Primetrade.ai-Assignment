import { api } from './client'

/**
 * @param {{ page?: number; limit?: number; status?: string; search?: string }} [params]
 */
export async function getProducts(params = {}) {
  const { data } = await api.get('/products', { params })
  return data
}

/** @deprecated Prefer getProducts — kept for existing imports */
export const listProducts = getProducts

/**
 * @param {number|string} id
 */
export async function getProduct(id) {
  const { data } = await api.get(`/products/${id}`)
  return data
}

/**
 * @param {object} data — e.g. { name, description?, price, stock, status?, sku? }
 */
export async function createProduct(data) {
  const { data: body } = await api.post('/products', data)
  return body
}

/**
 * @param {number|string} id
 * @param {object} data — partial product fields
 */
export async function updateProduct(id, data) {
  const { data: body } = await api.put(`/products/${id}`, data)
  return body
}

/**
 * @param {number|string} id
 */
export async function deleteProduct(id) {
  await api.delete(`/products/${id}`)
}
