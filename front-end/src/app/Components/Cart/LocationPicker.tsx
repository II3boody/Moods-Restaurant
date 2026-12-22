"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { Loader2, LocateFixed, MapPin, Search, X } from "lucide-react";

export type PickedLocation = { lat: number; lng: number };

type LocationPickerProps = {
    isArabic: boolean;
    value: PickedLocation | null;
    /** Called with the pin position and, when reverse geocoding works,
        a ready-to-use address the parent can drop into the form. */
    onPick: (location: PickedLocation, suggestedAddress: string | null) => void;
    onClear: () => void;
    disabled?: boolean;
};

/** MOODS is in Qena — start the map there. */
const DEFAULT_CENTER: PickedLocation = { lat: 26.1642, lng: 32.7267 };

type SearchResult = { display_name: string; lat: string; lon: string };

/* Leaflet is loaded from CDN on first use, so picking a location needs
   no extra npm dependency and no maps API key. Tiles and geocoding are
   OpenStreetMap / Nominatim (attribution is shown on the map). */
let leafletPromise: Promise<unknown> | null = null;

function loadLeaflet(): Promise<unknown> {
    const w = window as unknown as { L?: unknown };
    if (w.L) return Promise.resolve(w.L);
    if (leafletPromise) return leafletPromise;

    leafletPromise = new Promise((resolve, reject) => {
        if (!document.querySelector('link[data-moods-leaflet]')) {
            const css = document.createElement("link");
            css.rel = "stylesheet";
            css.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
            css.dataset.moodsLeaflet = "true";
            document.head.appendChild(css);
        }
        const script = document.createElement("script");
        script.src = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";
        script.async = true;
        script.onload = () => {
            const L = (window as unknown as { L?: unknown }).L;
            if (L) resolve(L);
            else reject(new Error("Leaflet did not load"));
        };
        script.onerror = () => {
            leafletPromise = null;
            reject(new Error("Leaflet did not load"));
        };
        document.head.appendChild(script);
    });
    return leafletPromise;
}

function formatGeocodedAddress(data: {
    display_name?: string;
    address?: Record<string, string | undefined>;
}): string | null {
    const a = data.address ?? {};
    const parts = [
        a.road || a.pedestrian || a.footway,
        a.neighbourhood || a.suburb || a.quarter || a.city_district,
        a.city || a.town || a.village || a.municipality || a.county,
        a.state,
    ].filter((part, index, list) => part && list.indexOf(part) === index);
    const joined = parts.join("، ");
    // In areas OpenStreetMap knows poorly this can shrink to just the city
    // name ("Qena"), which is useless as a delivery address and too short
    // for the API. Fall back to the fuller display name in that case.
    if (parts.length >= 2 && joined.length >= 5) return joined;
    const fallback = data.display_name
        ?.split(",")
        .map((part) => part.trim())
        .filter((part, index, list) => part && list.indexOf(part) === index)
        .slice(0, 5)
        .join("، ");
    return fallback && fallback.length > joined.length ? fallback : joined || null;
}

