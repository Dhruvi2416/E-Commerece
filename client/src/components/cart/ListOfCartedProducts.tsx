import React from "react";
import { useSelector, useDispatch } from "react-redux";
import { RootState } from "../../redux-toolkit/store";
import {
  addedToCart,
  removedFromCart,
} from "../../redux-toolkit/product/productSlice";
import {
  handleProductImageError,
  resolveProductImage,
} from "../../utils/imageUtils";

interface Data {
  category: string;
  id: string;
  docId?: string;
  imageUrl: string;
  price: number;
  qty: number;
  stock?: number;
  title: string;
}

type ListOfProductsProps = {
  displayProducts: Data[];
};

const ListOfProducts = ({ displayProducts }: ListOfProductsProps) => {
  const email = useSelector((state: RootState) => state.product.userEmail);
  const dispatch = useDispatch();

  return (
    <>
      {displayProducts.map((cartList: Data) => (
        <div
          key={cartList.id}
          className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4 sm:p-5 flex flex-col sm:flex-row gap-5 items-center sm:items-stretch"
        >
          <img
            src={resolveProductImage(
              cartList.imageUrl,
              cartList.category,
              cartList.id
            )}
            onError={handleProductImageError(cartList.category, cartList.id)}
            loading="lazy"
            alt={cartList.title}
            className="h-36 w-36 object-cover rounded-xl bg-slate-50 shrink-0"
          />

          <div className="flex-1 flex flex-col justify-between w-full text-center sm:text-left">
            <div>
              <span className="inline-block px-2.5 py-0.5 rounded-full bg-pink-50 text-pink-700 text-xs font-semibold">
                {cartList.category}
              </span>
              <h3 className="font-bold text-lg text-slate-900 mt-1.5">
                {cartList.title}
              </h3>
              <p className="text-sm text-slate-500 mt-1">
                Unit Price:{" "}
                <span className="font-semibold text-slate-800">
                  ₹{cartList.price}
                </span>
              </p>
            </div>

            <div className="mt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-slate-100">
              <div className="inline-flex flex-col items-center sm:items-start gap-1">
                <div className="inline-flex items-center justify-center sm:justify-start">
                  <button
                    type="button"
                    aria-label="Decrease quantity"
                    className="w-9 h-9 rounded-l-xl bg-slate-100 hover:bg-pink-100 text-slate-800 font-bold text-lg transition"
                    onClick={() => {
                      dispatch(
                        removedFromCart({
                          category: cartList.category,
                          id: cartList.id,
                          docId: cartList.docId,
                          imageUrl: cartList.imageUrl,
                          price: cartList.price,
                          qty: 1,
                          stock: cartList.stock,
                          title: cartList.title,
                          email,
                        })
                      );
                    }}
                  >
                    -
                  </button>
                  <span className="w-11 h-9 flex items-center justify-center bg-white border-y border-slate-200 font-bold text-slate-900 text-sm">
                    {cartList.qty}
                  </span>
                  <button
                    type="button"
                    aria-label="Increase quantity"
                    disabled={
                      cartList.stock !== undefined &&
                      cartList.qty >= cartList.stock
                    }
                    className="w-9 h-9 rounded-r-xl bg-slate-100 hover:bg-pink-100 disabled:opacity-40 disabled:cursor-not-allowed text-slate-800 font-bold text-lg transition"
                    onClick={() =>
                      dispatch(
                        addedToCart({
                          category: cartList.category,
                          id: cartList.id,
                          docId: cartList.docId,
                          imageUrl: cartList.imageUrl,
                          price: cartList.price,
                          qty: 1,
                          stock: cartList.stock,
                          title: cartList.title,
                          email,
                        })
                      )
                    }
                  >
                    +
                  </button>
                </div>
                {cartList.stock !== undefined &&
                  cartList.qty >= cartList.stock && (
                    <span className="text-[11px] font-semibold text-amber-600">
                      Max available stock ({cartList.stock})
                    </span>
                  )}
              </div>

              <p className="text-base font-extrabold text-slate-900">
                Subtotal: ₹{cartList.qty * cartList.price}
              </p>
            </div>
          </div>
        </div>
      ))}
    </>
  );
};

export default ListOfProducts;
