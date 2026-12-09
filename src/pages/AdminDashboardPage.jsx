import { useEffect, useState, useCallback } from 'react';
import {
  Package,
  ShoppingCart,
  FolderTree,
  Settings,
  Mail,
  LogOut,
  Plus,
  Pencil,
  Trash2,
  Upload,
  Loader2,
  CheckCircle2,
  X,
} from 'lucide-react';
import { apiFetch } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';

const ORDER_STATUSES = ['Pending', 'Confirmed', 'Out for Delivery', 'Delivered', 'Cancelled'];

const EMPTY_PRODUCT = {
  id: null,
  category_id: '',
  name: '',
  description: '',
  image_url: '/images/hero-dairy.jpg',
  variants: [{ label: '500 ml', price: 50 }],
  stock_qty: 50,
  is_available: true,
  is_featured: false,
  is_bestseller: false,
  is_special_offer: false,
  offer_badge: '',
};

export default function AdminDashboardPage() {
  const { admin, logout } = useAuth();
  const { refreshStorefront } = useStore();

  const [tab, setTab] = useState('products');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [notice, setNotice] = useState(null);

  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [settingsForm, setSettingsForm] = useState({});
  const [messages, setMessages] = useState([]);

  // Product modal
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [productForm, setProductForm] = useState(EMPTY_PRODUCT);
  const [uploadingImg, setUploadingImg] = useState(false);
  const [savingProduct, setSavingProduct] = useState(false);

  // Category modal
  const [catForm, setCatForm] = useState({ id: null, name: '', description: '', display_order: 1 });
  const [savingCat, setSavingCat] = useState(false);

  const showNotice = (msg) => {
    setNotice(msg);
    setTimeout(() => setNotice(null), 3000);
  };

  const loadDashboard = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await apiFetch('/api/admin/dashboard');
      setCategories(data.categories || []);
      setProducts(data.products || []);
      setOrders(data.orders || []);
      setSettingsForm(data.settings || {});
      setMessages(data.messages || []);
    } catch (err) {
      setError(err.message || 'Failed to load dashboard');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  // Image Upload
  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append('image', file);
    setUploadingImg(true);
    try {
      const res = await apiFetch('/api/admin/upload', { method: 'POST', body: fd });
      setProductForm((prev) => ({ ...prev, image_url: res.url }));
    } catch (err) {
      alert(err.message || 'Image upload failed');
    } finally {
      setUploadingImg(false);
    }
  };

  // Product Save
  const handleSaveProduct = async (e) => {
    e.preventDefault();
    setSavingProduct(true);
    try {
      const payload = {
        ...productForm,
        category_id: Number(productForm.category_id || categories[0]?.id),
        variants: productForm.variants.map((v) => ({
          label: v.label.trim(),
          price: Number(v.price) || 0,
        })),
      };

      if (productForm.id) {
        await apiFetch(`/api/admin/products/${productForm.id}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
        showNotice('Product updated successfully');
      } else {
        await apiFetch('/api/admin/products', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        showNotice('New product added');
      }
      setProductModalOpen(false);
      await loadDashboard();
      await refreshStorefront();
    } catch (err) {
      alert(err.message || 'Failed to save product');
    } finally {
      setSavingProduct(false);
    }
  };

  const handleDeleteProduct = async (id) => {
    if (!confirm('Delete this product permanently?')) return;
    try {
      await apiFetch(`/api/admin/products/${id}`, { method: 'DELETE' });
      showNotice('Product deleted');
      await loadDashboard();
      await refreshStorefront();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleQuickToggle = async (prod, field) => {
    try {
      await apiFetch(`/api/admin/products/${prod.id}`, {
        method: 'PUT',
        body: JSON.stringify({ [field]: !prod[field] }),
      });
      await loadDashboard();
      await refreshStorefront();
    } catch (err) {
      alert(err.message);
    }
  };

  // Category Save
  const handleSaveCategory = async (e) => {
    e.preventDefault();
    setSavingCat(true);
    try {
      if (catForm.id) {
        await apiFetch(`/api/admin/categories/${catForm.id}`, {
          method: 'PUT',
          body: JSON.stringify(catForm),
        });
        showNotice('Category updated');
      } else {
        await apiFetch('/api/admin/categories', {
          method: 'POST',
          body: JSON.stringify(catForm),
        });
        showNotice('Category added');
      }
      setCatForm({ id: null, name: '', description: '', display_order: categories.length + 1 });
      await loadDashboard();
      await refreshStorefront();
    } catch (err) {
      alert(err.message);
    } finally {
      setSavingCat(false);
    }
  };

  const handleDeleteCategory = async (id) => {
    if (!confirm('Delete this category?')) return;
    try {
      await apiFetch(`/api/admin/categories/${id}`, { method: 'DELETE' });
      showNotice('Category deleted');
      await loadDashboard();
      await refreshStorefront();
    } catch (err) {
      alert(err.message);
    }
  };

  // Order Status
  const handleOrderStatus = async (orderId, status) => {
    try {
      await apiFetch(`/api/admin/orders/${orderId}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      showNotice(`Order marked as ${status}`);
      await loadDashboard();
    } catch (err) {
      alert(err.message);
    }
  };

  // Settings Save
  const handleSaveSettings = async (e) => {
    e.preventDefault();
    try {
      await apiFetch('/api/admin/settings', {
        method: 'PUT',
        body: JSON.stringify(settingsForm),
      });
      showNotice('Store & contact settings saved');
      await refreshStorefront();
    } catch (err) {
      alert(err.message);
    }
  };

  const pendingOrders = orders.filter((o) => o.status === 'Pending').length;
  const totalRevenue = orders
    .filter((o) => o.status !== 'Cancelled')
    .reduce((s, o) => s + Number(o.total_amount || 0), 0);

  return (
    <div className="min-h-screen bg-[#FAF9F6] pb-16">
      {/* Top Admin Bar */}
      <div className="bg-[#0F3D2E] text-white border-b border-[#C89B3C]/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#E5C77B]">
              Kubreshwar Dairy Management
            </p>
            <h1 className="font-display text-3xl font-bold">Admin Dashboard</h1>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-xs bg-white/10 px-3 py-1.5 rounded-full">
              Signed in as <strong>{admin?.username}</strong>
            </span>
            <button
              onClick={logout}
              className="inline-flex items-center gap-1.5 bg-white/10 hover:bg-red-600/80 text-white text-xs font-semibold px-4 py-2 rounded-full transition cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8 space-y-6">
        {notice && (
          <div className="bg-emerald-50 border border-emerald-200 text-[#0F3D2E] px-4 py-3 rounded-xl flex items-center gap-2 text-sm font-semibold">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>{notice}</span>
          </div>
        )}

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm">
            {error}
          </div>
        )}

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'Total Products', value: products.length },
            { label: 'Available Now', value: products.filter((p) => p.is_available && p.stock_qty > 0).length },
            { label: 'Pending Orders', value: pendingOrders },
            { label: 'Order Volume', value: `₹${totalRevenue}` },
          ].map((stat) => (
            <div
              key={stat.label}
              className="bg-white rounded-2xl p-5 border border-[#0F3D2E]/10 shadow-xs"
            >
              <div className="text-xs font-semibold text-[#1C2420]/60 uppercase tracking-wider">
                {stat.label}
              </div>
              <div className="font-display text-3xl font-bold text-[#0F3D2E] mt-1">
                {stat.value}
              </div>
            </div>
          ))}
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-2 bg-white p-2 rounded-2xl border border-[#0F3D2E]/10">
          {[
            { id: 'products', label: 'Products', icon: Package },
            { id: 'orders', label: `Orders (${orders.length})`, icon: ShoppingCart },
            { id: 'categories', label: 'Categories', icon: FolderTree },
            { id: 'settings', label: 'Contact & Settings', icon: Settings },
            { id: 'messages', label: `Messages (${messages.length})`, icon: Mail },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition cursor-pointer ${
                tab === t.id
                  ? 'bg-[#0F3D2E] text-white shadow-xs'
                  : 'text-[#0F3D2E]/75 hover:bg-[#FAF9F6]'
              }`}
            >
              <t.icon className="w-4 h-4 text-[#C89B3C]" />
              <span>{t.label}</span>
            </button>
          ))}
        </div>

        {loading ? (
          <div className="py-16 flex justify-center">
            <Loader2 className="w-8 h-8 animate-spin text-[#0F3D2E]" />
          </div>
        ) : (
          <>
            {/* PRODUCTS TAB */}
            {tab === 'products' && (
              <div className="bg-white rounded-2xl border border-[#0F3D2E]/10 p-6 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="font-display text-2xl font-bold text-[#0F3D2E]">
                    Manage Dairy Products
                  </h2>
                  <button
                    onClick={() => {
                      setProductForm({
                        ...EMPTY_PRODUCT,
                        category_id: categories[0]?.id || '',
                      });
                      setProductModalOpen(true);
                    }}
                    className="btn-emerald text-xs sm:text-sm px-4 py-2.5 rounded-xl"
                  >
                    <Plus className="w-4 h-4 text-[#E5C77B]" />
                    <span>Add New Product</span>
                  </button>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="border-b border-[#0F3D2E]/10 text-xs uppercase text-[#1C2420]/60">
                        <th className="py-3 pr-4">Product</th>
                        <th className="py-3 px-3">Category</th>
                        <th className="py-3 px-3">Variants &amp; Price</th>
                        <th className="py-3 px-3">Stock</th>
                        <th className="py-3 px-3">Available</th>
                        <th className="py-3 pl-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#0F3D2E]/8">
                      {products.map((p) => (
                        <tr key={p.id} className="hover:bg-[#FAF9F6]">
                          <td className="py-3 pr-4">
                            <div className="flex items-center gap-3">
                              <img
                                src={p.image_url}
                                alt={p.name}
                                className="w-11 h-11 rounded-lg object-cover bg-[#F5F2EB]"
                              />
                              <div>
                                <div className="font-bold text-[#0F3D2E]">{p.name}</div>
                                <div className="text-[11px] text-[#1C2420]/55">
                                  {p.is_featured ? 'Featured • ' : ''}
                                  {p.is_bestseller ? 'Best Seller • ' : ''}
                                  {p.is_special_offer ? 'Offer' : ''}
                                </div>
                              </div>
                            </div>
                          </td>
                          <td className="py-3 px-3 text-xs font-medium">{p.category_name}</td>
                          <td className="py-3 px-3 text-xs">
                            {p.variants.map((v) => `${v.label}: ₹${v.price}`).join(' | ')}
                          </td>
                          <td className="py-3 px-3 font-semibold">{p.stock_qty}</td>
                          <td className="py-3 px-3">
                            <button
                              onClick={() => handleQuickToggle(p, 'is_available')}
                              className={`px-2.5 py-1 rounded-full text-xs font-semibold cursor-pointer ${
                                p.is_available
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : 'bg-gray-200 text-gray-600'
                              }`}
                            >
                              {p.is_available ? 'Visible' : 'Hidden'}
                            </button>
                          </td>
                          <td className="py-3 pl-3 text-right space-x-2">
                            <button
                              onClick={() => {
                                setProductForm({
                                  ...p,
                                  variants: p.variants?.length ? p.variants : [{ label: '500 ml', price: 0 }],
                                });
                                setProductModalOpen(true);
                              }}
                              className="p-1.5 rounded-lg border border-[#0F3D2E]/15 text-[#0F3D2E] hover:bg-[#0F3D2E] hover:text-white transition cursor-pointer"
                              title="Edit"
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleDeleteProduct(p.id)}
                              className="p-1.5 rounded-lg border border-red-200 text-red-600 hover:bg-red-600 hover:text-white transition cursor-pointer"
                              title="Delete"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* ORDERS TAB */}
            {tab === 'orders' && (
              <div className="bg-white rounded-2xl border border-[#0F3D2E]/10 p-6 space-y-5">
                <h2 className="font-display text-2xl font-bold text-[#0F3D2E]">Customer Orders</h2>
                {orders.length === 0 ? (
                  <p className="text-sm text-[#1C2420]/65 py-8 text-center">
                    No customer orders placed yet.
                  </p>
                ) : (
                  <div className="space-y-4">
                    {orders.map((ord) => (
                      <div
                        key={ord.id}
                        className="rounded-xl border border-[#0F3D2E]/12 p-4 bg-[#FAF9F6] space-y-3"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div>
                            <span className="font-bold text-[#0F3D2E]">{ord.order_code}</span>
                            <span className="text-xs text-[#1C2420]/60 ml-2">
                              {new Date(ord.created_at + 'Z').toLocaleString()}
                            </span>
                          </div>
                          <div className="flex items-center gap-3">
                            <span className="font-bold text-[#0F3D2E]">₹{ord.total_amount}</span>
                            <select
                              value={ord.status}
                              onChange={(e) => handleOrderStatus(ord.id, e.target.value)}
                              className="text-xs font-semibold px-3 py-1.5 rounded-lg border border-[#0F3D2E]/20 bg-white"
                            >
                              {ORDER_STATUSES.map((st) => (
                                <option key={st} value={st}>
                                  {st}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>

                        <div className="grid sm:grid-cols-2 gap-3 text-xs">
                          <div>
                            <strong>Customer:</strong> {ord.customer_name} ({ord.mobile})
                            <br />
                            <strong>Address:</strong> {ord.delivery_address}
                            {ord.notes && (
                              <>
                                <br />
                                <strong>Note:</strong> {ord.notes}
                              </>
                            )}
                          </div>
                          <div className="bg-white rounded-lg p-2.5 border border-[#0F3D2E]/10 space-y-1">
                            {(ord.items || []).map((it, idx) => (
                              <div key={idx} className="flex justify-between">
                                <span>
                                  {it.name} ({it.variantLabel}) × {it.quantity}
                                </span>
                                <span className="font-semibold">₹{it.price * it.quantity}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* CATEGORIES TAB */}
            {tab === 'categories' && (
              <div className="grid lg:grid-cols-12 gap-6">
                <form
                  onSubmit={handleSaveCategory}
                  className="lg:col-span-4 bg-white rounded-2xl border border-[#0F3D2E]/10 p-6 space-y-4 h-fit"
                >
                  <h2 className="font-display text-2xl font-bold text-[#0F3D2E]">
                    {catForm.id ? 'Edit Category' : 'Add Category'}
                  </h2>
                  <div>
                    <label className="block text-xs font-semibold text-[#0F3D2E] mb-1">
                      Category Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={catForm.name}
                      onChange={(e) => setCatForm({ ...catForm, name: e.target.value })}
                      className="w-full px-3.5 py-2 rounded-xl border border-[#0F3D2E]/20 bg-[#FAF9F6] text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#0F3D2E] mb-1">
                      Description
                    </label>
                    <textarea
                      rows={2}
                      value={catForm.description}
                      onChange={(e) => setCatForm({ ...catForm, description: e.target.value })}
                      className="w-full px-3.5 py-2 rounded-xl border border-[#0F3D2E]/20 bg-[#FAF9F6] text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#0F3D2E] mb-1">
                      Display Order
                    </label>
                    <input
                      type="number"
                      value={catForm.display_order}
                      onChange={(e) => setCatForm({ ...catForm, display_order: e.target.value })}
                      className="w-full px-3.5 py-2 rounded-xl border border-[#0F3D2E]/20 bg-[#FAF9F6] text-sm"
                    />
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="submit"
                      disabled={savingCat}
                      className="flex-1 bg-[#0F3D2E] text-white font-semibold py-2.5 rounded-xl text-sm cursor-pointer"
                    >
                      {catForm.id ? 'Update Category' : 'Add Category'}
                    </button>
                    {catForm.id && (
                      <button
                        type="button"
                        onClick={() => setCatForm({ id: null, name: '', description: '', display_order: 1 })}
                        className="px-4 py-2.5 rounded-xl border border-[#0F3D2E]/20 text-xs font-semibold cursor-pointer"
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                </form>

                <div className="lg:col-span-8 bg-white rounded-2xl border border-[#0F3D2E]/10 p-6 space-y-3">
                  <h2 className="font-display text-2xl font-bold text-[#0F3D2E]">
                    Existing Categories
                  </h2>
                  <div className="divide-y divide-[#0F3D2E]/10">
                    {categories.map((c) => (
                      <div key={c.id} className="py-3 flex items-center justify-between gap-4">
                        <div>
                          <div className="font-bold text-[#0F3D2E]">
                            {c.name}{' '}
                            <span className="text-xs font-normal text-[#1C2420]/50">
                              (Order: {c.display_order})
                            </span>
                          </div>
                          <div className="text-xs text-[#1C2420]/65">{c.description}</div>
                        </div>
                        <div className="flex gap-2">
                          <button
                            onClick={() => setCatForm(c)}
                            className="p-1.5 rounded-lg border border-[#0F3D2E]/15 text-[#0F3D2E] hover:bg-[#0F3D2E] hover:text-white cursor-pointer"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteCategory(c.id)}
                            className="p-1.5 rounded-lg border border-red-200 text-red-600 hover:bg-red-600 hover:text-white cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* SETTINGS TAB */}
            {tab === 'settings' && (
              <form
                onSubmit={handleSaveSettings}
                className="bg-white rounded-2xl border border-[#0F3D2E]/10 p-6 space-y-4"
              >
                <h2 className="font-display text-2xl font-bold text-[#0F3D2E]">
                  WhatsApp, Contact &amp; Storefront Settings
                </h2>
                <div className="grid sm:grid-cols-2 gap-4">
                  {[
                    { key: 'whatsapp_number', label: 'WhatsApp Ordering Number (with country code, e.g. 919876543210)' },
                    { key: 'phone', label: 'Display Phone Number' },
                    { key: 'email', label: 'Contact Email' },
                    { key: 'business_hours', label: 'Business Hours' },
                    { key: 'address', label: 'Dairy Address' },
                    { key: 'maps_link', label: 'Google Maps Link' },
                    { key: 'maps_embed_url', label: 'Google Maps Embed URL' },
                    { key: 'instagram_url', label: 'Instagram URL' },
                    { key: 'facebook_url', label: 'Facebook URL' },
                    { key: 'delivery_info', label: 'Delivery Information Banner' },
                    { key: 'special_offer_banner', label: 'Top Announcement / Offer Banner' },
                  ].map((field) => (
                    <div key={field.key} className={field.key === 'address' || field.key === 'delivery_info' ? 'sm:col-span-2' : ''}>
                      <label className="block text-xs font-semibold text-[#0F3D2E] mb-1">
                        {field.label}
                      </label>
                      <input
                        type="text"
                        value={settingsForm[field.key] || ''}
                        onChange={(e) =>
                          setSettingsForm({ ...settingsForm, [field.key]: e.target.value })
                        }
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[#0F3D2E]/20 bg-[#FAF9F6] text-sm"
                      />
                    </div>
                  ))}
                </div>
                <button
                  type="submit"
                  className="btn-emerald px-6 py-3 rounded-xl text-sm"
                >
                  Save All Settings
                </button>
              </form>
            )}

            {/* MESSAGES TAB */}
            {tab === 'messages' && (
              <div className="bg-white rounded-2xl border border-[#0F3D2E]/10 p-6 space-y-4">
                <h2 className="font-display text-2xl font-bold text-[#0F3D2E]">
                  Contact Form Inquiries
                </h2>
                {messages.length === 0 ? (
                  <p className="text-sm text-[#1C2420]/65 py-8 text-center">
                    No contact messages received yet.
                  </p>
                ) : (
                  <div className="divide-y divide-[#0F3D2E]/10">
                    {messages.map((m) => (
                      <div key={m.id} className="py-3.5 space-y-1 text-sm">
                        <div className="flex justify-between">
                          <span className="font-bold text-[#0F3D2E]">
                            {m.name} ({m.mobile})
                          </span>
                          <span className="text-xs text-[#1C2420]/50">
                            {new Date(m.created_at + 'Z').toLocaleString()}
                          </span>
                        </div>
                        {m.email && <div className="text-xs text-[#1C2420]/60">{m.email}</div>}
                        <p className="text-[#1C2420]/80">{m.message}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </div>

      {/* ADD / EDIT PRODUCT MODAL */}
      {productModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/60" onClick={() => setProductModalOpen(false)} />
          <div className="relative z-10 w-full max-w-2xl bg-white rounded-2xl shadow-2xl border border-[#0F3D2E]/15 max-h-[90vh] flex flex-col overflow-hidden">
            <div className="bg-[#0F3D2E] text-white px-6 py-4 flex items-center justify-between">
              <h3 className="font-display text-2xl font-bold">
                {productForm.id ? 'Edit Product' : 'Add New Product'}
              </h3>
              <button
                onClick={() => setProductModalOpen(false)}
                className="p-1 rounded-full hover:bg-white/10 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="p-6 overflow-y-auto space-y-4">
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#0F3D2E] mb-1">
                    Product Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={productForm.name}
                    onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-[#0F3D2E]/20 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#0F3D2E] mb-1">
                    Category *
                  </label>
                  <select
                    required
                    value={productForm.category_id}
                    onChange={(e) =>
                      setProductForm({ ...productForm, category_id: Number(e.target.value) })
                    }
                    className="w-full px-3.5 py-2 rounded-xl border border-[#0F3D2E]/20 text-sm bg-white"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#0F3D2E] mb-1">
                  Description
                </label>
                <textarea
                  rows={2}
                  value={productForm.description}
                  onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-[#0F3D2E]/20 text-sm"
                />
              </div>

              {/* Image Upload */}
              <div className="grid sm:grid-cols-2 gap-4 items-center">
                <div>
                  <label className="block text-xs font-semibold text-[#0F3D2E] mb-1">
                    Product Image URL or Upload
                  </label>
                  <input
                    type="text"
                    value={productForm.image_url}
                    onChange={(e) => setProductForm({ ...productForm, image_url: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-[#0F3D2E]/20 text-xs mb-2"
                  />
                  <label className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-[#0F3D2E]/25 text-xs font-semibold text-[#0F3D2E] hover:bg-[#FAF9F6] cursor-pointer">
                    {uploadingImg ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                    <span>{uploadingImg ? 'Uploading...' : 'Upload Image'}</span>
                    <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
                  </label>
                </div>
                <img
                  src={productForm.image_url}
                  alt="Preview"
                  className="w-28 h-20 object-cover rounded-xl border border-[#0F3D2E]/15"
                />
              </div>

              {/* Variants */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-[#0F3D2E]">
                    Weight / Volume &amp; Price Variants *
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      setProductForm({
                        ...productForm,
                        variants: [...productForm.variants, { label: '', price: 0 }],
                      })
                    }
                    className="text-xs font-semibold text-[#0F3D2E] hover:underline cursor-pointer"
                  >
                    + Add Variant
                  </button>
                </div>
                {productForm.variants.map((v, idx) => (
                  <div key={idx} className="flex gap-2 items-center">
                    <input
                      type="text"
                      required
                      placeholder="e.g. 500 ml or 1 kg"
                      value={v.label}
                      onChange={(e) => {
                        const next = [...productForm.variants];
                        next[idx] = { ...next[idx], label: e.target.value };
                        setProductForm({ ...productForm, variants: next });
                      }}
                      className="flex-1 px-3 py-2 rounded-xl border border-[#0F3D2E]/20 text-sm"
                    />
                    <input
                      type="number"
                      required
                      min="1"
                      placeholder="Price ₹"
                      value={v.price}
                      onChange={(e) => {
                        const next = [...productForm.variants];
                        next[idx] = { ...next[idx], price: e.target.value };
                        setProductForm({ ...productForm, variants: next });
                      }}
                      className="w-28 px-3 py-2 rounded-xl border border-[#0F3D2E]/20 text-sm"
                    />
                    {productForm.variants.length > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          setProductForm({
                            ...productForm,
                            variants: productForm.variants.filter((_, i) => i !== idx),
                          })
                        }
                        className="p-2 text-red-600 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                ))}
              </div>

              {/* Stock & Flags */}
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#0F3D2E] mb-1">
                    Stock Quantity
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={productForm.stock_qty}
                    onChange={(e) =>
                      setProductForm({ ...productForm, stock_qty: Number(e.target.value) })
                    }
                    className="w-full px-3.5 py-2 rounded-xl border border-[#0F3D2E]/20 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#0F3D2E] mb-1">
                    Offer Badge Text (Optional)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Fresh Batch"
                    value={productForm.offer_badge || ''}
                    onChange={(e) => setProductForm({ ...productForm, offer_badge: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-[#0F3D2E]/20 text-sm"
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-4 pt-1 text-xs font-semibold text-[#0F3D2E]">
                {[
                  { key: 'is_available', label: 'Available in Store' },
                  { key: 'is_featured', label: 'Featured' },
                  { key: 'is_bestseller', label: 'Best Seller' },
                  { key: 'is_special_offer', label: 'Special Offer' },
                ].map((chk) => (
                  <label key={chk.key} className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(productForm[chk.key])}
                      onChange={(e) =>
                        setProductForm({ ...productForm, [chk.key]: e.target.checked })
                      }
                      className="rounded accent-[#0F3D2E]"
                    />
                    <span>{chk.label}</span>
                  </label>
                ))}
              </div>

              <div className="pt-3 flex justify-end gap-2 border-t border-[#0F3D2E]/10">
                <button
                  type="button"
                  onClick={() => setProductModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-[#0F3D2E]/20 text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingProduct}
                  className="bg-[#0F3D2E] hover:bg-[#185742] text-white font-semibold px-6 py-2.5 rounded-xl text-sm cursor-pointer"
                >
                  {savingProduct ? 'Saving...' : 'Save Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
