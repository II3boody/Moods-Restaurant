import type { About as AboutData } from "@/types/about";
import Hero from "./Hero/Hero";
import ContactSection from "./ContactSection/ContactSection";

type ContactProps = {
    about: AboutData | null;
};

export default function Contact({ about }: ContactProps) {
    return (
        <main>
            <Hero />
            <ContactSection about={about} />
        </main>
    );
}