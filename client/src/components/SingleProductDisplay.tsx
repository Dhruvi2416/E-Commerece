import { useSelector, useDispatch } from "react-redux";
import { RootState } from "../redux-toolkit/store";
import { VscSmiley } from "react-icons/vsc";
import { addedToCart } from "../redux-toolkit/product/productSlice";
import { AiOutlineShoppingCart } from "react-icons/ai";
import {
  handleProductImageError,
  resolveProductImage,
} from "../utils/imageUtils";

const SingleProductDisplay = () => {
  const viewProduct = useSelector(
    (state: RootState) => state.product.viewProduct
  );
  const email = useSelector((state: RootState) => state.product.userEmail);
  const dispatch = useDispatch();

  const resolvedImage = resolveProductImage(
    viewProduct.imageUrl,
    viewProduct.category,
    viewProduct.id
  );

  const addToCartFunc = () => {
    dispatch(
      addedToCart({
        category: viewProduct.category,
        id: viewProduct.id,
        imageUrl: resolvedImage,
        price: viewProduct.price,
        qty: 1,
        title: viewProduct.title,
        description: viewProduct.description || "",
        email,
      })
    );
  };

  const cartedList = useSelector((state: RootState) => state.product.cartList);
  const exist = cartedList.some((item) => viewProduct.id === item.id);

  const productDescription =
    viewProduct.description?.trim() ||
    `Explore ${viewProduct.title} in our ${viewProduct.category} collection — quality-checked, affordably priced, and eligible for Free Delivery & Cash on Delivery.`;

  return (
    <div className="flex h-1/3 flex-col xl:flex-row xl:mt-32 justify-center items-center mx-11 shadow-lg shadow-gray-500 rounded-lg bg-gradient-to-r from-orange-200 via-pink-300 to-orange-300 gap-2 2xl:gap-1 p-4">
      <div className="flex w-full justify-center xl:justify-start mt-4 xl:mt-0">
        <img
          className="w-96 max-h-96 object-cover rounded-lg mb-4 xl:mb-0 px-2 sm:px-0 sm:shadow-lg sm:shadow-black-300"
          src={resolvedImage}
          onError={handleProductImageError(viewProduct.category, viewProduct.id)}
          alt={viewProduct.title}
        />
      </div>
      <div className="flex justify-center flex-col max-w-xl px-4">
        <span className="self-center xl:self-start px-3 py-1 rounded-full bg-pink-100 text-pink-700 text-xs font-semibold mb-2">
          {viewProduct.category}
        </span>

        <div className="text-headingColor text-xl lg:text-3xl xl:text-4xl font-semibold mt-2 mb-2 flex max-w-full items-center justify-center xl:justify-start">
          <p>{viewProduct.title}</p>
        </div>

        <h5 className="mb-2 text-xl lg:text-3xl xl:text-4xl font-bold tracking-tight text-textColor flex justify-center xl:justify-start">
          Price: ₹{" " + viewProduct.price}
        </h5>

        <p className="text-textColor md:text-left text-base lg:text-lg mt-4">
          {productDescription}
        </p>

        <div className="flex justify-center xl:justify-start">
          {exist ? (
            <div className="mt-8 mb-4">
              <button className="flex justify-center bg-pink-700 hover:bg-blue-800 rounded-lg px-3 py-2 mt-4 mb-4 w-56 text-lg text-white font-semibold">
                Added Successfully
                <VscSmiley className="text-xl ml-2 font-semibold mt-1" />
              </button>
            </div>
          ) : (
            <button
              onClick={addToCartFunc}
              className="flex justify-center bg-pink-700 hover:bg-blue-800 rounded-lg px-3 py-2 mt-4 mb-4 w-40 text-lg text-white font-semibold"
            >
              Add to Cart
              <AiOutlineShoppingCart className="text-xl ml-2 font-semibold mt-1" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default SingleProductDisplay;
