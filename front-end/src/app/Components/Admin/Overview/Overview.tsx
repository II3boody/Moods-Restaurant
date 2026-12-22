"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { isAxiosError } from "axios";
import useAuth from "@/context/Auth/useAuth";
import { getAccessToken } from "@/lib/auth-storage";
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
    const { user, refreshUser } = useAuth();

    const [data, setData] = useState<Data | null>(null);
    const [failed, setFailed] = useState(false);
    const [attempt, setAttempt] = useState(0);

    const formatters = useMemo(
        () => createOverviewFormatters(isArabic),
        [isArabic]
    );

    const load = useCallback(async () => {
        try {
            return await getOverviewData(
                getAccessToken() ?? "",
                user?.role === "super_admin"
            );
        } catch (error) {
            if (!isAxiosError(error) || error.response?.status !== 401) throw error;
            await refreshUser();
            return getOverviewData(getAccessToken() ?? "", user?.role === "super_admin");
        }
    }, [refreshUser, user?.role]);

    useEffect(() => {
        let cancelled = false;

        load()
            .then((result) => !cancelled && setData(result))
            .catch(() => !cancelled && setFailed(true));

        return () => {
            cancelled = true;
        };
    }, [load, attempt]);

    if (failed) {
        return (
            <OverviewError
                onRetry={() => {
                    setFailed(false);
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
        <div className="space-y-6 text-[#14110F]">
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
