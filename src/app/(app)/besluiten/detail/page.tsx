"use client";
import { AsyncPage } from "@/components/async-page";
import { RegisterDetailPage } from "@/components/registers/register-pages";

export default function Page() {
  return <AsyncPage render={async (sp) => <RegisterDetailPage registerKey="decisions" id={sp.get("id") ?? ""} />} />;
}