export default function LocationPicker({
    isArabic,
    value,
    onPick,
    onClear,
    disabled = false,
}: LocationPickerProps) {
    const t = useTranslations("Cart");
    const [open, setOpen] = useState(false);
    const [mapReady, setMapReady] = useState(false);
    const [mapFailed, setMapFailed] = useState(false);
    const [locating, setLocating] = useState(false);
    const [locationError, setLocationError] = useState("");
    const [query, setQuery] = useState("");
    const [results, setResults] = useState<SearchResult[]>([]);
    const [searching, setSearching] = useState(false);

    const mapDivRef = useRef<HTMLDivElement | null>(null);
    // Leaflet objects are untyped here on purpose (CDN global).
    const mapRef = useRef<unknown>(null);
    const markerRef = useRef<unknown>(null);
    const valueRef = useRef(value);
    valueRef.current = value;
    const onPickRef = useRef(onPick);
    onPickRef.current = onPick;

    const reverseGeocode = useCallback(
        async (location: PickedLocation): Promise<string | null> => {
            const lang = isArabic ? "ar" : "en";
            // First choice: Nominatim (OpenStreetMap's own geocoder).
            try {
                const params = new URLSearchParams({
                    format: "jsonv2",
                    lat: String(location.lat),
                    lon: String(location.lng),
                    zoom: "18",
                    addressdetails: "1",
                    "accept-language": lang,
                });
                const response = await fetch(
                    `https://nominatim.openstreetmap.org/reverse?${params}`
                );
                if (response.ok) {
                    const address = formatGeocodedAddress(await response.json());
                    if (address && address.length >= 8) return address;
                }
            } catch {
                // Fall through to the backup below.
            }
            // Backup: Photon (also OpenStreetMap data). Nominatim can refuse
            // browser requests (rate limits / referer policy), which used to
            // leave the address box empty even though a pin was picked.
            try {
                const params = new URLSearchParams({
                    lat: String(location.lat),
                    lon: String(location.lng),
                    lang,
                });
                const response = await fetch(
                    `https://photon.komoot.io/reverse?${params}`
                );
                if (!response.ok) return null;
                const data = await response.json();
                const props = data?.features?.[0]?.properties ?? {};
                const parts = [
                    props.street || props.name,
                    props.district || props.locality,
                    props.city || props.county,
                    props.state,
                    props.country,
                ].filter(
                    (part, index, list) =>
                        part && list.indexOf(part) === index
                );
                return parts.length ? parts.join(isArabic ? "، " : ", ") : null;
            } catch {
                return null;
            }
        },
        [isArabic]
    );

    const pick = useCallback(
        async (location: PickedLocation, knownAddress?: string | null) => {
            const suggested =
                knownAddress !== undefined ? knownAddress : await reverseGeocode(location);
            onPickRef.current(location, suggested);
        },
        [reverseGeocode]
    );

    /* Build the map the first time it is opened. */
    useEffect(() => {
        if (!open || mapRef.current || !mapDivRef.current) return;
        let cancelled = false;

        loadLeaflet()
            .then((loaded) => {
                if (cancelled || !mapDivRef.current || mapRef.current) return;
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                const L = loaded as any;
                L.Icon.Default.imagePath =
                    "https://unpkg.com/leaflet@1.9.4/dist/images/";

                const center = valueRef.current ?? DEFAULT_CENTER;
                const map = L.map(mapDivRef.current, { scrollWheelZoom: true }).setView(
                    [center.lat, center.lng],
                    valueRef.current ? 16 : 13
                );
                L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
                    maxZoom: 19,
                    attribution:
                        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
                }).addTo(map);

                const marker = L.marker([center.lat, center.lng], {
                    draggable: true,
                }).addTo(map);
                marker.on("dragend", () => {
                    const pos = marker.getLatLng();
                    void pick({ lat: pos.lat, lng: pos.lng });
                });
                map.on("click", (event: { latlng: { lat: number; lng: number } }) => {
                    marker.setLatLng(event.latlng);
                    void pick({ lat: event.latlng.lat, lng: event.latlng.lng });
                });

                mapRef.current = map;
                markerRef.current = marker;
                setMapReady(true);
                // The container was just revealed; make Leaflet measure it again.
                setTimeout(() => map.invalidateSize(), 60);
            })
            .catch(() => {
                if (!cancelled) setMapFailed(true);
            });

        return () => {
            cancelled = true;
        };
    }, [open, pick]);

    /* Re-measure after reopening (the container was hidden). */
    useEffect(() => {
        if (!open || !mapReady) return;
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const map = mapRef.current as any;
        const timer = setTimeout(() => map?.invalidateSize?.(), 60);
        return () => clearTimeout(timer);
    }, [open, mapReady]);

    /* Keep the pin in sync when a saved place (with coordinates) is chosen. */
    useEffect(() => {
        if (!mapReady || !value) return;
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const marker = markerRef.current as any;
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const map = mapRef.current as any;
        marker?.setLatLng([value.lat, value.lng]);
        map?.panTo([value.lat, value.lng]);
    }, [mapReady, value]);

    useEffect(() => {
        return () => {
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            (mapRef.current as any)?.remove?.();
            mapRef.current = null;
            markerRef.current = null;
        };
    }, []);

    /* Place search (Nominatim), debounced and Egypt-only. */
    useEffect(() => {
        const trimmed = query.trim();
        if (!open || trimmed.length < 3) {
            setResults([]);
            return;
        }
        const timer = setTimeout(async () => {
            setSearching(true);
            try {
                const params = new URLSearchParams({
                    format: "jsonv2",
                    q: trimmed,
                    limit: "5",
                    countrycodes: "eg",
                    "accept-language": isArabic ? "ar" : "en",
                });
                const response = await fetch(
                    `https://nominatim.openstreetmap.org/search?${params}`
                );
                let found: SearchResult[] = response.ok
                    ? await response.json()
                    : [];
                if (!found.length) {
                    // Same backup as reverse geocoding: Photon search,
                    // biased toward Qena so local streets come first.
                    const photonParams = new URLSearchParams({
                        q: trimmed,
                        limit: "5",
                        lat: String(DEFAULT_CENTER.lat),
                        lon: String(DEFAULT_CENTER.lng),
                        lang: isArabic ? "ar" : "en",
                    });
                    const photon = await fetch(
                        `https://photon.komoot.io/api/?${photonParams}`
                    );
                    if (photon.ok) {
                        const data = await photon.json();
                        found = (data?.features ?? [])
                            .filter(
                                (f: { properties?: { countrycode?: string } }) =>
                                    !f.properties?.countrycode ||
                                    f.properties.countrycode === "EG"
                            )
                            .map(
                                (f: {
                                    properties: Record<string, string>;
                                    geometry: { coordinates: [number, number] };
                                }) => ({
                                    display_name: [
                                        f.properties.name || f.properties.street,
                                        f.properties.district,
                                        f.properties.city,
                                        f.properties.state,
                                    ]
                                        .filter(Boolean)
                                        .join(", "),
                                    lat: String(f.geometry.coordinates[1]),
                                    lon: String(f.geometry.coordinates[0]),
                                })
                            );
                    }
                }
                setResults(found);
            } catch {
                setResults([]);
            } finally {
                setSearching(false);
            }
        }, 600);
        return () => clearTimeout(timer);
    }, [query, open, isArabic]);

    const useMyLocation = () => {
        if (!navigator.geolocation) {
            setLocationError(t("locationDenied"));
            return;
        }
        setLocating(true);
        setLocationError("");
        navigator.geolocation.getCurrentPosition(
            (position) => {
                setLocating(false);
                setOpen(true);
                void pick({
                    lat: position.coords.latitude,
                    lng: position.coords.longitude,
                });
            },
            () => {
                setLocating(false);
                setLocationError(t("locationDenied"));
            },
            { enableHighAccuracy: true, timeout: 10000 }
        );
    };

    const chooseResult = (result: SearchResult) => {
        const location = { lat: Number(result.lat), lng: Number(result.lon) };
        setQuery("");
        setResults([]);
        void pick(location, formatGeocodedAddress({ display_name: result.display_name }));
    };

    const buttonClass =
        "inline-flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-full border border-line bg-white px-4 text-sm font-extrabold text-ink-2 transition hover:border-flame hover:bg-flame-soft/50 disabled:cursor-not-allowed disabled:opacity-50";

    return (
        <div>
            <div className="flex flex-wrap gap-2.5">
                <button
                    type="button"
                    className={buttonClass}
                    disabled={disabled}
                    aria-expanded={open}
                    onClick={() => setOpen((current) => !current)}
                >
                    <MapPin size={18} className="text-flame-deep" />
                    {open ? t("hideMap") : t("pickOnMap")}
                </button>
                <button
                    type="button"
                    className={buttonClass}
                    disabled={disabled || locating}
                    onClick={useMyLocation}
                >
                    {locating ? (
                        <Loader2 size={18} className="animate-spin text-flame-deep" />
                    ) : (
                        <LocateFixed size={18} className="text-flame-deep" />
                    )}
                    {locating ? t("locating") : t("myLocation")}
                </button>
            </div>

            {value && (
                <p className="mt-3 flex flex-wrap items-center gap-2 rounded-2xl bg-flame-soft/60 px-4 py-2.5 text-sm font-bold text-ink-2">
                    <MapPin size={16} className="shrink-0 text-flame-deep" />
                    {t("selectedLocation")}
                    <span dir="ltr" className="tabular-nums text-muted">
                        {value.lat.toFixed(5)}, {value.lng.toFixed(5)}
                    </span>
                    <a
                        href={`https://www.google.com/maps?q=${value.lat},${value.lng}`}
                        target="_blank"
                        rel="noreferrer"
                        className="font-extrabold text-flame-deep hover:underline"
                    >
                        {t("openInMaps")}
                    </a>
                    <button
                        type="button"
                        onClick={onClear}
                        disabled={disabled}
                        className="ms-auto inline-flex min-h-[36px] items-center gap-1 rounded-full px-2.5 text-sm font-bold text-muted transition hover:bg-white hover:text-bad disabled:opacity-50"
                    >
                        <X size={15} />
                        {t("clearLocation")}
                    </button>
                </p>
            )}

            {locationError && (
                <p role="alert" className="mt-3 rounded-2xl bg-bad/10 px-4 py-3 text-sm font-semibold text-bad">
                    {locationError}
                </p>
            )}

            {/* Kept mounted while hidden so the Leaflet map survives
                closing and reopening the picker. */}
            <div className={open ? "mt-3" : "hidden"}>
                    <div className="relative">
                        <Search
                            size={18}
                            className="pointer-events-none absolute start-4 top-1/2 -translate-y-1/2 text-muted"
                        />
                        <input
                            type="search"
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            onKeyDown={(e) => {
                                if (e.key === "Enter") e.preventDefault();
                            }}
                            placeholder={t("mapSearchPlaceholder")}
                            disabled={disabled}
                            className="min-h-[50px] w-full rounded-2xl border border-line bg-cream/70 py-3 pe-4 ps-11 text-[0.95rem] text-ink placeholder:text-muted/80 transition focus:border-flame-deep focus:bg-white focus:outline-none focus:ring-4 focus:ring-flame/25 disabled:opacity-60"
                        />
                        {searching && (
                            <Loader2
                                size={18}
                                className="absolute end-4 top-1/2 -translate-y-1/2 animate-spin text-flame-deep"
                            />
                        )}
                    </div>

                    {results.length > 0 && (
                        <ul className="mt-2 divide-y divide-line overflow-hidden rounded-2xl border border-line bg-white shadow-card">
                            {results.map((result) => (
                                <li key={`${result.lat}-${result.lon}-${result.display_name}`}>
                                    <button
                                        type="button"
                                        onClick={() => chooseResult(result)}
                                        className="flex min-h-[48px] w-full items-center gap-2.5 px-4 py-2.5 text-start text-sm font-semibold leading-6 text-ink-2 transition hover:bg-flame-soft/50"
                                    >
                                        <MapPin size={16} className="shrink-0 text-flame-deep" />
                                        <span className="line-clamp-2">{result.display_name}</span>
                                    </button>
                                </li>
                            ))}
                        </ul>
                    )}

                    {mapFailed ? (
                        <p role="alert" className="mt-3 rounded-2xl bg-bad/10 px-4 py-3 text-sm font-semibold text-bad">
                            {t("mapFailed")}
                        </p>
                    ) : (
                        <div className="relative isolate z-0 mt-3 overflow-hidden rounded-[20px] border border-line">
                            <div ref={mapDivRef} className="h-72 w-full bg-cream-2" />
                            {!mapReady && (
                                <p className="absolute inset-0 grid place-items-center bg-cream-2/80 text-sm font-bold text-muted">
                                    <span className="inline-flex items-center gap-2">
                                        <Loader2 size={18} className="animate-spin" />
                                        {t("mapLoading")}
                                    </span>
                                </p>
                            )}
                        </div>
                    )}

                    <p className="mt-2.5 text-xs leading-6 text-muted">{t("mapHint")}</p>
            </div>
        </div>
    );
}
