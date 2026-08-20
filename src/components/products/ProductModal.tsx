import React, { useState, useEffect } from 'react';
import {
  X,
  Package,
  DollarSign,
  Percent,
  AlertTriangle,
  Layers,
  Tag,
  Hash,
  Sparkles,
  ArrowDownCircle,
  ArrowUpCircle,
  Sliders,
  Check
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Product } from '../../types';

interface ProductModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingProductId?: string | null;
}

export const ProductModal: React.FC<ProductModalProps> = ({
  isOpen,
  onClose,
  editingProductId,
}) => {
  const { products, addProduct, updateProduct, businessProfile, showToast } = useApp();

  const editingProduct = editingProductId
    ? products.find((p) => p.id === editingProductId)
    : null;

  const [name, setName] = useState('');
  const [sku, setSku] = useState('');
  const [category, setCategory] = useState('Hardware');
  const [customCategory, setCustomCategory] = useState('');
  const [isCustomCategory, setIsCustomCategory] = useState(false);
  const [unit, setUnit] = useState('Units');
  const [costPrice, setCostPrice] = useState<number>(0);
  const [sellingPrice, setSellingPrice] = useState<number>(0);
  const [taxPercentage, setTaxPercentage] = useState<number>(businessProfile.defaultTaxPercentage);
  const [stockQuantity, setStockQuantity] = useState<number>(10);
  const [minStockAlert, setMinStockAlert] = useState<number>(5);
  const [hsnCode, setHsnCode] = useState('');
  const [description, setDescription] = useState('');

  // Predefined Categories
  const defaultCategories = ['Hardware', 'Networking', 'Software', 'Services', 'Security', 'Electronics', 'Office Supplies', 'General'];

  useEffect(() => {
    if (editingProduct) {
      setName(editingProduct.name);
      setSku(editingProduct.sku);
      if (defaultCategories.includes(editingProduct.category)) {
        setCategory(editingProduct.category);
        setIsCustomCategory(false);
      } else {
        setCategory('Other');
        setCustomCategory(editingProduct.category);
        setIsCustomCategory(true);
      }
      setUnit(editingProduct.unit);
      setCostPrice(editingProduct.costPrice);
      setSellingPrice(editingProduct.sellingPrice);
      setTaxPercentage(editingProduct.taxPercentage);
      setStockQuantity(editingProduct.stockQuantity);
      setMinStockAlert(editingProduct.minStockAlert);
      setHsnCode(editingProduct.hsnCode || '');
      setDescription(editingProduct.description || '');
    } else {
      setName('');
      setSku(`SKU-${Math.floor(1000 + Math.random() * 9000)}`);
      setCategory('Hardware');
      setCustomCategory('');
      setIsCustomCategory(false);
      setUnit('Units');
      setCostPrice(0);
      setSellingPrice(0);
      setTaxPercentage(businessProfile.defaultTaxPercentage);
      setStockQuantity(10);
      setMinStockAlert(5);
      setHsnCode('');
      setDescription('');
    }
  }, [editingProduct, businessProfile, isOpen]);

  if (!isOpen) return null;

  const handleGenerateSku = () => {
    const prefix = name ? name.substring(0, 3).toUpperCase().replace(/[^A-Z]/g, 'ITM') : 'SKU';
    const rand = Math.floor(1000 + Math.random() * 9000);
    setSku(`${prefix}-${rand}`);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!name.trim()) {
      showToast('Validation Error', 'Please specify the product title or service name.', 'error');
      return;
    }

    if (sellingPrice <= 0) {
      showToast('Validation Error', `Selling price must be greater than ${businessProfile.currencySymbol || '₹'}0.00.`, 'error');
      return;
    }

    const finalCategory = isCustomCategory && customCategory.trim() ? customCategory.trim() : category;

    const payload = {
      name: name.trim(),
      sku: sku.trim() || `SKU-${Date.now()}`,
      category: finalCategory,
      unit,
      costPrice: Number(costPrice) || 0,
      sellingPrice: Number(sellingPrice) || 0,
      taxPercentage: Number(taxPercentage) || 0,
      stockQuantity: Number(stockQuantity) || 0,
      minStockAlert: Number(minStockAlert) || 0,
      hsnCode: hsnCode.trim(),
      description: description.trim(),
    };

    if (editingProduct) {
      updateProduct(editingProduct.id, payload);
    } else {
      addProduct(payload);
    }

    onClose();
  };

  const profitMargin = sellingPrice > 0
    ? Math.round(((sellingPrice - costPrice) / sellingPrice) * 100)
    : 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs overflow-y-auto no-print">
      <div className="bg-white rounded-3xl max-w-xl w-full shadow-2xl border border-slate-100 overflow-hidden my-8 animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="bg-slate-900 text-white p-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/30 flex items-center justify-center">
              <Package className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold tracking-tight">
                {editingProduct ? 'Edit Catalog Product' : 'Add New Inventory Item'}
              </h2>
              <p className="text-xs text-slate-400">Configure SKU, pricing, GST rates, and stock thresholds</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-2 rounded-xl hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 sm:p-7 space-y-4.5 max-h-[80vh] overflow-y-auto">
          {/* Product Name */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Product / Item Title *</label>
            <input
              id="product-name-input"
              type="text"
              required
              placeholder="e.g. Enterprise Cloud Server Gateway Pro"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:bg-white focus:outline-none focus:border-slate-800"
            />
          </div>

          {/* SKU, Category, Unit */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {/* SKU with Generate Button */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-bold text-slate-700">SKU / Item Code</label>
                <button
                  type="button"
                  onClick={handleGenerateSku}
                  className="text-[10px] text-blue-600 hover:text-blue-800 font-semibold cursor-pointer"
                >
                  Generate
                </button>
              </div>
              <input
                id="product-sku-input"
                type="text"
                value={sku}
                onChange={(e) => setSku(e.target.value)}
                placeholder="SKU-1001"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono font-bold focus:bg-white focus:outline-none"
              />
            </div>

            {/* Category */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Category</label>
              <select
                id="product-category-select"
                value={isCustomCategory ? 'Other' : category}
                onChange={(e) => {
                  if (e.target.value === 'Other') {
                    setIsCustomCategory(true);
                  } else {
                    setIsCustomCategory(false);
                    setCategory(e.target.value);
                  }
                }}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:bg-white focus:outline-none"
              >
                {defaultCategories.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
                <option value="Other">+ Custom Category...</option>
              </select>
            </div>

            {/* Unit */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Unit of Measure</label>
              <select
                id="product-unit-select"
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:bg-white focus:outline-none"
              >
                <option value="Units">Units</option>
                <option value="Pcs">Pcs (Pieces)</option>
                <option value="Box">Box</option>
                <option value="Pack">Pack</option>
                <option value="Kg">Kg (Kilograms)</option>
                <option value="Meters">Meters</option>
                <option value="Hours">Hours</option>
                <option value="Seats">Seats (Licenses)</option>
              </select>
            </div>
          </div>

          {/* Custom Category Input if selected */}
          {isCustomCategory && (
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Custom Category Name</label>
              <input
                type="text"
                placeholder="e.g. Telecommunications, Heavy Machinery"
                value={customCategory}
                onChange={(e) => setCustomCategory(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:bg-white focus:outline-none"
              />
            </div>
          )}

          {/* Pricing & Margins Panel */}
          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/80 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-800 uppercase tracking-wider">Pricing & Margin</span>
              {sellingPrice > 0 && (
                <span className={`text-xs font-bold px-2.5 py-0.5 rounded-md ${
                  profitMargin >= 30 ? 'bg-emerald-100 text-emerald-800' : profitMargin >= 10 ? 'bg-blue-100 text-blue-800' : 'bg-slate-200 text-slate-700'
                }`}>
                  {profitMargin}% Gross Margin
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Selling Price ({businessProfile.currencySymbol || '₹'}) *</label>
                <input
                  id="product-selling-price"
                  type="number"
                  step="0.01"
                  min="0.01"
                  required
                  value={sellingPrice || ''}
                  onChange={(e) => setSellingPrice(Number(e.target.value))}
                  placeholder="0.00"
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-mono font-bold text-slate-900 focus:outline-none focus:border-slate-800"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Purchase / Cost Price ({businessProfile.currencySymbol || '₹'})</label>
                <input
                  id="product-cost-price"
                  type="number"
                  step="0.01"
                  min="0"
                  value={costPrice || ''}
                  onChange={(e) => setCostPrice(Number(e.target.value))}
                  placeholder="0.00"
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-mono focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Tax Rate (GST %)</label>
                <input
                  id="product-tax-rate"
                  type="number"
                  step="0.1"
                  min="0"
                  max="100"
                  value={taxPercentage}
                  onChange={(e) => setTaxPercentage(Number(e.target.value))}
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-mono focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Stock Levels & HSN */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Initial Stock Count</label>
              <input
                id="product-stock-qty"
                type="number"
                min="0"
                value={stockQuantity}
                onChange={(e) => setStockQuantity(Number(e.target.value))}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Low Stock Alert Limit</label>
              <input
                id="product-min-stock"
                type="number"
                min="0"
                value={minStockAlert}
                onChange={(e) => setMinStockAlert(Number(e.target.value))}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">HSN / SAC Code</label>
              <input
                id="product-hsn-code"
                type="text"
                placeholder="e.g. 847150"
                value={hsnCode}
                onChange={(e) => setHsnCode(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Product Description / Notes</label>
            <textarea
              rows={2}
              placeholder="Item specifications, model number, warranty details..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:bg-white focus:outline-none"
            />
          </div>

          {/* Footer */}
          <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="py-2 px-4 rounded-xl border border-slate-200 text-slate-700 text-xs font-semibold hover:bg-slate-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              id="save-product-btn"
              type="submit"
              className="py-2.5 px-6 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold shadow-md cursor-pointer"
            >
              {editingProduct ? 'Save Changes' : 'Add to Catalog'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export const StockAdjustModal: React.FC<{
  product: Product | null;
  isOpen: boolean;
  onClose: () => void;
}> = ({ product, isOpen, onClose }) => {
  const { adjustStock } = useApp();
  const [qtyChange, setQtyChange] = useState<number>(5);
  const [type, setType] = useState<'add' | 'remove' | 'set'>('add');
  const [reason, setReason] = useState('Restock purchase batch (PO receipt)');
  const [reference, setReference] = useState('');

  if (!isOpen || !product) return null;

  const quickPresets = [1, 5, 10, 25, 50];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    let finalChange = 0;
    if (type === 'add') {
      finalChange = Math.abs(qtyChange);
    } else if (type === 'remove') {
      finalChange = -Math.abs(qtyChange);
    } else {
      // Set absolute value
      finalChange = qtyChange - product.stockQuantity;
    }

    adjustStock(product.id, finalChange, reason, reference);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs no-print">
      <div className="bg-white rounded-3xl max-w-md w-full shadow-2xl border border-slate-100 p-6 animate-in fade-in zoom-in-95 duration-150">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-slate-100 text-slate-800 flex items-center justify-center">
              <Sliders className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">Inventory Stock Adjustment</h3>
              <p className="text-[11px] text-slate-500">Record stock intake, write-offs or audits</p>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-700 cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Product Snapshot */}
        <div className="bg-slate-50 p-3.5 rounded-2xl mb-4 border border-slate-200/80 text-xs space-y-1">
          <p className="font-bold text-slate-900">{product.name}</p>
          <div className="flex items-center justify-between text-slate-500 pt-0.5">
            <span>SKU: <span className="font-mono text-slate-700 font-bold">{product.sku}</span></span>
            <span>Current Stock: <span className="font-mono font-bold text-slate-900 text-sm">{product.stockQuantity} {product.unit}</span></span>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          {/* Action Modes */}
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => setType('add')}
              className={`py-2 px-1 rounded-xl font-bold border transition-all text-center cursor-pointer ${
                type === 'add'
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-300 shadow-2xs'
                  : 'bg-slate-50 text-slate-600 border-slate-200'
              }`}
            >
              + Stock In (Add)
            </button>
            <button
              type="button"
              onClick={() => setType('remove')}
              className={`py-2 px-1 rounded-xl font-bold border transition-all text-center cursor-pointer ${
                type === 'remove'
                  ? 'bg-rose-50 text-rose-700 border-rose-300 shadow-2xs'
                  : 'bg-slate-50 text-slate-600 border-slate-200'
              }`}
            >
              - Deduct (Out)
            </button>
            <button
              type="button"
              onClick={() => {
                setType('set');
                setQtyChange(product.stockQuantity);
              }}
              className={`py-2 px-1 rounded-xl font-bold border transition-all text-center cursor-pointer ${
                type === 'set'
                  ? 'bg-blue-50 text-blue-700 border-blue-300 shadow-2xs'
                  : 'bg-slate-50 text-slate-600 border-slate-200'
              }`}
            >
              = Set Exact
            </button>
          </div>

          {/* Quantity Input */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block font-bold text-slate-700">
                {type === 'set' ? 'New Total Stock Quantity' : 'Units to Adjust'}
              </label>
              <div className="flex items-center gap-1">
                {quickPresets.map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setQtyChange(p)}
                    className="px-1.5 py-0.5 rounded bg-slate-100 hover:bg-slate-200 text-slate-600 font-mono text-[10px] cursor-pointer"
                  >
                    {type === 'add' ? `+${p}` : type === 'remove' ? `-${p}` : p}
                  </button>
                ))}
              </div>
            </div>
            <input
              type="number"
              min={type === 'set' ? 0 : 1}
              required
              value={qtyChange}
              onChange={(e) => setQtyChange(Number(e.target.value))}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-mono font-bold text-sm focus:bg-white focus:outline-none"
            />
          </div>

          {/* Reason Selection */}
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Adjustment Reason</label>
            <select
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-medium focus:bg-white focus:outline-none"
            >
              <option value="Restock purchase batch (PO receipt)">Restock purchase batch (PO receipt)</option>
              <option value="Customer return / warranty replacement">Customer return / warranty replacement</option>
              <option value="Damaged / expired inventory write-off">Damaged / expired inventory write-off</option>
              <option value="Internal usage / company consumption">Internal usage / company consumption</option>
              <option value="Physical warehouse stock audit count">Physical warehouse stock audit count</option>
              <option value="Other / general manual adjustment">Other / general manual adjustment</option>
            </select>
          </div>

          {/* Reference PO / Note */}
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Reference Code (PO # / Note)</label>
            <input
              type="text"
              placeholder="e.g. PO-8921 or Warehouse Audit"
              value={reference}
              onChange={(e) => setReference(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-mono focus:bg-white focus:outline-none"
            />
          </div>

          {/* Expected Outcome */}
          <div className="p-3 bg-slate-100/70 rounded-xl text-[11px] text-slate-600 flex items-center justify-between">
            <span>Resulting Stock:</span>
            <span className="font-bold font-mono text-slate-900">
              {type === 'add'
                ? product.stockQuantity + qtyChange
                : type === 'remove'
                ? Math.max(0, product.stockQuantity - qtyChange)
                : qtyChange}{' '}
              {product.unit}
            </span>
          </div>

          {/* Action buttons */}
          <div className="pt-2 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="py-2 px-4 border border-slate-200 rounded-xl font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="py-2.5 px-5 bg-slate-900 text-white font-bold rounded-xl shadow-md hover:bg-slate-800 cursor-pointer"
            >
              Confirm Adjustment
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
