"use client";

import { usePathname } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import BackToTop from "@/components/BackToTop";
import WhatsAppButton from "@/components/WhatsAppButton";

/**
 * Public site header, footer and floating buttons.
 *
 * The admin panel has its own navigation, so showing the public chrome
 * there would stack two navbars and float a WhatsApp button over the
 * property form. Admin routes render bare.
 */
export default function SiteChrome({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const isAdmin = pathname?.startsWith("/admin") ?? false;

  if (isAdmin) return <>{children}</>;

  return (
    <>
      <div className="flex flex-col min-h-screen">
        <Navbar />
        <div className="flex-grow pt-16">{children}</div>
        <Footer />
      </div>
      <BackToTop />
      <WhatsAppButton floating={true} />
    </>
  );
}
