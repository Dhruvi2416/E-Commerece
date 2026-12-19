import { useState, useEffect, useRef } from "react";
import axios from "axios";
import { useSelector, useDispatch } from "react-redux";
import {
  collectUserInformation,
  emptyCartList,
} from "../redux-toolkit/product/productSlice";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { shoppedItem, decrementProductStock } from "../data/FirebaseFunctions";
import { useNavigate } from "react-router-dom";
import Loader from "./Loader";

const BACKEND_URL = "https://shopsify-backend.onrender.com";

const Payment = () => {
  const navigate = useNavigate();
  const loggedIn = useSelector((state) => state.product.userLoggedIn);
  const cartList = useSelector((state) => state.product.cartList);
  const email = useSelector((state) => state.product.userEmail);
  const totalPrice = useSelector((state) => state.product.totalCostOfProducts);

  const dispatch = useDispatch();
  const [name, setName] = useState("");
  const [mobile, setMobile] = useState("");
  const [address, setAddress] = useState("");
  const [error, setError] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const cachedKeyRef = useRef("");

  useEffect(() => {
    if (!loggedIn) {
      navigate("/home");
      toast.error("Please Login First!", {
        position: toast.POSITION.TOP_CENTER,
        autoClose: 2000,
      });
      return;
    }

    if (cartList.length < 1) {
      navigate("/cart");
      return;
    }

    // Wake up Render backend & prefetch Razorpay public key while user fills the form
    axios
      .get(`${BACKEND_URL}/api/getKey`)
      .then((res) => {
        if (res.data?.key) {
          cachedKeyRef.current = res.data.key;
        }
      })
      .catch(() => {
        // Will retry cleanly when user clicks Pay
      });
  }, [loggedIn, cartList.length, navigate]);

  const addList = async (order_id) => {
    try {
      if (order_id) {
        const newItem = {
          id: order_id,
          name,
          email,
          mobile,
          cartList,
          price: totalPrice,
        };
        await shoppedItem(newItem);
        toast.success("Order placed successfully!", {
          position: toast.POSITION.TOP_CENTER,
          autoClose: 2000,
        });
      } else {
        toast.error("Invalid order ID", {
          position: toast.POSITION.TOP_CENTER,
          autoClose: 2000,
        });
      }
    } catch (err) {
      toast.error("Could not save order details.", {
        position: toast.POSITION.TOP_CENTER,
        autoClose: 2000,
      });
    }
  };

  async function displayRazorpay() {
    if (isProcessing) return;

    if (error || !name.trim() || !address.trim() || !email || !mobile.trim()) {
      toast.error("Please Add All Details!", {
        position: toast.POSITION.TOP_CENTER,
        autoClose: 2000,
      });
      return;
    }

    if (!window.Razorpay) {
      toast.error("Razorpay SDK failed to load. Please refresh the page.", {
        position: toast.POSITION.TOP_CENTER,
        autoClose: 3000,
      });
      return;
    }

    setIsProcessing(true);

    try {
      dispatch(
        collectUserInformation({
          name,
          address,
          email,
          mobile,
        })
      );

      const [orderResult, keyValue] = await Promise.all([
        axios.post(`${BACKEND_URL}/api/checkout`, {
          amount: totalPrice * 100,
        }),
        cachedKeyRef.current
          ? Promise.resolve(cachedKeyRef.current)
          : axios
              .get(`${BACKEND_URL}/api/getKey`)
              .then((res) => res.data.key),
      ]);

      cachedKeyRef.current = keyValue;
      const { amount, currency, order } = orderResult.data;

      const options = {
        key: keyValue,
        amount,
        currency,
        name: "Shopsify",
        description: "Test Transaction",
        callback_url: `${BACKEND_URL}/api/paymentVerification`,
        order_id: order.id,
        handler: async function () {
          await addList(order.id);
          try {
            await decrementProductStock(cartList);
          } catch (stockErr) {
            // Keep order completion smooth even if Firestore rules restrict stock writes
          }
          dispatch(emptyCartList());
          setAddress("");
          setName("");
          setMobile("");
          setIsProcessing(false);
          toast.success("Payment completed successfully", {
            position: toast.POSITION.TOP_CENTER,
            autoClose: 2000,
          });
          navigate("/myorders");
        },
        modal: {
          ondismiss: () => {
            setIsProcessing(false);
          },
        },
        prefill: {
          name,
          email,
          contact: mobile,
        },
        notes: {
          address,
        },
        theme: {
          color: "#db2777",
        },
      };

      const paymentObject = new window.Razorpay(options);
      paymentObject.on("payment.failed", () => {
        setIsProcessing(false);
        toast.error("Payment failed. Please try again.", {
          position: toast.POSITION.TOP_CENTER,
          autoClose: 3000,
        });
      });
      paymentObject.open();
    } catch (err) {
      setIsProcessing(false);
      toast.error(
        "Payment server is taking too long or rate-limited. Please wait a moment and try once.",
        {
          position: toast.POSITION.TOP_CENTER,
          autoClose: 3000,
        }
      );
    }
  }

  return (
    <div className="max-w-lg mx-auto w-full px-4">
      <ToastContainer />

      <div className="bg-white rounded-3xl shadow-xl border border-slate-100 overflow-hidden">
        <div className="bg-gradient-to-r from-pink-600 to-rose-500 px-6 py-5 text-white flex items-center justify-between">
          <div>
            <h1 className="text-xl font-extrabold">Checkout & Payment</h1>
            <p className="text-xs text-pink-100 mt-0.5">
              Secured by Razorpay
            </p>
          </div>
          <div className="text-right">
            <p className="text-xs uppercase tracking-wider text-pink-100">
              Total Payable
            </p>
            <p className="text-2xl font-extrabold">₹{totalPrice}</p>
          </div>
        </div>

        <form className="p-6 sm:p-8 space-y-5">
          <div>
            <label
              className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5"
              htmlFor="name"
            >
              Full Name
            </label>
            <input
              className="border border-slate-200 text-slate-800 px-3.5 py-2.5 rounded-xl w-full text-sm sm:text-base outline-none focus:border-pink-500 focus:ring-2 focus:ring-pink-100"
              type="text"
              id="name"
              value={name}
              disabled={isProcessing}
              placeholder="Enter your full name"
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          <div>
            <label
              className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5"
              htmlFor="mobile"
            >
              Mobile Number
            </label>
            <input
              className="border border-slate-200 text-slate-800 px-3.5 py-2.5 rounded-xl w-full text-sm sm:text-base outline-none focus:border-pink-500 focus:ring-2 focus:ring-pink-100"
              type="text"
              id="mobile"
              value={mobile}
              disabled={isProcessing}
              placeholder="+91XXXXXXXXXX"
              onChange={(e) => {
                const inputMobile = e.target.value;
                setMobile(inputMobile);
                const regex = /^(\+91[-\s]?)?[0]?(91)?[789]\d{9}$/;
                if (regex.test(inputMobile)) {
                  setError("");
                } else {
                  setError("Only Indian numbers are allowed! Ex. +91XXXXXXXXXX");
                }
              }}
            />
            {error && (
              <p className="text-red-600 text-xs font-semibold mt-1.5">
                {error}
              </p>
            )}
          </div>

          <div>
            <label
              className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5"
              htmlFor="address"
            >
              Delivery Address
            </label>
            <textarea
              rows={3}
              className="border border-slate-200 text-slate-800 px-3.5 py-2.5 rounded-xl w-full text-sm sm:text-base outline-none focus:border-pink-500 focus:ring-2 focus:ring-pink-100"
              id="address"
              value={address}
              disabled={isProcessing}
              placeholder="House/Flat No., Street, City, Pincode"
              onChange={(e) => setAddress(e.target.value)}
            />
          </div>

          {isProcessing ? (
            <div className="flex flex-col items-center justify-center gap-2 py-3 rounded-xl bg-pink-50 text-pink-700">
              <Loader />
              <p className="text-xs sm:text-sm text-center font-semibold">
                Opening payment window... please wait (do not click again)
              </p>
            </div>
          ) : (
            <button
              type="submit"
              disabled={isProcessing}
              className="w-full py-3 rounded-xl bg-pink-600 hover:bg-pink-700 text-white font-semibold text-base shadow-md shadow-pink-200 disabled:opacity-50 transition"
              onClick={(e) => {
                e.preventDefault();
                displayRazorpay();
              }}
            >
              Pay ₹{totalPrice}
            </button>
          )}
        </form>
      </div>
    </div>
  );
};

export default Payment;
