import type { Metadata } from "next";
import Builder from "../Builder";
import { brandName } from "../brand";

export const metadata: Metadata = {
  title: `สร้างเรซูเม่ | ${brandName}`,
  robots: { index: false, follow: true },
};

export default function BuilderPage() {
  return <Builder />;
}
