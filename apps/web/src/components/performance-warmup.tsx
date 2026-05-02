"use client";

import React from "react";
import { warmPublicData } from "@/lib/api";

export function PerformanceWarmup() {
  React.useEffect(() => {
    warmPublicData();
  }, []);

  return null;
}
