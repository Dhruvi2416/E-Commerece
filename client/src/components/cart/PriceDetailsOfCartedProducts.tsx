import React, { useEffect, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { RootState } from "../../redux-toolkit/store";
import { useNavigate } from "react-router-dom";
import { totalPriceOfProductsBought } from "../../redux-toolkit/product/productSlice";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const PriceDetailsOfCartedProducts = () => {
  const displayCartProducts = useSelector(
    (state: RootState) => state.product.cartList
  );
  const loggedIn = useSelector(
    (state: RootState) => state.product.userLoggedIn
  );

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [totalPrice, setTotalPrice] = useState<number>(0);
  const deliveryFee = 70;

  useEffect(() => {
    let total = 0;
    for (const item of displayCartProducts) {
      total += item.qty * item.price;
    }
    setTotalPrice(total);
  }, [displayCartProducts]);

  const handlePayment = () => {
    if (loggedIn) {
      dispatch(totalPriceOfProductsBought(totalPrice + deliveryFee));
      navigate("/payment");
    } else {
      navigate("/home");
      toast.error("Please Login First!", {
        position: toast.POSITION.TOP_CENTER,
        autoClose: 2000,
      });
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-md p-6">
      <h2 className="font-extrabold text-xl text-slate-900 pb-4 border-b border-slate-100">
        Price Details
      </h2>

      <div className="space-y-3 py-4 text-sm sm:text-base">
        <div className="flex justify-between text-slate-600">
          <span>Total Product Price</span>
          <span className="font-semibold text-slate-900">₹{totalPrice}</span>
        </div>
        <div className="flex justify-between text-slate-600">
          <span>Delivery Charges</span>
          <span className="font-semibold text-slate-900">+ ₹{deliveryFee}</span>
        </div>
      </div>

      <div className="flex justify-between items-center pt-4 border-t border-slate-200 text-lg font-extrabold text-slate-900">
        <span>Order Total</span>
        <span>₹{totalPrice + deliveryFee}</span>
      </div>

      <button
        type="button"
        onClick={handlePayment}
        className="mt-6 w-full py-3 rounded-xl bg-pink-600 hover:bg-pink-700 text-white font-semibold text-base shadow-md shadow-pink-200 transition"
      >
        Continue to Payment
      </button>
    </div>
  );
};

export default PriceDetailsOfCartedProducts;
