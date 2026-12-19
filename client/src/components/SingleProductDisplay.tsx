import { useSelector, useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { RootState } from "../redux-toolkit/store";
import { VscSmiley } from "react-icons/vsc";
import { addedToCart } from "../redux-toolkit/product/productSlice";
import { AiOutlineShoppingCart } from "react-icons/ai";
import { TbTruckDelivery, TbBrandCashapp, TbArrowLeft } from "react-icons/tb";
import {
  handleProductImageError,
  resolveProductImage,
} from "../utils/imageUtils";

const SingleProductDisplay = () => {
  const viewProduct = useSelector(
    (state: RootState) => state.product.viewProduct
  );
  const email = useSelector((state: RootState) => state.product.userEmail);
  const cartedList = useSelector((state: RootState) => state.product.cartList);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const resolvedImage = resolveProductImage(
    viewProduct.imageUrl,
    viewProduct.category,
    viewProduct.id
  );

  const availableStock = viewProduct.stock ?? viewProduct.qty ?? 0;
  const isOutOfStock = availableStock <= 0;

  const addToCartFunc = () => {
    if (isOutOfStock) return;
    dispatch(
      addedToCart({
        category: viewProduct.category,
        id: viewProduct.id,
        docId: viewProduct.docId,
        imageUrl: resolvedImage,
        price: viewProduct.price,
        qty: 1,
        stock: availableStock,
        title: viewProduct.title,
        description: viewProduct.description || "",
        email,
      })
    );
  };

  const exist = cartedList.some((item) => viewProduct.id === item.id);

  const productDescription =
    viewProduct.description?.trim() ||
    `Explore ${viewProduct.title} in our ${viewProduct.category} collection — quality-checked, affordably priced, and eligible for Free Delivery & Cash on Delivery.`;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
      <button
        type="button"
        onClick={() => navigate("/home")}
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-pink-600 mb-4 transition"
      >
        <TbArrowLeft className="text-lg" /> Back to Products
      </button>

      <div className="bg-white rounded-3xl shadow-md border border-slate-100 overflow-hidden grid grid-cols-1 lg:grid-cols-2">
        {/* Product Image */}
        <div className="bg-gradient-to-br from-rose-50 via-pink-50 to-orange-50 p-6 sm:p-10 flex items-center justify-center">
          <img
            className="w-full max-w-md max-h-[420px] object-contain rounded-2xl shadow-sm bg-white p-2"
            src={resolvedImage}
            onError={handleProductImageError(
              viewProduct.category,
              viewProduct.id
            )}
            alt={viewProduct.title}
          />
        </div>

        {/* Product Details */}
        <div className="p-6 sm:p-10 flex flex-col justify-between">
          <div>
            <span className="inline-block px-3 py-1 rounded-full bg-pink-50 text-pink-700 text-xs font-bold uppercase tracking-wide">
              {viewProduct.category}
            </span>

            <h1 className="mt-3 text-2xl sm:text-3xl font-extrabold text-slate-900 leading-tight">
              {viewProduct.title}
            </h1>

            <div className="mt-4 flex flex-wrap items-baseline gap-3">
              <span className="text-3xl sm:text-4xl font-extrabold text-slate-900">
                ₹{viewProduct.price}
              </span>
              {isOutOfStock ? (
                <span className="text-xs font-bold text-red-700 bg-red-50 px-2.5 py-1 rounded-full">
                  Out of Stock
                </span>
              ) : (
                <>
                  <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full">
                    Free Delivery
                  </span>
                  {availableStock <= 5 && (
                    <span className="text-xs font-bold text-amber-700 bg-amber-50 px-2.5 py-1 rounded-full">
                      Only {availableStock} left in stock
                    </span>
                  )}
                </>
              )}
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Inclusive of all taxes
            </p>

            <div className="mt-6 pt-6 border-t border-slate-100">
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                Product Details
              </h2>
              <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
                {productDescription}
              </p>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-3">
              <div className="flex items-center gap-2 p-3 rounded-xl bg-slate-50 text-xs font-semibold text-slate-700">
                <TbTruckDelivery className="text-lg text-pink-600 shrink-0" />
                Free Doorstep Delivery
              </div>
              <div className="flex items-center gap-2 p-3 rounded-xl bg-slate-50 text-xs font-semibold text-slate-700">
                <TbBrandCashapp className="text-lg text-pink-600 shrink-0" />
                Cash on Delivery Available
              </div>
            </div>
          </div>

          {/* CTA Buttons */}
          <div className="mt-8 flex flex-wrap gap-3">
            {isOutOfStock ? (
              <button
                type="button"
                disabled
                className="w-full inline-flex items-center justify-center gap-2 bg-slate-200 text-slate-500 rounded-xl px-6 py-3.5 text-base font-semibold cursor-not-allowed"
              >
                Currently Out of Stock
              </button>
            ) : exist ? (
              <>
                <button
                  type="button"
                  className="flex-1 inline-flex items-center justify-center gap-2 bg-emerald-600 text-white rounded-xl px-5 py-3 text-base font-semibold shadow-sm cursor-default"
                >
                  Added Successfully
                  <VscSmiley className="text-xl" />
                </button>
                <button
                  type="button"
                  onClick={() => navigate("/cart")}
                  className="px-5 py-3 rounded-xl bg-pink-600 hover:bg-pink-700 text-white text-base font-semibold shadow-sm transition"
                >
                  Go to Cart
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={addToCartFunc}
                className="w-full inline-flex items-center justify-center gap-2 bg-pink-600 hover:bg-pink-700 text-white rounded-xl px-6 py-3.5 text-base font-semibold shadow-md shadow-pink-200 transition"
              >
                <AiOutlineShoppingCart className="text-xl" />
                Add to Cart
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SingleProductDisplay;
