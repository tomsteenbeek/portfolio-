"use client";
import { AsyncPage } from "@/components/async-page";
import { RegisterListPage } from "@/components/registers/register-pages";

export default function Page() {
  return <AsyncPage render={async () => <RegisterListPage registerKey="decisions" />} />;
}
