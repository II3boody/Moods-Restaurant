"use client";

import { useTranslations } from "next-intl";
import { OVERVIEW_CARD_CLASS } from "./formatters";

type OverviewErrorProps = {
    onRetry: () => void;
};

export function OverviewError({ onRetry }: OverviewErrorProps) {
    const t = useTranslations("Admin.Overview");

    return (
        <div className={OVERVIEW_CARD_CLASS} role="alert">
            <p className="font-bold">{t("errorTitle")}</p>
            <p className="mt-1 text-sm text-[#786C60]">
                {t("errorDescription")}
            </p>
            <button
                type="button"
                className="btn btn-primary mt-4"
                onClick={onRetry}
            >
                {t("retry")}
            </button>
        </div>
    );
}

export function OverviewLoading() {
    const t = useTranslations("Admin.Overview");

    return (
        <p role="status" className="text-sm text-[#786C60]">
            {t("loading")}
        </p>
    );
}
