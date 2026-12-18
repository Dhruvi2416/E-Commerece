import { useState, useEffect, useRef } from "react";
import axios from "axios";
import { useSelector, useDispatch } from "react-redux";
import {
  collectUserInformation,
  emptyCartList,
} from "../redux-toolkit/product/productSlice";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { shoppedItem } from "../data/FirebaseFunctions";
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

  // Save completed order in Firestore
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
          color: "#f03c94",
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
    <div className="mt-20 xl:mt-40 px-4">
      <ToastContainer />

      <h1 className="text-pink-700 font-semibold text-xl mb-4 flex justify-center">
        Payment
      </h1>
      <form className="max-w-md mx-auto p-8 bg-pink-700 rounded-lg text-white">
        <div className="mb-4">
          <label className="block mb-2 font-bold" htmlFor="name">
            Name
          </label>
          <input
            className="border text-black border-gray-300 px-3 py-2 rounded-md w-full"
            type="text"
            id="name"
            value={name}
            disabled={isProcessing}
            placeholder="Enter Name"
            onChange={(e) => setName(e.target.value)}
          />
        </div>

        <div className="mb-4">
          <label className="block mb-2 font-bold" htmlFor="mobile">
            Mobile
          </label>
          <input
            className="border text-black border-gray-300 px-3 py-2 rounded-md w-full"
            type="text"
            id="mobile"
            value={mobile}
            disabled={isProcessing}
            placeholder="Enter phone number"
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
        </div>

        <div className="mb-4">
          <label className="block mb-2 font-bold" htmlFor="address">
            Address
          </label>
          <textarea
            className="border text-black border-gray-300 px-3 py-2 rounded-md w-full"
            id="address"
            value={address}
            disabled={isProcessing}
            placeholder="Enter address"
            onChange={(e) => setAddress(e.target.value)}
          />
        </div>

        {isProcessing ? (
          <div className="flex flex-col items-center justify-center gap-2 py-2">
            <Loader />
            <p className="text-sm text-center font-medium">
              Opening payment window... please wait (do not click again)
            </p>
          </div>
        ) : (
          <div className="flex justify-center">
            <button
              type="submit"
              disabled={isProcessing}
              className="bg-white text-black font-semibold py-2 px-6 rounded-md hover:bg-gray-100 disabled:opacity-50"
              onClick={(e) => {
                e.preventDefault();
                displayRazorpay();
              }}
            >
              Pay ₹{totalPrice}
            </button>
          </div>
        )}
      </form>

      {error && (
        <p className="text-red-600 font-semibold text-center mt-2">{error}</p>
      )}
    </div>
  );
};

export default Payment;
