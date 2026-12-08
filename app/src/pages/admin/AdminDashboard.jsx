import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { getOrders, getCategories, deleteProduct, optimizeExistingImages, getTestimonials, getEnquiries, updateEnquiry, deleteEnquiry, getHomeSlides } from '../../services/api'
import { useAuth } from '../../context/AuthContext'
import { useBlog } from '../../context/BlogContext'
import { useProducts } from '../../context/ProductsContext'
import AdminBlogModal from '../../components/AdminBlogModal'
import AdminProductModal from '../../components/AdminProductModal'
import AdminCategoryModal from '../../components/AdminCategoryModal'
import AdminCategoryContentModal from '../../components/AdminCategoryContentModal'
import AdminTestimonialModal from '../../components/AdminTestimonialModal'
import AdminTierModal from '../../components/AdminTierModal'
import AdminHomeSlideModal from '../../components/AdminHomeSlideModal'
import { useTiers } from '../../context/TiersContext'
import { TIER_COLORS, tierPriceRange } from '../../utils/tiers'
import StatusToast from '../../components/Toast'

const categoryTypes = ['Festival', 'Occasion']

const statusColor = {
  Pending:    'bg-warm text-forest',
  Confirmed:  'bg-dusty text-forest',
  Dispatched: 'bg-lavender text-forest',
  Delivered:  'bg-sage text-forest',
}

const paymentStatusColor = {
  COD:     'bg-taupe text-forest',
  Pending: 'bg-warm text-forest',
  Paid:    'bg-sage text-forest',
}

