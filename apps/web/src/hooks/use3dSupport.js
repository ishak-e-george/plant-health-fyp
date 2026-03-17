import { useEffect, useState } from "react";

function detect3dSupport() {
  if (typeof window === "undefined" || typeof navigator === "undefined") {
    return true;
  }

  const isSmallScreen = window.matchMedia("(max-width: 900px)").matches;
  const isCoarsePointer = window.matchMedia("(pointer: coarse)").matches;
  const lowMemory = navigator.deviceMemory && navigator.deviceMemory <= 4;
  const lowCpu = navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4;

  return !(isSmallScreen || isCoarsePointer || lowMemory || lowCpu);
}

export default function use3dSupport() {
  const [supports3d, setSupports3d] = useState(detect3dSupport);

  useEffect(() => {
    function handleChange() {
      setSupports3d(detect3dSupport());
    }

    const mediaQuery = window.matchMedia("(max-width: 900px)");
    mediaQuery.addEventListener("change", handleChange);
    window.addEventListener("resize", handleChange);

    return () => {
      mediaQuery.removeEventListener("change", handleChange);
      window.removeEventListener("resize", handleChange);
    };
  }, []);

  return supports3d;
}
