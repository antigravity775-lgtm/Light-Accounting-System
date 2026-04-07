import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { PackageSearch, Plus, Search, RefreshCcw, MoreHorizontal, Edit, Edit3, ShieldAlert, Trash2 } from 'lucide-react';
import ProductModal from '../components/inventory/ProductModal';
import { fetchInventory, toggleProductActive, deleteProduct } from '../services/inventoryService';
import SkeletonLoader from '../components/ui/SkeletonLoader';
import { sumArray, multiply, formatAmount } from '../utils/currency';

export default function Inventory() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [totalCount, setTotalCount] = useState(0);
  
  // Controls
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  
  // Modals & Actions
  const [isModalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);

  const PAGE_SIZE = 20;

  const loadProducts = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetchInventory(page, PAGE_SIZE, search, false);
      setProducts(res.products || []);
      setTotalCount(res.totalCount || 0);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [page, search]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadProducts();
    }, search ? 500 : 0);
    return () => clearTimeout(timer);
  }, [loadProducts, search]);

  const handleEdit = (product) => {
    setEditingProduct(product);
    setModalOpen(true);
  };

  const handleCreateNew = () => {
    setEditingProduct(null);
    setModalOpen(true);
  };

  const handleToggleActive = async (id, currentStatus) => {
    try {
      await toggleProductActive(id, !currentStatus);
      loadProducts();
    } catch (err) {
      alert('فشل تحديث حالة المنتج: ' + err.message);
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`هل أنت متأكد من حذف المنتج "${name}"؟ لا يمكن التراجع عن هذا الإجراء.`)) return;
    try {
      await deleteProduct(id);
      loadProducts();
    } catch (err) {
      alert('لا يمكن حذف هذا المنتج لوجود عمليات مالية مرتبطة به. (يمكنك إلغاء تنشيطه بدلاً من حذفه)');
    }
  };

  // Precision-safe inventory value: stock × purchase_price using Decimal
  const totalInventoryValue = useMemo(() => {
    return sumArray(products, p =>
      multiply(p.current_stock || 0, p.purchase_price || 0)
    ).toDecimalPlaces(2);
  }, [products]);

  const lowStockCount = useMemo(() => {
    return products.filter(p => Number(p.current_stock) <= 5).length;
  }, [products]);

  return (
    <div className="animate-fade-in space-y-6">
      {/* رأس الصفحة والإحصائيات السريعة */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="glass-card p-6 border-b-4 border-brand-500 md:col-span-2 flex flex-col justify-center">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-black text-white flex items-center gap-3">
                <div className="p-3 bg-brand-500/20 rounded-2xl text-brand-400">
                  <PackageSearch size={24} />
                </div>
                المخزون والمنتجات
              </h2>
              <p className="text-sm text-white/50 mt-1">تتبع كافة الأصناف، الكميات الحالية، والقيمة الإجمالية لمخزونك.</p>
            </div>
            
            <button onClick={handleCreateNew} className="btn-primary flex items-center gap-2 py-3 px-6 shadow-glow hidden sm:flex">
              <Plus size={18} /> إضافة منتج 
            </button>
          </div>
        </div>

        <div className="glass-card p-5 relative overflow-hidden flex flex-col justify-center">
          <div className="absolute right-0 top-0 bottom-0 w-1/2 bg-gradient-to-l from-emerald-500/10 to-transparent pointer-events-none" />
          <p className="text-xs text-white/50 mb-1">وإجمالي قيمة المخزون الحالي (سعر الشراء)</p>
          <div className="flex items-end gap-2">
            <h3 className="text-3xl font-black text-emerald-400">
              {formatAmount(totalInventoryValue)}
            </h3>
            <span className="text-sm text-emerald-400/50 mb-1">ر.س</span>
          </div>
          {lowStockCount > 0 && (
            <p className="text-[10px] text-amber-400 mt-2 flex items-center gap-1 bg-amber-400/10 w-fit px-2 py-1 rounded-md">
              <ShieldAlert size={12} /> انتبه: يوجد {lowStockCount} أصناف رصيدها منخفض
            </p>
          )}
        </div>
      </div>

      <button onClick={handleCreateNew} className="btn-primary w-full flex sm:hidden items-center justify-center gap-2 py-3 px-6 shadow-glow mb-4">
        <Plus size={18} /> إضافة صنف جديد
      </button>

      {/* شريط البحث */}
      <div className="flex gap-3">
        <div className="relative flex-1">
          <Search size={18} className="absolute right-4 top-1/2 -translate-y-1/2 text-white/30" />
          <input 
            type="text" 
            placeholder="ابحث باسم المنتج أو الرمز (SKU)..." 
            className="w-full bg-white/5 border border-white/10 rounded-2xl py-3 pr-11 pl-4 text-sm text-white focus:ring-2 focus:ring-brand-500 outline-none transition-all"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          />
        </div>
        
        <button onClick={loadProducts} className="p-3 bg-white/5 border border-white/10 rounded-2xl text-white/50 hover:text-white hover:bg-white/10 transition-colors">
          <RefreshCcw size={18} className={loading && !search ? 'animate-spin' : ''} />
        </button>
      </div>

      {/* قائمة المنتجات */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {loading ? (
          Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="glass-card p-5"><SkeletonLoader className="h-6 w-3/4 mb-4" /><SkeletonLoader className="h-4 w-1/2 mb-2" /><SkeletonLoader className="h-4 w-full" /></div>
          ))
        ) : products.length === 0 ? (
          <div className="col-span-full glass-card py-16 text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-white/5 text-white/30 mb-4">
              <PackageSearch size={32} />
            </div>
            <p className="text-white/60 text-lg">لم يتم العثور على أي منتجات.</p>
          </div>
        ) : (
          products.map(product => {
            const isLowStock = Number(product.current_stock) <= 5;
            return (
              <div 
                key={product.id} 
                className={`glass-card p-5 relative overflow-hidden group transition-all duration-300 hover:border-brand-500/50 hover:-translate-y-1 block`}
                style={{ opacity: product.is_active ? 1 : 0.5 }}
              >
                {!product.is_active && (
                  <div className="absolute top-2 left-2 text-[9px] bg-red-500/20 text-red-400 px-2 py-0.5 rounded-full border border-red-500/30">
                    غير نشط
                  </div>
                )}
                
                <h3 className="font-bold text-white mb-1 truncate pr-8">{product.name_ar}</h3>
                {product.sku && <p className="text-[10px] text-white/30 font-mono mb-4">{product.sku}</p>}
                {!product.sku && <div className="h-4 mb-4" />} {/* Spacing */}
                
                <div className="flex justify-between items-center bg-black/20 rounded-xl p-3 mb-4 border border-white/5">
                  <div className="text-center">
                    <p className="text-[10px] text-white/40 mb-1">الرصيد</p>
                    <p className={`text-lg font-black ${isLowStock ? 'text-amber-400' : 'text-brand-400'}`}>
                      {Number(product.current_stock).toLocaleString('ar-SA')}
                    </p>
                  </div>
                  <div className="w-[1px] h-8 bg-white/10" />
                  <div className="text-center">
                    <p className="text-[10px] text-white/40 mb-1">سعر البيع</p>
                    <p className="text-sm font-bold text-emerald-400">
                      {formatAmount(product.sale_price)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between border-t border-white/5 pt-3 mt-auto">
                  <button onClick={() => handleEdit(product)} className="text-xs text-brand-400 hover:text-brand-300 flex items-center gap-1 transition-colors">
                    <Edit3 size={14} /> تعديل السجل
                  </button>
                  <label className="flex items-center gap-2 cursor-pointer group/toggle">
                    <span className="text-[10px] text-white/40 group-hover/toggle:text-white/70">نشط</span>
                    <input 
                      type="checkbox" className="w-3.5 h-3.5 rounded accent-brand-500"
                      checked={product.is_active} onChange={() => handleToggleActive(product.id, product.is_active)}
                    />
                  </label>
                </div>

                <button 
                  onClick={() => handleDelete(product.id, product.name_ar)} 
                  className="absolute top-4 right-4 text-white/20 hover:text-red-400 transition-colors"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            );
          })
        )}
      </div>

      <ProductModal 
        isOpen={isModalOpen} 
        onClose={() => setModalOpen(false)} 
        onSuccess={() => loadProducts()} 
        initialData={editingProduct}
      />
    </div>
  );
}
