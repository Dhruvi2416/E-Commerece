import { MdShoppingBasket } from "react-icons/md";
import { categories } from "../data/data";
import { motion } from "framer-motion";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ToastContainer, toast } from "react-toastify";
import { useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import type { RootState } from "../redux-toolkit/store";
import {
  favouriteCategory,
  collectUserEmail,
  handleUserLoggedIn,
  collectUserPhotoURL,
} from "../redux-toolkit/product/productSlice";
import {
  getAuth,
  signInWithPopup,
  signOut,
  GoogleAuthProvider,
} from "firebase/auth";
import { app } from "../firebase.config";

const Header = () => {
  const isLoggedIn = useSelector(
    (state: RootState) => state.product.userLoggedIn
  );
  const photoURL = useSelector(
    (state: RootState) => state.product.userPhotoURL
  );
  const email = useSelector((state: RootState) => state.product.userEmail);
  const addProduct = useSelector((state: RootState) => state.product.cartList);
  const categoryChoosen = useSelector(
    (state: RootState) => state.product.categoryChoosen
  );

  const navigate = useNavigate();
  const dispatch = useDispatch();
  const location = useLocation();
  const routeName = location.pathname;

  const provider = new GoogleAuthProvider();
  const firebaseAuth = getAuth(app);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  const login = async () => {
    setIsDropdownOpen(false);
    try {
      const response = await signInWithPopup(
        firebaseAuth,
        provider.setCustomParameters({
          prompt: "select_account",
        })
      );
      dispatch(handleUserLoggedIn(true));
      dispatch(collectUserEmail(response.user.email || ""));
      dispatch(collectUserPhotoURL(response.user.photoURL || ""));
    } catch (error) {
      toast.error("Google sign-in failed or was cancelled.", {
        position: toast.POSITION.TOP_CENTER,
        autoClose: 2000,
      });
    }
  };

  const logout = async () => {
    setIsDropdownOpen(false);
    try {
      await signOut(firebaseAuth);
    } catch (error) {
      // Proceed with clearing client state
    }
    dispatch(handleUserLoggedIn(false));
    dispatch(collectUserEmail(""));
    dispatch(collectUserPhotoURL(""));
    navigate("/home");
  };

  const isHomeRoute = routeName === "/home" || routeName === "/";
  const isOwner = email === process.env.REACT_APP_OWNER_EMAIL;

  const navLinkClass = (active: boolean) =>
    `px-3 py-1.5 rounded-lg text-sm font-semibold transition-colors ${
      active
        ? "bg-pink-50 text-pink-700"
        : "text-slate-600 hover:text-pink-600 hover:bg-slate-50"
    }`;

  return (
    <header className="sticky top-0 z-50 w-full bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-sm">
      <ToastContainer />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Brand Logo */}
        <button
          type="button"
          onClick={() => navigate("/")}
          className="flex items-center gap-2.5 group focus:outline-none"
        >
          <img
            className="w-10 h-10 object-cover rounded-full ring-2 ring-pink-100 group-hover:ring-pink-300 transition"
            src="/assets/logo.png"
            alt="Shopsify logo"
          />
          <div className="text-left">
            <span className="text-xl font-extrabold tracking-tight text-slate-900">
              Shop<span className="text-pink-600">sify</span>
            </span>
          </div>
        </button>

        {/* Desktop Nav */}
        <div className="hidden sm:flex items-center gap-2 md:gap-4">
          <nav className="flex items-center gap-1">
            <Link
              to="/home"
              onClick={() => setIsDropdownOpen(false)}
              className={navLinkClass(isHomeRoute)}
            >
              Home
            </Link>

            {isLoggedIn && (
              <Link
                to="/myorders"
                onClick={() => setIsDropdownOpen(false)}
                className={navLinkClass(routeName === "/myorders")}
              >
                My Orders
              </Link>
            )}

            {isLoggedIn && isOwner && (
              <Link
                to="/createItem"
                onClick={() => setIsDropdownOpen(false)}
                className={navLinkClass(routeName === "/createItem")}
              >
                + New Item
              </Link>
            )}
          </nav>

          {/* Cart Button */}
          <button
            type="button"
            onClick={() => navigate("/cart")}
            aria-label="Open cart"
            className="relative p-2 rounded-xl text-slate-700 hover:bg-pink-50 hover:text-pink-600 transition"
          >
            <MdShoppingBasket className="text-2xl" />
            {addProduct.length > 0 && (
              <span className="absolute -top-0.5 -right-0.5 min-w-[20px] h-5 px-1 rounded-full bg-pink-600 text-white text-xs font-bold flex items-center justify-center shadow">
                {addProduct.length}
              </span>
            )}
          </button>

          {/* Auth Button & Avatar */}
          {isLoggedIn ? (
            <div className="flex items-center gap-3 pl-2 border-l border-slate-200">
              <motion.img
                whileTap={{ scale: 0.9 }}
                className="w-9 h-9 rounded-full object-cover ring-2 ring-pink-200"
                src={photoURL || "/assets/avatar.png"}
                onError={(e) => {
                  e.currentTarget.src = "/assets/avatar.png";
                }}
                alt="User profile"
              />
              <button
                type="button"
                onClick={logout}
                className="px-3.5 py-1.5 rounded-xl text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 transition"
              >
                Logout
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={login}
              className="px-4 py-2 rounded-xl text-sm font-semibold text-white bg-pink-600 hover:bg-pink-700 shadow-sm transition"
            >
              Login
            </button>
          )}
        </div>

        {/* Mobile Actions */}
        <div className="flex sm:hidden items-center gap-2">
          <button
            type="button"
            onClick={() => navigate("/cart")}
            aria-label="Open cart"
            className="relative p-2 rounded-xl text-slate-700 hover:bg-pink-50"
          >
            <MdShoppingBasket className="text-2xl" />
            {addProduct.length > 0 && (
              <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-pink-600 text-white text-[11px] font-bold flex items-center justify-center">
                {addProduct.length}
              </span>
            )}
          </button>

          <button
            type="button"
            aria-label="Toggle menu"
            className="p-2 rounded-xl text-slate-700 hover:bg-slate-100 text-xl font-bold"
            onClick={() => setIsDropdownOpen(!isDropdownOpen)}
          >
            {isDropdownOpen ? "✕" : "☰"}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Menu */}
      {isDropdownOpen && (
        <div className="sm:hidden border-t border-slate-100 bg-white px-4 py-3 shadow-lg">
          <ul className="flex flex-col gap-1.5">
            <li>
              <Link
                to="/home"
                onClick={() => setIsDropdownOpen(false)}
                className={`block ${navLinkClass(isHomeRoute)}`}
              >
                Home
              </Link>
            </li>
            <li>
              <Link
                to="/cart"
                onClick={() => setIsDropdownOpen(false)}
                className={`block ${navLinkClass(routeName === "/cart")}`}
              >
                Cart ({addProduct.length})
              </Link>
            </li>
            {isLoggedIn ? (
              <>
                <li>
                  <Link
                    to="/myorders"
                    onClick={() => setIsDropdownOpen(false)}
                    className={`block ${navLinkClass(routeName === "/myorders")}`}
                  >
                    My Orders
                  </Link>
                </li>
                {isOwner && (
                  <li>
                    <Link
                      to="/createItem"
                      onClick={() => setIsDropdownOpen(false)}
                      className={`block ${navLinkClass(
                        routeName === "/createItem"
                      )}`}
                    >
                      + New Item
                    </Link>
                  </li>
                )}
                <li className="pt-2 border-t border-slate-100 mt-1">
                  <button
                    type="button"
                    onClick={logout}
                    className="w-full text-left px-3 py-2 rounded-lg text-sm font-semibold text-red-600 hover:bg-red-50"
                  >
                    Logout
                  </button>
                </li>
              </>
            ) : (
              <li className="pt-2 border-t border-slate-100 mt-1">
                <button
                  type="button"
                  onClick={login}
                  className="w-full py-2 rounded-xl text-sm font-semibold text-white bg-pink-600 hover:bg-pink-700"
                >
                  Login with Google
                </button>
              </li>
            )}
          </ul>
        </div>
      )}

      {/* Category Filter Strip on Home */}
      {isHomeRoute && (
        <div className="border-t border-slate-100 bg-white/90">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex items-center gap-2 overflow-x-auto no-scrollbar">
            <a
              href="#categorySelected"
              onClick={() => dispatch(favouriteCategory(""))}
              className={`shrink-0 px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-semibold transition ${
                !categoryChoosen
                  ? "bg-pink-600 text-white shadow-sm"
                  : "bg-slate-100 text-slate-700 hover:bg-pink-50 hover:text-pink-700"
              }`}
            >
              All
            </a>
            {categories.map((item) => (
              <a
                key={item.id}
                href="#categorySelected"
                onClick={() => dispatch(favouriteCategory(item.alt))}
                className={`shrink-0 px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-semibold transition ${
                  categoryChoosen === item.alt
                    ? "bg-pink-600 text-white shadow-sm"
                    : "bg-slate-100 text-slate-700 hover:bg-pink-50 hover:text-pink-700"
                }`}
              >
                {item.alt}
              </a>
            ))}
          </div>
        </div>
      )}
    </header>
  );
};

export default Header;
