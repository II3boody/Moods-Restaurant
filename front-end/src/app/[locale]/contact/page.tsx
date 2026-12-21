import Contact from "@/app/Components/Contact/Contact";
import { aboutService } from "@/services/about";

export default async function ContactPage() {
    let about = null;

    try {
        about = await aboutService.getAbout();
    } catch (error) {
        console.error("Failed to fetch contact information:", error);
    }

    return <Contact about={about} />;
}