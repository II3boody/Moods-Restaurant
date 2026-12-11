import api from "@/lib/axios";

import { About } from "@/types/about";

export const aboutService = {
    async getAbout(): Promise<About> {
        const response = await api.get("/about");
        return response.data;
    }
}