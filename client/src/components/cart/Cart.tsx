import { useEffect } from "react";
import { useSelector } from "react-redux";
import Lottie from "lottie-web";
import { RootState } from "../../redux-toolkit/store";
import emptyCart from "../animation/emptyCart.json";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import ListOfCartedProducts from "./ListOfCartedProducts";
import PriceDetailsOfCartedProducts from "./PriceDetailsOfCartedProducts";
import { useNavigate } from "react-router-dom";

const Cart = () => {
  const displayCartProducts = useSelector(
    (state: RootState) => state.product.cartList
  );
  const navigate = useNavigate();
  const loggedIn = useSelector(
    (state: RootState) => state.product.userLoggedIn
  );

  useEffect(() => {
    const container = document.getElementById("lottie-container");
    if (container) {
      const anim = Lottie.loadAnimation({
        container: container,
        renderer: "svg",
        loop: true,
        autoplay: true,
        animationData: emptyCart,
      });
      return () => anim.destroy();
    }
  }, [displayCartProducts.length]);

  useEffect(() => {
    if (!loggedIn) {
      navigate("/home");
      toast.error("Please Login First!", {
        position: toast.POSITION.TOP_CENTER,
        autoClose: 2000,
      });
    }
  }, [loggedIn, navigate]);

  return (
    <div className="max-w-6xl mx-auto w-full px-4 sm:px-6 lg:px-8">
      <ToastContainer />
      {displayCartProducts.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-8 sm:p-12 flex flex-col items-center text-center max-w-lg mx-auto mt-6">
          <div id="lottie-container" className="h-72" />
          <h1 className="font-extrabold text-2xl text-slate-900 mt-2">
            Your Cart is Empty
          </h1>
          <p className="text-slate-500 text-sm mt-1">
            Looks like you haven&apos;t added anything to your cart yet.
          </p>
          <button
            type="button"
            onClick={() => navigate("/home")}
            className="mt-6 px-6 py-2.5 rounded-xl bg-pink-600 hover:bg-pink-700 text-white font-semibold text-sm shadow-sm transition"
          >
            Continue Shopping
          </button>
        </div>
      ) : (
        <div>
          <div className="mb-6">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              Shopping Cart
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              {displayCartProducts.length}{" "}
              {displayCartProducts.length === 1 ? "Item" : "Items"} in your cart
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
            <div className="lg:col-span-2 flex flex-col gap-4">
              <ListOfCartedProducts displayProducts={displayCartProducts} />
            </div>
            <div className="lg:sticky lg:top-24">
              <PriceDetailsOfCartedProducts />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Cart;
