import { useState, useEffect, useRef } from "react";
import { useSelector, useDispatch } from "react-redux";
import { RootState } from "../redux-toolkit/store";
import { useNavigate } from "react-router-dom";
import { seeProduct } from "../redux-toolkit/product/productSlice";
import { myOrders } from "../data/FirebaseFunctions";
import { DocumentData } from "firebase/firestore";
import Lottie from "lottie-web";
import emptyCart from "./animation/emptyCart.json";
import { toast } from "react-toastify";
import {
  handleProductImageError,
  resolveProductImage,
} from "../utils/imageUtils";
import Loader from "./Loader";

interface Data {
  category: string;
  id: string;
  imageUrl: string;
  price: number;
  qty: number;
  title: string;
  description?: string;
  email: string;
}

const MyOrders = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [viewMyOrders, setViewMyOrders] = useState<DocumentData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const emptyContainerRef = useRef<HTMLDivElement>(null);

  const loggedIn = useSelector(
    (state: RootState) => state.product.userLoggedIn
  );
  const email = useSelector((state: RootState) => state.product.userEmail);

  useEffect(() => {
    if (!loggedIn) {
      navigate("/home");
      toast.error("Please Login First!", {
        position: toast.POSITION.TOP_CENTER,
        autoClose: 2000,
      });
    }
  }, [loggedIn, navigate]);

  useEffect(() => {
    let isMounted = true;
    const fetchData = async () => {
      try {
        const data = await myOrders();
        if (isMounted) {
          setViewMyOrders(data);
        }
      } catch (error) {
        // Keep empty list if fetch fails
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

  const filteredData = viewMyOrders.filter(
    (order) => Boolean(email) && order.email === email
  );

  useEffect(() => {
    if (!isLoading && filteredData.length === 0 && emptyContainerRef.current) {
      const animation = Lottie.loadAnimation({
        container: emptyContainerRef.current,
        renderer: "svg",
        loop: true,
        autoplay: true,
        animationData: emptyCart,
      });
      return () => animation.destroy();
    }
  }, [isLoading, filteredData.length]);

  const view = (product: Data) => {
    dispatch(
      seeProduct({
        category: product.category,
        id: product.id,
        imageUrl: resolveProductImage(
          product.imageUrl,
          product.category,
          product.id
        ),
        price: product.price,
        qty: product.qty,
        title: product.title,
        description: product.description || "",
        email,
      })
    );
    navigate("/viewProduct");
  };

  if (isLoading) {
    return (
      <div className="w-full flex justify-center py-24">
        <Loader />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto w-full px-4 sm:px-6 lg:px-8">
      {filteredData.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-8 sm:p-12 flex flex-col items-center text-center max-w-lg mx-auto mt-6">
          <div ref={emptyContainerRef} className="h-72" />
          <h2 className="font-extrabold text-2xl text-slate-900 mt-2">
            No Orders Yet
          </h2>
          <p className="text-slate-500 text-sm mt-1">
            When you place an order, it will appear right here.
          </p>
          <button
            type="button"
            onClick={() => navigate("/home")}
            className="mt-6 px-6 py-2.5 rounded-xl bg-pink-600 hover:bg-pink-700 text-white font-semibold text-sm shadow-sm transition"
          >
            Start Shopping
          </button>
        </div>
      ) : (
        <div>
          <div className="mb-6">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              My Orders
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              Track items you&apos;ve purchased
            </p>
          </div>

          <div className="flex flex-col gap-5">
            {filteredData.map((order) => (
              <div
                key={order.id}
                className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden"
              >
                <div className="px-5 py-3 bg-slate-50 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
                  <span className="font-semibold text-slate-800">
                    Order ID: <span className="text-pink-600">{order.id}</span>
                  </span>
                  {order.price && (
                    <span className="font-bold text-slate-900">
                      Order Total: ₹{order.price}
                    </span>
                  )}
                </div>

                <div className="divide-y divide-slate-100">
                  {order.cartList?.map((product: Data) => (
                    <div
                      key={`${order.id}-${product.id}`}
                      className="p-4 sm:p-5 flex flex-col sm:flex-row gap-4 items-center sm:items-stretch"
                    >
                      <img
                        src={resolveProductImage(
                          product.imageUrl,
                          product.category,
                          product.id
                        )}
                        onError={handleProductImageError(
                          product.category,
                          product.id
                        )}
                        loading="lazy"
                        alt={product.title}
                        className="h-32 w-32 object-cover rounded-xl bg-slate-50 shrink-0"
                      />
                      <div className="flex-1 flex flex-col justify-between text-center sm:text-left w-full">
                        <div>
                          <span className="inline-block px-2.5 py-0.5 rounded-full bg-pink-50 text-pink-700 text-xs font-semibold">
                            {product.category}
                          </span>
                          <h3 className="font-bold text-lg text-slate-900 mt-1">
                            {product.title}
                          </h3>
                          <div className="flex flex-wrap justify-center sm:justify-start gap-4 text-sm text-slate-600 mt-1.5">
                            <span>
                              Qty:{" "}
                              <strong className="text-slate-900">
                                {product.qty}
                              </strong>
                            </span>
                            <span>
                              Price:{" "}
                              <strong className="text-slate-900">
                                ₹{product.price}
                              </strong>
                            </span>
                            <span>
                              Item Total:{" "}
                              <strong className="text-slate-900">
                                ₹{product.qty * product.price}
                              </strong>
                            </span>
                          </div>
                        </div>

                        <div className="mt-3 flex justify-center sm:justify-start">
                          <button
                            type="button"
                            onClick={() => view(product)}
                            className="px-4 py-2 rounded-xl bg-pink-600 hover:bg-pink-700 text-white text-sm font-semibold shadow-sm transition"
                          >
                            View Product
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default MyOrders;
