"use client";
import { AsyncPage } from "@/components/async-page";
import { RegisterDetailPage } from "@/components/registers/register-pages";

export default function Page() {
  return <AsyncPage render={async (sp) => <RegisterDetailPage registerKey="risks" id={sp.get("id") ?? ""} />} />;
}
