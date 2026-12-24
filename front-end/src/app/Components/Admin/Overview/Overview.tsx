"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import useAuth from "@/context/Auth/useAuth";
import useAuthed from "@/hooks/useAuthed";
import { fetchAdminCached, readAdminCache } from "@/lib/admin-cache";
import { getOverviewData } from "@/services/admin";

import { createOverviewFormatters } from "./formatters";
import { OverviewError, OverviewLoading } from "./OverviewStates";
import AttentionCard from "./AttentionCard";
import StatsGrid from "./StatsGrid";
import RevenueChart from "./RevenueChart";
import StatusBreakdown from "./StatusBreakdown";
import RecentOrdersTable from "./RecentOrdersTable";
import MostOrderedList from "./MostOrderedList";

type Data = Awaited<ReturnType<typeof getOverviewData>>;

export default function Overview() {
    const locale = useLocale();
    const isArabic = locale === "ar";
    const t = useTranslations("Admin.Overview");
    const { user } = useAuth();
    const authed = useAuthed();
    const isSuper = user?.role === "super_admin";
    const cacheKey = `overview:${isSuper ? "super" : "admin"}`;

    const [data, setData] = useState<Data | null>(() =>
        readAdminCache<Data>(cacheKey)
    );
    const [failed, setFailed] = useState(false);
    const [attempt, setAttempt] = useState(0);
    const forceRef = useRef(false);

    const formatters = useMemo(
        () => createOverviewFormatters(isArabic),
        [isArabic]
    );

    const load = useCallback(
        (force = false) =>
            fetchAdminCached(
                cacheKey,
                () => authed((token) => getOverviewData(token, isSuper)),
                force
            ),
        [authed, cacheKey, isSuper]
    );

    useEffect(() => {
        let cancelled = false;
        const force = forceRef.current;
        forceRef.current = false;

        load(force)
            .then((result) => {
                if (!cancelled) {
                    setData(result);
                    setFailed(false);
                }
            })
            .catch(() => {
                if (!cancelled) setFailed(true);
            });

        return () => {
            cancelled = true;
        };
    }, [load, attempt]);

    if (failed && !data) {
        return (
            <OverviewError
                onRetry={() => {
                    setFailed(false);
                    forceRef.current = true;
                    setAttempt((n) => n + 1);
                }}
            />
        );
    }

    if (!data) {
        return <OverviewLoading />;
    }

    const { stats, overview, orders } = data;

    return (
        <div className="space-y-6 text-ink">
            <h2 className="text-2xl font-extrabold">
                {t("welcome", { name: user?.full_name ?? "" })}
            </h2>

            <AttentionCard
                stats={stats}
                formatNumber={formatters.formatNumber}
            />

            <StatsGrid
                stats={stats}
                adminsCount={overview?.admins ?? 0}
                formatters={formatters}
            />

            {overview ? (
                <div className="grid gap-6 xl:grid-cols-3">
                    <RevenueChart days={overview.days} formatters={formatters} />
                    <StatusBreakdown
                        statuses={overview.statuses}
                        formatNumber={formatters.formatNumber}
                    />
                    <RecentOrdersTable orders={orders} formatters={formatters} />
                    <MostOrderedList
                        items={overview.top_items}
                        formatNumber={formatters.formatNumber}
                    />
                </div>
            ) : (
                <RecentOrdersTable orders={orders} formatters={formatters} />
            )}
        </div>
    );
}
