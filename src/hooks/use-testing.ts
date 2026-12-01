import { useEffect, useState } from "react";
import { DEFAULT_TESTING, type Testing } from "@/lib/dayRules";
import { watchTesting } from "@/lib/testingSwitches";

/** The two testing switches (Career Hub, Prompts), live for every screen. */
export function useTesting(): Testing {
  const [t, setT] = useState<Testing>(DEFAULT_TESTING);
  useEffect(() => watchTesting(setT), []);
  return t;
}
