import { clerkClient } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";
import { FREE_MONTHLY_PROMPTS } from "@/lib/plan-limits";

// Paid prompt allowances come from Clerk plan features (checked in order), per member for team plans.
const PROMPT_FEATURES = [
  { feature: "agent_prompts_2000", perMember: 2000 },
  { feature: "agent_prompts_500", perMember: 500 },
];

// Everything is scoped to an "owner": a Clerk org id for org workspaces, or a Clerk user id for
// personal ones. Clerk prefixes its ids, so they can't collide.
export const workspaceOwnerSelect = { clerkOrgId: true, creator: { select: { clerkId: true } } } as const;

export function workspaceOwnerId(workspace: { clerkOrgId: string | null; creator: { clerkId: string } }) {
  return workspace.clerkOrgId ?? workspace.creator.clerkId;
}

export async function getWorkspaceOwnerId(workspaceId: string) {
  const workspace = await prisma.workspace.findUniqueOrThrow({ where: { id: workspaceId }, select: workspaceOwnerSelect });
  return workspaceOwnerId(workspace);
}

// The Clerk user or organization behind an owner id, or null if Clerk can't return it.
async function getOwnerAccount(ownerId: string) {
  try {
    const clerk = await clerkClient();
    if (ownerId.startsWith("org_")) {
      const org = await clerk.organizations.getOrganization({ organizationId: ownerId, includeMembersCount: true });
      return { privateMetadata: org.privateMetadata, members: org.membersCount ?? 1 };
    }
    const user = await clerk.users.getUser(ownerId);
    return { privateMetadata: user.privateMetadata, members: 1 };
  } catch (error) {
    console.error("Could not load the Clerk account for entitlements", error);
    return null;
  }
}

// The owner's features, looked up from Clerk on the server: those of their subscribed plan, plus any
// granted by hand in privateMetadata.features (an array of feature slugs, never sent to the browser).
// This works for any owner, not just the org selected in the viewer's switcher, and even for
// signed-out viewers (shared links).
export async function getEntitlements(ownerId: string) {
  const clerk = await clerkClient();
  const isOrg = ownerId.startsWith("org_");
  const features = new Set<string>();
  const accountPromise = getOwnerAccount(ownerId);

  try {
    const subscription = isOrg
      ? await clerk.billing.getOrganizationBillingSubscription(ownerId)
      : await clerk.billing.getUserBillingSubscription(ownerId);
    for (const item of subscription.subscriptionItems) {
      // past_due keeps access while Clerk retries the payment.
      if (item.status === "active" || item.status === "past_due") {
        item.plan?.features.forEach((feature) => features.add(feature.slug));
      }
    }
  } catch {
    // No subscription (or billing unreachable): only granted features apply.
  }

  const account = await accountPromise;
  const granted = account?.privateMetadata?.features;
  if (Array.isArray(granted)) {
    granted.forEach((feature) => typeof feature === "string" && features.add(feature));
  }

  const paid = PROMPT_FEATURES.find(({ feature }) => features.has(feature));
  const promptLimit = paid ? paid.perMember * (account?.members ?? 1) : FREE_MONTHLY_PROMPTS;

  return {
    isPaid: !!paid,
    promptLimit,
    unlimitedWorkspaces: features.has("unlimited_workspaces"),
    publicSharing: features.has("public_sharing"),
    pdfExport: features.has("pdf_export"),
  };
}

function startOfMonthUtc() {
  const now = new Date();
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
}

// This month's prompts against the owner's allowance.
export async function getPromptUsage(ownerId: string) {
  const [{ promptLimit, isPaid }, used] = await Promise.all([
    getEntitlements(ownerId),
    prisma.agentPrompt.count({ where: { ownerId, createdAt: { gte: startOfMonthUtc() } } }),
  ]);
  return { used, limit: promptLimit, isPaid };
}

export async function recordPrompt(ownerId: string, userId: string, workspaceId: string) {
  await prisma.agentPrompt.create({ data: { ownerId, userId, workspaceId } });
}
