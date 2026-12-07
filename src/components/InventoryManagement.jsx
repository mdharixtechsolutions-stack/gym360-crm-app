import React, { useState } from 'react';

const InventoryManagement = ({ inventory = [], onAdd, onUpdate, onDelete }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [globalThreshold, setGlobalThreshold] = useState(5);
  const [showLowStockOnly, setShowLowStockOnly] = useState(false);
  const [restockModalItem, setRestockModalItem] = useState(null);
  const [restockQty, setRestockQty] = useState(20);
  const [restockSupplier, setRestockSupplier] = useState('Optimum Nutrition Distributors');
  const [restockSuccessMsg, setRestockSuccessMsg] = useState('');

  const [formData, setFormData] = useState({
    name: '',
    category: 'Supplement',
    buyPrice: 0,
    sellPrice: 0,
    stock: 0,
    reorderLevel: 5,
    sku: '',
    brand: '',
    expiryDate: '2028-12-31'
  });

  const handleOpenAdd = () => {
    setEditingItem(null);
    setFormData({
      name: '',
      category: 'Supplement',
      buyPrice: 1000,
      sellPrice: 1500,
      stock: 20,
      reorderLevel: globalThreshold || 5,
      sku: `SKU-${Math.floor(100 + Math.random() * 900)}`,
      brand: 'Gym360 Nutrition',
      expiryDate: '2028-12-31'
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (item) => {
    setEditingItem(item);
    setFormData({
      name: item.name || '',
      category: item.category || 'Supplement',
      buyPrice: item.buyPrice || item.price || 0,
      sellPrice: item.sellPrice || item.price || 0,
      stock: item.stock || 0,
      reorderLevel: item.reorderLevel || globalThreshold || 5,
      sku: item.sku || item.id,
      brand: item.brand || 'Gym360',
      expiryDate: item.expiryDate || '2028-12-31'
    });
    setIsModalOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const itemPayload = {
      ...formData,
      buyPrice: Number(formData.buyPrice) || 0,
      sellPrice: Number(formData.sellPrice) || 0,
      price: Number(formData.sellPrice) || 0,
      stock: Number(formData.stock) || 0,
      reorderLevel: Number(formData.reorderLevel) || globalThreshold || 5
    };

    if (editingItem) {
      onUpdate({ ...editingItem, ...itemPayload });
    } else {
      onAdd({
        ...itemPayload,
        id: `INV-ITM-${Math.floor(10 + Math.random() * 90)}`
      });
    }
    setIsModalOpen(false);
  };

  const handleOpenRestockModal = (item) => {
    setRestockModalItem(item);
    setRestockQty(20);
    setRestockSupplier('Optimum Nutrition Distributors');
  };

  const handleQuickRestockSubmit = (e) => {
    e.preventDefault();
    if (!restockModalItem) return;

    const qtyToAdd = Number(restockQty) || 1;
    const currentStock = Number(restockModalItem.stock) || 0;
    const updatedStock = currentStock + qtyToAdd;

    onUpdate({
      ...restockModalItem,
      stock: updatedStock
    });

    setRestockSuccessMsg(`✓ Restocked ${qtyToAdd} units of "${restockModalItem.name}". New stock level: ${updatedStock} units.`);
    setTimeout(() => setRestockSuccessMsg(''), 4000);
    setRestockModalItem(null);
  };

  const handleInlineQuickRestock = (item, units) => {
    const currentStock = Number(item.stock) || 0;
    const updatedStock = currentStock + units;
    onUpdate({
      ...item,
      stock: updatedStock
    });
    setRestockSuccessMsg(`✓ Quick-restocked +${units} units of "${item.name}". New stock: ${updatedStock}.`);
    setTimeout(() => setRestockSuccessMsg(''), 4000);
  };

  // Flagged items whose stock falls below item-specific reorder level or user-defined global threshold
  const lowStockItems = inventory.filter((i) => {
    const threshold = Number(i.reorderLevel) || Number(globalThreshold) || 5;
    return (Number(i.stock) || 0) <= threshold;
  });

  const filteredInventory = inventory.filter((item) => {
    const matchesCategory = categoryFilter === 'All' || item.category?.toLowerCase() === categoryFilter.toLowerCase();
    if (!matchesCategory) return false;
    if (showLowStockOnly) {
      const threshold = Number(item.reorderLevel) || Number(globalThreshold) || 5;
      return (Number(item.stock) || 0) <= threshold;
    }
    return true;
  });

  const lowStockCount = lowStockItems.length;
  const totalStockUnits = inventory.reduce((sum, i) => sum + (Number(i.stock) || 0), 0);
  const totalAssetValuation = inventory.reduce((sum, i) => sum + (Number(i.stock) || 0) * (Number(i.buyPrice) || Number(i.price) || 0), 0);

  return (
    <div className="p-4 md:p-8 space-y-6 md:space-y-8 animate-in slide-in-from-right duration-500">
      <header className="flex flex-col md:flex-row md:justify-between md:items-center space-y-4 md:space-y-0 bg-white p-6 rounded-3xl border border-slate-200/90 shadow-xs">
        <div>
          <div className="flex items-center space-x-2">
            <span className="text-xl">📦</span>
            <h2 className="text-2xl md:text-3xl font-black text-slate-900 tracking-tight">Stock & Inventory (Products)</h2>
          </div>
          <p className="text-slate-500 text-sm font-medium mt-1">
            Automated low-stock threshold notification system with instant 1-click 'Restock' replenishment order links.
          </p>
        </div>
        <div className="flex items-center space-x-3">
          <button
            onClick={handleOpenAdd}
            className="bg-lime-500 text-slate-950 px-5 py-2.5 rounded-xl font-black text-sm hover:bg-lime-400 transition-all shadow-md shadow-lime-500/25 flex items-center space-x-2 active:scale-95 cursor-pointer"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14"/><path d="M12 5v14"/></svg>
            <span>Add Product</span>
          </button>
        </div>
      </header>

      {/* Success Notification Alert */}
      {restockSuccessMsg && (
        <div className="bg-emerald-50 border border-emerald-300 text-emerald-900 p-4 rounded-2xl text-xs font-bold shadow-xs flex items-center justify-between animate-in fade-in">
          <div className="flex items-center space-x-2">
            <span className="text-base">🎉</span>
            <span>{restockSuccessMsg}</span>
          </div>
          <button onClick={() => setRestockSuccessMsg('')} className="text-emerald-700 hover:text-emerald-950">✕</button>
        </div>
      )}

      {/* KPI Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-3xl border border-slate-200/90 shadow-xs">
          <p className="text-xs font-bold text-slate-500 uppercase">Total Stock Quantity</p>
          <p className="text-2xl font-black text-slate-900 mt-1">{totalStockUnits} Units</p>
        </div>
        <div className="bg-white p-5 rounded-3xl border border-slate-200/90 shadow-xs">
          <p className="text-xs font-bold text-slate-500 uppercase">Inventory Asset Valuation</p>
          <p className="text-2xl font-black text-emerald-600 mt-1">₹{totalAssetValuation.toLocaleString()}</p>
        </div>
        <div className={`p-5 rounded-3xl border shadow-xs transition-all ${
          lowStockCount > 0 ? 'bg-red-50/60 border-red-200' : 'bg-white border-slate-200/90'
        }`}>
          <div className="flex justify-between items-center">
            <p className="text-xs font-bold text-slate-500 uppercase">Low Stock Warnings</p>
            {lowStockCount > 0 && (
              <span className="text-[10px] font-black uppercase px-2 py-0.5 bg-red-200 text-red-800 rounded-md animate-pulse">
                Action Required
              </span>
            )}
          </div>
          <p className={`text-2xl font-black mt-1 ${lowStockCount > 0 ? 'text-red-600' : 'text-slate-900'}`}>
            {lowStockCount} Items Below Threshold
          </p>
        </div>
      </div>

      {/* AUTOMATED NOTIFICATION SYSTEM BANNER (Flags items whose stock level falls below threshold) */}
      {lowStockItems.length > 0 && (
        <div className="bg-gradient-to-r from-red-500/10 via-amber-500/10 to-red-500/10 border-2 border-red-300 rounded-3xl p-5 md:p-6 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="flex items-center space-x-3">
              <span className="text-2xl animate-bounce">⚠️</span>
              <div>
                <h3 className="text-base font-black text-red-900 tracking-tight">
                  Automated Stock Replenishment Alert ({lowStockItems.length} Products Low)
                </h3>
                <p className="text-xs text-red-700 font-medium mt-0.5">
                  The following items have fallen below your alert threshold ({globalThreshold} units). Quick-order restock to maintain continuous gym operations.
                </p>
              </div>
            </div>
            <button
              onClick={() => setShowLowStockOnly(!showLowStockOnly)}
              className="px-3.5 py-1.5 bg-red-600 text-white hover:bg-red-700 rounded-xl text-xs font-black uppercase transition-all shadow-xs shrink-0 self-start sm:self-auto cursor-pointer"
            >
              {showLowStockOnly ? 'Show All Products' : 'Filter Low Stock Only'}
            </button>
          </div>

          {/* Quick-Order Horizontal Scrollable Pill List with Restock Links */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 pt-1">
            {lowStockItems.map((item) => {
              const currentStock = Number(item.stock) || 0;
              const threshold = Number(item.reorderLevel) || Number(globalThreshold) || 5;

              return (
                <div
                  key={item.id}
                  className="bg-white border border-red-200 rounded-2xl p-3.5 flex items-center justify-between shadow-xs hover:border-red-400 transition-all"
                >
                  <div className="space-y-0.5 min-w-0 pr-2">
                    <p className="text-xs font-black text-slate-900 truncate">{item.name}</p>
                    <div className="flex items-center space-x-2 text-[11px]">
                      <span className="font-bold text-red-600 font-mono">Stock: {currentStock} left</span>
                      <span className="text-slate-400">•</span>
                      <span className="text-slate-500">Threshold: {threshold}</span>
                    </div>
                  </div>

                  {/* Restock Quick-Order Link */}
                  <button
                    onClick={() => handleOpenRestockModal(item)}
                    className="bg-red-600 hover:bg-red-700 text-white px-3 py-1.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all flex items-center space-x-1 shrink-0 active:scale-95 shadow-xs cursor-pointer"
                    title={`Create Restock Quick-Order for ${item.name}`}
                  >
                    <span>⚡ Restock</span>
                    <span>→</span>
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Threshold Setting & Filter Bar */}
      <div className="bg-white p-4 rounded-3xl border border-slate-200/90 shadow-xs flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        {/* Category Pills */}
        <div className="flex items-center space-x-2 overflow-x-auto pb-1">
          {['All', 'Supplement', 'Gear', 'Accessories'].map((cat) => (
            <button
              key={cat}
              onClick={() => setCategoryFilter(cat)}
              className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all whitespace-nowrap cursor-pointer ${
                categoryFilter === cat
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* User-Defined Stock Threshold Controller */}
        <div className="flex items-center space-x-3 bg-slate-50 border border-slate-200 px-4 py-2 rounded-2xl shrink-0">
          <span className="text-xs font-bold text-slate-600 uppercase flex items-center space-x-1">
            <span>⚙️</span>
            <span>Alert Threshold:</span>
          </span>
          <div className="flex items-center space-x-1.5">
            <button
              type="button"
              onClick={() => setGlobalThreshold(Math.max(1, globalThreshold - 1))}
              className="w-6 h-6 rounded-lg bg-white border border-slate-200 text-slate-700 font-black text-xs flex items-center justify-center hover:bg-slate-100"
            >
              -
            </button>
            <input
              type="number"
              min="1"
              max="100"
              value={globalThreshold}
              onChange={(e) => setGlobalThreshold(Math.max(1, Number(e.target.value) || 1))}
              className="w-12 text-center bg-white border border-slate-200 rounded-lg py-0.5 text-xs font-black text-slate-900 outline-none"
            />
            <button
              type="button"
              onClick={() => setGlobalThreshold(globalThreshold + 1)}
              className="w-6 h-6 rounded-lg bg-white border border-slate-200 text-slate-700 font-black text-xs flex items-center justify-center hover:bg-slate-100"
            >
              +
            </button>
            <span className="text-xs text-slate-500 font-medium">units</span>
          </div>
        </div>
      </div>

      {/* Inventory Product Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredInventory.map((item) => {
          const buy = Number(item.buyPrice) || Number(item.price) || 0;
          const sell = Number(item.sellPrice) || Number(item.price) || 0;
          const stock = Number(item.stock) || 0;
          const reorder = Number(item.reorderLevel) || Number(globalThreshold) || 5;
          const isLowStock = stock <= reorder;

          return (
            <div
              key={item.id}
              className={`bg-white border rounded-3xl p-6 shadow-xs hover:shadow-md transition-all group flex flex-col justify-between ${
                isLowStock ? 'border-red-300 ring-2 ring-red-500/10 bg-red-50/20' : 'border-slate-200/90 hover:border-lime-500/50'
              }`}
            >
              <div>
                <div className="flex justify-between items-start mb-3">
                  <div className="flex items-center space-x-2 flex-wrap gap-1">
                    <span className="text-[10px] font-black uppercase tracking-wider text-slate-700 bg-slate-100 px-2.5 py-0.5 rounded-md">
                      {item.category}
                    </span>
                    {isLowStock && (
                      <span className="text-[10px] font-black uppercase tracking-wider text-red-700 bg-red-100 px-2.5 py-0.5 rounded-md flex items-center space-x-1 animate-pulse">
                        <span>⚠️ Below Threshold</span>
                      </span>
                    )}
                  </div>
                  <div className="flex space-x-1">
                    <button
                      onClick={() => handleOpenEdit(item)}
                      className="p-1.5 text-slate-400 hover:text-slate-800 rounded-lg hover:bg-slate-100"
                      title="Edit Item"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>
                    </button>
                    <button
                      onClick={() => onDelete(item.id)}
                      className="p-1.5 text-slate-400 hover:text-red-600 rounded-lg hover:bg-red-50"
                      title="Delete Item"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/></svg>
                    </button>
                  </div>
                </div>

                <h3 className="text-base font-black text-slate-900 group-hover:text-lime-600 transition-colors">
                  {item.name}
                </h3>
                <p className="text-xs text-slate-400 font-mono mt-0.5">{item.sku || item.id}</p>

                <div className="my-4 grid grid-cols-2 gap-2 p-3 bg-slate-50/70 rounded-2xl border border-slate-100">
                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">Buy Price</span>
                    <span className="text-sm font-mono font-bold text-slate-700">₹{buy.toLocaleString()}</span>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">Sell Price (MRP)</span>
                    <span className="text-base font-black text-slate-900 font-mono">₹{sell.toLocaleString()}</span>
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs pt-2">
                  <div className="space-y-0.5">
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">Stock Level</span>
                    <span className={`font-black text-base ${isLowStock ? 'text-red-600' : 'text-emerald-700'}`}>
                      {stock} Units
                    </span>
                  </div>
                  <div className="text-right space-y-0.5">
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">Reorder Alert</span>
                    <span className="font-bold text-slate-600">{reorder} Units</span>
                  </div>
                </div>

                {item.expiryDate && (
                  <div className="mt-3 pt-3 border-t border-slate-100 flex justify-between text-[11px] text-slate-400">
                    <span>Expiry: {item.expiryDate}</span>
                    <span className="text-slate-500 font-medium">{item.brand || 'Gym360 Official'}</span>
                  </div>
                )}
              </div>

              {/* Action Buttons: Quick-Order Restock link & rapid shortcuts */}
              <div className="mt-4 pt-4 border-t border-slate-100 space-y-2">
                <button
                  onClick={() => handleOpenRestockModal(item)}
                  className={`w-full py-2.5 px-4 rounded-xl text-xs font-black uppercase tracking-wider transition-all flex items-center justify-center space-x-2 active:scale-95 cursor-pointer shadow-xs ${
                    isLowStock
                      ? 'bg-red-600 hover:bg-red-500 text-white shadow-red-600/20'
                      : 'bg-slate-100 hover:bg-lime-500 hover:text-slate-950 text-slate-700'
                  }`}
                >
                  <span>⚡</span>
                  <span>Restock Quick-Order</span>
                </button>

                <div className="flex items-center space-x-1.5 text-[11px]">
                  <span className="text-slate-400 font-medium text-[10px] uppercase">Quick add:</span>
                  <button
                    onClick={() => handleInlineQuickRestock(item, 10)}
                    className="flex-1 py-1 bg-slate-50 hover:bg-slate-200 border border-slate-200 rounded-lg text-slate-700 font-bold text-[10px] transition-all cursor-pointer"
                  >
                    +10 Units
                  </button>
                  <button
                    onClick={() => handleInlineQuickRestock(item, 25)}
                    className="flex-1 py-1 bg-slate-50 hover:bg-slate-200 border border-slate-200 rounded-lg text-slate-700 font-bold text-[10px] transition-all cursor-pointer"
                  >
                    +25 Units
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {filteredInventory.length === 0 && (
        <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center text-slate-400">
          <p className="font-bold text-sm">No inventory items matched your selected filter.</p>
        </div>
      )}

      {/* Item Add/Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white border border-slate-200 w-full max-w-lg rounded-3xl overflow-hidden shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
              <h3 className="text-xl font-black text-slate-900 tracking-tight">
                {editingItem ? 'Update Product' : 'Add Stock Product'}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="p-1 text-slate-400 hover:text-slate-700">
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-600 uppercase">Product Name *</label>
                <input
                  required
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 outline-none"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-600 uppercase">Category</label>
                  <select
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 outline-none"
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  >
                    <option value="Supplement">Supplement</option>
                    <option value="Gear">Lifting Gear</option>
                    <option value="Accessories">Accessories</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-600 uppercase">Brand</label>
                  <input
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 outline-none"
                    value={formData.brand}
                    onChange={(e) => setFormData({ ...formData, brand: e.target.value })}
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-600 uppercase">Buy Price (₹)</label>
                  <input
                    type="number"
                    required
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 outline-none font-bold"
                    value={formData.buyPrice}
                    onChange={(e) => setFormData({ ...formData, buyPrice: Number(e.target.value) })}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-600 uppercase">Sell Price (MRP) (₹)</label>
                  <input
                    type="number"
                    required
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 outline-none font-bold text-emerald-700"
                    value={formData.sellPrice}
                    onChange={(e) => setFormData({ ...formData, sellPrice: Number(e.target.value) })}
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-600 uppercase">Initial Stock</label>
                  <input
                    type="number"
                    required
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 outline-none font-bold"
                    value={formData.stock}
                    onChange={(e) => setFormData({ ...formData, stock: Number(e.target.value) })}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-600 uppercase">Reorder Alert Threshold</label>
                  <input
                    type="number"
                    required
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 outline-none font-bold"
                    value={formData.reorderLevel}
                    onChange={(e) => setFormData({ ...formData, reorderLevel: Number(e.target.value) })}
                  />
                </div>
              </div>
              <div className="pt-4 flex space-x-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 py-2.5 bg-slate-100 text-slate-700 font-bold rounded-xl text-sm hover:bg-slate-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 bg-lime-500 text-slate-950 font-black rounded-xl text-sm hover:bg-lime-400 shadow-md shadow-lime-500/25"
                >
                  {editingItem ? 'Save Changes' : 'Add Item'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* QUICK-ORDER RESTOCK MODAL */}
      {restockModalItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white border border-slate-200 w-full max-w-lg rounded-3xl overflow-hidden shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
              <div className="flex items-center space-x-2">
                <span className="text-xl">⚡</span>
                <div>
                  <h3 className="text-xl font-black text-slate-900 tracking-tight">Restock Quick-Order</h3>
                  <p className="text-xs text-slate-500 font-medium">Replenish flagged low-stock inventory item</p>
                </div>
              </div>
              <button onClick={() => setRestockModalItem(null)} className="p-1 text-slate-400 hover:text-slate-700">
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
              </button>
            </div>

            <form onSubmit={handleQuickRestockSubmit} className="p-6 space-y-4">
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-1">
                <div className="flex justify-between">
                  <span className="text-xs text-slate-500 font-bold uppercase">Item</span>
                  <span className="text-xs font-mono text-slate-400">{restockModalItem.sku || restockModalItem.id}</span>
                </div>
                <p className="text-base font-black text-slate-900">{restockModalItem.name}</p>
                <div className="flex items-center space-x-3 text-xs pt-1 text-slate-600">
                  <span>Current Stock: <strong className="text-red-600">{restockModalItem.stock} Units</strong></span>
                  <span>•</span>
                  <span>Threshold: <strong>{restockModalItem.reorderLevel || globalThreshold} Units</strong></span>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-600 uppercase">Select Authorized Supplier</label>
                <select
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 outline-none"
                  value={restockSupplier}
                  onChange={(e) => setRestockSupplier(e.target.value)}
                >
                  <option value="Optimum Nutrition Distributors">Optimum Nutrition Distributors (Supplements)</option>
                  <option value="Titan Fitness Equipment Ltd">Titan Fitness Equipment Ltd (Lifting Gear)</option>
                  <option value="MusclePharm Direct India">MusclePharm Direct India</option>
                  <option value="Gym360 Corporate Supply Depot">Gym360 Corporate Supply Depot</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-600 uppercase">Restock Units to Order *</label>
                  <input
                    type="number"
                    min="1"
                    required
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 outline-none font-black text-emerald-700"
                    value={restockQty}
                    onChange={(e) => setRestockQty(Number(e.target.value))}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-600 uppercase">Unit Buy Cost (₹)</label>
                  <input
                    type="number"
                    readOnly
                    className="w-full bg-slate-100 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-700 outline-none font-bold"
                    value={restockModalItem.buyPrice || restockModalItem.price || 1000}
                  />
                </div>
              </div>

              {/* Order Valuation Preview */}
              <div className="p-3.5 bg-lime-50 rounded-2xl border border-lime-200 flex justify-between items-center text-xs">
                <div>
                  <span className="font-bold text-lime-950 block">Estimated Purchase Value</span>
                  <span className="text-[10px] text-lime-800">{restockQty} Units × ₹{restockModalItem.buyPrice || restockModalItem.price || 1000}</span>
                </div>
                <span className="text-base font-black text-lime-950 font-mono">
                  ₹{((Number(restockQty) || 0) * (Number(restockModalItem.buyPrice) || Number(restockModalItem.price) || 1000)).toLocaleString()}
                </span>
              </div>

              <div className="pt-3 flex space-x-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setRestockModalItem(null)}
                  className="flex-1 py-2.5 bg-slate-100 text-slate-700 font-bold rounded-xl text-sm hover:bg-slate-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 bg-lime-500 text-slate-950 font-black rounded-xl text-sm hover:bg-lime-400 shadow-md shadow-lime-500/25 flex items-center justify-center space-x-1.5 cursor-pointer active:scale-95"
                >
                  <span>Confirm Restock (+{restockQty})</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default InventoryManagement;

