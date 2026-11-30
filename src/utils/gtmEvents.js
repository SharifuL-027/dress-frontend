// ইউনিক Event ID জেনারেটর (Browser Pixel ও Server CAPI Deduplication-এর জন্য)
const generateEventId = (prefix = "evt") => {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
};

export const pushToDataLayer = (payload) => {
  if (typeof window === "undefined") return;
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push(payload);
};

// ১. প্রোডাক্ট ডিটেইলস দেখলে (ViewContent / view_item)
export const trackViewItem = (product) => {
  if (!product) return;
  const price = Number(product.discountPrice || product.regularPrice || 0);

  pushToDataLayer({ ecommerce: null }); // আগের ই-কমার্স অবজেক্ট ক্লিয়ার করা
  pushToDataLayer({
    event: "view_item",
    event_id: generateEventId("view"),
    ecommerce: {
      currency: "BDT",
      value: price,
      items: [
        {
          item_id: product.sku || product._id,
          item_name: product.name,
          item_brand: product.brand || "DressTown",
          item_category: product.category?.name || "",
          price: price,
          quantity: 1,
        },
      ],
    },
  });
};

// ২. Add to Cart করলে (AddToCart / add_to_cart)
export const trackAddToCart = (item) => {
  if (!item) return;
  const price = Number(item.price || item.discountPrice || item.regularPrice || 0);
  const qty = Number(item.qty || 1);

  pushToDataLayer({ ecommerce: null });
  pushToDataLayer({
    event: "add_to_cart",
    event_id: generateEventId("atc"),
    ecommerce: {
      currency: "BDT",
      value: price * qty,
      items: [
        {
          item_id: item.sku || item._id,
          item_name: item.name,
          item_variant: `${item.color || ""} ${item.size || ""}`.trim(),
          price: price,
          quantity: qty,
        },
      ],
    },
  });
};

// ৩. Checkout পেজে গেলে (InitiateCheckout / begin_checkout)
export const trackBeginCheckout = (cartItems = [], totalAmount = 0) => {
  pushToDataLayer({ ecommerce: null });
  pushToDataLayer({
    event: "begin_checkout",
    event_id: generateEventId("chk"),
    ecommerce: {
      currency: "BDT",
      value: Number(totalAmount),
      items: cartItems.map((item) => ({
        item_id: item.sku || item._id,
        item_name: item.name,
        item_variant: `${item.color || ""} ${item.size || ""}`.trim(),
        price: Number(item.price || 0),
        quantity: Number(item.qty || 1),
      })),
    },
  });
};

// ৪. অর্ডার কনফার্ম হলে (Purchase / purchase) + Server CAPI-এর জন্য User Data
export const trackPurchase = ({ orderId, totalAmount, shipping = 0, items = [], customer = {} }) => {
  pushToDataLayer({ ecommerce: null });
  pushToDataLayer({
    event: "purchase",
    event_id: `order_${orderId}`, // অর্ডার আইডি দিয়েই Deduplication হবে
    user_data: {
      em: customer.email || "",
      ph: customer.phone || "",
      fn: customer.name || "",
      ct: customer.city || "Dhaka",
      country: "bd",
    },
    ecommerce: {
      transaction_id: orderId,
      currency: "BDT",
      value: Number(totalAmount),
      shipping: Number(shipping),
      items: items.map((item) => ({
        item_id: item.sku || item._id || item.product,
        item_name: item.name,
        item_variant: `${item.color || ""} ${item.size || ""}`.trim(),
        price: Number(item.price || 0),
        quantity: Number(item.qty || 1),
      })),
    },
  });
};