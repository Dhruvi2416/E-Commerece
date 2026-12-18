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

  // Assign a unique per-category index to each item so fallback images cycle through 1..4 instead of repeating #1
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
        imageUrl: resolvedImage,
        price: item.price,
        qty: item.qty,
        title: item.title,
        description: item.description || "",
        email,
      })
    );
    navigate("/viewProduct");
  };

  return (
    <div className="px-4 md:px-16" id="categorySelected">
      <p className="flex justify-center text-xl font-semibold text-pink-700 mt-16">
        {categoryChoosen ? `${categoryChoosen} Products` : "Available Products"}
      </p>

      {/* Search, Sort & Category Reset Controls */}
      <div className="mt-6 flex flex-col sm:flex-row gap-3 justify-between items-center">
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search products by name or category..."
          className="w-full sm:w-80 px-4 py-2 border border-gray-300 rounded-lg bg-white text-textColor outline-none focus:border-pink-600"
        />

        <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
          {categoryChoosen && (
            <button
              type="button"
              onClick={() => dispatch(favouriteCategory(""))}
              className="px-3 py-2 text-sm font-semibold rounded-lg bg-pink-100 text-pink-700 hover:bg-pink-200"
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
            className="px-3 py-2 border border-gray-300 rounded-lg bg-white text-textColor text-sm outline-none"
          >
            <option value="default">Sort: Latest</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
          </select>
        </div>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-16">
          <Loader />
        </div>
      ) : filteredData.length > 0 ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 items-center justify-center gap-2 mt-8 bg-gradient-to-r from-orange-200 via-pink-300 to-orange-300 pb-4 rounded-lg">
          {itemsWithResolvedImages.map(({ item, fallbackIndex, resolvedImage }) => (
            <div
              className="flex flex-col items-center mt-11 mx-11 shadow-lg shadow-gray-500 rounded-lg bg-white w-52"
              key={item.id}
            >
              <img
                className="h-64 w-full md:h-52 rounded-t-lg border-b border-black object-cover"
                src={resolvedImage}
                onError={handleProductImageError(item.category, fallbackIndex)}
                loading="lazy"
                alt={item.title || "Product"}
              />
              <div className="flex justify-center flex-col">
                <div className="w-52 lg:w-60 2xl:w-78 pl-6 lg:px-8 xl:ml-4 xl:pl-6 text-headingColor tracking-tight text-lg sm:text-xl font-semibold mt-2 flex max-w-full justify-center">
                  <p className="truncate mt-2">{item.title}</p>
                </div>

                <h5 className="mb-2 text-xl font-bold tracking-tight text-textColor flex justify-center">
                  Price: ₹{" " + item.price}
                </h5>
                <button
                  onClick={() => handleViewProduct(item, resolvedImage)}
                  className="flex justify-center items-center bg-pink-700 hover:bg-blue-800 rounded-lg px-1 py-2 mb-2 w-36 mx-10 lg:mx-14 text-lg tracking-tight text-white font-semibold"
                >
                  View Product
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="flex flex-col justify-center mt-2 font-semibold text-2xl max-w-full">
          <div ref={containerRef} id="lottie-container" className="h-96" />
          <p className="flex justify-center text-2xl font-semibold text-pink-700 mt-4">
            No Matching Products Found
          </p>
        </div>
      )}
    </div>
  );
};

export default Products;
