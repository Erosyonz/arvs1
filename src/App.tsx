import { useState, useRef, useEffect, type ReactNode } from 'react'
import {
  fetchProducts,
  insertProduct,
  updateProductById,
  deleteProductById,
  deleteAllProducts,
  type Category,
  type Product,
  type ProductPayload,
} from './productsApi'
import laptopImage from './assets/laptop.png'
import desktopImage from './assets/desktop.png'
import monitorImage from './assets/monitor.png'
import peripheralsImage from './assets/peripherals.png'
import storageImage from './assets/storage.png'
import networkingImage from './assets/networking.png'
import componentsImage from './assets/components.png'
import fallbackImage from './assets/no-image.png'

const CATEGORIES: Category[] = ['Laptop', 'Desktop', 'Monitor', 'Peripherals', 'Storage', 'Networking', 'Components']

const fmt = (n: number) =>
  '₱' + n.toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

const CATEGORY_IMAGES: Record<Category, string> = {
  Laptop: laptopImage,
  Desktop: desktopImage,
  Monitor: monitorImage,
  Peripherals: peripheralsImage,
  Storage: storageImage,
  Networking: networkingImage,
  Components: componentsImage,
}

function getProductImage(product: Product) {
  const search = `${product.name} ${product.category}`.toLowerCase()

  if (/(macbook|laptop|notebook|ultrabook|thinkpad|surface|chromebook)/.test(search)) return laptopImage
  if (/(desktop|tower|mini pc|all[- ]in[- ]one|pc)/.test(search)) return desktopImage
  if (/(monitor|display|screen|led|oled|curved)/.test(search)) return monitorImage
  if (/(keyboard|mouse|headset|printer|speaker|webcam|camera|accessory|peripheral)/.test(search)) return peripheralsImage
  if (/(ssd|hdd|drive|storage|nas|array)/.test(search)) return storageImage
  if (/(router|switch|access point|modem|network|ethernet|wifi)/.test(search)) return networkingImage
  if (/(cpu|gpu|ram|motherboard|chip|processor|cooler|psu|case)/.test(search)) return componentsImage

  return CATEGORY_IMAGES[product.category] ?? fallbackImage
}

function ProductImage({ src, alt, size = 46 }: { src: string; alt: string; size?: number }) {
  return (
    <img
      src={src}
      alt={alt}
      className="product-image-thumb"
      style={{ width: size, height: size, objectFit: 'cover', borderRadius: 10, border: '1px solid #E5E7EB', background: '#F9FAFB', flexShrink: 0 }}
    />
  )
}

const SearchIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" />
  </svg>
)
const DotsIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" stroke="none">
    <circle cx="12" cy="5" r="1.5" />
    <circle cx="12" cy="12" r="1.5" />
    <circle cx="12" cy="19" r="1.5" />
  </svg>
)
const PlusIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 5v14M5 12h14" />
  </svg>
)
const EditIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4z" />
  </svg>
)
const TrashIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="3 6 5 6 21 6" />
    <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
    <path d="M10 11v6M14 11v6M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
  </svg>
)
const RefreshIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="23 4 23 10 17 10" /><polyline points="1 20 1 14 7 14" />
    <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />
  </svg>
)
const CloseIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
  </svg>
)
const SaveIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" />
    <polyline points="17 21 17 13 7 13 7 21" /><polyline points="7 3 7 8 15 8" />
  </svg>
)
const BoxIcon = () => (
  <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#D1D5DB" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
    <polyline points="3.27 6.96 12 12.01 20.73 6.96" /><line x1="12" y1="22.08" x2="12" y2="12" />
  </svg>
)
const ChevronDown = () => (
  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="6 9 12 15 18 9" />
  </svg>
)
const PesoIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="12" y1="1" x2="12" y2="23" />
    <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
    <line x1="5" y1="9" x2="19" y2="9" /><line x1="5" y1="13" x2="19" y2="13" />
  </svg>
)
const BoxStackIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M2 20h20M2 16h20M6 16V8l6-4 6 4v8" /><path d="M10 16v-4h4v4" />
  </svg>
)
const TagIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z" />
    <line x1="7" y1="7" x2="7.01" y2="7" />
  </svg>
)

const CAT: Record<Category, { bg: string; text: string }> = {
  Laptop:      { bg: '#DBEAFE', text: '#1D4ED8' },
  Desktop:     { bg: '#EDE9FE', text: '#6D28D9' },
  Monitor:     { bg: '#D1FAE5', text: '#065F46' },
  Peripherals: { bg: '#FEF3C7', text: '#92400E' },
  Storage:     { bg: '#FFE4E6', text: '#9F1239' },
  Networking:  { bg: '#ECFDF5', text: '#047857' },
  Components:  { bg: '#F0F9FF', text: '#0369A1' },
}

function Badge({ cat }: { cat: Category }) {
  const { bg, text } = CAT[cat]
  return (
    <span style={{
      display: 'inline-block', padding: '2px 10px', borderRadius: 20,
      background: bg, color: text, fontSize: 11, fontWeight: 700,
      fontFamily: 'Arial, sans-serif',
    }}>
      {cat}
    </span>
  )
}

