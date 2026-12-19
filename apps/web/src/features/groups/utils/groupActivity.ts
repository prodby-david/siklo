import { Activity, UserPlus, PlusCircle } from "lucide-react";
import {
  ACTIVITY_TYPE_CONFIG,
  type ActivityConfig,
} from "@/features/groups/constants/activity.constants";
import { Group, Membership, ApiActivity, LogEvent } from "../types/group-activity.types";

export function mapApiActivitiesToEvents(
  activities: ApiActivity[],
): LogEvent[] {
  return activities.map((a) => {
    const config: ActivityConfig | undefined = ACTIVITY_TYPE_CONFIG[a.activity];
    const Icon = config?.icon ?? Activity;
    const iconColor =
      config?.iconColor ??
      "text-neutral-subtext bg-neutral-subtext/10 border-neutral-border";

    return {
      id: a.id,
      type: a.activity,
      text: a.description,
      date: new Date(a.createdAt),
      icon: Icon,
      iconColor,
    };
  });
}

export function buildDerivedEvents(
  group: Group,
  memberships: Membership[] | undefined,
  organizerName: string,
  activities: ApiActivity[] = [],
): LogEvent[] {
  const events: LogEvent[] = [];

  events.push({
    id: "create",
    type: "create",
    text: `Group "${group.name}" was created by ${organizerName}`,
    date: new Date(group.createdAt),
    icon: PlusCircle,
    iconColor: "text-brand-accent bg-brand-accent/10 border-brand-accent/20",
  });

  if (memberships) {
    const joinedActivityUserIds = new Set(
      activities
        .filter(
          (a) =>
            a.activity === "ROTATED" &&
            a.description?.toLowerCase().includes("joined"),
        )
        .map((a) => a.userId),
    );

    memberships.forEach((m) => {
      if (joinedActivityUserIds.has(m.userId)) return;
      events.push({
        id: `join-${m.userId}`,
        type: "join",
        text: `${m.user.name} joined the group (Slot #${m.position})`,
        date: new Date(m.joinedAt || group.createdAt),
        icon: UserPlus,
        iconColor:
          "text-brand-accent bg-brand-accent/10 border-brand-accent/20",
      });
    });
  }

  return events;
}
