import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { Link } from "react-router";
import { useCart } from "../../context/CartContext";
import { trackAddToCart } from "../../utils/gtmEvents";
import toast from "react-hot-toast";

const QuickAddModal = ({ product, isOpen, onClose }) => {
  const { addToCart } = useCart();

  const [selectedColor, setSelectedColor] = useState("");
  const [selectedSize, setSelectedSize] = useState("");
  const [qty, setQty] = useState(1);
  const [showSizeChart, setShowSizeChart] = useState(false);
  const [sizeUnit, setSizeUnit] = useState("in");

  // মোডাল ওপেন হলে ডিফল্ট কালার, সাইজ ও কোয়ান্টিটি সেট করা
  useEffect(() => {
    if (isOpen && product) {
      setSelectedColor(product.colors?.length > 0 ? product.colors[0] : "");
      setSelectedSize(product.sizes?.length > 0 ? product.sizes[0] : "");
      setQty(1);
      setShowSizeChart(false);
      document.body.style.overflow = "hidden";
    }
    return () => {
      document.body.style.overflow = "auto";
    };
  }, [isOpen, product]);

  // ESC চাপলে মোডাল বন্ধ হওয়া
  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === "Escape") onClose();
    };
    if (isOpen) window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, [isOpen, onClose]);

  if (!isOpen || !product) return null;

  // ডাইনামিক স্টক হিসাব
  const getCurrentStock = () => {
    if (product.variants?.length > 0 && selectedColor && selectedSize) {
      const variant = product.variants.find(
        (v) =>
          v.color.toLowerCase() === selectedColor.toLowerCase() &&
          v.size.toLowerCase() === selectedSize.toLowerCase()
      );
      return variant ? variant.stock : 0;
    }
    return product.totalStock ?? product.stock ?? 0;
  };

  const currentStock = getCurrentStock();
  const variantLabel = `${selectedColor} ${selectedSize}`.trim();

  const regularPrice = product.regularPrice || product.price || 0;
  const discountPrice = product.discountPrice;
  const hasDiscount = discountPrice && discountPrice < regularPrice;
  const finalPrice = hasDiscount ? discountPrice : regularPrice;
  const mainImage =
    product.images?.[0]?.url || "https://via.placeholder.com/400x500?text=No+Image";

  // কোয়ান্টিটি পরিবর্তন
  const handleQtyChange = (type) => {
    if (type === "increment") {
      if (qty < currentStock) {
        setQty((prev) => prev + 1);
      } else {
        toast.error(`Only ${currentStock} items available!`);
      }
    } else {
      if (qty > 1) setQty((prev) => prev - 1);
    }
  };

  // কার্টে যোগ করা
  const handleConfirmAddToCart = () => {
    if (currentStock === 0) {
      return toast.error(`Sorry, ${variantLabel || "this item"} is out of stock!`);
    }
    if (product.colors?.length > 0 && !selectedColor) {
      return toast.error("Please select a color!");
    }
    if (product.sizes?.length > 0 && !selectedSize) {
      return toast.error("Please select a size!");
    }
    if (qty > currentStock) {
      return toast.error(`Only ${currentStock} items left in stock.`);
    }

    const cartItem = {
      ...product,
      price: finalPrice,
      qty: qty,
      size: selectedSize || "Standard",
      color: selectedColor || "Default",
      maxStock: currentStock,
    };

    addToCart(cartItem);
    trackAddToCart(cartItem);
    onClose();
  };

  // সাইজ চার্ট টেবিল রেন্ডারার (Inches / CM)
  const formatMeasurement = (val, colIndex) => {
    if (colIndex === 0 || sizeUnit === "in") return val;
    return val.replace(/(\d+(\.\d+)?)/g, (match) => {
      const num = parseFloat(match);
      if (isNaN(num)) return match;
      const cm = Math.round(num * 2.54 * 10) / 10;
      return cm % 1 === 0 ? cm.toString() : cm.toFixed(1);
    });
  };

  const renderSizeChart = (chartText) => {
    if (!chartText) return null;
    const lines = chartText
      .split("\n")
      .map((l) => l.trim())
      .filter((l) => l !== "");
    let delimiter = lines.some((l) => l.includes("|"))
      ? "|"
      : lines.some((l) => l.includes(","))
      ? ","
      : null;

    if (!delimiter) {
      return (
        <p className="text-xs text-gray-600 whitespace-pre-wrap">{chartText}</p>
      );
    }

    const parsedRows = lines
      .map((line) => {
        let clean = line;
        if (delimiter === "|" && clean.startsWith("|")) clean = clean.substring(1);
        if (delimiter === "|" && clean.endsWith("|")) clean = clean.slice(0, -1);
        return clean.split(delimiter).map((c) => c.trim());
      })
      .filter(
        (row) =>
          !row.every((c) => c.replace(/-/g, "").trim() === "") &&
          row.some((c) => c !== "")
      );

    if (parsedRows.length < 2) return null;

    return (
      <div className="overflow-x-auto border border-gray-200 rounded-sm mt-2">
        <table className="w-full text-left border-collapse text-[11px]">
          <thead>
            <tr className="bg-gray-100 text-gray-800 inter-bold uppercase">
              {parsedRows[0].map((h, i) => (
                <th key={i} className="p-2 border-b border-gray-200 whitespace-nowrap">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {parsedRows.slice(1).map((row, rIdx) => (
              <tr key={rIdx} className="border-b border-gray-100 last:border-0">
                {row.map((cell, cIdx) => (
                  <td
                    key={cIdx}
                    className={`p-2 whitespace-nowrap ${
                      cIdx === 0 ? "inter-bold text-gray-900 bg-gray-50" : "text-gray-600"
                    }`}
                  >
                    {formatMeasurement(cell, cIdx)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  };

  return createPortal(
    <div
      onClick={onClose}
      className="fixed inset-0 z-999 bg-black/60 backdrop-blur-[2px] flex items-center justify-center p-3 sm:p-4 animate-fade-in"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white w-full max-w-2xl rounded-lg shadow-2xl overflow-hidden border border-gray-200 relative"
      >
        {/* ================= TOP DARK HEADER ================= */}
        <div className="bg-[#232323] text-white px-5 py-3.5 flex items-center justify-between">
          <h3 className="text-xs sm:text-sm inter-bold uppercase tracking-[0.18em]">
            Choose Options
          </h3>
          <button
            onClick={onClose}
            className="text-gray-300 hover:text-white transition-colors text-xl leading-none cursor-pointer p-1"
            aria-label="Close modal"
          >
            &times;
          </button>
        </div>

        {/* ================= MODAL BODY ================= */}
        <div className="p-4 sm:p-6 max-h-[85vh] overflow-y-auto">
          <div className="flex flex-col sm:flex-row gap-5 sm:gap-6">
            {/* Left: Product Image */}
            <div className="w-full sm:w-52 md:w-60 shrink-0">
              <div className="aspect-square w-full bg-gray-50 border border-gray-200 rounded-md overflow-hidden shadow-xs">
                <img
                  src={mainImage}
                  alt={product.name}
                  className="w-full h-full object-cover"
                />
              </div>
              <Link
                to={`/product/${product._id}`}
                onClick={onClose}
                className="block text-center text-[10px] inter-bold uppercase tracking-widest text-gray-500 hover:text-red-600 mt-2.5 transition-colors underline underline-offset-4"
              >
                View Full Details &rarr;
              </Link>
            </div>

            {/* Right: Product Title, Price, Color & Size */}
            <div className="flex-1 flex flex-col justify-between min-w-0">
              <div>
                <h2 className="text-base sm:text-lg inter-bold text-gray-900 leading-snug mb-1.5">
                  {product.name}
                </h2>

                <div className="flex items-center gap-2.5 mb-4">
                  <span className="text-xl sm:text-2xl inter-bold text-red-600">
                    ৳{finalPrice}
                  </span>
                  {hasDiscount && (
                    <span className="text-xs sm:text-sm inter-medium text-gray-400 line-through">
                      ৳{regularPrice}
                    </span>
                  )}
                </div>

                {/* Color Selection */}
                {product.colors?.length > 0 && (
                  <div className="mb-4">
                    <p className="text-[10px] inter-bold text-gray-500 uppercase tracking-widest mb-2">
                      Select Color:{" "}
                      <span className="text-gray-900">{selectedColor}</span>
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {product.colors.map((color, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => {
                            setSelectedColor(color);
                            setQty(1);
                          }}
                          className={`px-3 py-1.5 text-[11px] inter-bold uppercase tracking-wider border rounded-sm transition-all cursor-pointer ${
                            selectedColor === color
                              ? "bg-gray-900 text-white border-gray-900 shadow-xs"
                              : "bg-white text-gray-700 border-gray-300 hover:border-gray-900"
                          }`}
                        >
                          {color}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Size Selection + Size Chart Toggle */}
                {product.sizes?.length > 0 && (
                  <div className="mb-4">
                    <div className="flex items-center justify-between mb-2">
                      <p className="text-[10px] inter-bold text-gray-500 uppercase tracking-widest">
                        Select Size:{" "}
                        <span className="text-gray-900">{selectedSize}</span>
                      </p>

                      {product.sizeChart && (
                        <button
                          type="button"
                          onClick={() => setShowSizeChart((prev) => !prev)}
                          className="text-[10px] inter-bold uppercase tracking-wider text-gray-700 hover:text-red-600 border border-gray-300 px-2.5 py-0.5 rounded-sm transition-colors cursor-pointer"
                        >
                          {showSizeChart ? "Hide Size Chart" : "Size Chart"}
                        </button>
                      )}
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {product.sizes.map((size, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => {
                            setSelectedSize(size);
                            setQty(1);
                          }}
                          className={`min-w-9 h-9 px-2.5 flex items-center justify-center text-[11px] inter-bold uppercase border rounded-sm transition-all cursor-pointer ${
                            selectedSize === size
                              ? "bg-gray-900 text-white border-gray-900 shadow-xs"
                              : "bg-white text-gray-700 border-gray-300 hover:border-gray-900"
                          }`}
                        >
                          {size}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Expandable Size Chart */}
                {showSizeChart && product.sizeChart && (
                  <div className="mb-4 bg-gray-50 p-3 border border-gray-200 rounded-sm">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-[10px] inter-bold uppercase tracking-wider text-gray-600">
                        Measurement Guide
                      </span>
                      <div className="inline-flex border border-gray-300 rounded-sm overflow-hidden bg-white">
                        <button
                          type="button"
                          onClick={() => setSizeUnit("in")}
                          className={`px-2 py-0.5 text-[9px] inter-bold uppercase cursor-pointer ${
                            sizeUnit === "in"
                              ? "bg-gray-900 text-white"
                              : "text-gray-600"
                          }`}
                        >
                          IN
                        </button>
                        <button
                          type="button"
                          onClick={() => setSizeUnit("cm")}
                          className={`px-2 py-0.5 text-[9px] inter-bold uppercase cursor-pointer ${
                            sizeUnit === "cm"
                              ? "bg-gray-900 text-white"
                              : "text-gray-600"
                          }`}
                        >
                          CM
                        </button>
                      </div>
                    </div>
                    {renderSizeChart(product.sizeChart)}
                  </div>
                )}

                {/* Stock Status */}
                <div className="mt-2">
                  <span
                    className={`inline-block text-[10px] inter-bold uppercase tracking-widest px-2.5 py-1 rounded-sm border ${
                      currentStock > 0
                        ? "bg-green-50 text-green-700 border-green-200"
                        : "bg-red-50 text-red-700 border-red-200"
                    }`}
                  >
                    {currentStock > 0
                      ? `${currentStock} In Stock`
                      : "Out of Stock"}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* ================= BOTTOM BAR: QUANTITY + ADD TO CART ================= */}
          <div className="mt-6 pt-4 border-t border-gray-200 flex items-center gap-3">
            {/* Quantity Box */}
            <div className="flex items-center border border-gray-300 rounded-md h-11 md:h-12 bg-white shrink-0">
              <button
                type="button"
                onClick={() => handleQtyChange("decrement")}
                className="w-10 h-full text-gray-600 hover:bg-gray-100 hover:text-black inter-bold cursor-pointer rounded-l-md"
              >
                −
              </button>
              <span className="w-10 text-center text-xs md:text-sm inter-bold text-gray-900">
                {qty}
              </span>
              <button
                type="button"
                onClick={() => handleQtyChange("increment")}
                className="w-10 h-full text-gray-600 hover:bg-gray-100 hover:text-black inter-bold cursor-pointer rounded-r-md"
              >
                +
              </button>
            </div>

            {/* Add to Cart Button (Base Red Color) */}
            <button
              type="button"
              onClick={handleConfirmAddToCart}
              disabled={currentStock === 0}
              className={`flex-1 h-11 md:h-12 rounded-md text-xs md:text-sm inter-bold uppercase tracking-widest flex items-center justify-center gap-2 transition-all shadow-md ${
                currentStock === 0
                  ? "bg-gray-200 text-gray-400 cursor-not-allowed"
                  : "bg-red-600 hover:bg-red-700 text-white cursor-pointer"
              }`}
            >
              <svg
                className="w-4 h-4 shrink-0"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"
                />
              </svg>
              <span>
                {currentStock === 0 ? "Out of Stock" : "Add to Cart"}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
};

export default QuickAddModal;