import Header from "@/components/Header";
import Hero from "@/components/Hero";
import Deals from "@/components/Deals";
import Savings from "@/components/Savings";
import Reviews from "@/components/Reviews";
import Features from "@/components/Features";
import AppBanner from "@/components/AppBanner";
import Support from "@/components/Support";
import Footer from "@/components/Footer";

export default function Home() {
  return (
    <>
      <Header />
      <main>
        <Hero />
        <Deals />
        <Savings />
        <Reviews />
        <Features />
        <AppBanner />
        <Support />
      </main>
      <Footer />
    </>
  );
}
