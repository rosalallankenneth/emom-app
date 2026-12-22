import Image from "next/image";
import Link from "next/link";
import mark from "@/app/icon.svg";
import { APP_NAME } from "@/lib/brand";

export default function Brand({ centered = false }: { centered?: boolean }) {
  const size = centered ? 44 : 40;
  return (
    <Link
      href="/"
      className={`flex items-center whitespace-nowrap ${centered ? "mx-auto mb-8 w-fit gap-3" : "gap-2 min-[360px]:gap-3"}`}
    >
      <Image src={mark} alt="" width={size} height={size} unoptimized loading="eager" />
      <span>
        <span className="block text-sm font-bold tracking-tight">{APP_NAME}</span>
        <span className="block text-xs text-muted">Training journal</span>
      </span>
    </Link>
  );
}
