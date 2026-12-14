import { MinimalistHighlights } from '@/components/MinimalistHighlights';
import { EventsStripSection } from '@/components/EventsStripSection';
import { Hero } from '@/components/Hero';
// import { CategoryShowcase } from '@/components/CategoryShowcase';
import { EventPicks } from '@/components/EventPicks';
import { ValentineCategoryGrid } from '@/components/ValentineCategoryGrid';
import { PriceBundleFilter } from '@/components/PriceBundleFilter';

export default function Home() {
    return (
        <div className="bg-white">
            <MinimalistHighlights />
            <EventsStripSection />
            <ValentineCategoryGrid />
            <EventPicks />
            <PriceBundleFilter />
            <Hero />
            {/* Curated Collections section temporarily hidden */}
            {/* <div id="collection">
                <CategoryShowcase />
            </div> */}
        </div>
    );
}
