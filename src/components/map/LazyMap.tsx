"use client";

import dynamic from "next/dynamic";

/** Leaflet touches `window`, so the map only renders in the browser. */
const LazyMap = dynamic(() => import("./HotelMap"), {
  ssr: false,
  loading: () => <div className="h-full w-full animate-pulse bg-[#e9eef3]" />,
});

export default LazyMap;
