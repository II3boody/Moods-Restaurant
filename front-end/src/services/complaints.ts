import api from "@/lib/axios";

const auth = (token: string) => ({
    headers: { Authorization: `Bearer ${token}` },
});

export type Complaint = {
    id: number;
    order_id: number | null;
    subject: string;
    message: string;
    status: "open" | "in_progress" | "resolved" | "rejected";
    admin_response: string | null;
    created_at: string;
};

export async function getMyComplaints(token: string): Promise<Complaint[]> {
    const { data } = await api.get<Complaint[]>("/complaints/me", auth(token));
    return data;
}

export async function submitComplaint(
    token: string,
    input: { order_id: number | null; subject: string; message: string }
): Promise<Complaint> {
    const { data } = await api.post<Complaint>("/complaints", input, auth(token));
    return data;
}
