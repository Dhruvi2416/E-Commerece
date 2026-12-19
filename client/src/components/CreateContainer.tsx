import React, { useState, useRef, useEffect } from "react";
import { MdOutlineTitle, MdCloudUpload, MdLink } from "react-icons/md";
import { categories } from "../data/data";
import Loader from "./Loader";
import { ImCross } from "react-icons/im";
import { FaRupeeSign } from "react-icons/fa";
import { SiQuantcast } from "react-icons/si";
import { saveItem } from "../data/FirebaseFunctions";
import { RootState } from "../redux-toolkit/store";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import {
  normalizeGoogleDriveUrl,
  uploadProductImage,
} from "../utils/imageUtils";

const CreateContainer = () => {
  const loggedIn = useSelector(
    (state: RootState) => state.product.userLoggedIn
  );
  const navigate = useNavigate();
  useEffect(() => {
    if (!loggedIn) {
      navigate("/home");
    }
  }, [loggedIn, navigate]);

  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<string>("");
  const [description, setDescription] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [tempImgUrl, setTempImgUrl] = useState<string>("");
  const [imageLinkInput, setImageLinkInput] = useState<string>("");
  const [imageMode, setImageMode] = useState<"file" | "url">("file");
  const [price, setPrice] = useState<number>(0);
  const [alert, setAlert] = useState("");
  const [isSuccessAlert, setIsSuccessAlert] = useState(false);
  const [quantity, setQuantity] = useState<number>(0);
  const [imgFile, setImgFile] = useState<File | null>(null);

  const fileRef = useRef<HTMLInputElement>(null);

  const showAlert = (msg: string, success = false) => {
    setIsSuccessAlert(success);
    setAlert(msg);
    setTimeout(() => setAlert(""), 3000);
  };

  const refHandle = () => {
    if (imageMode === "file" && !tempImgUrl) {
      fileRef.current?.click();
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      showAlert("Please upload an image file only!");
      return;
    }

    if (tempImgUrl.startsWith("blob:")) {
      URL.revokeObjectURL(tempImgUrl);
    }

    setImgFile(file);
    setTempImgUrl(URL.createObjectURL(file));
  };

  const handleUrlChange = (rawValue: string) => {
    setImageLinkInput(rawValue);
    const normalized = normalizeGoogleDriveUrl(rawValue);
    setTempImgUrl(normalized);
    setImgFile(null);
  };

  const deleteImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (tempImgUrl.startsWith("blob:")) {
      URL.revokeObjectURL(tempImgUrl);
    }
    setTempImgUrl("");
    setImageLinkInput("");
    setImgFile(null);
    if (fileRef.current) {
      fileRef.current.value = "";
    }
    showAlert("Image removed!", true);
  };

  const saveDetails = async () => {
    if (!title.trim() || !category || price <= 0 || quantity <= 0) {
      showAlert("Please fill title, category, price, and quantity!");
      return;
    }

    if (!tempImgUrl && !imgFile) {
      showAlert("Please upload an image or paste an image / Google Drive URL!");
      return;
    }

    setIsLoading(true);
    try {
      let finalImageUrl = tempImgUrl;

      if (imageMode === "file" && imgFile) {
        const result = await uploadProductImage(imgFile);
        finalImageUrl = result.url;
      } else {
        finalImageUrl = normalizeGoogleDriveUrl(imageLinkInput || tempImgUrl);
      }

      const newItem = {
        id: `${Date.now()}`,
        title: title.trim(),
        category,
        description: description.trim(),
        imageUrl: finalImageUrl,
        qty: quantity,
        price,
      };

      await saveItem(newItem);

      if (tempImgUrl.startsWith("blob:")) {
        URL.revokeObjectURL(tempImgUrl);
      }
      setTitle("");
      setCategory("");
      setDescription("");
      setTempImgUrl("");
      setImageLinkInput("");
      setImgFile(null);
      setPrice(0);
      setQuantity(0);
      if (fileRef.current) {
        fileRef.current.value = "";
      }

      showAlert("Product added successfully!", true);
    } catch (error) {
      showAlert("Error saving product. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto w-full px-4 sm:px-6">
      <div className="mb-6 text-center">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
          Add New Product
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Publish an item directly to your Shopsify catalog
        </p>
      </div>

      {alert && (
        <div
          className={`mb-4 px-4 py-3 rounded-xl text-sm font-semibold text-center border ${
            isSuccessAlert
              ? "bg-emerald-50 text-emerald-700 border-emerald-200"
              : "bg-red-50 text-red-700 border-red-200"
          }`}
        >
          {alert}
        </div>
      )}

      <div className="p-6 sm:p-8 rounded-3xl border border-slate-100 bg-white shadow-md space-y-5">
        {/* Product Name */}
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
            Product Name
          </label>
          <div className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl border border-slate-200 focus-within:border-pink-500 focus-within:ring-2 focus-within:ring-pink-100 transition">
            <MdOutlineTitle className="text-xl text-slate-400 shrink-0" />
            <input
              required
              className="w-full text-slate-800 font-medium outline-none text-sm sm:text-base bg-transparent"
              placeholder="e.g., Floral Cotton Kurti"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>
        </div>

        {/* Category */}
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
            Category
          </label>
          <select
            required
            value={category}
            className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl bg-white text-slate-800 text-sm sm:text-base font-medium outline-none focus:border-pink-500 focus:ring-2 focus:ring-pink-100"
            onChange={(e) => setCategory(e.target.value)}
          >
            <option value="" hidden>
              Select Category
            </option>
            {categories &&
              categories.map((item) => (
                <option value={item.alt} key={item.id}>
                  {item.alt}
                </option>
              ))}
          </select>
        </div>

        {/* Description */}
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
            Description (Optional)
          </label>
          <textarea
            rows={2}
            className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl bg-white text-slate-800 outline-none text-sm focus:border-pink-500 focus:ring-2 focus:ring-pink-100"
            placeholder="Material, size, highlights..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>

        {/* Image Source Toggle */}
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
            Product Image
          </label>
          <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-slate-100">
            <button
              type="button"
              onClick={() => setImageMode("file")}
              className={`py-2 px-3 rounded-lg text-xs sm:text-sm font-semibold transition ${
                imageMode === "file"
                  ? "bg-white text-pink-700 shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Upload Image File
            </button>
            <button
              type="button"
              onClick={() => setImageMode("url")}
              className={`py-2 px-3 rounded-lg text-xs sm:text-sm font-semibold transition flex items-center justify-center gap-1.5 ${
                imageMode === "url"
                  ? "bg-white text-pink-700 shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <MdLink className="text-base" /> Google Drive / URL
            </button>
          </div>

          {imageMode === "url" && (
            <div className="mt-3">
              <input
                type="url"
                value={imageLinkInput}
                onChange={(e) => handleUrlChange(e.target.value)}
                placeholder="Paste Google Drive share link or direct image URL..."
                className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl bg-white text-sm text-slate-800 outline-none focus:border-pink-500 focus:ring-2 focus:ring-pink-100"
              />
              <p className="text-xs text-slate-400 mt-1.5">
                Tip: For Google Drive, set sharing to &quot;Anyone with the link&quot; — it auto-converts to an embeddable image.
              </p>
            </div>
          )}

          <div
            className="border-dashed border-2 rounded-2xl border-slate-200 hover:border-pink-300 bg-slate-50/70 mt-3 p-8 flex flex-col justify-center items-center text-slate-500 cursor-pointer transition"
            onClick={refHandle}
          >
            {!tempImgUrl ? (
              !isLoading ? (
                imageMode === "file" ? (
                  <>
                    <div className="p-3 rounded-2xl bg-pink-50 text-pink-600 mb-2">
                      <MdCloudUpload className="text-3xl" />
                    </div>
                    <p className="text-sm font-semibold text-slate-700">
                      Click here to upload an image
                    </p>
                    <p className="text-xs text-slate-400 mt-1 text-center">
                      Auto-compresses for free Firestore storage (or uses Cloudinary/ImgBB if configured)
                    </p>
                    <input
                      type="file"
                      accept="image/*"
                      ref={fileRef}
                      hidden
                      onChange={handleFileSelect}
                    />
                  </>
                ) : (
                  <p className="text-sm text-slate-400 text-center">
                    Image preview will appear here once you paste a valid URL above
                  </p>
                )
              ) : (
                <Loader />
              )
            ) : (
              <div className="relative flex flex-col items-center">
                <img
                  className="h-44 w-auto object-contain rounded-xl bg-white p-1 shadow-sm"
                  src={tempImgUrl}
                  alt="Product preview"
                />
                <button
                  type="button"
                  aria-label="Remove image"
                  onClick={deleteImage}
                  className="mt-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-50 text-red-600 hover:bg-red-100 text-xs font-semibold transition"
                >
                  <ImCross className="text-[10px]" /> Remove Image
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Price & Quantity */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
              Price (₹)
            </label>
            <div className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl border border-slate-200 focus-within:border-pink-500 focus-within:ring-2 focus-within:ring-pink-100">
              <FaRupeeSign className="text-slate-400" />
              <input
                required
                type="number"
                min={1}
                value={price > 0 ? price : ""}
                placeholder="499"
                className="w-full font-semibold text-slate-800 outline-none text-sm sm:text-base bg-transparent"
                onChange={(e) => setPrice(parseFloat(e.target.value) || 0)}
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
              Stock Quantity
            </label>
            <div className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl border border-slate-200 focus-within:border-pink-500 focus-within:ring-2 focus-within:ring-pink-100">
              <SiQuantcast className="text-slate-400" />
              <input
                required
                type="number"
                min={1}
                value={quantity > 0 ? quantity : ""}
                placeholder="10"
                className="w-full font-semibold text-slate-800 outline-none text-sm sm:text-base bg-transparent"
                onChange={(e) => setQuantity(parseFloat(e.target.value) || 0)}
              />
            </div>
          </div>
        </div>

        <button
          type="button"
          disabled={isLoading}
          className="w-full py-3 rounded-xl bg-pink-600 hover:bg-pink-700 disabled:opacity-50 text-white font-semibold text-base shadow-md shadow-pink-200 transition"
          onClick={saveDetails}
        >
          {isLoading ? "Saving Product..." : "Publish Product"}
        </button>
      </div>
    </div>
  );
};

export default CreateContainer;
