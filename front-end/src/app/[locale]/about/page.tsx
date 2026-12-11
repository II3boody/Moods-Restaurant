import type { Metadata } from "next";
import About from "@/app/Components/About/About";
import { aboutService } from "@/services/about";
import type { About as AboutData } from "@/types/about";

export const metadata: Metadata = {
    title: "About Us",
    description:
        "Discover our story, mission, and what makes every visit to Moods Restaurant special.",
};

type AboutPageProps = {
    params: Promise<{ locale: string }>;
};

export default async function AboutPage({ params }: AboutPageProps) {
    const { locale } = await params;
    let about: AboutData | null = null;

    try {
        about = await aboutService.getAbout();
    } catch (error) {
        console.error("Failed to fetch about information:", error);
    }

    return <About about={about} locale={locale} />;
}
