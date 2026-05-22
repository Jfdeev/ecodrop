import type { Partner, Benefit } from "@/db";

export type DashboardData = {
  user: { name: string };
  stats: { totalPoints: number; totalCount: number; totalKg: number };
  featuredPartners: Partner[];
  nearbyPartners: Partner[];
  benefits: Benefit[];
  recent: {
    id: string;
    points: number;
    weight: number;
    productType: string;
    createdAt: string;
    partnerName: string;
  }[];
};
