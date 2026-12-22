const TermsAndConditions = () => {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 md:py-16 inter-regular text-gray-700">
      <div className="border-b border-gray-200 pb-6 mb-8">
        <h1 className="text-2xl md:text-3xl inter-bold text-gray-900 uppercase tracking-wider">
          Terms & Conditions
        </h1>
        <p className="text-xs md:text-sm text-gray-500 mt-2">
          Last updated: December 2026
        </p>
      </div>

      <div className="space-y-8 text-sm md:text-base leading-relaxed">
        <section>
          <h2 className="text-base md:text-lg inter-bold text-gray-900 uppercase tracking-wide mb-2">
            1. General
          </h2>
          <p>
            By accessing and placing an order on DressTown, you agree to follow
            these Terms & Conditions. We reserve the right to update these terms
            at any time without prior notice.
          </p>
        </section>

        <section>
          <h2 className="text-base md:text-lg inter-bold text-gray-900 uppercase tracking-wide mb-2">
            2. Products & Pricing
          </h2>
          <p>
            All products are subject to availability. We try our best to display
            accurate colors, sizes, and descriptions, though slight variations may
            occur due to screen settings or lighting. Prices are listed in BDT
            (৳) and may change without notice.
          </p>
        </section>

        <section>
          <h2 className="text-base md:text-lg inter-bold text-gray-900 uppercase tracking-wide mb-2">
            3. Orders & Confirmation
          </h2>
          <p>
            After you place an order, we may call or message you to confirm the
            details before dispatching. DressTown reserves the right to cancel or
            refuse any order if there is a stock issue, pricing error, or
            suspicious activity.
          </p>
        </section>

        <section>
          <h2 className="text-base md:text-lg inter-bold text-gray-900 uppercase tracking-wide mb-2">
            4. Delivery & Payment
          </h2>
          <p>
            Delivery charges and estimated delivery times depend on your location
            (inside or outside Dhaka) and are shown at checkout. Please inspect
            your parcel upon arrival in front of the delivery rider.
          </p>
        </section>

        <section>
          <h2 className="text-base md:text-lg inter-bold text-gray-900 uppercase tracking-wide mb-2">
            5. Returns & Exchanges
          </h2>
          <p>
            If you receive a damaged, defective, or wrong item, please notify us
            immediately after delivery with photos or video proof. Items eligible
            for exchange must be unused, unwashed, and in their original
            packaging with tags intact.
          </p>
        </section>

        <section>
          <h2 className="text-base md:text-lg inter-bold text-gray-900 uppercase tracking-wide mb-2">
            6. Contact Information
          </h2>
          <p>
            For any questions regarding orders, deliveries, or these terms,
            please contact DressTown customer support via our Contact page.
          </p>
        </section>
      </div>
    </div>
  );
};

export default TermsAndConditions;