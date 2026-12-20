"use client";

import { useEffect, useState } from "react";

export default function PaolaLanding() {
  const [markup, setMarkup] = useState("");
  useEffect(() => {
    let live = true;
    fetch("/paola-landing.html")
      .then((response) => response.text())
      .then((html) => { if (live) setMarkup(html); });
    return () => { live = false; };
  }, []);
  useEffect(() => {
    if (!markup) return;
    const script = document.createElement("script");
    script.src = "/paola.js";
    script.async = false;
    document.body.appendChild(script);
    return () => script.remove();
  }, [markup]);
  return <div className="paola-landing" dangerouslySetInnerHTML={{ __html: markup }} />;
}
