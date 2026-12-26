"use client";
import { usePathname } from "next/navigation";

/** Where the children's pages live: /kid for a family's own children, /try for guests without an account. */
export type KidBase = "/kid" | "/try";

export const useKidBase = (): KidBase => (/^\/try(\/|$)/.test(usePathname()) ? "/try" : "/kid");
