"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";

/** Het pijleroverzicht is opgegaan in Strategie. */
export default function PillarsRedirect() {
  const router = useRouter();
  useEffect(() => { router.replace("/strategie"); }, [router]);
  return <div><h1 className="text-[26px] font-semibold">Strategie</h1><p className="text-sm text-muted">Doorsturen naar Strategie…</p></div>;
}
