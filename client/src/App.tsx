import { Route, Routes } from "react-router-dom";
import Header from "./components/Header";
import CreateContainer from "./components/CreateContainer";
import HomeContainer from "./components/HomePage/HomeContainer";
import { AnimatePresence } from "framer-motion";
import SingleProductDisplay from "./components/SingleProductDisplay";
import Cart from "./components/cart/Cart";
import Payment from "./components/Payment";
import MyOrders from "./components/MyOrders";
import PageNotFound from "./components/PageNotFound";

const App = () => {
  return (
    <AnimatePresence>
      <div className="min-h-screen w-full flex flex-col bg-slate-50">
        <Header />
        <main className="flex-1 w-full py-6 sm:py-8">
          <Routes>
            <Route path="/" element={<HomeContainer />} />
            <Route path="/home" element={<HomeContainer />} />
            <Route path="/createItem" element={<CreateContainer />} />
            <Route path="/viewProduct" element={<SingleProductDisplay />} />
            <Route path="/cart" element={<Cart />} />
            <Route path="/myorders" element={<MyOrders />} />
            <Route path="/payment" element={<Payment />} />
            <Route path="/*" element={<PageNotFound />} />
          </Routes>
        </main>
        <footer className="border-t border-slate-200 bg-white py-6 px-4 mt-12">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-sm text-slate-500">
            <p className="font-semibold text-slate-700">
              <span className="text-pink-600">Shopsify</span> — Smart Shopping Made Simple
            </p>
            <p>Free Delivery • Cash on Delivery • Secure Checkout</p>
          </div>
        </footer>
      </div>
    </AnimatePresence>
  );
};

export default App;
