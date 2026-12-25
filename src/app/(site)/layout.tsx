import CallBadge from "@/components/CallBadge";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import Rise from "@/components/Rise";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Header />
      <div className="flex-1">{children}</div>
      <Footer />
      <CallBadge />
      <Rise />
    </>
  );
}
