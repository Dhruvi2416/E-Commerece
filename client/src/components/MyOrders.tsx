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
        imageUrl: resolveProductImage(product.imageUrl, product.category, product.id),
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
      <div className="w-full flex justify-center mt-24">
        <Loader />
      </div>
    );
  }

  return (
    <div className="w-full flex justify-center mt-8 2xl:mt-44 items-center px-4">
      {filteredData.length === 0 ? (
        <div className="flex flex-col items-center">
          <div ref={emptyContainerRef} className="h-80" />
          <h2 className="font-bold text-2xl text-pink-700 mt-2">
            No Orders Yet
          </h2>
        </div>
      ) : (
        <div className="grid text-black items-center rounded-lg gap-2">
          {filteredData.map((order) =>
            order.cartList?.map((product: Data) => (
              <div
                key={`${order.id}-${product.id}`}
                className="flex flex-col sm:flex-row mb-4 border-2 p-2 gap-4 justify-center sm:justify-start items-center"
              >
                <img
                  src={resolveProductImage(product.imageUrl, product.category, product.id)}
                  onError={handleProductImageError(product.category, product.id)}
                  loading="lazy"
                  alt={product.title}
                  className="h-40 w-40 object-cover rounded"
                />
                <div className="lg:w-96">
                  <p className="font-semibold text-xl flex justify-center items-center p-8 sm:p-0 sm:justify-start">
                    {product.title}
                  </p>
                  <div className="flex text-textColor font-semibold gap-8 p-2 justify-center sm:justify-start">
                    <p>Qty: {product.qty}</p>
                    <p>Price: ₹ {" " + product.price}</p>
                  </div>
                  <p className="font-semibold text-gray-500 flex justify-center sm:justify-start">
                    Total Product price: ₹{" " + product.qty * product.price}
                  </p>
                  <div className="mt-2 mb-4 flex justify-center sm:justify-start">
                    <button
                      onClick={() => view(product)}
                      className="flex justify-center bg-pink-700 hover:bg-blue-800 rounded-lg px-1 py-2 mt-4 mb-4 w-36 text-lg text-white font-semibold"
                    >
                      View Product
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};

export default MyOrders;
