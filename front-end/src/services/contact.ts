import api from "@/lib/axios";
import type {
    ContactPayload,
    ContactResponse,
} from "@/types/contact";

export const contactService = {
    async sendMessage(
        data: ContactPayload
    ): Promise<ContactResponse> {
        const response = await api.post<ContactResponse>(
            "/contact",
            data
        );

        return response.data;
    },
};