import { useEffect, useState, useRef, useMemo } from "react";
import { DocumentData } from "firebase/firestore";
import { getAllItems } from "../../data/FirebaseFunctions";
import outOfStock from "../animation/out of stock.json";
import Lottie from "lottie-web";
import type { RootState } from "../../redux-toolkit/store";
import {
  favouriteCategory,
  seeProduct,
} from "../../redux-toolkit/product/productSlice";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { FiSearch, FiX } from "react-icons/fi";
import {
  handleProductImageError,
  resolveProductImage,
} from "../../utils/imageUtils";
import Loader from "../Loader";

const Products = () => {
  const [product, setProduct] = useState<DocumentData[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [sortBy, setSortBy] = useState<"default" | "price-asc" | "price-desc">(
    "default"
  );

  const email = useSelector((state: RootState) => state.product.userEmail);
  const categoryChoosen = useSelector(
    (state: RootState) => state.product.categoryChoosen
  );

  const containerRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const dispatch = useDispatch();

  useEffect(() => {
    let isMounted = true;
    const fetchData = async () => {
      try {
        const data = await getAllItems();
        if (isMounted) {
          setProduct(data);
        }
      } catch (error) {
        // Keep empty list if Firestore fails
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };
    fetchData();
    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    dispatch(favouriteCategory(""));
  }, [dispatch]);

  const filteredData = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const filtered = product.filter((item) => {
      const matchesCategory = categoryChoosen
        ? item.category === categoryChoosen
        : true;
      const matchesSearch = query
        ? (item.title || "").toLowerCase().includes(query) ||
          (item.category || "").toLowerCase().includes(query)
        : true;
      return matchesCategory && matchesSearch;
    });

    if (sortBy === "price-asc") {
      return [...filtered].sort((a, b) => Number(a.price) - Number(b.price));
    }
    if (sortBy === "price-desc") {
      return [...filtered].sort((a, b) => Number(b.price) - Number(a.price));
    }
    return filtered;
  }, [product, categoryChoosen, searchQuery, sortBy]);

  useEffect(() => {
    if (!isLoading && filteredData.length === 0 && containerRef.current) {
      const animation = Lottie.loadAnimation({
        container: containerRef.current,
        renderer: "svg",
        loop: false,
        autoplay: true,
        animationData: outOfStock,
      });

      return () => {
        animation.destroy();
      };
    }
  }, [isLoading, filteredData.length, categoryChoosen]);

  // Assign a unique per-category index so fallback images cycle through 1..4 instead of repeating #1
  const itemsWithResolvedImages = useMemo(() => {
    const categoryCounters: Record<string, number> = {};
    return filteredData.map((item) => {
      const cat = item.category || "default";
      const idx = categoryCounters[cat] ?? 0;
      categoryCounters[cat] = idx + 1;
      return {
        item,
        fallbackIndex: idx,
        resolvedImage: resolveProductImage(item.imageUrl, item.category, idx),
      };
    });
  }, [filteredData]);

  const handleViewProduct = (item: DocumentData, resolvedImage: string) => {
    dispatch(
      seeProduct({
        category: item.category,
        id: item.id,
        docId: item.docId,
        imageUrl: resolvedImage,
        price: item.price,
        qty: item.qty,
        stock: Number(item.qty ?? 0),
        title: item.title,
        description: item.description || "",
        email,
      })
    );
    navigate("/viewProduct");
  };

  return (
    <section
      className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 mt-8 scroll-mt-32"
      id="categorySelected"
    >
      {/* Section Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            {categoryChoosen ? categoryChoosen : "Products For You"}
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            {isLoading
              ? "Loading catalog..."
              : `Showing ${itemsWithResolvedImages.length} ${
                  itemsWithResolvedImages.length === 1 ? "item" : "items"
                }`}
          </p>
        </div>

        {/* Search, Filter Reset & Sort */}
        <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
          <div className="relative flex-1 sm:w-72">
            <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-lg" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search products..."
              className="w-full pl-10 pr-9 py-2.5 border border-slate-200 rounded-xl bg-white text-sm text-slate-800 outline-none focus:border-pink-500 focus:ring-2 focus:ring-pink-100 transition"
            />
            {searchQuery && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => setSearchQuery("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                <FiX />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            {categoryChoosen && (
              <button
                type="button"
                onClick={() => dispatch(favouriteCategory(""))}
                className="px-3.5 py-2.5 text-sm font-semibold rounded-xl bg-pink-50 text-pink-700 hover:bg-pink-100 transition whitespace-nowrap"
              >
                Show All
              </button>
            )}
            <select
              value={sortBy}
              onChange={(e) =>
                setSortBy(
                  e.target.value as "default" | "price-asc" | "price-desc"
                )
              }
              className="px-3.5 py-2.5 border border-slate-200 rounded-xl bg-white text-slate-700 text-sm font-medium outline-none focus:border-pink-500 focus:ring-2 focus:ring-pink-100"
            >
              <option value="default">Sort: Latest</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
          </div>
        </div>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-20">
          <Loader />
        </div>
      ) : itemsWithResolvedImages.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6 mt-6">
          {itemsWithResolvedImages.map(
            ({ item, fallbackIndex, resolvedImage }) => {
              const availableStock = Number(item.qty ?? 0);
              const isOutOfStock = availableStock <= 0;

              return (
                <div
                  key={item.id}
                  onClick={() => handleViewProduct(item, resolvedImage)}
                  className="group cursor-pointer bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-200 overflow-hidden flex flex-col"
                >
                  <div className="relative h-56 w-full bg-slate-100 overflow-hidden">
                    <img
                      className={`h-full w-full object-cover group-hover:scale-105 transition-transform duration-300 ${
                        isOutOfStock ? "opacity-55 grayscale" : ""
                      }`}
                      src={resolvedImage}
                      onError={handleProductImageError(
                        item.category,
                        fallbackIndex
                      )}
                      loading="lazy"
                      alt={item.title || "Product"}
                    />
                    {item.category && (
                      <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-white/90 backdrop-blur-sm text-[11px] font-semibold text-slate-700 shadow-sm">
                        {item.category}
                      </span>
                    )}
                    {isOutOfStock ? (
                      <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-red-600 text-white text-[11px] font-bold shadow-sm">
                        Out of Stock
                      </span>
                    ) : (
                      availableStock <= 5 && (
                        <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-amber-500 text-white text-[11px] font-bold shadow-sm">
                          Only {availableStock} left
                        </span>
                      )
                    )}
                  </div>

                  <div className="p-4 flex flex-col flex-1 justify-between">
                    <div>
                      <h3 className="text-slate-800 font-semibold text-base line-clamp-1">
                        {item.title}
                      </h3>
                      <div className="mt-1.5 flex items-baseline justify-between">
                        <span className="text-xl font-extrabold text-slate-900">
                          ₹{item.price}
                        </span>
                        <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                          Free Delivery
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      disabled={isOutOfStock}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleViewProduct(item, resolvedImage);
                      }}
                      className={`mt-4 w-full py-2.5 rounded-xl text-sm font-semibold shadow-sm transition ${
                        isOutOfStock
                          ? "bg-slate-200 text-slate-500 cursor-not-allowed"
                          : "bg-pink-600 hover:bg-pink-700 text-white"
                      }`}
                    >
                      {isOutOfStock ? "Out of Stock" : "View Product"}
                    </button>
                  </div>
                </div>
              );
            }
          )}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-12 bg-white rounded-3xl border border-slate-100 mt-6">
          <div ref={containerRef} id="lottie-container" className="h-72" />
          <p className="text-xl font-bold text-slate-800 mt-2">
            No Matching Products Found
          </p>
          <p className="text-sm text-slate-500 mt-1">
            Try clearing your search or selecting another category.
          </p>
        </div>
      )}
    </section>
  );
};

export default Products;
