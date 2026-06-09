import HeroSection from "@/components/home/HeroSection";
import FeaturedBikes from "@/components/home/FeaturedBikes";
import WhyChooseUs from "@/components/home/WhyChooseUs";
import ExploreGoa from "@/components/home/ExploreGoa";
import Reviews from "@/components/home/Reviews";
import WhatsAppCTA from "@/components/WhatsAppCTA";

export default function Home() {
  return (
    <main>
      <HeroSection />
      <FeaturedBikes />
      <WhyChooseUs />
      <ExploreGoa />
      <Reviews />
      <WhatsAppCTA />
    </main>
  );
}