function StockChip({ n }: { n: number }) {
  const low  = n <= 10
  const mid  = n <= 30
  const bg   = low ? '#FFF1F2' : mid ? '#FFFBEB' : '#F0FDF4'
  const text = low ? '#DC2626' : mid ? '#D97706' : '#16A34A'
  return (
    <span style={{
      display: 'inline-block', padding: '2px 10px', borderRadius: 20,
      background: bg, color: text, fontSize: 11, fontWeight: 700,
      fontFamily: 'Arial, sans-serif',
    }}>
      {n}
    </span>
  )
}

function SummaryCard({ title, value, label, accent, onClick }: {
  title: string
  value: string
  label: string
  accent: string
  onClick?: () => void
}) {
  return (
    <div
      className="summary-card"
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={onClick ? (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          onClick()
        }
      } : undefined}
      style={{
        background: '#fff', borderRadius: 16, padding: '20px 22px',
        border: '1px solid #E5E7EB', boxShadow: '0 10px 34px rgba(15,23,42,0.06)',
        display: 'flex', flexDirection: 'column', gap: 8,
        cursor: onClick ? 'pointer' : 'default',
      }}
    >
      <span style={{ fontSize: 12, fontWeight: 700, color: '#6B7280', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
        {title}
      </span>
      <span style={{ fontSize: 28, fontWeight: 800, color: '#111827' }}>{value}</span>
      <span style={{ fontSize: 12, color: accent }}>{label}</span>
    </div>
  )
}

type ToastTone = 'default' | 'success' | 'error'

function Toast({ message, tone }: { message: string; tone: ToastTone }) {
  const bg = tone === 'success' ? '#166534' : tone === 'error' ? '#991B1B' : '#111827'
  return (
    <div className="toast-viewport">
      <div className="toast-message" style={{ background: bg }}>{message}</div>
    </div>
  )
}

type MenuItem = {
  label: string
  icon: ReactNode
  action: () => void
  color: string
  hoverBg: string
  disabled: boolean
}

function MoreMenu({ onAdd, onUpdate, onDelete, onReset, hasSelection }: {
  onAdd: () => void
  onUpdate: () => void
  onDelete: () => void
  onReset: () => void
  hasSelection: boolean
}) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const fn = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', fn)
    return () => document.removeEventListener('mousedown', fn)
  }, [])

  const items: Array<null | MenuItem> = [
    { label: 'Add Product',     icon: <PlusIcon />,   action: onAdd,    color: '#2563EB', hoverBg: '#EFF6FF', disabled: false },
    { label: 'Update Product',  icon: <EditIcon />,   action: onUpdate, color: hasSelection ? '#374151' : '#C4C9D4', hoverBg: '#F9FAFB', disabled: !hasSelection },
    { label: 'Delete Product',  icon: <TrashIcon />,  action: onDelete, color: hasSelection ? '#DC2626' : '#C4C9D4', hoverBg: '#FFF1F2', disabled: !hasSelection },
    null,
    { label: 'Reset Inventory', icon: <RefreshIcon />, action: onReset, color: '#6B7280', hoverBg: '#F9FAFB', disabled: false },
  ]

  return (
    <div ref={ref} style={{ position: 'relative' }}>
      <button
        onClick={() => setOpen(v => !v)}
        title="More options"
        style={{
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          width: 38, height: 38, border: '1.5px solid #E5E7EB', borderRadius: 10,
          background: open ? '#F3F4F6' : '#fff', color: '#374151',
          cursor: 'pointer', transition: 'all 0.15s', flexShrink: 0,
        }}
        onMouseEnter={e => { if (!open) (e.currentTarget as HTMLButtonElement).style.background = '#F9FAFB' }}
        onMouseLeave={e => { if (!open) (e.currentTarget as HTMLButtonElement).style.background = '#fff' }}
      >
        <DotsIcon />
      </button>

      {open && (
        <div style={{
          position: 'absolute', top: 44, right: 0, zIndex: 300,
          background: '#fff', borderRadius: 11, minWidth: 196,
          boxShadow: '0 8px 32px rgba(0,0,0,0.12), 0 2px 8px rgba(0,0,0,0.06)',
          border: '1px solid #E5E7EB', padding: '4px 0', overflow: 'hidden',
        }}>
          {items.map((item, i) =>
            item === null
              ? <div key={i} style={{ height: 1, background: '#F3F4F6', margin: '4px 0' }} />
              : (
                <button
                  key={item.label}
                  disabled={item.disabled}
                  onClick={() => { if (!item.disabled) { item.action(); setOpen(false) } }}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 10,
                    width: '100%', padding: '9px 16px', border: 'none',
                    background: 'transparent',
                    cursor: item.disabled ? 'default' : 'pointer',
                    textAlign: 'left', color: item.color, fontSize: 13,
                    fontFamily: 'Arial, sans-serif', opacity: item.disabled ? 0.4 : 1,
                    transition: 'background 0.1s',
                  }}
                  onMouseEnter={e => { if (!item.disabled) (e.currentTarget as HTMLButtonElement).style.background = item.hoverBg }}
                  onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.background = 'transparent' }}
                >
                  <span style={{ color: item.color, display: 'flex' }}>{item.icon}</span>
                  {item.label}
                </button>
              )
          )}
        </div>
      )}
    </div>
  )
}

