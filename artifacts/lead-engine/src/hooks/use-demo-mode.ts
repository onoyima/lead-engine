import { useState, useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";

export function useDemoMode() {
  const [showDemo, setShowDemo] = useState<boolean>(() => {
    const saved = localStorage.getItem("show_demo_data");
    return saved === null ? true : saved === "true";
  });
  
  const qc = useQueryClient();

  const toggle = (val: boolean) => {
    setShowDemo(val);
    localStorage.setItem("show_demo_data", String(val));
    // Invalidate all queries to force reload with new filters
    qc.invalidateQueries();
  };

  return { showDemo, toggle };
}
