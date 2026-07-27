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

const CATEGORIES: Category[] = ['Laptop', 'Desktop', 'Monitor', 'Peripherals', 'Storage', 'Networking', 'Components']

const fmt = (n: number) =>
  '₱' + n.toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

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
const ChevronDown = () => (
  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="6 9 12 15 18 9" />
  </svg>
)

function StockChip({ n }: { n: number }) {
  const low = n <= 10
  const mid = n <= 30
  const bg = low ? '#FFF1F2' : mid ? '#FFFBEB' : '#F0FDF4'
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
    { label: 'Add Product', icon: <PlusIcon />, action: onAdd, color: '#2563EB', hoverBg: '#EFF6FF', disabled: false },
    { label: 'Update Product', icon: <EditIcon />, action: onUpdate, color: hasSelection ? '#374151' : '#C4C9D4', hoverBg: '#F9FAFB', disabled: !hasSelection },
    { label: 'Delete Product', icon: <TrashIcon />, action: onDelete, color: hasSelection ? '#DC2626' : '#C4C9D4', hoverBg: '#FFF1F2', disabled: !hasSelection },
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
          width: 42, height: 42, border: '1.5px solid #E5E7EB', borderRadius: 10,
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
          position: 'absolute', top: 46, right: 0, zIndex: 300,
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

function ProductModal({ mode, product, onClose, onSave }: {
  mode: 'add' | 'edit'
  product?: Product
  onClose: () => void
  onSave: (d: ProductPayload) => void
}) {
  const [name, setName] = useState(product?.name ?? '')
  const [retail, setRetail] = useState(product?.retailPrice?.toString() ?? '')
  const [wholesale, setWholesale] = useState(product?.wholesalePrice?.toString() ?? '')
  const [stocks, setStocks] = useState(product?.stocks?.toString() ?? '')
  const [category, setCategory] = useState<Category>(product?.category ?? 'Laptop')
  const [err, setErr] = useState<Record<string, string>>({})

  function validate() {
    const e: Record<string, string> = {}
    if (!name.trim()) e.name = 'Required'
    if (!retail || isNaN(+retail) || +retail <= 0) e.retail = 'Enter a valid amount'
    if (!wholesale || isNaN(+wholesale) || +wholesale <= 0) e.wholesale = 'Enter a valid amount'
    if (!stocks || isNaN(+stocks) || +stocks < 0) e.stocks = 'Enter a valid quantity'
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
              { lbl: 'Retail Price (₱)', val: retail, set: setRetail, ek: 'retail' },
              { lbl: 'Wholesale Price (₱)', val: wholesale, set: setWholesale, ek: 'wholesale' },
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

function ResetPasswordDialog({ onClose, onContinue }: { onClose: () => void; onContinue: (password: string) => boolean }) {
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)

  const handleContinue = () => {
    const valid = onContinue(password)
    if (!valid) {
      setError('Incorrect password.')
    }
  }

  return (
    <div onClick={onClose} style={{
      position: 'fixed', inset: 0, zIndex: 1000,
      background: 'rgba(15,23,42,0.28)', backdropFilter: 'blur(3px)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
    }}>
      <div onClick={e => e.stopPropagation()} style={{
        background: '#fff', borderRadius: 14, width: 388, padding: '28px 28px 24px',
        boxShadow: '0 24px 64px rgba(0,0,0,0.14)',
      }}>
        <div style={{
          width: 44, height: 44, borderRadius: 12, background: '#F3F4F6',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          marginBottom: 16, color: '#374151',
        }}>
          <RefreshIcon />
        </div>
        <div style={{ fontSize: 16, fontWeight: 700, color: '#111827', marginBottom: 8, fontFamily: 'Arial, sans-serif' }}>
          Reset Inventory
        </div>
        <div style={{ fontSize: 13, color: '#6B7280', lineHeight: 1.6, fontFamily: 'Arial, sans-serif', marginBottom: 16 }}>
          Enter administrator password.
        </div>
        <input
          type="password"
          value={password}
          onChange={e => {
            setPassword(e.target.value)
            if (error) setError(null)
          }}
          placeholder="Password"
          style={{
            width: '100%', padding: '10px 12px', border: `1.5px solid ${error ? '#EF4444' : '#E5E7EB'}`,
            borderRadius: 9, fontSize: 13, fontFamily: 'Arial, sans-serif', color: '#111827', background: '#F9FAFB', outline: 'none', boxSizing: 'border-box', marginBottom: 10,
          }}
        />
        {error && <div style={{ fontSize: 12, color: '#EF4444', marginBottom: 16 }}>{error}</div>}
        <div style={{ display: 'flex', gap: 10 }}>
          <button onClick={onClose} style={{
            flex: 1, padding: '10px 0', border: '1.5px solid #E5E7EB', borderRadius: 9,
            background: '#fff', color: '#374151', fontSize: 13, fontFamily: 'Arial, sans-serif',
            cursor: 'pointer', transition: 'background 0.15s',
          }}
            onMouseEnter={e => (e.currentTarget as HTMLButtonElement).style.background = '#F9FAFB'}
            onMouseLeave={e => (e.currentTarget as HTMLButtonElement).style.background = '#fff'}
          >
            Cancel
          </button>
          <button onClick={handleContinue} style={{
            flex: 1, padding: '10px 0', background: '#2563EB', color: '#fff',
            border: 'none', borderRadius: 9, fontSize: 13, fontWeight: 700,
            fontFamily: 'Arial, sans-serif', cursor: 'pointer', transition: 'background 0.15s',
          }}
            onMouseEnter={e => (e.currentTarget as HTMLButtonElement).style.background = '#1D4ED8'}
            onMouseLeave={e => (e.currentTarget as HTMLButtonElement).style.background = '#2563EB'}
          >
            Continue
          </button>
        </div>
      </div>
    </div>
  )
}

function ResetConfirmDialog({ onConfirm, onCancel }: { onConfirm: () => void; onCancel: () => void }) {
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
          This will permanently delete all inventory.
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
            Reset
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
  | { type: 'resetPassword' }
  | { type: 'resetConfirm' }

export default function App() {
  const [products, setProducts] = useState<Product[]>([])
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState<Product | null>(null)
  const [hoveredRow, setHoveredRow] = useState<string | null>(null)
  const [modal, setModal] = useState<ModalState>({ type: 'none' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [toast, setToast] = useState<{ message: string; tone: ToastTone } | null>(null)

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
  const openResetPasswordDialog = () => setModal({ type: 'resetPassword' })

  const handleResetPassword = (password: string) => {
    if (password !== 'Bizmatech123') return false
    setModal({ type: 'resetConfirm' })
    return true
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
      showToast('Inventory reset successfully.', 'success')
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
      <div style={{ maxWidth: 1280, margin: '0 auto', padding: '20px 24px 24px', boxSizing: 'border-box' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap', marginBottom: 16 }}>
          <div style={{ flex: '1 1 420px', minWidth: 0, display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ position: 'relative', flex: 1, minWidth: 0 }}>
              <span style={{
                position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)',
                color: '#9CA3AF', display: 'flex', pointerEvents: 'none',
              }}>
                <SearchIcon />
              </span>
              <input
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search products by name or category…"
                style={{
                  width: '100%', height: 44, paddingLeft: 40, paddingRight: 14,
                  border: '1.5px solid #E5E7EB', borderRadius: 10,
                  background: '#F9FAFB', fontSize: 13, color: '#111827',
                  outline: 'none', fontFamily: 'Arial, sans-serif',
                  transition: 'border-color 0.15s', boxSizing: 'border-box',
                }}
                onFocus={e => (e.target as HTMLInputElement).style.borderColor = '#2563EB'}
                onBlur={e => (e.target as HTMLInputElement).style.borderColor = '#E5E7EB'}
              />
            </div>
            <MoreMenu
              hasSelection={!!selected}
              onAdd={() => setModal({ type: 'add' })}
              onUpdate={() => selected && setModal({ type: 'edit', product: selected })}
              onDelete={() => selected && setModal({ type: 'delete', product: selected })}
              onReset={openResetPasswordDialog}
            />
          </div>
        </div>

        <div className="inventory-card" style={{
          background: '#fff', borderRadius: 12,
          border: '1px solid #E5E7EB', boxShadow: '0 1px 4px rgba(0,0,0,0.05)', overflow: 'hidden',
        }}>
          {error && (
            <div style={{ padding: '16px 20px', color: '#B91C1C', fontSize: 12, borderBottom: '1px solid #F3F4F6' }}>
              {error}
            </div>
          )}

          <div className="table-shell" style={{ overflowX: 'auto', WebkitOverflowScrolling: 'touch' }}>
            <table className="inventory-table" style={{ width: '100%', borderCollapse: 'collapse', minWidth: 760 }}>
              <colgroup>
                <col style={{ width: '48%' }} />
                <col style={{ width: '16%' }} />
                <col style={{ width: '16%' }} />
                <col style={{ width: '20%' }} />
              </colgroup>

              <thead style={{ position: 'sticky', top: 0, zIndex: 10 }}>
                <tr style={{ background: '#F9FAFB', borderBottom: '2px solid #E5E7EB' }}>
                  {[
                    { label: 'Product', align: 'left' },
                    { label: 'Retail', align: 'right' },
                    { label: 'Wholesale', align: 'right' },
                    { label: 'Stocks', align: 'center' },
                  ].map(col => (
                    <th key={col.label} style={{
                      padding: '12px 14px',
                      textAlign: col.align as 'left' | 'right' | 'center',
                      fontSize: 11, fontWeight: 700, color: '#6B7280',
                      textTransform: 'uppercase', letterSpacing: '0.07em',
                      whiteSpace: 'nowrap',
                      verticalAlign: 'top',
                    }}>
                      {col.label === 'Product' ? (
                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 2 }}>
                          <span>Product</span>
                          <span style={{ fontSize: 10, fontWeight: 600, color: '#9CA3AF', textTransform: 'none', letterSpacing: '0', whiteSpace: 'nowrap' }}>
                            {loading
                              ? 'Loading products…'
                              : error
                                ? 'Could not load products'
                                : search ? `${products.length} result${products.length !== 1 ? 's' : ''}` : `${products.length} item${products.length !== 1 ? 's' : ''}`}
                          </span>
                        </div>
                      ) : col.label}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody>
                {products.length === 0 ? (
                  <tr>
                    <td colSpan={4} style={{ padding: '56px 16px', textAlign: 'center', color: '#9CA3AF', fontSize: 13 }}>
                      {loading ? 'Loading products…' : search ? 'No products match your search.' : 'No products available.'}
                    </td>
                  </tr>
                ) : products.map((p, i) => {
                  const isSel = selected?.id === p.id
                  const isHov = hoveredRow === p.id
                  const isEven = i % 2 === 0
                  return (
                    <tr
                      key={p.id}
                      onClick={() => setSelected(prev => prev?.id === p.id ? null : p)}
                      onMouseEnter={() => setHoveredRow(p.id)}
                      onMouseLeave={() => setHoveredRow(null)}
                      style={{
                        background: isSel ? '#EFF6FF' : isHov ? '#F5F8FF' : isEven ? '#fff' : '#FAFAFA',
                        borderBottom: '1px solid #F3F4F6',
                        cursor: 'pointer', transition: 'background 0.1s',
                        boxShadow: isSel ? 'inset 3px 0 0 #2563EB' : 'none',
                      }}
                    >
                      <td style={{ padding: '12px 14px', minWidth: 240 }}>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                          <span style={{ fontSize: 13, fontWeight: 600, color: '#111827' }}>{p.name}</span>
                          <span style={{ fontSize: 12, color: '#6B7280' }}>{p.category}</span>
                        </div>
                      </td>
                      <td className="price-cell" style={{ padding: '12px 14px', textAlign: 'right', fontSize: 14, fontWeight: 700, color: '#111827', whiteSpace: 'nowrap', minWidth: 120, fontVariantNumeric: 'tabular-nums' }}>
                        {fmt(p.retailPrice)}
                      </td>
                      <td className="price-cell" style={{ padding: '12px 14px', textAlign: 'right', fontSize: 14, fontWeight: 700, color: '#374151', whiteSpace: 'nowrap', minWidth: 128, fontVariantNumeric: 'tabular-nums' }}>
                        {fmt(p.wholesalePrice)}
                      </td>
                      <td style={{ padding: '12px 14px', textAlign: 'center', minWidth: 92 }}>
                        <StockChip n={p.stocks} />
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {toast && <Toast message={toast.message} tone={toast.tone} />}

      {modal.type === 'add' && (
        <ProductModal mode="add" onClose={closeModal} onSave={addProduct} />
      )}
      {modal.type === 'edit' && (
        <ProductModal mode="edit" product={modal.product} onClose={closeModal} onSave={updateProduct} />
      )}
      {modal.type === 'delete' && (
        <DeleteDialog product={modal.product} onConfirm={deleteProduct} onCancel={closeModal} />
      )}
      {modal.type === 'resetPassword' && (
        <ResetPasswordDialog onClose={closeModal} onContinue={handleResetPassword} />
      )}
      {modal.type === 'resetConfirm' && (
        <ResetConfirmDialog onConfirm={resetInventory} onCancel={closeModal} />
      )}
    </div>
  )
}
