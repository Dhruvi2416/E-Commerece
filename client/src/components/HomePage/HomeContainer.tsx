import { TbTruckDelivery, TbBrandCashapp } from "react-icons/tb";
import { AiOutlinePayCircle } from "react-icons/ai";
import { categories } from "../../data/data";
import Products from "./DisplayAllProducts";
import React from "react";
import { useDispatch } from "react-redux";
import { favouriteCategory } from "../../redux-toolkit/product/productSlice";

const HomeContainer = () => {
  const dispatch = useDispatch();

  return (
    <div className="w-full flex flex-col">
      {/* Hero & Category Showcase */}
      <section className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 pt-2 pb-6">
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-center">
          {/* Left Hero Column */}
          <div className="xl:col-span-6 flex flex-col items-start">
            <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-pink-100 text-pink-700 text-xs font-bold tracking-wide uppercase mb-4">
              Trending Deals • Pan-India Shipping
            </span>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-slate-900 leading-[1.1]">
              Lowest Prices,{" "}
              <span className="bg-gradient-to-r from-pink-600 to-rose-500 bg-clip-text text-transparent">
                Smart Shopping
              </span>{" "}
              Every Day.
            </h1>

            <p className="mt-4 text-base sm:text-lg text-slate-600 max-w-xl leading-relaxed">
              Discover curated fashion, electronics, beauty, and lifestyle
              essentials at unbeatable prices—delivered right to your doorstep.
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href="#categorySelected"
                onClick={() => dispatch(favouriteCategory(""))}
                className="px-6 py-3 rounded-xl bg-pink-600 hover:bg-pink-700 text-white font-semibold text-sm sm:text-base shadow-md shadow-pink-200 transition"
              >
                Shop All Products
              </a>
              <a
                href="#categorySelected"
                className="px-6 py-3 rounded-xl bg-white hover:bg-slate-50 text-slate-800 border border-slate-200 font-semibold text-sm sm:text-base transition"
              >
                Browse Categories
              </a>
            </div>

            {/* Trust Highlights */}
            <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-3 w-full">
              <div className="flex items-center gap-3 p-3 rounded-2xl bg-white border border-slate-100 shadow-sm">
                <div className="p-2.5 rounded-xl bg-pink-50 text-pink-600 text-xl">
                  <TbTruckDelivery />
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-800">Free Delivery</p>
                  <p className="text-xs text-slate-500">Fast doorstep dispatch</p>
                </div>
              </div>

              <div className="flex items-center gap-3 p-3 rounded-2xl bg-white border border-slate-100 shadow-sm">
                <div className="p-2.5 rounded-xl bg-pink-50 text-pink-600 text-xl">
                  <TbBrandCashapp />
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-800">Cash on Delivery</p>
                  <p className="text-xs text-slate-500">Pay at your convenience</p>
                </div>
              </div>

              <div className="flex items-center gap-3 p-3 rounded-2xl bg-white border border-slate-100 shadow-sm">
                <div className="p-2.5 rounded-xl bg-pink-50 text-pink-600 text-xl">
                  <AiOutlinePayCircle />
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-800">Online Payment</p>
                  <p className="text-xs text-slate-500">Secured by Razorpay</p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Category Bento Grid */}
          <div className="xl:col-span-6">
            <div className="rounded-3xl bg-gradient-to-br from-rose-100 via-pink-50 to-orange-100 p-4 sm:p-6 border border-pink-100 shadow-inner">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-sm font-bold uppercase tracking-wider text-pink-700">
                  Shop by Category
                </h2>
                <span className="text-xs font-medium text-slate-600">
                  Tap any category to filter
                </span>
              </div>
              <div className="grid grid-cols-3 gap-3 sm:gap-4">
                {categories.map((category) => (
                  <a
                    href="#categorySelected"
                    onClick={() => dispatch(favouriteCategory(category.alt))}
                    className="group bg-white/95 backdrop-blur rounded-2xl p-2.5 sm:p-3 flex flex-col items-center shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all border border-white"
                    key={category.id}
                  >
                    <div className="w-full aspect-square rounded-xl overflow-hidden bg-slate-50">
                      <img
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        src={`/${category.src}`}
                        alt={category.alt}
                      />
                    </div>
                    <p className="text-slate-800 text-xs sm:text-sm font-semibold mt-2 text-center truncate w-full">
                      {category.alt}
                    </p>
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <Products />
    </div>
  );
};

export default HomeContainer;
