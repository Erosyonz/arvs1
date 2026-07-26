import { supabase } from './supabase.js'

export type Category = 'Laptop' | 'Desktop' | 'Monitor' | 'Peripherals' | 'Storage' | 'Networking' | 'Components'

export interface ProductRow {
  id: string
  product_name: string
  category: Category
  retail_price: string | number
  wholesale_price: string | number
  stocks: number
  created_at: string
}

export interface Product {
  id: string
  name: string
  category: Category
  retailPrice: number
  wholesalePrice: number
  stocks: number
  createdAt: string
}

export type ProductPayload = Omit<Product, 'id' | 'createdAt'>

const SELECT_FIELDS = 'id,product_name,category,retail_price,wholesale_price,stocks,created_at'

function normalizeNumber(value: string | number): number {
  return typeof value === 'string' ? Number(value) : value
}

function rowToProduct(row: ProductRow): Product {
  return {
    id: String(row.id),
    name: row.product_name,
    category: row.category,
    retailPrice: normalizeNumber(row.retail_price),
    wholesalePrice: normalizeNumber(row.wholesale_price),
    stocks: row.stocks,
    createdAt: row.created_at,
  }
}

export async function fetchProducts(search = ''): Promise<Product[]> {
  const query = supabase
    .from<ProductRow>('products')
    .select(SELECT_FIELDS)
    .order('created_at', { ascending: false })

  const filteredQuery = search.trim()
    ? query.or(`product_name.ilike.%${search.trim()}%,category.ilike.%${search.trim()}%`)
    : query

  const { data, error } = await filteredQuery

  if (error) {
    throw new Error(error.message)
  }

  return (data ?? []).map(rowToProduct)
}

export async function insertProduct(payload: ProductPayload): Promise<Product> {
  const { data, error } = await supabase
    .from<ProductRow>('products')
    .insert({
      product_name: payload.name,
      category: payload.category,
      retail_price: payload.retailPrice,
      wholesale_price: payload.wholesalePrice,
      stocks: payload.stocks,
    })
    .select(SELECT_FIELDS)
    .single()

  if (error || !data) {
    throw new Error(error?.message ?? 'Failed to insert product.')
  }

  return rowToProduct(data)
}

export async function updateProductById(id: string, payload: ProductPayload): Promise<Product> {
  const { data, error } = await supabase
    .from<ProductRow>('products')
    .update({
      product_name: payload.name,
      category: payload.category,
      retail_price: payload.retailPrice,
      wholesale_price: payload.wholesalePrice,
      stocks: payload.stocks,
    })
    .eq('id', id)
    .select(SELECT_FIELDS)
    .single()

  if (error || !data) {
    throw new Error(error?.message ?? 'Failed to update product.')
  }

  return rowToProduct(data)
}

export async function deleteProductById(id: string): Promise<void> {
  const { error } = await supabase
    .from('products')
    .delete()
    .eq('id', id)

  if (error) {
    throw new Error(error.message)
  }
}

export async function deleteAllProducts(): Promise<void> {
  const { data, error } = await supabase
    .from('products')
    .select('id')

  if (error) {
    throw new Error(error.message)
  }

  const ids = (data ?? []).map(item => item.id).filter(Boolean)

  for (const id of ids) {
    const { error: deleteError } = await supabase
      .from('products')
      .delete()
      .eq('id', id)

    if (deleteError) {
      throw new Error(deleteError.message)
    }
  }
}
