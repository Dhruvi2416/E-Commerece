import React from "react";
import { useNavigate } from "react-router-dom";

const PageNotFound = () => {
  const navigate = useNavigate();
  return (
    <section className="max-w-lg mx-auto px-6 py-20 text-center">
      <div className="bg-white rounded-3xl shadow-sm border border-slate-100 p-8 sm:p-10 flex flex-col items-center">
        <span className="p-3.5 text-pink-600 rounded-2xl bg-pink-50">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={2}
            stroke="currentColor"
            className="w-7 h-7"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z"
            />
          </svg>
        </span>
        <h1 className="mt-4 text-2xl sm:text-3xl font-bold text-slate-900">
          Page not found
        </h1>
        <p className="mt-2 text-slate-500 text-sm sm:text-base">
          The page you are looking for doesn&apos;t exist or has moved.
        </p>
        <button
          onClick={() => navigate("/home")}
          className="mt-6 px-6 py-2.5 text-sm font-semibold text-white bg-pink-600 hover:bg-pink-700 rounded-xl shadow-sm transition"
        >
          Back to Home
        </button>
      </div>
    </section>
  );
};

export default PageNotFound;
