import { Hero } from '@/components/Hero';
import { BentoGrid } from '@/components/BentoGrid';
import { CategoryShowcase } from '@/components/CategoryShowcase';
import { ProductionShowcase } from '@/components/ProductionShowcase';
import { EventPicks } from '@/components/EventPicks';
import { ValentineCategoryGrid } from '@/components/ValentineCategoryGrid';
import { PriceBundleFilter } from '@/components/PriceBundleFilter';

export default function Home() {
    return (
        <main>
            <Hero />
            <ValentineCategoryGrid />
            <EventPicks />
            <PriceBundleFilter />
            <BentoGrid />
            <div id="collection">
                <CategoryShowcase />
            </div>
            <ProductionShowcase />
        </main>
    );
}
