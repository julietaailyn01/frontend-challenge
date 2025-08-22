import { useMemo, useState, useEffect } from "react";
import ProductCard from "../components/ProductCard";
import ProductFilters from "../components/ProductFilters";
import { products as allProducts } from "../data/products";
import { Product } from "../types/Product";
import "./ProductList.css";

const ProductList = () => {
  const [filteredProducts, setFilteredProducts] =
    useState<Product[]>(allProducts);
  const [selectedCategory, setSelectedCategory] = useState(""); // '' = todas
  const [selectedSupplier, setSelectedSupplier] = useState(""); // '' = todos
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<"name" | "price" | "stock">("name");
  const [minPrice, setMinPrice] = useState<number | null>(null);
  const [maxPrice, setMaxPrice] = useState<number | null>(null);

  const normalize = (s: string) =>
    (s || "")
      .toLocaleLowerCase("es-CL")
      .normalize("NFD")
      .replace(/\p{Diacritic}/gu, "");

  // Derivar categorías (con conteo) solo de productos activos
  const derivedCategories = useMemo(() => {
    const byCat = new Map<string, number>();
    allProducts.forEach((p) => {
      if (p.status !== "active") return;
      byCat.set(p.category, (byCat.get(p.category) ?? 0) + 1);
    });
    return Array.from(byCat.entries()).map(([id, count]) => ({
      id,
      name: id,
      icon: "category",
      count,
    }));
  }, []);

  // Derivar proveedores (con conteo) solo de productos activos
  const derivedSuppliers = useMemo(() => {
    const bySup = new Map<string, number>();
    allProducts.forEach((p) => {
      if (p.status !== "active") return;
      bySup.set(p.supplier, (bySup.get(p.supplier) ?? 0) + 1);
    });
    return Array.from(bySup.entries()).map(([id, products]) => ({
      id,
      name: id,
      products,
    }));
  }, []);

  // Filtrado + orden
  const filterProducts = (
    category: string,
    supplier: string,
    search: string,
    sort: "name" | "price" | "stock",
    minP: number | null,
    maxP: number | null
  ) => {
    const q = normalize(search);
    let filtered = allProducts.filter((p) => p.status === "active"); // ✅ bug 3

    if (category) filtered = filtered.filter((p) => p.category === category);
    if (supplier) filtered = filtered.filter((p) => p.supplier === supplier);

    if (search) {
      filtered = filtered.filter((p) => {
        const haystack = normalize(p.name + " " + p.sku);
        return haystack.includes(q);
      });
    }

    if (minP != null) filtered = filtered.filter((p) => p.basePrice >= minP);
    if (maxP != null) filtered = filtered.filter((p) => p.basePrice <= maxP);

    switch (sort) {
      case "name":
        filtered.sort((a, b) => a.name.localeCompare(b.name, "es-CL"));
        break;
      case "price":
        filtered.sort((a, b) => a.basePrice - b.basePrice); // ✅ bug 2
        break;
      case "stock":
        filtered.sort((a, b) => b.stock - a.stock);
        break;
    }

    setFilteredProducts(filtered);
  };

  const handleCategoryChange = (category: string) => {
    setSelectedCategory(category);
    filterProducts(
      category,
      selectedSupplier,
      searchQuery,
      sortBy,
      minPrice,
      maxPrice
    );
  };

  const handleSupplierChange = (supplierId: string) => {
    setSelectedSupplier(supplierId);
    filterProducts(
      selectedCategory,
      supplierId,
      searchQuery,
      sortBy,
      minPrice,
      maxPrice
    );
  };

  const handleSearchChange = (search: string) => {
    setSearchQuery(search);
    filterProducts(
      selectedCategory,
      selectedSupplier,
      search,
      sortBy,
      minPrice,
      maxPrice
    );
  };

  const handleSortChange = (sort: string) => {
    const s = sort as "name" | "price" | "stock";
    setSortBy(s);
    filterProducts(
      selectedCategory,
      selectedSupplier,
      searchQuery,
      s,
      minPrice,
      maxPrice
    );
  };

  const handlePriceRangeChange = ({
    min,
    max,
  }: {
    min: number | null;
    max: number | null;
  }) => {
    setMinPrice(min);
    setMaxPrice(max);
    filterProducts(
      selectedCategory,
      selectedSupplier,
      searchQuery,
      sortBy,
      min,
      max
    );
  };

  const handleClear = () => {
    setSelectedCategory("");
    setSelectedSupplier("");
    setSearchQuery("");
    setSortBy("name");
    setMinPrice(null);
    setMaxPrice(null);
    filterProducts("", "", "", "name", null, null);
  };

  // Inicial
  useEffect(() => {
    filterProducts(
      selectedCategory,
      selectedSupplier,
      searchQuery,
      sortBy,
      minPrice,
      maxPrice
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="product-list-page">
      <div className="container">
        {/* Page Header */}
        <div className="page-header">
          <div className="page-info">
            <h1 className="page-title h2">Catálogo de Productos</h1>
            <p className="page-subtitle p1">
              Descubre nuestra selección de productos promocionales premium
            </p>
          </div>

          <div className="page-stats">
            <div className="stat-item">
              <span className="stat-value p1-medium">
                {filteredProducts.length}
              </span>
              <span className="stat-label l1">productos</span>
            </div>
            <div className="stat-item">
              <span className="stat-value p1-medium">
                {derivedCategories.length}
              </span>
              <span className="stat-label l1">categorías</span>
            </div>
          </div>
        </div>

        {/* Filters */}
        <ProductFilters
          selectedCategory={selectedCategory}
          selectedSupplier={selectedSupplier}
          searchQuery={searchQuery}
          sortBy={sortBy}
          minPrice={minPrice}
          maxPrice={maxPrice}
          categories={derivedCategories}
          suppliers={derivedSuppliers}
          onCategoryChange={handleCategoryChange}
          onSupplierChange={handleSupplierChange}
          onSearchChange={handleSearchChange}
          onSortChange={handleSortChange}
          onPriceRangeChange={handlePriceRangeChange}
          onClear={handleClear}
        />

        {/* Products Grid */}
        <div className="products-section">
          {filteredProducts.length === 0 ? (
            <div className="empty-state">
              <span className="material-icons">search_off</span>
              <h3 className="h2">No hay productos</h3>
              <p className="p1">
                No se encontraron productos que coincidan con tu búsqueda.
              </p>
              <button className="btn btn-primary cta1" onClick={handleClear}>
                Ver todos los productos
              </button>
            </div>
          ) : (
            <div className="products-grid">
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProductList;
