import Hero from '../../components/home/Hero';
import CategoryTiles from '../../components/home/CategoryTiles';
import ProductSection from '../../components/home/ProductSection';
import { WhyChoose, HowItWorks, Testimonials, FAQ, CtaBand } from '../../components/home/InfoSections';

export default function Home() {
  return (
    <>
      <Hero />
      <CategoryTiles />
      <ProductSection title="Popular" highlight="Flashcards" subtitle="Most loved by our learners." url="/products?sort=popular&limit=8" />
      <ProductSection title="Newly" highlight="Added" subtitle="Fresh sets, just published." url="/products?sort=latest&limit=8" />
      <WhyChoose />
      <HowItWorks />
      <Testimonials />
      <FAQ />
      <CtaBand />
    </>
  );
}