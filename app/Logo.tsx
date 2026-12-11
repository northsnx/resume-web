import Image from "next/image";
import Link from "next/link";
import { brandName } from "./brand";

export default function Logo() {
  return <Link href="/" aria-label={brandName + " หน้าแรก"} className="brand" prefetch={false}>
    <Image src="/brand.svg" width={35} height={37} alt="" loading="eager" />
    <span>{brandName.slice(0, -6)}<span>{brandName.slice(-6)}</span></span>
  </Link>;
}
