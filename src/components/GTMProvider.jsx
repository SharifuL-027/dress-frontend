import { useEffect, useRef } from "react";
import { useLocation } from "react-router";
import { useSiteSettings } from "../hooks/useSiteSettings";

const GTMProvider = ({ children }) => {
  const location = useLocation();
  const { settings } = useSiteSettings();
  const initializedGtmId = useRef(null);

  const gtmId = settings?.gtmId?.trim();

  // ১. ডাটাবেজ থেকে GTM ID পেলে DOM-এ ডাইনামিকভাবে ইনজেক্ট করা
  useEffect(() => {
    if (!gtmId || initializedGtmId.current === gtmId) return;

    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({
      "gtm.start": new Date().getTime(),
      event: "gtm.js",
    });

    // Head Script ইনজেক্ট
    const script = document.createElement("script");
    script.id = "dynamic-gtm-script";
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtm.js?id=${gtmId}`;
    document.head.appendChild(script);

    // Body Noscript ইনজেক্ট
    const noscript = document.createElement("noscript");
    noscript.id = "dynamic-gtm-noscript";
    const iframe = document.createElement("iframe");
    iframe.src = `https://www.googletagmanager.com/ns.html?id=${gtmId}`;
    iframe.height = "0";
    iframe.width = "0";
    iframe.style.display = "none";
    iframe.style.visibility = "hidden";
    noscript.appendChild(iframe);
    document.body.insertBefore(noscript, document.body.firstChild);

    initializedGtmId.current = gtmId;

    return () => {
      const existingScript = document.getElementById("dynamic-gtm-script");
      const existingNoscript = document.getElementById("dynamic-gtm-noscript");
      if (existingScript) existingScript.remove();
      if (existingNoscript) existingNoscript.remove();
      initializedGtmId.current = null;
    };
  }, [gtmId]);

  // ২. React Router SPA পেজ পরিবর্তনে Virtual Pageview পাঠানো
  useEffect(() => {
    if (!gtmId) return;

    // SEO কম্পোনেন্ট টাইটেল আপডেট করার জন্য সামান্য ডিলে
    const timer = setTimeout(() => {
      window.dataLayer = window.dataLayer || [];
      window.dataLayer.push({
        event: "virtual_pageview",
        page_path: location.pathname + location.search,
        page_title: document.title,
      });
    }, 100);

    return () => clearTimeout(timer);
  }, [location.pathname, location.search, gtmId]);

  return children;
};

export default GTMProvider;