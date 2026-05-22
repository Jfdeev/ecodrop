import type { Metadata } from "next";
import { ScanClient } from "./scan-client";

export const metadata: Metadata = {
  title: "Descartar — EcoDrop",
};

export default function ScanPage() {
  return <ScanClient />;
}
