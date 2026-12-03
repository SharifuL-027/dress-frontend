import { useState } from 'react';
import { Link } from 'react-router';
import { useCart } from '../../context/CartContext'; 
import toast from 'react-hot-toast';
import { trackAddToCart } from '../../utils/gtmEvents';
import QuickAddModal from './QuickAddModal';

const ProductCard = ({ product }) => {
  const { addToCart, toggleWishlist, wishlist } = useCart(); 
  const [isQuickModalOpen, setIsQuickModalOpen] = useState(false);
  
  // স্টক ও উইশলিস্ট চেক করা
  const isOutOfStock = product.totalStock === 0 || product.stock === 0;
  const isWishlisted = wishlist?.some((item) => item._id === product._id);

  const handleAddToCart = (e) => {
    e.preventDefault(); 
    e.stopPropagation(); // লিংকে ক্লিক পড়া রোধ করবে
    
    if (isOutOfStock) {
      toast.error("Sorry, this product is currently out of stock!");
      return;
    }

    // প্রোডাক্টে সাইজ বা কালার থাকলে Quick-View মোডাল ওপেন হবে
    if ((product.sizes && product.sizes.length > 0) || (product.colors && product.colors.length > 0)) {
      setIsQuickModalOpen(true);
      return;
    }

    // কোনো সাইজ/কালার না থাকলে সরাসরি কার্টে যোগ হবে
    const cartItem = {
      ...product,
      price: product.discountPrice || product.regularPrice || product.price || 0,
      size: 'Standard',
      color: 'Default',
      qty: 1,
      maxStock: product.totalStock || product.stock 
    };
    addToCart(cartItem);
    trackAddToCart(cartItem);
  };

  const handleToggleWishlist = (e) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWishlist(product);
  };

  // প্রাইস ক্যালকুলেশন
  const regularPrice = product.regularPrice || product.price || 0;
  const discountPrice = product.discountPrice;
  const hasDiscount = discountPrice && discountPrice < regularPrice;
  
  const discountPercent = hasDiscount 
    ? Math.round(((regularPrice - discountPrice) / regularPrice) * 100) 
    : 0;

  const mainImage = product.images?.[0]?.url || 'https://via.placeholder.com/400x500?text=No+Image';
  const hoverImage = product.images?.[1]?.url || mainImage;

  return (
    <>
      <div className="bg-white group transition-all duration-300 hover:shadow-[0_10px_30px_-15px_rgba(0,0,0,0.15)] flex flex-col relative rounded-none overflow-hidden border border-gray-100/80 hover:border-red-100">
        
        {/* ========================================== */}
        {/* PRODUCT IMAGE SECTION */}
        {/* ========================================== */}
        <div className="relative aspect-square bg-gray-50 overflow-hidden">
          <Link to={`/product/${product._id}`} className="block w-full h-full">
            
            {/* Base Image */}
            <img 
              src={mainImage} 
              alt={product.name} 
              className="absolute inset-0 w-full h-full object-cover transition-all duration-300 ease-in-out md:group-hover:opacity-0 md:group-hover:scale-105"
            />
            
            {/* Hover Overlay Image (Desktop only effect) */}
            <img 
              src={hoverImage} 
              alt={product.name} 
              className={`hidden md:block absolute inset-0 w-full h-full object-cover transition-all duration-300 ease-in-out opacity-0 scale-95 group-hover:opacity-100 group-hover:scale-100 ${hoverImage === mainImage ? 'brightness-95' : ''}`}
            />
            
            {/* Subtle Dark Overlay (Desktop only) */}
            <div className="hidden md:block absolute inset-0 bg-black/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          </Link>
          
          {/* ================= OUT OF STOCK BADGE ================= */}
          {isOutOfStock && (
            <div className="absolute inset-0 bg-white/40 backdrop-blur-[2px] flex items-center justify-center z-30 pointer-events-none">
              <span className="bg-black text-white px-3 py-1.5 md:px-5 md:py-2.5 text-[9px] md:text-[11px] inter-bold uppercase tracking-[0.2em] shadow-lg rounded-sm">
                Out of Stock
              </span>
            </div>
          )}

          {/* Sale/Discount Badge (Top-Left) */}
          {hasDiscount && !isOutOfStock && (
            <div className="absolute top-2 left-2 md:top-3 md:left-3 bg-red-600/95 backdrop-blur-sm text-white text-[9px] md:text-[10px] font-bold px-2 py-1 md:px-2.5 md:py-1.5 rounded-md uppercase tracking-widest shadow-sm z-20">
              -{discountPercent}%
            </div>
          )}

          {/* Wishlist Button (Top-Right Corner) */}
          <button 
            onClick={handleToggleWishlist}
            title={isWishlisted ? "Remove from Wishlist" : "Add to Wishlist"}
            className={`absolute top-2 right-2 md:top-3 md:right-3 w-8 h-8 md:w-9 md:h-9 rounded-full flex items-center justify-center transition-all duration-300 shadow-[0_4px_12px_rgba(0,0,0,0.1)] z-20 cursor-pointer hover:scale-110 ${
              isWishlisted
                ? 'bg-red-600 text-white opacity-100 translate-y-0'
                : 'bg-white/95 text-gray-700 hover:bg-red-600 hover:text-white opacity-100 translate-y-0 md:opacity-0 md:-translate-y-2 md:group-hover:opacity-100 md:group-hover:translate-y-0'
            }`}
          >
            <svg
              className="w-3.5 h-3.5 md:w-4 md:h-4"
              fill={isWishlisted ? "currentColor" : "none"}
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.7" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
            </svg>
          </button>
        </div>

        {/* Product Details & Bottom Add to Cart Section */}
        <div className="p-3 md:p-4 flex flex-col grow text-center bg-white z-10">
          <p className="text-[9px] md:text-[10px] text-gray-400 inter-bold uppercase tracking-[0.2em] mb-1 md:mb-1.5 truncate px-1">
            {product.category?.name || 'Category'}
          </p>
          
          <Link to={`/product/${product._id}`} className="block flex-grow">
            <h3 className={`text-[11px] md:text-[13px] inter-bold line-clamp-1 transition-colors mb-1.5 md:mb-2 ${isOutOfStock ? 'text-gray-400' : 'text-gray-900 hover:text-red-600'}`}>
              {product.name}
            </h3>
          </Link>
          
          {/* Pricing Area */}
          <div className="flex items-center justify-center gap-2 md:gap-2.5 mt-auto mb-3 flex-wrap">
            <span className={`text-[13px] md:text-[15px] inter-bold ${isOutOfStock ? 'text-gray-400' : 'text-red-600'}`}>
              ৳{hasDiscount ? discountPrice : regularPrice}
            </span>
            
            {hasDiscount && (
              <span className="text-[10px] md:text-[12px] inter-medium text-gray-400 line-through decoration-gray-400 decoration-1">
                ৳{regularPrice}
              </span>
            )}
          </div>

          {/* Bottom Add to Cart Button (Card Hover -> Base Red Color) */}
          <button
            onClick={handleAddToCart}
            disabled={isOutOfStock}
            className={`w-full py-2 md:py-2.5 px-3 rounded-sm border text-[10px] md:text-[11px] inter-bold uppercase tracking-widest flex items-center justify-center gap-1.5 md:gap-2 transition-all duration-300 ${
              isOutOfStock
                ? 'border-gray-200 bg-gray-100 text-gray-400 cursor-not-allowed'
                : 'border-red-600 text-red-600 bg-white md:group-hover:bg-red-600 md:group-hover:text-white hover:!bg-red-700 hover:!border-red-700 hover:!text-white active:bg-red-600 active:text-white cursor-pointer shadow-xs'
            }`}
          >
            <svg className="w-3.5 h-3.5 md:w-4 md:h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
            </svg>
            <span>{isOutOfStock ? "Out of Stock" : "Add to Cart"}</span>
          </button>
        </div>

      </div>

      {/* Quick Size/Color Selection Modal */}
      <QuickAddModal
        product={product}
        isOpen={isQuickModalOpen}
        onClose={() => setIsQuickModalOpen(false)}
      />
    </>
  );
};

export default ProductCard;