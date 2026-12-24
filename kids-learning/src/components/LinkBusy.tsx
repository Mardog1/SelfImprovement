"use client";

import { createPortal } from "react-dom";
import { useLinkStatus } from "next/link";
import KidLoading from "./KidLoading";

/** Put inside a Link: shows the loading screen while a slow connection keeps the next page waiting. */
export default function LinkBusy() {
  const { pending } = useLinkStatus();
  return pending ? createPortal(<KidLoading cover />, document.body) : null;
}
