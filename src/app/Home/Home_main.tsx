import HeroSection from "./HeroSection";
import BrandStory from "./BrandStory";
import FeaturedProducts from "./FeaturedProducts";
import WhyChooseUs from "./WhyChooseUs";
import IngredientsSection from "./IngredientsSection";
import Newsletter from "./Newsletter";

export default function Home_main() {
    return (
        <>
            <HeroSection />
            <BrandStory />
            <FeaturedProducts />
            <WhyChooseUs />
            <IngredientsSection />
            <Newsletter />
        </>
    );
}