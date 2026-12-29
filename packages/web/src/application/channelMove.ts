import type { Conversation } from "../api/schemas";
import type { Route } from "./router";

type Channel = Pick<Conversation, "id" | "type" | "orgId" | "joined" | "archived" | "redirectTo">;

// Never change a send's conversation ID. Only select the live screen before composing.
export function channelLanding(route: Route, conversations: Readonly<Record<string, Channel>>): string | null {
  if (route.panel || route.archive || !route.conversationId) return null;
  const old = conversations[route.conversationId];
  if (!old?.orgId || old.type !== "CHANNEL" || !old.joined || !old.archived || !old.redirectTo) return null;
  const next = conversations[old.redirectTo];
  if (!next || next.id !== old.redirectTo || next.type !== "CHANNEL" || next.orgId !== old.orgId ||
      !next.joined || next.archived || next.redirectTo) return null;
  return next.id;
}
