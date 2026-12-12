import Footer from "@/components/Footer";
import Radar from "@/components/Radar";
import SectionRise from "@/components/SectionRise";

export default function Home() {
  return (
    <div className="mx-auto max-w-[1440px]">
      <Radar />
      <SectionRise>
        <Footer />
      </SectionRise>
    </div>
  );
}