export default function AdminDashboard() {
  const navigate  = useNavigate()
  const { isLoggedIn, isAdmin, logout } = useAuth()
  const [orders,  setOrders]  = useState([])
  const [loading, setLoading] = useState(true)
  const [tab, setTab] = useState('orders')

  useEffect(() => {
    if (!isLoggedIn || !isAdmin) {
      navigate('/', { replace: true })
      return
    }
    getOrders()
      .then(setOrders)
      .finally(() => setLoading(false))
  }, [isLoggedIn, isAdmin, navigate])

  function handleLogout() {
    logout()
  }

  if (loading) {
    return (
      <div className="bg-cream min-h-screen flex items-center justify-center">
        <p className="text-gray-400 text-sm">Loading orders...</p>
      </div>
    )
  }

  return (
    <div className="bg-cream min-h-screen">

      {/* Header */}
      <div className="bg-forest text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 py-6 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Admin Dashboard</h1>
            <p className="text-sage text-sm mt-0.5">{orders.length} total orders</p>
          </div>
          <button
            onClick={handleLogout}
            className="text-sage text-sm border border-sage px-4 py-2 rounded-xl hover:bg-white/10 transition-colors"
          >
            Logout
          </button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-8 py-8">

        {/* Tabs */}
        <div className="flex flex-wrap gap-2 mb-8">
          {[
            { key: 'orders',     label: 'Orders' },
            { key: 'enquiries',  label: 'Enquiries' },
            { key: 'products',   label: 'Products' },
            { key: 'categories', label: 'Categories' },
            { key: 'tiers',      label: 'Tiers' },
            { key: 'blog',       label: 'Blog Posts' },
            { key: 'testimonials', label: 'Testimonials' },
            { key: 'homevideos', label: 'Home Videos' },
          ].map(t => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`text-sm px-4 py-2 rounded-full border transition-colors ${
                tab === t.key
                  ? 'bg-forest text-white border-forest'
                  : 'bg-white text-gray-500 border-taupe hover:border-forest hover:text-forest'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {tab === 'enquiries' ? (
          <AdminEnquiriesPanel />
        ) : tab === 'homevideos' ? (
          <AdminHomeVideosPanel />
        ) : tab === 'blog' ? (
          <AdminBlogPanel />
        ) : tab === 'testimonials' ? (
          <AdminTestimonialsPanel />
        ) : tab === 'tiers' ? (
          <AdminTiersPanel />
        ) : tab === 'products' ? (
          <AdminProductsPanel />
        ) : tab === 'categories' ? (
          <AdminCategoriesPanel />
        ) : orders.length === 0 ? (
          <div className="text-center py-20 text-gray-400">
            <p className="text-lg mb-1">No orders yet</p>
            <p className="text-sm">Orders placed on the website will appear here</p>
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-taupe overflow-x-auto">
            <table className="w-full text-sm min-w-[720px]">
              <thead>
                <tr className="border-b border-taupe bg-cream">
                  <th className="text-left px-6 py-4 text-forest font-semibold">Order ID</th>
                  <th className="text-left px-6 py-4 text-forest font-semibold">Customer</th>
                  <th className="text-left px-6 py-4 text-forest font-semibold">Items</th>
                  <th className="text-left px-6 py-4 text-forest font-semibold">Total</th>
                  <th className="text-left px-6 py-4 text-forest font-semibold">Payment</th>
                  <th className="text-left px-6 py-4 text-forest font-semibold">Status</th>
                  <th className="text-left px-6 py-4 text-forest font-semibold">Date</th>
                  <th className="px-6 py-4"/>
                </tr>
              </thead>
              <tbody>
                {orders.map((order, i) => (
                  <tr key={order.id} className={`border-b border-taupe last:border-0 hover:bg-cream/50 transition-colors ${i % 2 === 0 ? '' : 'bg-cream/30'}`}>
                    <td className="px-6 py-4 font-mono text-forest font-semibold text-xs">{order.id}</td>
                    <td className="px-6 py-4">
                      <p className="text-forest font-medium">{order.name}</p>
                      <p className="text-gray-400 text-xs">{order.phone}</p>
                    </td>
                    <td className="px-6 py-4 text-gray-500">{order.items?.length} kit{order.items?.length !== 1 ? 's' : ''}</td>
                    <td className="px-6 py-4 text-forest font-semibold">₹{order.total?.toLocaleString('en-IN')}</td>
                    <td className="px-6 py-4">
                      <p className="text-gray-500 text-xs mb-1">{order.paymentMethod === 'Razorpay' ? 'Online' : 'COD'}</p>
                      <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${paymentStatusColor[order.paymentStatus] || 'bg-taupe text-forest'}`}>
                        {order.paymentStatus}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${statusColor[order.status] || 'bg-taupe text-forest'}`}>
                        {order.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-gray-400 text-xs">
                      {new Date(order.placedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </td>
                    <td className="px-6 py-4">
                      <Link to={`/admin/orders/${order.id}`} className="text-forest text-xs font-semibold hover:underline">
                        View →
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}

function AdminBlogPanel() {
  const { posts, loading, refetch } = useBlog()
  const [editingPost, setEditingPost] = useState(null)
  const [showAddModal, setShowAddModal] = useState(false)
  const [toast, setToast] = useState(null) // { message, type }

  function showToast(message, type) {
    setToast({ message, type })
  }

  if (loading) {
    return <p className="text-gray-400 text-sm text-center py-20">Loading posts...</p>
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-5">
        <p className="text-gray-400 text-sm">{posts.length} post{posts.length !== 1 ? 's' : ''}</p>
        <button
          onClick={() => setShowAddModal(true)}
          className="bg-forest text-white text-sm font-medium px-5 py-2.5 rounded-xl hover:bg-forest/90 transition-colors"
        >
          + New Post
        </button>
      </div>

      {posts.length === 0 ? (
        <div className="text-center py-20 text-gray-400">
          <p className="text-lg mb-1">No posts yet</p>
          <p className="text-sm">Published posts will appear here</p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-taupe overflow-x-auto">
          <table className="w-full text-sm min-w-[560px]">
            <thead>
              <tr className="border-b border-taupe bg-cream">
                <th className="text-left px-6 py-4 text-forest font-semibold">Title</th>
                <th className="text-left px-6 py-4 text-forest font-semibold">Category</th>
                <th className="text-left px-6 py-4 text-forest font-semibold">Published</th>
                <th className="text-left px-6 py-4 text-forest font-semibold">Read Time</th>
                <th className="px-6 py-4"/>
              </tr>
            </thead>
            <tbody>
              {posts.map((post, i) => (
                <tr key={post.id} className={`border-b border-taupe last:border-0 hover:bg-cream/50 transition-colors ${i % 2 === 0 ? '' : 'bg-cream/30'}`}>
                  <td className="px-6 py-4 text-forest font-medium">{post.title}</td>
                  <td className="px-6 py-4 text-gray-500">{post.category}</td>
                  <td className="px-6 py-4 text-gray-400 text-xs">
                    {new Date(post.publishedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </td>
                  <td className="px-6 py-4 text-gray-400 text-xs">{post.readTime}</td>
                  <td className="px-6 py-4">
                    <button
                      onClick={() => setEditingPost(post)}
                      className="text-forest text-xs font-semibold hover:underline"
                    >
                      Edit →
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {toast && (
        <StatusToast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}

      {showAddModal && (
        <AdminBlogModal
          onClose={() => setShowAddModal(false)}
          onSaved={refetch}
          onToast={showToast}
        />
      )}

      {editingPost && (
        <AdminBlogModal
          post={editingPost}
          onClose={() => setEditingPost(null)}
          onSaved={refetch}
          onToast={showToast}
        />
      )}
    </div>
  )
}

// One-off maintenance: shrinks images uploaded before upload optimization existed. Runs the
// API's batch endpoint in a loop so each request stays short.
function OptimizeImagesButton({ onToast }) {
  const [running, setRunning] = useState(false)
  const [progress, setProgress] = useState(null) // { done, saved }

  async function run() {
    setRunning(true)
    let after = null, done = 0, saved = 0
    try {
      for (;;) {
        const r = await optimizeExistingImages(after)
        done  += r.optimized
        saved += r.bytesBefore - r.bytesAfter
        setProgress({ done, saved, remaining: r.remaining })
        if (r.remaining <= 0 || !r.next) break
        after = r.next
      }
      onToast(done === 0
        ? 'All images are already optimized.'
        : `Optimized ${done} image${done !== 1 ? 's' : ''}, saved ${(saved / 1_048_576).toFixed(1)} MB.`, 'success')
    } catch (err) {
      onToast(err.message, 'error')
    } finally {
      setRunning(false)
      setProgress(null)
    }
  }

  return (
    <button
      onClick={run}
      disabled={running}
      title="Shrink product, blog and review images uploaded before automatic optimization"
      className="text-sm text-forest border border-forest px-4 py-2.5 rounded-xl hover:bg-forest hover:text-white transition-colors disabled:opacity-50"
    >
      {running
        ? `Optimizing… ${progress ? `${progress.done} done, ${progress.remaining} left` : ''}`
        : 'Optimize images'}
    </button>
  )
}

function AdminProductsPanel() {
  const { products, loading, refetch } = useProducts()
  const [editingProduct, setEditingProduct] = useState(null)
  const [showAddModal, setShowAddModal] = useState(false)
  const [toast, setToast] = useState(null)
  const [confirmDeleteId, setConfirmDeleteId] = useState(null)
  const [deleting, setDeleting] = useState(false)

  function showToast(message, type) {
    setToast({ message, type })
  }

  async function handleDelete(id) {
    setDeleting(true)
    try {
      const result = await deleteProduct(id)
      showToast(result.message, 'success')
      setConfirmDeleteId(null)
      await refetch()
    } catch (err) {
      showToast(err.message, 'error')
    } finally {
      setDeleting(false)
    }
  }

  if (loading) {
    return <p className="text-gray-400 text-sm text-center py-20">Loading products...</p>
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-5">
        <p className="text-gray-400 text-sm">{products.length} product{products.length !== 1 ? 's' : ''}</p>
        <div className="flex items-center gap-3">
          <OptimizeImagesButton onToast={showToast} />
          <button
            onClick={() => setShowAddModal(true)}
            className="bg-forest text-white text-sm font-medium px-5 py-2.5 rounded-xl hover:bg-forest/90 transition-colors"
          >
            + Add Product
          </button>
        </div>
      </div>

      {products.length === 0 ? (
        <div className="text-center py-20 text-gray-400">
          <p className="text-lg mb-1">No products yet</p>
          <p className="text-sm">Add your first kit to get the shop started</p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-taupe overflow-x-auto">
          <table className="w-full text-sm min-w-[640px]">
            <thead>
              <tr className="border-b border-taupe bg-cream">
                <th className="text-left px-6 py-4 text-forest font-semibold">Name</th>
                <th className="text-left px-6 py-4 text-forest font-semibold">Tier</th>
                <th className="text-left px-6 py-4 text-forest font-semibold">Price</th>
                <th className="text-left px-6 py-4 text-forest font-semibold">In Stock</th>
                <th className="px-6 py-4"/>
              </tr>
            </thead>
            <tbody>
              {products.map((p, i) => (
                <tr key={p.id} className={`border-b border-taupe last:border-0 hover:bg-cream/50 transition-colors ${i % 2 === 0 ? '' : 'bg-cream/30'}`}>
                  <td className="px-6 py-4 text-forest font-medium">{p.name}</td>
                  <td className="px-6 py-4 text-gray-500">{p.tierLabel}</td>
                  <td className="px-6 py-4 text-forest font-semibold">₹{p.price?.toLocaleString('en-IN')}</td>
                  <td className="px-6 py-4 text-gray-500">{p.inStock ? 'Yes' : 'No'}</td>
                  <td className="px-6 py-4">
                    {confirmDeleteId === p.id ? (
                      <div className="flex items-center gap-2 justify-end">
                        <span className="text-xs text-red-400 whitespace-nowrap">Delete?</span>
                        <button
                          onClick={() => handleDelete(p.id)}
                          disabled={deleting}
                          className="text-xs bg-red-400 text-white px-2.5 py-1 rounded-lg hover:bg-red-500 transition-colors disabled:opacity-50"
                        >
                          Confirm
                        </button>
                        <button
                          onClick={() => setConfirmDeleteId(null)}
                          disabled={deleting}
                          className="text-xs text-gray-400 hover:text-forest transition-colors"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center gap-3 justify-end">
                        <button
                          onClick={() => setEditingProduct(p)}
                          className="text-forest text-xs font-semibold hover:underline"
                        >
                          Edit →
                        </button>
                        <button
                          onClick={() => setConfirmDeleteId(p.id)}
                          className="text-red-400 text-xs font-semibold hover:underline"
                        >
                          Delete
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {toast && (
        <StatusToast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}

      {showAddModal && (
        <AdminProductModal
          onClose={() => setShowAddModal(false)}
          onSaved={refetch}
          onToast={showToast}
        />
      )}

      {editingProduct && (
        <AdminProductModal
          product={editingProduct}
          onClose={() => setEditingProduct(null)}
          onSaved={refetch}
          onToast={showToast}
        />
      )}
    </div>
  )
}

function AdminCategoriesPanel() {
  const [activeType, setActiveType] = useState('Festival')
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [editingCategory, setEditingCategory] = useState(null)
  const [contentCategory, setContentCategory] = useState(null)
  const [showAddModal, setShowAddModal] = useState(false)
  const [toast, setToast] = useState(null)

  function refetch() {
    setLoading(true)
    return getCategories(activeType)
      .then(setCategories)
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    refetch()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeType])

  function showToast(message, type) {
    setToast({ message, type })
  }

  return (
    <div>
      {/* Type sub-tabs */}
      <div className="flex gap-2 mb-5">
        {categoryTypes.map(t => (
          <button
            key={t}
            onClick={() => setActiveType(t)}
            className={`text-sm px-4 py-2 rounded-full border transition-colors ${
              activeType === t
                ? 'bg-forest text-white border-forest'
                : 'bg-white text-gray-500 border-taupe hover:border-forest hover:text-forest'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      <div className="flex items-center justify-between mb-5">
        <p className="text-gray-400 text-sm">{categories.length} {activeType.toLowerCase()}{categories.length !== 1 ? 's' : ''}</p>
        <button
          onClick={() => setShowAddModal(true)}
          className="bg-forest text-white text-sm font-medium px-5 py-2.5 rounded-xl hover:bg-forest/90 transition-colors"
        >
          + Add {activeType}
        </button>
      </div>

      {loading ? (
        <p className="text-gray-400 text-sm text-center py-20">Loading...</p>
      ) : categories.length === 0 ? (
        <div className="text-center py-20 text-gray-400">
          <p className="text-lg mb-1">No {activeType.toLowerCase()}s yet</p>
          <p className="text-sm">Add one to make it selectable on products</p>
        </div>
      ) : (
        <>
        <div className="flex gap-2 flex-wrap">
          {categories.map(c => (
            <div key={c.id} className="flex items-center bg-white border border-taupe rounded-full text-sm">
              <button
                onClick={() => setEditingCategory(c)}
                title="Rename or delete"
                className="pl-4 pr-3 py-2 text-forest hover:underline"
              >
                {c.name}
              </button>
              <button
                onClick={() => setContentCategory(c)}
                title={c.content ? 'Edit landing-page content' : 'No landing-page content yet'}
                className="flex items-center gap-1.5 border-l border-taupe pl-3 pr-4 py-2 text-xs text-gray-400 hover:text-forest"
              >
                <span className={`w-1.5 h-1.5 rounded-full ${c.content ? 'bg-forest' : 'bg-gray-300'}`} />
                Page content
              </button>
            </div>
          ))}
        </div>
        <p className="text-xs text-gray-300 mt-4">
          ● Green dot = this {activeType.toLowerCase()} has its own landing-page text. Grey = auto-generated.
        </p>
        </>
      )}

      {toast && (
        <StatusToast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}

      {showAddModal && (
        <AdminCategoryModal
          type={activeType}
          onClose={() => setShowAddModal(false)}
          onSaved={refetch}
          onToast={showToast}
        />
      )}

      {contentCategory && (
        <AdminCategoryContentModal
          type={activeType}
          category={contentCategory}
          onClose={() => setContentCategory(null)}
          onSaved={refetch}
          onToast={showToast}
        />
      )}

      {editingCategory && (
        <AdminCategoryModal
          type={activeType}
          category={editingCategory}
          onClose={() => setEditingCategory(null)}
          onSaved={refetch}
          onToast={showToast}
        />
      )}
    </div>
  )
}

// Testimonials shown on the Home page. Admins see drafts too ("Hidden" rows).
function AdminTestimonialsPanel() {
  const [testimonials, setTestimonials] = useState([])
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState(null)
  const [showAddModal, setShowAddModal] = useState(false)
  const [toast, setToast] = useState(null)

  function refetch() {
    return getTestimonials()
      .then(setTestimonials)
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    refetch()
  }, [])

  function showToast(message, type) {
    setToast({ message, type })
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-5">
        <p className="text-gray-400 text-sm">
          {testimonials.length} testimonial{testimonials.length !== 1 ? 's' : ''} · shown on the Home page in this order
        </p>
        <button
          onClick={() => setShowAddModal(true)}
          className="bg-forest text-white text-sm font-medium px-5 py-2.5 rounded-xl hover:bg-forest/90 transition-colors"
        >
          + New Testimonial
        </button>
      </div>

      {loading ? (
        <p className="text-gray-400 text-sm text-center py-20">Loading testimonials...</p>
      ) : testimonials.length === 0 ? (
        <div className="text-center py-20 text-gray-400">
          <p className="text-lg mb-1">No testimonials yet</p>
          <p className="text-sm">Add a real customer review — the Home page shows it automatically</p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-taupe overflow-x-auto">
          <table className="w-full text-sm min-w-[640px]">
            <thead>
              <tr className="border-b border-taupe bg-cream">
                <th className="text-left px-6 py-4 text-forest font-semibold">Customer</th>
                <th className="text-left px-6 py-4 text-forest font-semibold">Testimonial</th>
                <th className="text-left px-6 py-4 text-forest font-semibold">Media</th>
                <th className="text-left px-6 py-4 text-forest font-semibold">Status</th>
                <th className="px-6 py-4"/>
              </tr>
            </thead>
            <tbody>
              {testimonials.map((t, i) => (
                <tr key={t.id} className={`border-b border-taupe last:border-0 hover:bg-cream/50 transition-colors ${i % 2 === 0 ? '' : 'bg-cream/30'}`}>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      {t.image ? (
                        <img src={t.image} alt="" className="w-9 h-9 rounded-full object-cover border border-taupe shrink-0" />
                      ) : (
                        <div className="w-9 h-9 rounded-full bg-sage/30 shrink-0" />
                      )}
                      <div>
                        <p className="text-forest font-medium">{t.customerName}</p>
                        {t.location && <p className="text-gray-400 text-xs">{t.location}</p>}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-gray-500 max-w-xs">
                    <p className="line-clamp-2">{t.quote}</p>
                  </td>
                  <td className="px-6 py-4 text-gray-400 text-xs">
                    {[t.image && 'Photo', t.video && 'Video'].filter(Boolean).join(' + ') || 'Text only'}
                  </td>
                  <td className="px-6 py-4 text-xs">
                    {t.isPublished
                      ? <span className="text-forest font-semibold">Live</span>
                      : <span className="text-gray-400">Hidden</span>}
                  </td>
                  <td className="px-6 py-4">
                    <button
                      onClick={() => setEditing(t)}
                      className="text-forest text-xs font-semibold hover:underline"
                    >
                      Edit →
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {(showAddModal || editing) && (
        <AdminTestimonialModal
          testimonial={editing}
          onClose={() => { setShowAddModal(false); setEditing(null) }}
          onSaved={refetch}
          onToast={showToast}
        />
      )}

      {toast && (
        <StatusToast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  )
}

// Product tiers (price levels). The product form's Tier dropdown and every tier badge use this list.
function AdminTiersPanel() {
  const { tiers, refetch } = useTiers()
  const { products, refetch: refetchProducts } = useProducts()
  const [editing, setEditing] = useState(null)
  const [showAddModal, setShowAddModal] = useState(false)
  const [toast, setToast] = useState(null)

  const countFor = id => products.filter(p => p.tier === id).length
  const nextOrder = tiers.reduce((max, t) => Math.max(max, t.sortOrder), 0) + 1

  return (
    <div>
      <div className="flex items-center justify-between mb-5">
        <p className="text-gray-400 text-sm">{tiers.length} tier{tiers.length !== 1 ? 's' : ''} · shown in this order</p>
        <button
          onClick={() => setShowAddModal(true)}
          className="bg-forest text-white text-sm font-medium px-5 py-2.5 rounded-xl hover:bg-forest/90 transition-colors"
        >
          + New Tier
        </button>
      </div>

      {tiers.length === 0 ? (
        <div className="text-center py-20 text-gray-400">
          <p className="text-lg mb-1">No tiers yet</p>
          <p className="text-sm">Add one so products can be given a price level</p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-taupe overflow-x-auto">
          <table className="w-full text-sm min-w-[560px]">
            <thead>
              <tr className="border-b border-taupe bg-cream">
                <th className="text-left px-6 py-4 text-forest font-semibold">Tier</th>
                <th className="text-left px-6 py-4 text-forest font-semibold">Price range</th>
                <th className="text-left px-6 py-4 text-forest font-semibold">Products</th>
                <th className="text-left px-6 py-4 text-forest font-semibold">Order</th>
                <th className="px-6 py-4"/>
              </tr>
            </thead>
            <tbody>
              {tiers.map((t, i) => (
                <tr key={t.id} className={`border-b border-taupe last:border-0 hover:bg-cream/50 transition-colors ${i % 2 === 0 ? '' : 'bg-cream/30'}`}>
                  <td className="px-6 py-4">
                    <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${(TIER_COLORS[t.color] ?? TIER_COLORS.taupe).badge}`}>
                      {t.name}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-gray-500">{tierPriceRange(t) || '—'}</td>
                  <td className="px-6 py-4 text-gray-500">{countFor(t.id)}</td>
                  <td className="px-6 py-4 text-gray-400 text-xs">{t.sortOrder}</td>
                  <td className="px-6 py-4">
                    <button
                      onClick={() => setEditing(t)}
                      className="text-forest text-xs font-semibold hover:underline"
                    >
                      Edit →
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {(showAddModal || editing) && (
        <AdminTierModal
          tier={editing}
          nextOrder={nextOrder}
          productCount={editing ? countFor(editing.id) : 0}
          onClose={() => { setShowAddModal(false); setEditing(null) }}
          // A rename also renames the tier on its products, so reload both.
          onSaved={() => Promise.all([refetch(), refetchProducts()])}
          onToast={(message, type) => setToast({ message, type })}
        />
      )}

      {toast && (
        <StatusToast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  )
}

// ── Enquiries (corporate / bulk leads from /corporate) ─────────────────────────
const ENQUIRY_STATUSES = ['New', 'Contacted', 'Quote sent', 'Won', 'Lost']

const enquiryStatusColor = {
  'New':        'bg-warm text-forest',
  'Contacted':  'bg-dusty text-forest',
  'Quote sent': 'bg-lavender text-forest',
  'Won':        'bg-sage text-forest',
  'Lost':       'bg-taupe text-gray-500',
}

// WhatsApp links need the number with its country code and digits only; a 10-digit number is Indian.
function whatsappNumber(phone) {
  const digits = phone.replace(/\D/g, '')
  return digits.length === 10 ? `91${digits}` : digits
}

function formatDate(value, withTime) {
  if (!value) return '—'
  // Delivery dates come as "2026-12-10T00:00:00" (a calendar day, no time zone); read them as local.
  const d = withTime ? new Date(value) : new Date(`${value.slice(0, 10)}T00:00:00`)
  return d.toLocaleDateString('en-IN', withTime
    ? { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' }
    : { day: 'numeric', month: 'short', year: 'numeric' })
}

function AdminEnquiriesPanel() {
  const [enquiries, setEnquiries] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [filter, setFilter] = useState('Open')
  const [toast, setToast] = useState(null)

  useEffect(() => {
    getEnquiries()
      .then(setEnquiries)
      .catch(err => setLoadError(err.message))
      .finally(() => setLoading(false))
  }, [])

  function handleSaved(id, changes) {
    setEnquiries(list => list.map(e => (e.id === id ? { ...e, ...changes } : e)))
  }

  function handleDeleted(id) {
    setEnquiries(list => list.filter(e => e.id !== id))
  }

  const counts = Object.fromEntries(ENQUIRY_STATUSES.map(st => [st, enquiries.filter(e => e.status === st).length]))
  const openCount = enquiries.filter(e => e.status !== 'Won' && e.status !== 'Lost').length
  const shown = filter === 'All' ? enquiries
    : filter === 'Open' ? enquiries.filter(e => e.status !== 'Won' && e.status !== 'Lost')
    : enquiries.filter(e => e.status === filter)

  const filters = [
    { key: 'Open', label: `Open (${openCount})` },
    ...ENQUIRY_STATUSES.map(st => ({ key: st, label: `${st} (${counts[st]})` })),
    { key: 'All', label: `All (${enquiries.length})` },
  ]

  return (
    <div>
      <p className="text-gray-400 text-sm mb-4">
        Corporate and bulk enquiries from the <Link to="/corporate" className="text-forest hover:underline">/corporate</Link> page, newest first.
        Open = not yet won or lost.
      </p>

      <div className="flex flex-wrap gap-2 mb-6">
        {filters.map(f => (
          <button
            key={f.key}
            onClick={() => setFilter(f.key)}
            className={`text-xs px-3 py-1.5 rounded-full border transition-colors ${
              filter === f.key
                ? 'bg-forest text-white border-forest'
                : 'bg-white text-gray-500 border-taupe hover:border-forest hover:text-forest'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {loading ? (
        <p className="text-gray-400 text-sm text-center py-20">Loading enquiries...</p>
      ) : loadError ? (
        <p className="text-red-500 text-sm text-center py-20">{loadError}</p>
      ) : shown.length === 0 ? (
        <div className="text-center py-20 text-gray-400">
          <p className="text-lg mb-1">{enquiries.length === 0 ? 'No enquiries yet' : 'Nothing here'}</p>
          <p className="text-sm">
            {enquiries.length === 0
              ? 'Enquiries sent from the Corporate page will appear here'
              : 'No enquiries have this status'}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {shown.map(e => (
            <EnquiryCard
              key={e.id}
              enquiry={e}
              onSaved={handleSaved}
              onDeleted={handleDeleted}
              onToast={(message, type) => setToast({ message, type })}
            />
          ))}
        </div>
      )}

      {toast && (
        <StatusToast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  )
}

function EnquiryCard({ enquiry: e, onSaved, onDeleted, onToast }) {
  const [status, setStatus] = useState(e.status)
  const [notes, setNotes] = useState(e.notes ?? '')
  const [saving, setSaving] = useState(false)
  const changed = status !== e.status || notes !== (e.notes ?? '')

  async function save() {
    setSaving(true)
    try {
      await updateEnquiry(e.id, { status, notes })
      onSaved(e.id, { status, notes })
      onToast('Enquiry updated', 'success')
    } catch (err) {
      onToast(err.message, 'error')
    } finally {
      setSaving(false)
    }
  }

  async function remove() {
    if (!window.confirm(`Delete the enquiry from ${e.name}? This can't be undone.`)) return
    try {
      await deleteEnquiry(e.id)
      onDeleted(e.id)
      onToast('Enquiry deleted', 'success')
    } catch (err) {
      onToast(err.message, 'error')
    }
  }

  const details = [
    ['Hampers', e.quantity],
    ['Budget / hamper', e.budget || '—'],
    ['Occasion', e.occasion || '—'],
    ['Delivery date', formatDate(e.deliveryDate, false)],
  ]

  return (
    <div className="bg-white rounded-2xl border border-taupe p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
        <div>
          <p className="text-forest font-bold">
            {e.name}{e.company && <span className="text-gray-500 font-normal"> · {e.company}</span>}
          </p>
          <p className="text-gray-400 text-xs mt-0.5">Received {formatDate(e.createdAt, true)}</p>
        </div>
        <span className={`text-xs font-semibold px-3 py-1 rounded-full ${enquiryStatusColor[e.status] ?? 'bg-taupe text-forest'}`}>
          {e.status}
        </span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
        {details.map(([label, value]) => (
          <div key={label} className="bg-cream rounded-xl px-3 py-2">
            <p className="text-gray-400 text-[11px] uppercase tracking-wider">{label}</p>
            <p className="text-forest text-sm font-semibold">{value}</p>
          </div>
        ))}
      </div>

      {e.message && (
        <p className="text-gray-600 text-sm whitespace-pre-line bg-cream/60 rounded-xl px-4 py-3 mb-4">{e.message}</p>
      )}

      <div className="flex flex-wrap gap-2 mb-5">
        <a href={`tel:${e.phone}`} className="text-xs font-semibold border border-taupe text-forest px-3 py-1.5 rounded-lg hover:border-forest">
          Call {e.phone}
        </a>
        <a
          href={`https://wa.me/${whatsappNumber(e.phone)}`}
          target="_blank"
          rel="noreferrer"
          className="text-xs font-semibold border border-taupe text-forest px-3 py-1.5 rounded-lg hover:border-forest"
        >
          WhatsApp
        </a>
        <a href={`mailto:${e.email}`} className="text-xs font-semibold border border-taupe text-forest px-3 py-1.5 rounded-lg hover:border-forest">
          Email {e.email}
        </a>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-[180px_1fr] gap-3 items-start">
        <div>
          <label htmlFor={`enq-status-${e.id}`} className="block text-forest text-xs font-semibold mb-1.5">Status</label>
          <select
            id={`enq-status-${e.id}`}
            value={status}
            onChange={ev => setStatus(ev.target.value)}
            className="w-full bg-cream border border-taupe rounded-xl px-3 py-2 text-sm text-forest outline-none focus:border-forest"
          >
            {ENQUIRY_STATUSES.map(st => <option key={st} value={st}>{st}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor={`enq-notes-${e.id}`} className="block text-forest text-xs font-semibold mb-1.5">Notes (only admins see these)</label>
          <textarea
            id={`enq-notes-${e.id}`}
            rows={2}
            value={notes}
            onChange={ev => setNotes(ev.target.value)}
            placeholder="e.g. Called 2 Dec, sending quote for 3 options by Friday"
            className="w-full bg-cream border border-taupe rounded-xl px-3 py-2 text-sm text-forest placeholder-gray-300 outline-none focus:border-forest resize-y"
          />
        </div>
      </div>

      <div className="flex items-center justify-between mt-4">
        <button onClick={remove} className="text-red-400 text-xs font-semibold hover:underline">Delete</button>
        <button
          onClick={save}
          disabled={!changed || saving}
          className="bg-forest text-white text-sm font-medium px-5 py-2 rounded-xl hover:bg-forest/90 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
        >
          {saving ? 'Saving…' : 'Save'}
        </button>
      </div>
    </div>
  )
}

// ── Home Videos (the 6-slide video carousel on the Home page) ─────────────────
const HOME_SLIDE_SLOTS = [1, 2, 3, 4, 5, 6]

function AdminHomeVideosPanel() {
  const [slides, setSlides] = useState([])
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState(null) // slot number
  const [toast, setToast] = useState(null)

  function refetch() {
    return getHomeSlides()
      .then(setSlides)
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    refetch()
  }, [])

  const bySlot = Object.fromEntries(slides.map(s => [s.slot, s]))

  return (
    <div>
      <p className="text-gray-400 text-sm mb-6">
        {slides.length} of 6 slides have a video · they appear on the Home page in this order, below the featured hampers.
        Empty slides are skipped; with no videos, the carousel is hidden.
      </p>

      {loading ? (
        <p className="text-gray-400 text-sm text-center py-20">Loading slides...</p>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {HOME_SLIDE_SLOTS.map(slot => {
            const s = bySlot[slot]
            return (
              <button
                key={slot}
                type="button"
                onClick={() => setEditing(slot)}
                className={`group text-left rounded-2xl overflow-hidden border transition-colors ${
                  s ? 'border-taupe bg-white hover:border-forest' : 'border-dashed border-taupe bg-cream hover:border-forest'
                }`}
              >
                <div className="relative aspect-[9/16] bg-cream flex items-center justify-center">
                  {s ? (
                    s.poster
                      ? <img src={s.poster} alt="" className="w-full h-full object-cover" />
                      : <video src={`${s.video}#t=0.1`} preload="metadata" muted playsInline className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-forest/50 text-sm font-semibold">+ Add video</span>
                  )}
                  <span className="absolute top-2 left-2 bg-forest text-white text-[11px] font-bold px-2 py-0.5 rounded-full">{slot}</span>
                </div>
                <div className="px-3 py-2.5">
                  <p className="text-forest text-xs font-semibold truncate">{s ? (s.caption || 'No caption') : `Slide ${slot} – empty`}</p>
                  <p className="text-gray-400 text-[11px] truncate">{s ? (s.linkUrl || 'No button') : 'Click to add'}</p>
                </div>
              </button>
            )
          })}
        </div>
      )}

      {editing && (
        <AdminHomeSlideModal
          slot={editing}
          slide={bySlot[editing]}
          onClose={() => setEditing(null)}
          onSaved={refetch}
          onToast={(message, type) => setToast({ message, type })}
        />
      )}

      {toast && (
        <StatusToast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  )
}
