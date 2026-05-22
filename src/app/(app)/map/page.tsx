import type { Metadata } from "next";
import { db, partners } from "@/db";
import { MapClient } from "./map-client";

export const metadata: Metadata = {
  title: "Mapa — EcoDrop",
};

export default async function MapPage() {
  const all = await db.select().from(partners);
  return <MapClient partners={all} />;
}
