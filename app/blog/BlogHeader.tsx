import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import Logo from "../Logo";
import "./reader.css";

export default function BlogHeader({ href, label }: { href: string; label: string }) {
  return <header className="reader-nav">
    <div className="reader-nav-inner">
      <Logo/>
      <Link href={href} className="reader-back"><ArrowLeft size={16} aria-hidden="true"/>{label}</Link>
    </div>
  </header>;
}
