import React, { useState, useMemo } from 'react';
import {
  Package,
  Plus,
  Search,
  AlertTriangle,
  Layers,
  Edit,
  Trash2,
  TrendingUp,
  SlidersHorizontal,
  IndianRupee,
  ArrowUpDown,
  History,
  LayoutGrid,
  List,
  ChevronLeft,
  ChevronRight,
  ShieldAlert,
  CheckCircle2,
  XCircle,
  FileSpreadsheet,
  RefreshCw,
  Tag,
  ArrowDownRight,
  ArrowUpRight
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Product, StockMovement } from '../../types';
import { ProductModal, StockAdjustModal } from './ProductModal';
import { Badge } from '../common/Badge';

export const ProductsView: React.FC = () => {
  const { products, stockMovements, deleteProduct, formatCurrency, userRole } = useApp();

  // Active view: 'catalog' | 'history'
  const [activeSubTab, setActiveSubTab] = useState<'catalog' | 'history'>('catalog');

  // Layout mode: 'table' | 'cards'
  const [viewMode, setViewMode] = useState<'table' | 'cards'>('table');

  // Search & Filtering
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [stockStatusFilter, setStockStatusFilter] = useState<'all' | 'in_stock' | 'low_stock' | 'out_of_stock'>('all');
  const [sortBy, setSortBy] = useState<'name_asc' | 'stock_asc' | 'stock_desc' | 'price_desc' | 'price_asc' | 'margin_desc'>('name_asc');

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  // Modals state
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [adjustingProduct, setAdjustingProduct] = useState<Product | null>(null);
  const [isStockModalOpen, setIsStockModalOpen] = useState(false);
  const [productToDelete, setProductToDelete] = useState<Product | null>(null);

  // Categories list with counts
  const categoriesWithCounts = useMemo(() => {
    const counts: Record<string, number> = { All: products.length };
    products.forEach((p) => {
      counts[p.category] = (counts[p.category] || 0) + 1;
    });
    return counts;
  }, [products]);

  const categories = Object.keys(categoriesWithCounts);

  // Filtered and Sorted Products
  const filteredProducts = useMemo(() => {
    return products
      .filter((p) => {
        // Category filter
        const matchesCat = selectedCategory === 'All' || p.category === selectedCategory;

        // Search query
        const q = searchQuery.toLowerCase().trim();
        const matchesSearch =
          !q ||
          p.name.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q) ||
          (p.hsnCode && p.hsnCode.toLowerCase().includes(q)) ||
          (p.description && p.description.toLowerCase().includes(q));

        // Stock status filter
        let matchesStatus = true;
        if (stockStatusFilter === 'out_of_stock') {
          matchesStatus = p.stockQuantity === 0;
        } else if (stockStatusFilter === 'low_stock') {
          matchesStatus = p.stockQuantity > 0 && p.stockQuantity <= p.minStockAlert;
        } else if (stockStatusFilter === 'in_stock') {
          matchesStatus = p.stockQuantity > p.minStockAlert;
        }

        return matchesCat && matchesSearch && matchesStatus;
      })
      .sort((a, b) => {
        switch (sortBy) {
          case 'name_asc':
            return a.name.localeCompare(b.name);
          case 'stock_asc':
            return a.stockQuantity - b.stockQuantity;
          case 'stock_desc':
            return b.stockQuantity - a.stockQuantity;
          case 'price_desc':
            return b.sellingPrice - a.sellingPrice;
          case 'price_asc':
            return a.sellingPrice - b.sellingPrice;
          case 'margin_desc': {
            const marginA = a.sellingPrice > 0 ? (a.sellingPrice - a.costPrice) / a.sellingPrice : 0;
            const marginB = b.sellingPrice > 0 ? (b.sellingPrice - b.costPrice) / b.sellingPrice : 0;
            return marginB - marginA;
          }
          default:
            return 0;
        }
      });
  }, [products, selectedCategory, searchQuery, stockStatusFilter, sortBy]);

  // Pagination calculation
  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / itemsPerPage));
  const paginatedProducts = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return filteredProducts.slice(startIndex, startIndex + itemsPerPage);
  }, [filteredProducts, currentPage, itemsPerPage]);

  // Inventory valuation metrics
  const totalStockUnits = products.reduce((acc, p) => acc + p.stockQuantity, 0);
  const inventoryCostValue = products.reduce((acc, p) => acc + (p.costPrice * p.stockQuantity), 0);
  const inventoryRetailValue = products.reduce((acc, p) => acc + (p.sellingPrice * p.stockQuantity), 0);
  const lowStockCount = products.filter((p) => p.stockQuantity > 0 && p.stockQuantity <= p.minStockAlert).length;
  const outOfStockCount = products.filter((p) => p.stockQuantity === 0).length;

  return (
    <div id="products-view" className="space-y-6 animate-in fade-in duration-200">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2.5">
            <span>Products & Inventory</span>
            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700">
              {products.length} SKUs
            </span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Manage product pricing, SKU codes, GST rates, stock levels, and real-time inventory deductions
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          {/* Sub-tab Switcher */}
          <div className="bg-slate-100 p-1 rounded-xl flex items-center border border-slate-200/60">
            <button
              id="subtab-catalog"
              onClick={() => setActiveSubTab('catalog')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                activeSubTab === 'catalog'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Catalog
            </button>
            <button
              id="subtab-history"
              onClick={() => setActiveSubTab('history')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                activeSubTab === 'history'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <History className="w-3.5 h-3.5" />
              <span>Stock Logs</span>
            </button>
          </div>

          <button
            id="products-add-btn"
            onClick={() => {
              setEditingProductId(null);
              setIsProductModalOpen(true);
            }}
            className="flex items-center gap-2 py-2.5 px-4 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs sm:text-sm font-bold shadow-md hover:shadow-lg transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4 text-emerald-400" />
            <span>Add Product</span>
          </button>
        </div>
      </div>

      {/* KPI Stats Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4">
        {/* Total Products */}
        <div
          onClick={() => {
            setStockStatusFilter('all');
            setSelectedCategory('All');
            setCurrentPage(1);
          }}
          className={`bg-white p-4 rounded-2xl border transition-all cursor-pointer shadow-2xs hover:border-slate-300 ${
            stockStatusFilter === 'all' && selectedCategory === 'All' ? 'ring-2 ring-slate-900/10 border-slate-400' : 'border-slate-200/80'
          }`}
        >
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-[11px] font-bold uppercase tracking-wider">Total Products</span>
            <Package className="w-4 h-4 text-slate-400" />
          </div>
          <p className="text-xl font-black text-slate-900 mt-2">{products.length} SKUs</p>
          <p className="text-[11px] text-slate-500 mt-0.5">{totalStockUnits.toLocaleString()} total units</p>
        </div>

        {/* Low Stock Alerts */}
        <div
          onClick={() => {
            setStockStatusFilter(stockStatusFilter === 'low_stock' ? 'all' : 'low_stock');
            setCurrentPage(1);
          }}
          className={`bg-white p-4 rounded-2xl border transition-all cursor-pointer shadow-2xs hover:border-amber-300 ${
            stockStatusFilter === 'low_stock' ? 'ring-2 ring-amber-500/30 border-amber-400 bg-amber-50/20' : 'border-slate-200/80'
          }`}
        >
          <div className="flex items-center justify-between text-amber-600">
            <span className="text-[11px] font-bold uppercase tracking-wider">Low Stock</span>
            <AlertTriangle className="w-4 h-4 text-amber-500" />
          </div>
          <p className="text-xl font-black text-amber-700 mt-2">{lowStockCount}</p>
          <p className="text-[11px] text-amber-600/80 mt-0.5">Below alert limit</p>
        </div>

        {/* Out of Stock */}
        <div
          onClick={() => {
            setStockStatusFilter(stockStatusFilter === 'out_of_stock' ? 'all' : 'out_of_stock');
            setCurrentPage(1);
          }}
          className={`bg-white p-4 rounded-2xl border transition-all cursor-pointer shadow-2xs hover:border-rose-300 ${
            stockStatusFilter === 'out_of_stock' ? 'ring-2 ring-rose-500/30 border-rose-400 bg-rose-50/20' : 'border-slate-200/80'
          }`}
        >
          <div className="flex items-center justify-between text-rose-600">
            <span className="text-[11px] font-bold uppercase tracking-wider">Out of Stock</span>
            <XCircle className="w-4 h-4 text-rose-500" />
          </div>
          <p className="text-xl font-black text-rose-700 mt-2">{outOfStockCount}</p>
          <p className="text-[11px] text-rose-600/80 mt-0.5">Needs reorder</p>
        </div>

        {/* Inventory Cost Value */}
        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-[11px] font-bold uppercase tracking-wider">Asset Cost Value</span>
            <IndianRupee className="w-4 h-4 text-slate-400" />
          </div>
          <p className="text-xl font-black text-slate-900 mt-2">{formatCurrency(inventoryCostValue)}</p>
          <p className="text-[11px] text-slate-500 mt-0.5">Purchase expenditure</p>
        </div>

        {/* Retail Potential Value */}
        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs col-span-2 lg:col-span-1">
          <div className="flex items-center justify-between text-emerald-600">
            <span className="text-[11px] font-bold uppercase tracking-wider">Retail Valuation</span>
            <TrendingUp className="w-4 h-4 text-emerald-500" />
          </div>
          <p className="text-xl font-black text-emerald-700 mt-2">{formatCurrency(inventoryRetailValue)}</p>
          <p className="text-[11px] text-emerald-600/80 mt-0.5">
            +{inventoryCostValue > 0 ? Math.round(((inventoryRetailValue - inventoryCostValue) / inventoryCostValue) * 100) : 0}% potential profit
          </p>
        </div>
      </div>

      {activeSubTab === 'catalog' ? (
        <>
          {/* Filter, Search & Layout Toolbar */}
          <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs space-y-3.5">
            {/* Top Toolbar Row */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
              {/* Search Bar */}
              <div className="relative w-full md:w-80">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  id="products-search-input"
                  type="text"
                  placeholder="Search SKU, item name, HSN..."
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:bg-white focus:outline-none focus:border-slate-800"
                />
              </div>

              {/* Status Filter, Sort & View Mode */}
              <div className="flex flex-wrap items-center gap-2">
                {/* Stock Status Selector */}
                <select
                  id="stock-status-filter"
                  value={stockStatusFilter}
                  onChange={(e) => {
                    setStockStatusFilter(e.target.value as any);
                    setCurrentPage(1);
                  }}
                  className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 focus:outline-none"
                >
                  <option value="all">All Stock Statuses</option>
                  <option value="in_stock">In Stock Only</option>
                  <option value="low_stock">Low Stock Alerts ({lowStockCount})</option>
                  <option value="out_of_stock">Out of Stock ({outOfStockCount})</option>
                </select>

                {/* Sort Order */}
                <select
                  id="products-sort-by"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as any)}
                  className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 focus:outline-none"
                >
                  <option value="name_asc">Sort: Item Name (A-Z)</option>
                  <option value="stock_asc">Sort: Lowest Stock First</option>
                  <option value="stock_desc">Sort: Highest Stock First</option>
                  <option value="price_desc">Sort: Price (High to Low)</option>
                  <option value="price_asc">Sort: Price (Low to High)</option>
                  <option value="margin_desc">Sort: Highest Margin %</option>
                </select>

                {/* View Toggle */}
                <div className="flex items-center bg-slate-100 p-0.5 rounded-xl border border-slate-200/60">
                  <button
                    onClick={() => setViewMode('table')}
                    className={`p-1.5 rounded-lg transition-colors ${
                      viewMode === 'table' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-500 hover:text-slate-800'
                    }`}
                    title="Table View"
                  >
                    <List className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setViewMode('cards')}
                    className={`p-1.5 rounded-lg transition-colors ${
                      viewMode === 'cards' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-500 hover:text-slate-800'
                    }`}
                    title="Card Grid View"
                  >
                    <LayoutGrid className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* Category Pills Row */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs scrollbar-none">
              <span className="text-slate-400 font-semibold text-[11px] mr-1 flex items-center gap-1">
                <Tag className="w-3.5 h-3.5" /> Category:
              </span>
              {categories.map((cat) => {
                const count = categoriesWithCounts[cat] || 0;
                const isSelected = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    onClick={() => {
                      setSelectedCategory(cat);
                      setCurrentPage(1);
                    }}
                    className={`px-3 py-1 rounded-xl text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-1.5 cursor-pointer ${
                      isSelected
                        ? 'bg-slate-900 text-white shadow-xs'
                        : 'bg-slate-100/80 text-slate-600 hover:bg-slate-200/70'
                    }`}
                  >
                    <span>{cat}</span>
                    <span
                      className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
                        isSelected ? 'bg-slate-800 text-slate-200' : 'bg-slate-200/80 text-slate-600'
                      }`}
                    >
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Products Content: Table or Cards */}
          {filteredProducts.length === 0 ? (
            <div className="bg-white rounded-3xl border border-slate-200/80 p-12 text-center space-y-3 shadow-2xs">
              <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
                <Package className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-slate-800">No Products Matching Criteria</h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                Try clearing your search query or status filter, or create a new product item.
              </p>
              <button
                onClick={() => {
                  setSearchQuery('');
                  setSelectedCategory('All');
                  setStockStatusFilter('all');
                }}
                className="mt-2 text-xs font-bold text-slate-800 underline hover:text-slate-950"
              >
                Reset All Filters
              </button>
            </div>
          ) : viewMode === 'table' ? (
            /* Table View */
            <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50/80 text-slate-500 font-semibold border-b border-slate-100">
                    <tr>
                      <th className="px-6 py-4">Item Details & SKU</th>
                      <th className="px-4 py-4">Category</th>
                      <th className="px-4 py-4">Selling Price (GST)</th>
                      <th className="px-4 py-4">Cost / Margin</th>
                      <th className="px-4 py-4">Stock Level</th>
                      <th className="px-4 py-4">Status</th>
                      <th className="px-6 py-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {paginatedProducts.map((p) => {
                      const isOutOfStock = p.stockQuantity === 0;
                      const isLow = !isOutOfStock && p.stockQuantity <= p.minStockAlert;
                      const margin = p.sellingPrice > 0 ? Math.round(((p.sellingPrice - p.costPrice) / p.sellingPrice) * 100) : 0;

                      return (
                        <tr key={p.id} className="hover:bg-slate-50/70 transition-colors">
                          {/* Name & SKU */}
                          <td className="px-6 py-4">
                            <p className="font-bold text-slate-900">{p.name}</p>
                            <div className="flex items-center gap-2 mt-0.5 text-[11px] text-slate-400 font-mono">
                              <span>SKU: {p.sku}</span>
                              {p.hsnCode && <span>• HSN: {p.hsnCode}</span>}
                            </div>
                          </td>

                          {/* Category */}
                          <td className="px-4 py-4">
                            <span className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 font-semibold text-[11px]">
                              {p.category}
                            </span>
                          </td>

                          {/* Price & GST */}
                          <td className="px-4 py-4 font-mono">
                            <p className="font-bold text-slate-900 text-sm">
                              {formatCurrency(p.sellingPrice)}
                              <span className="text-[10px] text-slate-400 font-normal"> / {p.unit}</span>
                            </p>
                            <p className="text-[10px] text-slate-400 font-sans">
                              Tax: <span className="font-semibold text-slate-600">{p.taxPercentage}% GST</span>
                            </p>
                          </td>

                          {/* Cost & Margin */}
                          <td className="px-4 py-4 font-mono">
                            <p className="text-slate-600">{formatCurrency(p.costPrice)}</p>
                            <p className={`text-[10px] font-bold ${margin >= 40 ? 'text-emerald-600' : margin > 15 ? 'text-blue-600' : 'text-slate-500'}`}>
                              +{margin}% margin
                            </p>
                          </td>

                          {/* Stock Level & Quick Adjust */}
                          <td className="px-4 py-4">
                            <div className="space-y-1.5">
                              <div className="flex items-center gap-2">
                                <span className={`font-mono font-bold text-sm ${isOutOfStock ? 'text-rose-600' : isLow ? 'text-amber-600' : 'text-slate-900'}`}>
                                  {p.stockQuantity} <span className="text-[10px] font-normal text-slate-400">{p.unit}</span>
                                </span>
                                <button
                                  onClick={() => {
                                    setAdjustingProduct(p);
                                    setIsStockModalOpen(true);
                                  }}
                                  className="text-[10px] font-bold text-slate-700 hover:text-slate-950 bg-slate-100 hover:bg-slate-200 px-2 py-0.5 rounded-md transition-colors cursor-pointer"
                                  title="Quick Stock Adjust"
                                >
                                  Adjust
                                </button>
                              </div>

                              {/* Progress bar for low stock visual indicator */}
                              <div className="w-24 bg-slate-100 h-1.5 rounded-full overflow-hidden">
                                <div
                                  className={`h-full rounded-full ${
                                    isOutOfStock ? 'bg-rose-500 w-0' : isLow ? 'bg-amber-500 w-1/3' : 'bg-emerald-500 w-full'
                                  }`}
                                />
                              </div>
                            </div>
                          </td>

                          {/* Status Badge */}
                          <td className="px-4 py-4">
                            {isOutOfStock ? (
                              <Badge variant="danger" size="sm" dot>Out of Stock</Badge>
                            ) : isLow ? (
                              <Badge variant="warning" size="sm" dot>Low ({p.stockQuantity} left)</Badge>
                            ) : (
                              <Badge variant="success" size="sm" dot>In Stock</Badge>
                            )}
                          </td>

                          {/* Actions */}
                          <td className="px-6 py-4 text-right">
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                onClick={() => {
                                  setEditingProductId(p.id);
                                  setIsProductModalOpen(true);
                                }}
                                className="p-1.5 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                                title="Edit Product"
                              >
                                <Edit className="w-4 h-4" />
                              </button>

                              {userRole === 'admin' && (
                                <button
                                  onClick={() => setProductToDelete(p)}
                                  className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                                  title="Delete Product"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Pagination footer */}
              <div className="p-4 bg-slate-50 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-slate-500">
                <p>
                  Showing <span className="font-bold text-slate-800">{(currentPage - 1) * itemsPerPage + 1}</span> to{' '}
                  <span className="font-bold text-slate-800">
                    {Math.min(currentPage * itemsPerPage, filteredProducts.length)}
                  </span>{' '}
                  of <span className="font-bold text-slate-800">{filteredProducts.length}</span> products
                </p>

                <div className="flex items-center gap-1.5 self-center">
                  <button
                    disabled={currentPage === 1}
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    className="p-1.5 rounded-lg border border-slate-200 hover:bg-white disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>

                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((num) => (
                    <button
                      key={num}
                      onClick={() => setCurrentPage(num)}
                      className={`w-7 h-7 rounded-lg font-bold text-xs cursor-pointer ${
                        currentPage === num
                          ? 'bg-slate-900 text-white shadow-xs'
                          : 'border border-slate-200 hover:bg-white text-slate-700'
                      }`}
                    >
                      {num}
                    </button>
                  ))}

                  <button
                    disabled={currentPage === totalPages}
                    onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                    className="p-1.5 rounded-lg border border-slate-200 hover:bg-white disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ) : (
            /* Cards Grid View */
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {paginatedProducts.map((p) => {
                  const isOutOfStock = p.stockQuantity === 0;
                  const isLow = !isOutOfStock && p.stockQuantity <= p.minStockAlert;
                  const margin = p.sellingPrice > 0 ? Math.round(((p.sellingPrice - p.costPrice) / p.sellingPrice) * 100) : 0;

                  return (
                    <div
                      key={p.id}
                      className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-2xs hover:shadow-md transition-all flex flex-col justify-between"
                    >
                      <div className="space-y-3">
                        <div className="flex items-start justify-between gap-2">
                          <span className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 font-bold text-[11px]">
                            {p.category}
                          </span>
                          {isOutOfStock ? (
                            <Badge variant="danger" size="sm" dot>Out of Stock</Badge>
                          ) : isLow ? (
                            <Badge variant="warning" size="sm" dot>Low Stock</Badge>
                          ) : (
                            <Badge variant="success" size="sm" dot>In Stock</Badge>
                          )}
                        </div>

                        <div>
                          <h3 className="font-bold text-slate-900 text-sm leading-snug line-clamp-2">{p.name}</h3>
                          <p className="text-[11px] font-mono text-slate-400 mt-1">SKU: {p.sku}</p>
                          {p.description && (
                            <p className="text-[11px] text-slate-500 line-clamp-2 mt-1.5">{p.description}</p>
                          )}
                        </div>

                        {/* Pricing & Margins */}
                        <div className="p-3 bg-slate-50 rounded-xl space-y-1.5 border border-slate-100">
                          <div className="flex items-center justify-between">
                            <span className="text-[11px] text-slate-500">Selling Price:</span>
                            <span className="font-mono font-bold text-slate-900 text-sm">
                              {formatCurrency(p.sellingPrice)} <span className="text-[10px] font-normal text-slate-400">/{p.unit}</span>
                            </span>
                          </div>
                          <div className="flex items-center justify-between text-[11px]">
                            <span className="text-slate-500">Cost / Margin:</span>
                            <span className="font-mono text-slate-600">
                              {formatCurrency(p.costPrice)} <span className="text-emerald-600 font-bold">(+{margin}%)</span>
                            </span>
                          </div>
                          <div className="flex items-center justify-between text-[11px]">
                            <span className="text-slate-500">Tax (GST):</span>
                            <span className="font-semibold text-slate-700">{p.taxPercentage}%</span>
                          </div>
                        </div>

                        {/* Stock status indicator */}
                        <div className="flex items-center justify-between text-xs pt-1">
                          <div>
                            <span className="text-slate-500 text-[11px]">Current Units: </span>
                            <span className={`font-mono font-bold ${isOutOfStock ? 'text-rose-600' : isLow ? 'text-amber-600' : 'text-slate-900'}`}>
                              {p.stockQuantity} {p.unit}
                            </span>
                          </div>
                          <button
                            onClick={() => {
                              setAdjustingProduct(p);
                              setIsStockModalOpen(true);
                            }}
                            className="text-[10px] font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 px-2 py-1 rounded-md transition-colors"
                          >
                            Quick Adjust
                          </button>
                        </div>
                      </div>

                      {/* Card Footer Actions */}
                      <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between">
                        <span className="text-[10px] text-slate-400">Min alert: {p.minStockAlert}</span>
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => {
                              setEditingProductId(p.id);
                              setIsProductModalOpen(true);
                            }}
                            className="p-1.5 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                          >
                            <Edit className="w-3.5 h-3.5" />
                          </button>
                          {userRole === 'admin' && (
                            <button
                              onClick={() => setProductToDelete(p)}
                              className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Grid Pagination */}
              <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs flex items-center justify-between text-xs text-slate-500">
                <p>Page {currentPage} of {totalPages}</p>
                <div className="flex items-center gap-2">
                  <button
                    disabled={currentPage === 1}
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    className="px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 disabled:opacity-40"
                  >
                    Previous
                  </button>
                  <button
                    disabled={currentPage === totalPages}
                    onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                    className="px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 disabled:opacity-40"
                  >
                    Next
                  </button>
                </div>
              </div>
            </div>
          )}
        </>
      ) : (
        /* Stock Movement Logs & Audit Trail */
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden">
          <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50/50">
            <div>
              <h2 className="text-base font-bold text-slate-900">Inventory Movement & Audit History</h2>
              <p className="text-xs text-slate-500">Chronological ledger of invoice deductions, restocks, and warehouse adjustments</p>
            </div>
            <span className="text-xs font-semibold px-2.5 py-1 bg-slate-100 rounded-lg text-slate-700">
              {stockMovements.length} logged events
            </span>
          </div>

          {stockMovements.length === 0 ? (
            <div className="p-12 text-center text-slate-400 space-y-2">
              <History className="w-8 h-8 mx-auto" />
              <p className="text-xs">No stock movements recorded yet.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-100">
                  <tr>
                    <th className="px-6 py-3.5">Date & Time</th>
                    <th className="px-4 py-3.5">Item & SKU</th>
                    <th className="px-4 py-3.5">Movement Type</th>
                    <th className="px-4 py-3.5">Quantity Change</th>
                    <th className="px-4 py-3.5">Stock Shift</th>
                    <th className="px-6 py-3.5">Reason / Reference</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {stockMovements.map((mov) => {
                    const isPositive = mov.quantityChange > 0;
                    return (
                      <tr key={mov.id} className="hover:bg-slate-50/70 transition-colors">
                        <td className="px-6 py-3.5 font-mono text-slate-500">
                          {new Date(mov.createdAt).toLocaleDateString()} {new Date(mov.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </td>
                        <td className="px-4 py-3.5">
                          <p className="font-bold text-slate-900">{mov.productName}</p>
                          <p className="text-[11px] font-mono text-slate-400">SKU: {mov.sku}</p>
                        </td>
                        <td className="px-4 py-3.5">
                          {mov.type === 'sale_invoice' ? (
                            <span className="px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 font-semibold text-[11px] flex items-center gap-1 w-fit">
                              <ArrowDownRight className="w-3 h-3" /> Sale Invoice
                            </span>
                          ) : isPositive ? (
                            <span className="px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 font-semibold text-[11px] flex items-center gap-1 w-fit">
                              <ArrowUpRight className="w-3 h-3" /> Stock Intake
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 rounded-md bg-amber-50 text-amber-700 font-semibold text-[11px] flex items-center gap-1 w-fit">
                              <ArrowDownRight className="w-3 h-3" /> Stock Deduct
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3.5 font-mono font-bold text-sm">
                          <span className={isPositive ? 'text-emerald-600' : 'text-rose-600'}>
                            {isPositive ? `+${mov.quantityChange}` : mov.quantityChange}
                          </span>
                        </td>
                        <td className="px-4 py-3.5 font-mono text-slate-500">
                          {mov.previousStock} &rarr; <span className="font-bold text-slate-900">{mov.newStock}</span>
                        </td>
                        <td className="px-6 py-3.5">
                          <p className="text-slate-800 font-medium">{mov.reason}</p>
                          {mov.referenceId && (
                            <p className="text-[11px] font-mono text-slate-400">Ref: {mov.referenceId}</p>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Product Creation / Edit Modal */}
      <ProductModal
        isOpen={isProductModalOpen}
        onClose={() => setIsProductModalOpen(false)}
        editingProductId={editingProductId}
      />

      {/* Stock Adjust Modal */}
      <StockAdjustModal
        product={adjustingProduct}
        isOpen={isStockModalOpen}
        onClose={() => setIsStockModalOpen(false)}
      />

      {/* Delete Confirmation Modal */}
      {productToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-100 animate-in fade-in zoom-in-95 duration-150 space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center">
              <Trash2 className="w-6 h-6" />
            </div>

            <div>
              <h3 className="text-base font-bold text-slate-900">Delete Product from Inventory?</h3>
              <p className="text-xs text-slate-500 mt-1">
                Are you sure you want to remove <span className="font-bold text-slate-800">{productToDelete.name}</span> (SKU: {productToDelete.sku})? This action cannot be undone.
              </p>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                onClick={() => setProductToDelete(null)}
                className="py-2 px-4 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  deleteProduct(productToDelete.id);
                  setProductToDelete(null);
                }}
                className="py-2 px-5 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-xl shadow-sm cursor-pointer"
              >
                Confirm Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
