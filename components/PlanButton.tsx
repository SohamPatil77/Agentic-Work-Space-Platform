"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@clerk/nextjs";
import { SubscriptionDetailsButton, useSubscription } from "@clerk/nextjs/experimental";
import { getActivePromptUsage } from "@/actions/usage";
import { useUpgradeDialog } from "@/components/UpgradeDialog";

type Usage = NonNullable<Awaited<ReturnType<typeof getActivePromptUsage>>>;

const USAGE_CHANGED_EVENT = "nexora:prompt-usage-changed";
const RETRY_DELAYS_MS = [1000, 3000, 8000];

const pillClass = "flex h-8 items-center overflow-hidden rounded-full border border-white/10 bg-white/3 text-xs";

// Called after an agent response, so the header count stays current without a reload.
export function refreshPromptUsage() {
  window.dispatchEvent(new Event(USAGE_CHANGED_EVENT));
}

// Header pill for the current context (personal account or the selected org): the plan name and
// this month's agent prompts. Free plans get an Upgrade segment; paid subscriptions open their
// details for members allowed to manage billing. Accounts granted paid features without a
// subscription show as "Pro", with no details to open. `upgradeOnlyWhenOut` hides the Upgrade segment
// until the prompts run out, for tighter spaces like the workspace header.
// The pill always shows: while usage loads, or if it can't be loaded, it says so instead of vanishing.
export function PlanButton({ upgradeOnlyWhenOut = false }: { upgradeOnlyWhenOut?: boolean }) {
  const { orgId, has } = useAuth();
  const payerType = orgId ? "organization" : "user";
  const { data: subscription, isLoading } = useSubscription({ for: payerType });
  const accountKey = orgId ?? "personal";
  const [loaded, setLoaded] = useState<{ accountKey: string; usage: Usage } | null>(null);
  const [failed, setFailed] = useState(false);
  const openUpgrade = useUpgradeDialog();

  // Refetch when switching between the personal account and an org, and after agent responses.
  useEffect(() => {
    let cancelled = false;
    let retryTimer: ReturnType<typeof setTimeout> | undefined;

    const load = async (attempt: number) => {
      clearTimeout(retryTimer);
      // A dropped connection, a database error or a session that isn't ready yet all end up as null.
      const usage = await getActivePromptUsage().catch(() => null);
      if (cancelled) return;
      if (usage) {
        setLoaded({ accountKey, usage });
        setFailed(false);
      } else if (attempt < RETRY_DELAYS_MS.length) {
        retryTimer = setTimeout(() => load(attempt + 1), RETRY_DELAYS_MS[attempt]);
      } else {
        setFailed(true);
      }
    };
    const reload = () => void load(0);

    reload();
    window.addEventListener(USAGE_CHANGED_EVENT, reload);
    return () => {
      cancelled = true;
      clearTimeout(retryTimer);
      window.removeEventListener(USAGE_CHANGED_EVENT, reload);
    };
  }, [accountKey]);

  // past_due still counts as paid, matching getEntitlements.
  const paidPlan = subscription?.subscriptionItems.find(
    (item) => (item.status === "active" || item.status === "past_due") && !item.plan.isDefault
  )?.plan;

  // Right after switching accounts, the loaded usage still belongs to the previous one.
  const usage = loaded?.accountKey === accountKey ? loaded.usage : null;
  if (!usage) {
    return (
      <div className={pillClass}>
        <span className="px-3 font-medium text-foreground">{paidPlan?.name ?? "Plan"}</span>
        {failed ? (
          <button
            type="button"
            title="Your prompt usage couldn't be loaded"
            onClick={() => {
              setFailed(false);
              refreshPromptUsage();
            }}
            className="h-full border-l border-white/10 px-3 font-medium text-primary transition-colors hover:bg-primary/10"
          >
            Retry
          </button>
        ) : (
          <span className="mr-3 h-1 w-12 animate-pulse rounded-full bg-white/10" />
        )}
      </div>
    );
  }

  const { used, limit, isPaid } = usage;
  const isOut = used >= limit;
  // Neutral while the subscription loads, so a Team plan doesn't briefly show as "Pro".
  const grantedName = isLoading ? "Plan" : "Pro";
  const planName = paidPlan?.name ?? (isPaid ? grantedName : "Free");

  const upgrade = () =>
    openUpgrade({
      title: isOut ? "You're out of agent prompts" : "Get more agent prompts",
      description: `You've used ${used} of ${limit} prompts this month. Upgrade for more.`,
    });

  const usageButton = (
    <button
      type="button"
      title={`${used.toLocaleString()} of ${limit.toLocaleString()} agent prompts used this month`}
      onClick={isPaid ? undefined : upgrade}
      className="flex h-full items-center gap-2.5 px-3 transition-colors hover:bg-white/5"
    >
      <span className="font-medium text-foreground">{planName}</span>
      <span className="h-1 w-12 overflow-hidden rounded-full bg-white/10">
        <span
          className={`block h-full rounded-full ${isOut ? "bg-destructive" : "bg-primary"}`}
          style={{ width: `${Math.min(100, (used / limit) * 100)}%` }}
        />
      </span>
      <span className="text-muted-foreground tabular-nums">
        {used.toLocaleString()}/{limit.toLocaleString()}
      </span>
    </button>
  );

  const canManage = isPaid && !!paidPlan && (!orgId || has?.({ permission: "org:sys_billing:manage" }));

  return (
    <div className={pillClass}>
      {canManage ? <SubscriptionDetailsButton for={payerType}>{usageButton}</SubscriptionDetailsButton> : usageButton}
      {!isPaid && (!upgradeOnlyWhenOut || isOut) && (
        <button
          type="button"
          onClick={upgrade}
          className="h-full border-l border-white/10 px-3 font-medium text-primary transition-colors hover:bg-primary/10"
        >
          Upgrade
        </button>
      )}
    </div>
  );
}
