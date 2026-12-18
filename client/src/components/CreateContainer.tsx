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
    <div className="h-full flex flex-col justify-center items-center w-full xl:mt-32">
      {alert && (
        <p
          className={`font-semibold text-xl mt-4 text-center ${
            isSuccessAlert ? "text-green-700" : "text-red-700"
          }`}
        >
          {alert}
        </p>
      )}

      <div className="p-4 border rounded-lg border-gray-500 w-[90%] md:w-[50%] bg-primary shadow-md">
        <div className="flex border-b border-gray-500 gap-2 text-lg py-1">
          <MdOutlineTitle className="text-2xl mb-0 text-textColor" />
          <input
            required
            className="bg-primary w-full text-textColor font-semibold outline-none"
            placeholder="Write product name"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
        </div>

        <select
          required
          value={category}
          className="py-2 px-2 border-2 hover:border-black rounded-lg mt-4 bg-white w-full text-textColor"
          onChange={(e) => setCategory(e.target.value)}
        >
          <option value="" hidden>
            Select Category
          </option>
          {categories &&
            categories.map((item) => (
              <option
                value={item.alt}
                key={item.id}
                className="text-headingColor text-lg p-2"
              >
                {item.alt}
              </option>
            ))}
        </select>

        <textarea
          rows={2}
          className="w-full mt-4 p-2 border border-gray-400 rounded-lg bg-white text-textColor outline-none text-sm"
          placeholder="Optional product description (material, size, highlights...)"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />

        {/* Toggle between free file upload and free Google Drive / URL */}
        <div className="flex gap-2 mt-4">
          <button
            type="button"
            onClick={() => setImageMode("file")}
            className={`flex-1 py-1.5 px-3 rounded-lg text-sm font-semibold border transition ${
              imageMode === "file"
                ? "bg-pink-700 text-white border-pink-700"
                : "bg-white text-textColor border-gray-300"
            }`}
          >
            Upload Image File
          </button>
          <button
            type="button"
            onClick={() => setImageMode("url")}
            className={`flex-1 py-1.5 px-3 rounded-lg text-sm font-semibold border transition flex items-center justify-center gap-1 ${
              imageMode === "url"
                ? "bg-pink-700 text-white border-pink-700"
                : "bg-white text-textColor border-gray-300"
            }`}
          >
            <MdLink className="text-lg" /> Google Drive / Image URL
          </button>
        </div>

        {imageMode === "url" && (
          <div className="mt-3">
            <input
              type="url"
              value={imageLinkInput}
              onChange={(e) => handleUrlChange(e.target.value)}
              placeholder="Paste Google Drive share link or direct image URL..."
              className="w-full p-2 border border-gray-400 rounded-lg bg-white text-sm text-textColor outline-none"
            />
            <p className="text-xs text-gray-500 mt-1">
              Tip: For Google Drive, set sharing to "Anyone with the link" — it auto-converts to an embeddable thumbnail URL.
            </p>
          </div>
        )}

        <div
          className="border-dotted border-2 rounded-lg border-textColor mt-4 p-8 flex flex-col justify-center items-center text-gray-500 cursor-pointer"
          onClick={refHandle}
        >
          {!tempImgUrl ? (
            !isLoading ? (
              imageMode === "file" ? (
                <>
                  <MdCloudUpload className="text-2xl" />
                  <p>Click here to Upload Image</p>
                  <p className="text-xs text-gray-400 mt-1">
                    Uses Cloudinary/ImgBB if configured, or auto-compresses for free Firestore storage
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
                <p className="text-sm text-gray-400">
                  Image preview will appear here once you paste a valid URL above
                </p>
              )
            ) : (
              <Loader />
            )
          ) : (
            <>
              <img
                className="h-[10rem] w-auto object-contain rounded"
                src={tempImgUrl}
                alt="Product preview"
              />
              <button
                type="button"
                aria-label="Remove image"
                onClick={deleteImage}
                className="mt-2 p-1 text-red-600 hover:text-red-800"
              >
                <ImCross />
              </button>
            </>
          )}
        </div>

        <div className="flex flex-col">
          <div className="text-textColor bg-primary mt-6 flex items-center border-b border-gray-500">
            <FaRupeeSign className="text-lg" />
            <input
              required
              type="number"
              min={1}
              value={price > 0 ? price : ""}
              placeholder="Enter Price"
              className="bg-primary px-2 font-semibold mb-2 text-md outline-none w-full"
              onChange={(e) => setPrice(parseFloat(e.target.value) || 0)}
            />
          </div>

          <div className="text-textColor bg-primary mt-6 flex items-center border-b border-gray-500">
            <SiQuantcast className="text-lg" />
            <input
              required
              type="number"
              min={1}
              value={quantity > 0 ? quantity : ""}
              placeholder="Enter Quantity"
              className="bg-primary px-2 font-semibold mb-2 text-md outline-none w-full"
              onChange={(e) => setQuantity(parseFloat(e.target.value) || 0)}
            />
          </div>
        </div>

        <div className="mt-6 flex justify-center">
          <button
            type="button"
            disabled={isLoading}
            className="bg-blue-500 hover:bg-blue-400 disabled:opacity-50 text-white font-bold py-2 px-4 border-b-4 border-blue-700 hover:border-blue-500 rounded"
            onClick={saveDetails}
          >
            {isLoading ? "Saving..." : "Save My Changes"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default CreateContainer;
