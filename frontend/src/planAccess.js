export const PLAN_DISPLAY_NAMES = {
  starter: "Individual",
  pro: "Pro",
  team: "Team",
  enterprise: "Enterprise",
};

export const TOOL_DISPLAY_NAMES = {
  codescan: "Code Scans",
  performance: "Performance",
  security: "Security",
  helios: "Helios AI",
  codepulse: "CodePulse",
  supplylens: "SupplyLens",
  teams: "Team Dashboard",
};

export const PLAN_TOOL_ACCESS = {
  none: ["codescan"],
  starter: ["codescan", "performance"],
  pro: ["codescan", "performance", "security", "helios"],
  team: ["codescan", "performance", "security", "helios", "codepulse", "supplylens", "teams"],
  enterprise: ["codescan", "performance", "security", "helios", "codepulse", "supplylens", "teams"],
};

export const TOOL_REQUIRED_PLAN = {
  codescan: "starter",
  performance: "starter",
  security: "pro",
  helios: "pro",
  codepulse: "team",
  supplylens: "team",
  teams: "team",
};

export const PLAN_MARKETING_DETAILS = {
  starter: {
    headline: "Individual",
    features: [
      "1 seat",
      "Code Scans + Performance",
      "500 workspace credits / mo",
    ],
  },
  pro: {
    headline: "Pro",
    features: [
      "Up to 3 seats",
      "Adds Security + Helios AI",
      "2,000 workspace credits / mo",
    ],
  },
  team: {
    headline: "Team",
    features: [
      "Up to 15 seats",
      "All engines unlocked",
      "10,000 workspace credits / mo",
    ],
  },
  enterprise: {
    headline: "Enterprise",
    features: [
      "Unlimited seats",
      "All engines + custom workflows",
      "Custom workspace credits",
    ],
  },
};

const TOOL_CREDIT_BUCKET = {
  codescan: "codescan",
  performance: "performance",
  security: "security",
  helios: "helios",
  codepulse: "codepulse",
  supplylens: "supplylens",
  teams: "teams",
};

export function normalizePlanId(planId) {
  const normalized = String(planId || "").trim().toLowerCase();
  return normalized || "none";
}

export function getPlanDisplayName(planId) {
  const normalized = normalizePlanId(planId);
  return PLAN_DISPLAY_NAMES[normalized] || "Free";
}

export function getAllowedTools(planIdOrCreditsData) {
  if (planIdOrCreditsData && typeof planIdOrCreditsData === "object") {
    const allowed = planIdOrCreditsData?.tool_access?.allowed_tools;
    if (Array.isArray(allowed) && allowed.length) return allowed;
    return PLAN_TOOL_ACCESS[normalizePlanId(planIdOrCreditsData?.active_plan)] || PLAN_TOOL_ACCESS.none;
  }
  return PLAN_TOOL_ACCESS[normalizePlanId(planIdOrCreditsData)] || PLAN_TOOL_ACCESS.none;
}

export function getTeamWallets(creditsData) {
  return Array.isArray(creditsData?.team_wallets) ? creditsData.team_wallets : [];
}

export function getToolCreditBucket(toolId) {
  return TOOL_CREDIT_BUCKET[toolId] || toolId;
}

export function getToolAccessContext(planIdOrCreditsData, toolId) {
  const allowedTools = getAllowedTools(planIdOrCreditsData);
  const hasPlanAccess = allowedTools.includes(toolId);

  if (!planIdOrCreditsData || typeof planIdOrCreditsData !== "object") {
    return {
      toolId,
      bucket: getToolCreditBucket(toolId),
      hasPlanAccess,
      hasAccess: hasPlanAccess,
      hasTeamWorkspace: false,
      canRequestTeamCredits: false,
      canManageTeamCredits: false,
      suggestedTeamId: null,
      teamRole: null,
    };
  }

  const bucket = getToolCreditBucket(toolId);
  const teamWallets = getTeamWallets(planIdOrCreditsData);
  const eligibleWallets = teamWallets.filter((wallet) => {
    if (toolId === "teams") return true;
    const allocation = Number(wallet?.allocation?.[bucket] ?? 0);
    const remaining = Number(wallet?.remaining?.[bucket] ?? 0);
    const pool = Number(wallet?.pool?.[bucket] ?? 0);
    const unallocated = Number(wallet?.unallocated_pool?.[bucket] ?? 0);
    return wallet?.role === "admin"
      ? allocation > 0 || remaining > 0 || pool > 0 || unallocated > 0
      : allocation > 0 || remaining > 0;
  });
  const suggestedWallet = eligibleWallets[0] || teamWallets[0] || null;
  const canManageTeamCredits = teamWallets.some((wallet) => wallet?.role === "admin");
  const canRequestTeamCredits = teamWallets.some((wallet) => wallet?.role !== "admin");
  const hasTeamWorkspace = toolId === "teams" ? teamWallets.length > 0 : eligibleWallets.length > 0;
  const hasAccess = hasPlanAccess || hasTeamWorkspace;

  return {
    toolId,
    bucket,
    hasPlanAccess,
    hasAccess,
    hasTeamWorkspace: teamWallets.length > 0,
    canRequestTeamCredits,
    canManageTeamCredits,
    suggestedTeamId: suggestedWallet?.team_id || null,
    suggestedTeamName: suggestedWallet?.team_name || "",
    teamRole: suggestedWallet?.role || null,
  };
}

export function hasToolAccess(planIdOrCreditsData, toolId) {
  return getToolAccessContext(planIdOrCreditsData, toolId).hasAccess;
}

export function getRequiredPlanId(toolId) {
  return TOOL_REQUIRED_PLAN[toolId] || "team";
}

export function getRequiredPlanName(toolId) {
  return getPlanDisplayName(getRequiredPlanId(toolId));
}

export function getUpgradeMessage(toolId) {
  return `Upgrade to ${getRequiredPlanName(toolId)} to access ${TOOL_DISPLAY_NAMES[toolId] || toolId}.`;
}

export function getToolAccessMessage(planIdOrCreditsData, toolId) {
  const context = getToolAccessContext(planIdOrCreditsData, toolId);
  if (context.hasAccess) return "";
  if (context.canManageTeamCredits) {
    return `Open Team Dashboard to allocate ${TOOL_DISPLAY_NAMES[toolId] || toolId} credits or top up the team wallet.`;
  }
  if (context.canRequestTeamCredits) {
    return `Request more ${TOOL_DISPLAY_NAMES[toolId] || toolId} credits from your team admin to unlock this workspace.`;
  }
  return getUpgradeMessage(toolId);
}
