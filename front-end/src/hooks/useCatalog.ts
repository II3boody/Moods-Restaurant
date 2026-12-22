import { useCallback, useEffect, useState } from "react";
import useAuthed from "@/hooks/useAuthed";
import { apiError, deleteItem, getCatalog, saveItem, uploadBundleImage } from "@/services/catalog";
import type { Bundle, Category } from "@/types/home";

export default function useCatalog<T extends Category | Bundle>(path: "/categories" | "/bundles") {
    const authed = useAuthed();
    const [items, setItems] = useState<T[] | null>(null);
    const [error, setError] = useState("");
    const [busy, setBusy] = useState(false);

    const load = useCallback(async () => {
        try {
            setItems(await authed((token) => getCatalog<T>(path, token)) ?? []);
        } catch (e) {
            setError(apiError(e));
        }
        // authed is recreated on every render
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [path]);

    useEffect(() => {
        load();
    }, [load]);

    const run = async (action: (token: string) => Promise<void>) => {
        setBusy(true);
        setError("");
        try {
            await authed(action);
            await load();
            return true;
        } catch (e) {
            setError(apiError(e));
            return false;
        } finally {
            setBusy(false);
        }
    };

    return {
        items,
        error,
        busy,
        save: async (id: number | null, body: object, file?: File | null) => {
            let imageError = "";
            const ok = await run(async (t) => {
                const savedId = await saveItem(path, t, id, body);
                // The offer is already saved, so a failed image must not keep the form open (it would create a duplicate)
                if (file) await uploadBundleImage(t, savedId, file).catch((e) => { imageError = apiError(e); });
            });
            if (imageError) setError(imageError);
            return ok;
        },
        upload: (id: number, file: File) => run((t) => uploadBundleImage(t, id, file)),
        remove: (id: number) => run((t) => deleteItem(path, t, id)),
    };
}
