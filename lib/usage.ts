import { createSupabaseAdminClient } from "@/lib/supabase-server";
import { Role } from "@/lib/types";

type UsageLogInput = {
  userId?: string | null;
  schoolId?: string | null;
  role?: Role | null;
  route: string;
  provider: string;
  actionType: string;
  tokensInput?: number;
  tokensOutput?: number;
  estimatedCost?: number;
  metadata?: Record<string, unknown>;
};

export async function logAiUsage(input: UsageLogInput) {
  if (!process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return;
  }

  const supabase = createSupabaseAdminClient();
  let schoolId = input.schoolId ?? null;
  let role = input.role ?? null;

  if (input.userId && (!schoolId || !role)) {
    const { data: profile } = await supabase
      .from("users")
      .select("school_id, role")
      .eq("id", input.userId)
      .maybeSingle<{ school_id: string | null; role: Role | null }>();

    schoolId = schoolId ?? profile?.school_id ?? null;
    role = role ?? profile?.role ?? null;
  }

  await supabase.from("ai_usage_logs").insert({
    user_id: input.userId ?? null,
    school_id: schoolId,
    role,
    route: input.route,
    provider: input.provider,
    action_type: input.actionType,
    tokens_input: input.tokensInput ?? 0,
    tokens_output: input.tokensOutput ?? 0,
    estimated_cost: input.estimatedCost ?? 0,
    metadata: input.metadata ?? {},
  });
}

export async function logAdminAudit(input: {
  actorUserId?: string | null;
  targetUserId?: string | null;
  schoolId?: string | null;
  action: string;
  details?: Record<string, unknown>;
}) {
  if (!process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return;
  }

  const supabase = createSupabaseAdminClient();
  await supabase.from("admin_audit_logs").insert({
    actor_user_id: input.actorUserId ?? null,
    target_user_id: input.targetUserId ?? null,
    school_id: input.schoolId ?? null,
    action: input.action,
    details: input.details ?? {},
  });
}
