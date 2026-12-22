const PrivacyPolicy = () => {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 md:py-16 inter-regular text-gray-700">
      <div className="border-b border-gray-200 pb-6 mb-8">
        <h1 className="text-2xl md:text-3xl inter-bold text-gray-900 uppercase tracking-wider">
          Privacy Policy
        </h1>
        <p className="text-xs md:text-sm text-gray-500 mt-2">
          Last updated: December 2026
        </p>
      </div>

      <div className="space-y-8 text-sm md:text-base leading-relaxed">
        <section>
          <h2 className="text-base md:text-lg inter-bold text-gray-900 uppercase tracking-wide mb-2">
            1. Information We Collect
          </h2>
          <p>
            When you place an order or browse DressTown, we may collect your name,
            phone number, delivery address, email address, and order details. We
            also use basic cookies and analytics tools (such as Facebook Pixel) to
            improve your shopping experience and show relevant offers.
          </p>
        </section>

        <section>
          <h2 className="text-base md:text-lg inter-bold text-gray-900 uppercase tracking-wide mb-2">
            2. How We Use Your Information
          </h2>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>To process, confirm, and deliver your orders.</li>
            <li>To contact you regarding order updates, support, or inquiries.</li>
            <li>To improve our website, products, and customer service.</li>
            <li>To prevent fraudulent transactions and keep our store secure.</li>
          </ul>
        </section>

        <section>
          <h2 className="text-base md:text-lg inter-bold text-gray-900 uppercase tracking-wide mb-2">
            3. Sharing Your Information
          </h2>
          <p>
            We do not sell or rent your personal information. We only share
            necessary details (such as your name, phone number, and address) with
            trusted delivery partners to complete your shipment.
          </p>
        </section>

        <section>
          <h2 className="text-base md:text-lg inter-bold text-gray-900 uppercase tracking-wide mb-2">
            4. Data Security
          </h2>
          <p>
            We take reasonable precautions to protect your personal information
            and keep it safe from unauthorized access or misuse.
          </p>
        </section>

        <section>
          <h2 className="text-base md:text-lg inter-bold text-gray-900 uppercase tracking-wide mb-2">
            5. Contact Us
          </h2>
          <p>
            If you have any questions about this Privacy Policy or want to update
            or remove your personal information, please reach out to us through
            our Contact page or official Facebook/WhatsApp support.
          </p>
        </section>
      </div>
    </div>
  );
};

export default PrivacyPolicy;