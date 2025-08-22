import { Category, Supplier } from "../types/Product";
import "./ProductFilters.css";

interface ProductFiltersProps {
  selectedCategory: string;
  selectedSupplier: string;
  searchQuery: string;
  sortBy: string;
  minPrice: number | null;
  maxPrice: number | null;
  categories: Category[];
  suppliers: Supplier[];
  onCategoryChange: (category: string) => void;
  onSupplierChange: (supplierId: string) => void;
  onSearchChange: (search: string) => void;
  onSortChange: (sort: string) => void;
  onPriceRangeChange: (range: {
    min: number | null;
    max: number | null;
  }) => void;
  onClear: () => void;
}

const ProductFilters = ({
  selectedCategory,
  searchQuery,
  sortBy,
  minPrice,
  maxPrice,
  categories,
  onCategoryChange,
  onSearchChange,
  onSortChange,
  onPriceRangeChange,
  onClear,
}: ProductFiltersProps) => {
  return (
    <div className="product-filters">
      <div className="filters-card">
        {/* Search Bar */}
        <div className="search-section">
          <div className="search-box">
            <span className="material-icons">search</span>
            <input
              type="text"
              placeholder="Buscar productos, SKU..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              className="search-input p1"
              aria-label="Buscar productos por nombre o SKU"
            />
            {searchQuery && (
              <button
                className="clear-search"
                onClick={() => onSearchChange("")}
                type="button"
              >
                <span className="material-icons">close</span>
              </button>
            )}
          </div>
        </div>

        {/* Category Filters */}
        <div className="filter-section">
          <h3 className="filter-title p1-medium">Categorías</h3>
          <div className="category-filters">
            <button
              className={`category-btn ${
                selectedCategory === "" ? "active" : ""
              }`}
              onClick={() => onCategoryChange("")}
              type="button"
            >
              <span className="material-icons" aria-hidden="true">
                apps
              </span>
              <span className="category-name l1">Todas</span>
            </button>

            {categories.map((category) => (
              <button
                key={category.id}
                className={`category-btn ${
                  selectedCategory === category.id ? "active" : ""
                }`}
                onClick={() => onCategoryChange(category.id)}
                type="button"
              >
                <span className="material-icons">{category.icon}</span>
                <span className="category-name l1">{category.name}</span>
                <span className="category-count l1">({category.count})</span>
              </button>
            ))}
          </div>
        </div>

        {/* Sort Options */}
        <div className="filter-section">
          <h3 className="filter-title p1-medium">Ordenar por</h3>
          <select
            value={sortBy}
            onChange={(e) => onSortChange(e.target.value)}
            className="sort-select p1"
            aria-label="Ordenar por"
          >
            <option value="name">Nombre A-Z</option>
            <option value="price">Precio</option>
            <option value="stock">Stock disponible</option>
          </select>
        </div>

        <div className="filter-section">
          <h3 className="filter-title p1-medium">Rango de precios</h3>
          <div className="price-range">
            <div className="price-input">
              <label className="l1" htmlFor="min-price">
                Mín
              </label>
              <input
                id="min-price"
                type="number"
                className="p1"
                inputMode="numeric"
                min={0}
                value={minPrice ?? ""}
                onChange={(e) =>
                  onPriceRangeChange({
                    min: e.target.value ? Number(e.target.value) : null,
                    max: maxPrice,
                  })
                }
                placeholder="0"
              />
            </div>
            <div className="price-input">
              <label className="l1" htmlFor="max-price">
                Máx
              </label>
              <input
                id="max-price"
                type="number"
                className="p1"
                inputMode="numeric"
                min={0}
                value={maxPrice ?? ""}
                onChange={(e) =>
                  onPriceRangeChange({
                    min: minPrice,
                    max: e.target.value ? Number(e.target.value) : null,
                  })
                }
                placeholder="—"
              />
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="filter-actions">
          <button
            className="btn btn-secondary l1"
            type="button"
            onClick={onClear}
          >
            Limpiar filtros
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductFilters;
