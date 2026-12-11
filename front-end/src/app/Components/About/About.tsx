import type { About as AboutData } from "@/types/about";
import Hero from "./Hero/Hero";
import OurStory from "./OurStory/OurStory";
import OurMission from "./OurMission/OurMission";
import WhyChooseMOODS from "./WhyChooseMOODS/WhyChooseMOODS";
import VisitUs from "./VisitUs/VisitUs";

type AboutProps = {
    about: AboutData | null;
    locale: string;
};

export default function About({ about, locale }: AboutProps) {
    return (
        <main>
            <Hero />
            <OurStory about={about} locale={locale} />
            <OurMission about={about} locale={locale} />
            <WhyChooseMOODS locale={locale} />
            <VisitUs about={about} locale={locale} />
        </main>
    );
}