function LowStockModal({ products, onClose }: { products: Product[]; onClose: () => void }) {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [onClose])

  return (
    <div onClick={onClose} style={{
      position: 'fixed', inset: 0, zIndex: 1000,
      background: 'rgba(15,23,42,0.28)', backdropFilter: 'blur(3px)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20,
    }}>
      <div onClick={e => e.stopPropagation()} style={{
        background: '#fff', borderRadius: 14, width: 'min(640px, 100%)',
        boxShadow: '0 24px 64px rgba(0,0,0,0.14)', border: '1px solid #E5E7EB', overflow: 'hidden',
      }}>
        <div style={{ padding: '18px 20px', borderBottom: '1px solid #F3F4F6', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <div style={{ fontSize: 15, fontWeight: 700, color: '#111827', fontFamily: 'Arial, sans-serif' }}>Low Stock Products</div>
            <div style={{ fontSize: 11, color: '#9CA3AF', marginTop: 2, fontFamily: 'Arial, sans-serif' }}>Products with 10 or fewer units</div>
          </div>
          <button onClick={onClose} style={{
            border: 'none', background: '#F3F4F6', borderRadius: 8,
            width: 30, height: 30, cursor: 'pointer', color: '#6B7280',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <CloseIcon />
          </button>
        </div>

        <div style={{ padding: '16px 20px' }}>
          {products.length === 0 ? (
            <div style={{ padding: '20px 0', textAlign: 'center', color: '#6B7280', fontSize: 13, fontFamily: 'Arial, sans-serif' }}>
              No low stock products found.
            </div>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 480 }}>
                <thead>
                  <tr style={{ background: '#F9FAFB' }}>
                    {['Product Name', 'Category', 'Stocks', 'Retail Price (₱)'].map(label => (
                      <th key={label} style={{ padding: '10px 12px', textAlign: label === 'Retail Price (₱)' ? 'right' : 'left', fontSize: 11, fontWeight: 700, color: '#6B7280', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                        {label}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {products.map(product => (
                    <tr key={product.id} style={{ borderTop: '1px solid #F3F4F6' }}>
                      <td style={{ padding: '10px 12px', fontSize: 13, color: '#111827', fontWeight: 600 }}>{product.name}</td>
                      <td style={{ padding: '10px 12px', fontSize: 13, color: '#374151' }}><Badge cat={product.category} /></td>
                      <td style={{ padding: '10px 12px', fontSize: 13, color: '#111827' }}>{product.stocks}</td>
                      <td style={{ padding: '10px 12px', fontSize: 13, color: '#111827', textAlign: 'right', fontWeight: 700 }}>{fmt(product.retailPrice)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

function ProductModal({ mode, product, onClose, onSave }: {
  mode: 'add' | 'edit'
  product?: Product
  onClose: () => void
  onSave: (d: ProductPayload) => void
}) {
  const [name, setName]           = useState(product?.name ?? '')
  const [retail, setRetail]       = useState(product?.retailPrice?.toString() ?? '')
  const [wholesale, setWholesale] = useState(product?.wholesalePrice?.toString() ?? '')
  const [stocks, setStocks]       = useState(product?.stocks?.toString() ?? '')
  const [category, setCategory]   = useState<Category>(product?.category ?? 'Laptop')
  const [err, setErr]             = useState<Record<string, string>>({})

  function validate() {
    const e: Record<string, string> = {}
    if (!name.trim())                                         e.name = 'Required'
    if (!retail || isNaN(+retail) || +retail <= 0)           e.retail = 'Enter a valid amount'
    if (!wholesale || isNaN(+wholesale) || +wholesale <= 0)    e.wholesale = 'Enter a valid amount'
    if (!stocks || isNaN(+stocks) || +stocks < 0)             e.stocks = 'Enter a valid quantity'
    setErr(e)
    return !Object.keys(e).length
  }

  const input = (hasErr: boolean) => ({
    width: '100%', padding: '9px 12px',
    border: `1.5px solid ${hasErr ? '#EF4444' : '#E5E7EB'}`,
    borderRadius: 8, fontSize: 13, fontFamily: 'Arial, sans-serif',
    color: '#111827', background: '#F9FAFB', outline: 'none',
    boxSizing: 'border-box' as const, transition: 'border-color 0.15s',
  })

  const label = {
    display: 'block', fontSize: 10, fontWeight: 700, color: '#6B7280',
    textTransform: 'uppercase' as const, letterSpacing: '0.06em',
    marginBottom: 5, fontFamily: 'Arial, sans-serif',
  }

  return (
    <div onClick={onClose} style={{
      position: 'fixed', inset: 0, zIndex: 1000,
      background: 'rgba(15,23,42,0.28)', backdropFilter: 'blur(3px)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
    }}>
      <div onClick={e => e.stopPropagation()} style={{
        background: '#fff', borderRadius: 14, width: 440,
        boxShadow: '0 24px 64px rgba(0,0,0,0.14), 0 4px 16px rgba(0,0,0,0.07)',
        padding: '28px 28px 24px',
      }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 22 }}>
          <div>
            <div style={{ fontSize: 16, fontWeight: 700, color: '#111827', fontFamily: 'Arial, sans-serif' }}>
              {mode === 'add' ? 'Add New Product' : 'Update Product'}
            </div>
            <div style={{ fontSize: 12, color: '#9CA3AF', marginTop: 2, fontFamily: 'Arial, sans-serif' }}>
              {mode === 'add' ? 'Fill in product details below' : 'Edit the product information'}
            </div>
          </div>
          <button onClick={onClose} style={{
            border: 'none', background: '#F3F4F6', borderRadius: 8,
            width: 30, height: 30, cursor: 'pointer', color: '#6B7280',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            transition: 'background 0.15s',
          }}
            onMouseEnter={e => (e.currentTarget as HTMLButtonElement).style.background = '#E5E7EB'}
            onMouseLeave={e => (e.currentTarget as HTMLButtonElement).style.background = '#F3F4F6'}
          >
            <CloseIcon />
          </button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div>
            <label style={label}>Product Name</label>
            <input value={name} onChange={e => setName(e.target.value)}
              placeholder="e.g. MacBook Pro 14-inch M3"
              style={input(!!err.name)}
              onFocus={e => (e.target as HTMLInputElement).style.borderColor = '#2563EB'}
              onBlur={e => (e.target as HTMLInputElement).style.borderColor = err.name ? '#EF4444' : '#E5E7EB'}
            />
            {err.name && <p style={{ margin: '4px 0 0', fontSize: 11, color: '#EF4444', fontFamily: 'Arial, sans-serif' }}>{err.name}</p>}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            {[
              { lbl: 'Retail Price (₱)',     val: retail,    set: setRetail,    ek: 'retail' },
              { lbl: 'Wholesale Price (₱)',  val: wholesale, set: setWholesale, ek: 'wholesale' },
            ].map(f => (
              <div key={f.ek}>
                <label style={label}>{f.lbl}</label>
                <input value={f.val} onChange={e => f.set(e.target.value)}
                  type="number" min="0" placeholder="0.00"
                  style={input(!!err[f.ek])}
                  onFocus={e => (e.target as HTMLInputElement).style.borderColor = '#2563EB'}
                  onBlur={e => (e.target as HTMLInputElement).style.borderColor = err[f.ek] ? '#EF4444' : '#E5E7EB'}
                />
                {err[f.ek] && <p style={{ margin: '4px 0 0', fontSize: 11, color: '#EF4444', fontFamily: 'Arial, sans-serif' }}>{err[f.ek]}</p>}
              </div>
            ))}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div>
              <label style={label}>Stocks</label>
              <input value={stocks} onChange={e => setStocks(e.target.value)}
                type="number" min="0" placeholder="0"
                style={input(!!err.stocks)}
                onFocus={e => (e.target as HTMLInputElement).style.borderColor = '#2563EB'}
                onBlur={e => (e.target as HTMLInputElement).style.borderColor = err.stocks ? '#EF4444' : '#E5E7EB'}
              />
              {err.stocks && <p style={{ margin: '4px 0 0', fontSize: 11, color: '#EF4444', fontFamily: 'Arial, sans-serif' }}>{err.stocks}</p>}
            </div>
            <div>
              <label style={label}>Category</label>
              <div style={{ position: 'relative' }}>
                <select value={category} onChange={e => setCategory(e.target.value as Category)}
                  style={{ ...input(false), appearance: 'none', paddingRight: 30, cursor: 'pointer' }}
                  onFocus={e => (e.target as HTMLSelectElement).style.borderColor = '#2563EB'}
                  onBlur={e => (e.target as HTMLSelectElement).style.borderColor = '#E5E7EB'}
                >
                  {CATEGORIES.map(c => <option key={c}>{c}</option>)}
                </select>
                <span style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', color: '#9CA3AF', pointerEvents: 'none' }}>
                  <ChevronDown />
                </span>
              </div>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 10, marginTop: 24 }}>
          <button onClick={onClose} style={{
            flex: '0 0 auto', padding: '10px 20px', border: '1.5px solid #E5E7EB',
            borderRadius: 9, background: '#fff', color: '#6B7280', fontSize: 13,
            fontFamily: 'Arial, sans-serif', cursor: 'pointer', transition: 'all 0.15s',
          }}
            onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.background = '#F9FAFB'; (e.currentTarget as HTMLButtonElement).style.color = '#374151' }}
            onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.background = '#fff'; (e.currentTarget as HTMLButtonElement).style.color = '#6B7280' }}
          >
            Cancel
          </button>
          <button onClick={() => { if (validate()) onSave({ name: name.trim(), retailPrice: +retail, wholesalePrice: +wholesale, category, stocks: +stocks }) }}
            style={{
              flex: 1, padding: '10px 0', background: '#2563EB', color: '#fff',
              border: 'none', borderRadius: 9, fontSize: 13, fontWeight: 700,
              fontFamily: 'Arial, sans-serif', cursor: 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7,
              transition: 'background 0.15s',
            }}
            onMouseEnter={e => (e.currentTarget as HTMLButtonElement).style.background = '#1D4ED8'}
            onMouseLeave={e => (e.currentTarget as HTMLButtonElement).style.background = '#2563EB'}
          >
            <SaveIcon />
            {mode === 'add' ? 'Save Product' : 'Save Changes'}
          </button>
        </div>
      </div>
    </div>
  )
}

function ResetDialog({ onConfirm, onCancel }: {
  onConfirm: () => void; onCancel: () => void
}) {
  return (
    <div onClick={onCancel} style={{
      position: 'fixed', inset: 0, zIndex: 1000,
      background: 'rgba(15,23,42,0.28)', backdropFilter: 'blur(3px)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
    }}>
      <div onClick={e => e.stopPropagation()} style={{
        background: '#fff', borderRadius: 14, width: 388, padding: '28px 28px 24px',
        boxShadow: '0 24px 64px rgba(0,0,0,0.14)',
      }}>
        <div style={{
          width: 44, height: 44, borderRadius: 12, background: '#FFF1F2',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          marginBottom: 16, color: '#DC2626',
        }}>
          <RefreshIcon />
        </div>
        <div style={{ fontSize: 16, fontWeight: 700, color: '#111827', marginBottom: 8, fontFamily: 'Arial, sans-serif' }}>
          Reset Inventory
        </div>
        <div style={{ fontSize: 13, color: '#6B7280', lineHeight: 1.6, fontFamily: 'Arial, sans-serif', marginBottom: 24 }}>
          This will permanently delete all products from the inventory. This action cannot be undone.
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button onClick={onCancel} style={{
            flex: 1, padding: '10px 0', border: '1.5px solid #E5E7EB', borderRadius: 9,
            background: '#fff', color: '#374151', fontSize: 13, fontFamily: 'Arial, sans-serif',
            cursor: 'pointer', transition: 'background 0.15s',
          }}
            onMouseEnter={e => (e.currentTarget as HTMLButtonElement).style.background = '#F9FAFB'}
            onMouseLeave={e => (e.currentTarget as HTMLButtonElement).style.background = '#fff'}
          >
            Cancel
          </button>
          <button onClick={onConfirm} style={{
            flex: 1, padding: '10px 0', background: '#DC2626', color: '#fff',
            border: 'none', borderRadius: 9, fontSize: 13, fontWeight: 700,
            fontFamily: 'Arial, sans-serif', cursor: 'pointer', transition: 'background 0.15s',
          }}
            onMouseEnter={e => (e.currentTarget as HTMLButtonElement).style.background = '#B91C1C'}
            onMouseLeave={e => (e.currentTarget as HTMLButtonElement).style.background = '#DC2626'}
          >
            Reset Inventory
          </button>
        </div>
      </div>
    </div>
  )
}

function DeleteDialog({ product, onConfirm, onCancel }: {
  product: Product; onConfirm: () => void; onCancel: () => void
}) {
  return (
    <div onClick={onCancel} style={{
      position: 'fixed', inset: 0, zIndex: 1000,
      background: 'rgba(15,23,42,0.28)', backdropFilter: 'blur(3px)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
    }}>
      <div onClick={e => e.stopPropagation()} style={{
        background: '#fff', borderRadius: 14, width: 376, padding: '28px 28px 24px',
        boxShadow: '0 24px 64px rgba(0,0,0,0.14)',
      }}>
        <div style={{
          width: 44, height: 44, borderRadius: 12, background: '#FFF1F2',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          marginBottom: 16, color: '#DC2626',
        }}>
          <TrashIcon />
        </div>
        <div style={{ fontSize: 16, fontWeight: 700, color: '#111827', marginBottom: 8, fontFamily: 'Arial, sans-serif' }}>
          Delete Product
        </div>
        <div style={{ fontSize: 13, color: '#6B7280', lineHeight: 1.6, fontFamily: 'Arial, sans-serif', marginBottom: 24 }}>
          Are you sure you want to delete <strong style={{ color: '#111827' }}>{product.name}</strong>? This cannot be undone.
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button onClick={onCancel} style={{
            flex: 1, padding: '10px 0', border: '1.5px solid #E5E7EB', borderRadius: 9,
            background: '#fff', color: '#374151', fontSize: 13, fontFamily: 'Arial, sans-serif',
            cursor: 'pointer', transition: 'background 0.15s',
          }}
            onMouseEnter={e => (e.currentTarget as HTMLButtonElement).style.background = '#F9FAFB'}
            onMouseLeave={e => (e.currentTarget as HTMLButtonElement).style.background = '#fff'}
          >
            Cancel
          </button>
          <button onClick={onConfirm} style={{
            flex: 1, padding: '10px 0', background: '#DC2626', color: '#fff',
            border: 'none', borderRadius: 9, fontSize: 13, fontWeight: 700,
            fontFamily: 'Arial, sans-serif', cursor: 'pointer', transition: 'background 0.15s',
          }}
            onMouseEnter={e => (e.currentTarget as HTMLButtonElement).style.background = '#B91C1C'}
            onMouseLeave={e => (e.currentTarget as HTMLButtonElement).style.background = '#DC2626'}
          >
            Delete Product
          </button>
        </div>
      </div>
    </div>
  )
}

type ModalState =
  | { type: 'none' }
  | { type: 'add' }
  | { type: 'edit'; product: Product }
  | { type: 'delete'; product: Product }
  | { type: 'reset' }

export default function App() {
  const [products, setProducts]     = useState<Product[]>([])
  const [search, setSearch]         = useState('')
  const [selected, setSelected]     = useState<Product | null>(null)
  const [hoveredRow, setHoveredRow] = useState<string | null>(null)
  const [modal, setModal]           = useState<ModalState>({ type: 'none' })
  const [loading, setLoading]       = useState(false)
  const [error, setError]           = useState<string | null>(null)
  const [toast, setToast]           = useState<{ message: string; tone: ToastTone } | null>(null)
  const [showLowStockModal, setShowLowStockModal] = useState(false)

  useEffect(() => {
    loadProducts(search)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search])

  useEffect(() => {
    if (!toast) return
    const timer = window.setTimeout(() => setToast(null), 3000)
    return () => window.clearTimeout(timer)
  }, [toast])

  const showToast = (message: string, tone: ToastTone = 'default') => setToast({ message, tone })

  const totalRetail = products.reduce((sum, product) => sum + product.retailPrice, 0)
  const totalWholesale = products.reduce((sum, product) => sum + product.wholesalePrice, 0)
  const totalMargin = totalRetail - totalWholesale
  const lowStockProducts = products.filter(product => product.stocks <= 10)
  const lowStockCount = lowStockProducts.length
  const averageMargin = products.length ? (totalMargin / products.length) : 0

  async function loadProducts(searchTerm = '') {
    setLoading(true)
    setError(null)

    try {
      return setProducts(await fetchProducts(searchTerm))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load products.')
      return []
    } finally {
      setLoading(false)
    }
  }

  async function addProduct(data: ProductPayload) {
    setLoading(true)
    setError(null)

    try {
      const created = await insertProduct(data)
      closeModal()
      await loadProducts(search)
      setSelected(created)
      showToast('Product added successfully', 'success')
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unable to add product.'
      setError(message)
      showToast(message, 'error')
    } finally {
      setLoading(false)
    }
  }

  async function updateProduct(data: ProductPayload) {
    if (modal.type !== 'edit') return

    setLoading(true)
    setError(null)

    try {
      const updated = await updateProductById(modal.product.id, data)
      closeModal()
      await loadProducts(search)
      setSelected(updated)
      showToast('Product updated successfully', 'success')
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unable to update product.'
      setError(message)
      showToast(message, 'error')
    } finally {
      setLoading(false)
    }
  }

  async function deleteProduct() {
    if (modal.type !== 'delete') return

    setLoading(true)
    setError(null)

    try {
      await deleteProductById(modal.product.id)
      closeModal()
      await loadProducts(search)
      setSelected(null)
      showToast('Product deleted successfully', 'success')
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unable to delete product.'
      setError(message)
      showToast(message, 'error')
    } finally {
      setLoading(false)
    }
  }

  const closeModal = () => setModal({ type: 'none' })
  const openResetDialog = () => setModal({ type: 'reset' })

  const copyShareLink = async (productId?: string) => {
    try {
      const url = new URL(window.location.href)
      if (productId) url.searchParams.set('product', productId)
      else url.searchParams.delete('product')
      await navigator.clipboard.writeText(url.toString())
      showToast('Share link copied to clipboard', 'success')
    } catch (err) {
      showToast('Unable to copy link', 'error')
    }
  }

  async function resetInventory() {
    setLoading(true)
    setError(null)
    setSelected(null)
    setSearch('')

    try {
      await deleteAllProducts()
      await loadProducts('')
      closeModal()
      showToast('Inventory has been reset successfully.', 'success')
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unable to reset inventory.'
      console.error('Reset failed:', err)
      setError(message)
      showToast(message, 'error')
      await loadProducts('')
    } finally {
      setLoading(false)
    }
  }
  return (
    <div className="app-shell" style={{ minHeight: '100vh', background: '#F2F4F7', fontFamily: 'Arial, sans-serif' }}>
      <header className="app-header" style={{
        background: '#fff', borderBottom: '1px solid #E5E7EB',
        padding: '0 28px', height: 62,
        display: 'flex', alignItems: 'center', gap: 16,
        boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
        position: 'sticky', top: 0, zIndex: 50,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexShrink: 0 }}>
          <img
            src={selected ? getProductImage(selected) : '/logo.png'}
            alt={selected ? selected.name : 'Computer Products'}
            title={selected ? 'Click to copy share link for this product' : 'Click to copy app link'}
            onClick={() => copyShareLink(selected?.id)}
            style={{ width: 36, height: 36, borderRadius: 8, objectFit: 'cover', border: '1px solid #E5E7EB', background: '#fff', cursor: 'pointer' }}
          />
          <div>
            <div style={{ fontSize: 14, fontWeight: 700, color: '#111827', lineHeight: 1.2 }}>
              Computer Products Inventory
            </div>
            <div style={{ fontSize: 11, color: '#9CA3AF', marginTop: 1 }}>
              Management System · {products.length} products
            </div>
          </div>
        </div>

        <div style={{ width: 1, height: 28, background: '#E5E7EB', flexShrink: 0 }} />

        <div className="search-shell" style={{ position: 'relative', flex: 1, minWidth: 0 }}>
          <span style={{
            position: 'absolute', left: 11, top: '50%', transform: 'translateY(-50%)',
            color: '#9CA3AF', display: 'flex', pointerEvents: 'none',
          }}>
            <SearchIcon />
          </span>
          <input
            className="search-input"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search products by name or category…"
            style={{
              width: '100%', height: 36, paddingLeft: 32, paddingRight: 14,
              border: '1.5px solid #E5E7EB', borderRadius: 10,
              background: '#F9FAFB', fontSize: 13, color: '#111827',
              outline: 'none', fontFamily: 'Arial, sans-serif',
              transition: 'border-color 0.15s', boxSizing: 'border-box',
            }}
            onFocus={e => (e.target as HTMLInputElement).style.borderColor = '#2563EB'}
            onBlur={e => (e.target as HTMLInputElement).style.borderColor = '#E5E7EB'}
          />
        </div>

        <div className="header-actions">
          <MoreMenu
            hasSelection={!!selected}
            onAdd={() => setModal({ type: 'add' })}
            onUpdate={() => selected && setModal({ type: 'edit', product: selected })}
            onDelete={() => selected && setModal({ type: 'delete', product: selected })}
            onReset={openResetDialog}
          />
        </div>
      </header>

      <div className="app-content" style={{ padding: '20px 24px', maxWidth: 1440, margin: '0 auto', boxSizing: 'border-box' }}>
        <div className="summary-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16, marginBottom: 18 }}>
          <SummaryCard title="Total inventory" value={`${products.length} items`} label="Updated in real time" accent="#2563EB" />
          <SummaryCard title="Low stock" value={`${lowStockCount}`} label="Items with 10 or fewer units" accent={lowStockCount ? '#DC2626' : '#16A34A'} onClick={() => setShowLowStockModal(true)} />
          <SummaryCard title="Total retail value" value={fmt(totalRetail)} label="Estimated store value" accent="#0369A1" />
          <SummaryCard title="Avg. margin" value={`${averageMargin.toFixed(1)}%`} label="Per product average" accent="#15803D" />
        </div>

        <div className="inventory-grid" style={{ display: 'grid', gridTemplateColumns: '75fr 25fr', gap: 16 }}>
          <div className="inventory-card" style={{
            background: '#fff', borderRadius: 12,
            border: '1px solid #E5E7EB', boxShadow: '0 1px 4px rgba(0,0,0,0.05)', overflow: 'hidden',
          }}>
            <div style={{
              padding: '16px 20px', borderBottom: '1px solid #F3F4F6',
              display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12,
            }}>
              <div>
                <div style={{ fontSize: 15, fontWeight: 700, color: '#111827' }}>Product Inventory</div>
                <div style={{ fontSize: 11, color: '#9CA3AF', marginTop: 4 }}>
                  {loading
                    ? 'Loading products…'
                    : error
                      ? 'Could not load products'
                      : search ? `${products.length} result${products.length !== 1 ? 's' : ''}` : `${products.length} items`}
                  {selected && !loading && !error && <span style={{ marginLeft: 8, color: '#2563EB', fontWeight: 600 }}>· 1 selected</span>}
                </div>
              </div>
            </div>

            {error && (
              <div style={{ padding: '16px 20px', color: '#B91C1C', fontSize: 12, borderBottom: '1px solid #F3F4F6' }}>
                {error}
              </div>
            )}

            <div className="table-shell" style={{ overflowY: 'auto', maxHeight: 'calc(100vh - 220px)' }}>
              <table className="inventory-table" style={{ width: '100%', borderCollapse: 'collapse', tableLayout: 'fixed', minWidth: 720 }}>
                <colgroup>
                  <col style={{ width: 36 }} />
                  <col />
                  <col style={{ width: 130 }} />
                  <col style={{ width: 160 }} />
                  <col style={{ width: 160 }} />
                  <col style={{ width: 90 }} />
                </colgroup>

                <thead style={{ position: 'sticky', top: 0, zIndex: 10 }}>
                  <tr style={{ background: '#F9FAFB', borderBottom: '2px solid #E5E7EB' }}>
                    {[
                      { label: '#',                  align: 'center' },
                      { label: 'Product Name',        align: 'left'   },
                      { label: 'Category',            align: 'left'   },
                      { label: 'Retail Price (₱)',    align: 'right'  },
                      { label: 'Wholesale Price (₱)', align: 'right'  },
                      { label: 'Stocks',              align: 'center' },
                    ].map(col => (
                      <th key={col.label} style={{
                        padding: '11px 14px',
                        textAlign: col.align as 'left' | 'right' | 'center',
                        fontSize: 11, fontWeight: 700, color: '#6B7280',
                        textTransform: 'uppercase', letterSpacing: '0.07em',
                        whiteSpace: 'nowrap',
                      }}>
                        {col.label}
                      </th>
                    ))}
                  </tr>
                </thead>

                <tbody>
                  {products.length === 0 ? (
                    <tr>
                      <td colSpan={6} style={{ padding: '56px 16px', textAlign: 'center', color: '#9CA3AF', fontSize: 13 }}>
                        {loading ? 'Loading products…' : search ? 'No products match your search.' : 'No products available.'}
                      </td>
                    </tr>
                  ) : products.map((p, i) => {
                    const isSel  = selected?.id === p.id
                    const isHov  = hoveredRow === p.id
                    const isEven = i % 2 === 0
                    return (
                      <tr
                        key={p.id}
                        onClick={() => setSelected(prev => prev?.id === p.id ? null : p)}
                        onMouseEnter={() => setHoveredRow(p.id)}
                        onMouseLeave={() => setHoveredRow(null)}
                        style={{
                          background: isSel
                            ? '#EFF6FF'
                            : isHov ? '#F5F8FF'
                            : isEven ? '#fff' : '#FAFAFA',
                          borderBottom: '1px solid #F3F4F6',
                          cursor: 'pointer', transition: 'background 0.1s',
                          boxShadow: isSel ? 'inset 3px 0 0 #2563EB' : 'none',
                        }}
                      >
                        <td style={{ padding: '11px 14px', textAlign: 'center', fontSize: 11, color: '#C4C9D4', fontWeight: 600 }}>
                          {i + 1}
                        </td>
                        <td style={{ padding: '11px 14px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          <span style={{ fontSize: 13, fontWeight: 600, color: '#111827' }}>{p.name}</span>
                        </td>
                        <td style={{ padding: '11px 14px' }}>
                          <Badge cat={p.category} />
                        </td>
                        <td style={{ padding: '11px 18px 11px 14px', textAlign: 'right', fontSize: 13, fontWeight: 700, color: '#111827', whiteSpace: 'nowrap' }}>
                          {fmt(p.retailPrice)}
                        </td>
                        <td style={{ padding: '11px 18px 11px 14px', textAlign: 'right', fontSize: 13, fontWeight: 800, color: '#374151', whiteSpace: 'nowrap' }}>
                          {fmt(p.wholesalePrice)}
                        </td>
                        <td style={{ padding: '11px 14px', textAlign: 'center' }}>
                          <StockChip n={p.stocks} />
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>

          <div className="details-panel" style={{ position: 'sticky', top: 82, alignSelf: 'start' }}>
            <div className="details-card" style={{
              background: '#fff', borderRadius: 12,
              border: '1px solid #E5E7EB',
              boxShadow: '0 1px 4px rgba(0,0,0,0.05)', overflow: 'hidden',
            }}>
              <div style={{ padding: '16px 18px', borderBottom: '1px solid #F3F4F6' }}>
                <div style={{ fontSize: 13, fontWeight: 700, color: '#111827' }}>Product Details</div>
                <div style={{ fontSize: 11, color: '#9CA3AF', marginTop: 1 }}>
                  {selected ? 'Selected product' : 'No product selected'}
                </div>
              </div>

              {selected ? (
                <div style={{ padding: '20px 18px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
                    {((selected.name || '').toLowerCase() !== 'test') && (
                      <ProductImage src={getProductImage(selected)} alt={selected.name} size={72} />
                    )}
                    <div style={{ flex: 1 }}>
                      <Badge cat={selected.category} />
                      <div style={{ fontSize: 15, fontWeight: 700, color: '#111827', lineHeight: 1.35, marginTop: 8 }}>
                        {selected.name}
                      </div>
                    </div>
                  </div>

                  {[
                    { icon: <TagIcon />, label: 'Product Name', value: selected.name, fontWeight: 600 },
                    { icon: <TagIcon />, label: 'Category', value: selected.category, fontWeight: 500 },
                    { icon: <PesoIcon />, label: 'Retail Price (₱)', value: fmt(selected.retailPrice), fontWeight: 700 },
                    { icon: <PesoIcon />, label: 'Wholesale Price (₱)', value: fmt(selected.wholesalePrice), fontWeight: 800 },
                    { icon: <BoxStackIcon />, label: 'Stocks', value: `${selected.stocks} Units`, fontWeight: 500 },
                  ].map(row => (
                    <div key={row.label} style={{
                      display: 'flex', alignItems: 'flex-start', gap: 9,
                      padding: '10px 0', borderBottom: '1px solid #F3F4F6',
                    }}>
                      <span style={{ color: '#9CA3AF', marginTop: 2, flexShrink: 0 }}>{row.icon}</span>
                      <div>
                        <div style={{ fontSize: 10, fontWeight: 700, color: '#9CA3AF', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 3 }}>
                          {row.label}
                        </div>
                        <div style={{ fontSize: 13, color: '#111827', fontWeight: row.fontWeight }}>
                          {row.value}
                        </div>
                      </div>
                    </div>
                  ))}

                  <div style={{
                    marginTop: 16, padding: '14px 14px',
                    background: 'linear-gradient(135deg, #F0FDF4 0%, #ECFDF5 100%)',
                    borderRadius: 10, border: '1px solid #BBF7D0',
                  }}>
                    <div style={{ fontSize: 10, fontWeight: 700, color: '#16A34A', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 5 }}>
                      Gross Margin
                    </div>
                    <div style={{ fontSize: 20, fontWeight: 700, color: '#15803D', letterSpacing: '-0.3px' }}>
                      {fmt(selected.retailPrice - selected.wholesalePrice)}
                    </div>
                    <div style={{ fontSize: 11, color: '#4ADE80', marginTop: 3 }}>
                      {((selected.retailPrice - selected.wholesalePrice) / selected.retailPrice * 100).toFixed(1)}% margin per unit
                    </div>
                  </div>

                </div>
              ) : (
                <div style={{
                  display: 'flex', flexDirection: 'column', alignItems: 'center',
                  justifyContent: 'center', padding: '52px 20px', textAlign: 'center',
                }}>
                  <div style={{
                    width: 52, height: 52, borderRadius: 14, background: '#F3F4F6',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 14,
                  }}>
                    <BoxIcon />
                  </div>
                  <div style={{ fontSize: 13, fontWeight: 600, color: '#374151', marginBottom: 6 }}>
                    No Product Selected
                  </div>
                  <div style={{ fontSize: 11, color: '#9CA3AF', lineHeight: 1.6, maxWidth: 180 }}>
                    Select a product from the table to view its details.
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {toast && <Toast message={toast.message} tone={toast.tone} />}

      {showLowStockModal && (
        <LowStockModal products={lowStockProducts} onClose={() => setShowLowStockModal(false)} />
      )}

      {modal.type === 'add' && (
        <ProductModal mode="add" onClose={closeModal} onSave={addProduct} />
      )}
      {modal.type === 'edit' && (
        <ProductModal mode="edit" product={modal.product} onClose={closeModal} onSave={updateProduct} />
      )}
      {modal.type === 'delete' && (
        <DeleteDialog product={modal.product} onConfirm={deleteProduct} onCancel={closeModal} />
      )}
      {modal.type === 'reset' && (
        <ResetDialog onConfirm={resetInventory} onCancel={closeModal} />
      )}
    </div>
  )
}


