import type { DefaultEvent } from "@calcom/features/eventtypes/lib/defaultEvents";
import { getUsernameList } from "@calcom/features/eventtypes/lib/defaultEvents";
import type { EventTypeRepository } from "@calcom/features/eventtypes/repositories/eventTypeRepository";

export type DynamicGroupTemplate = NonNullable<
  Awaited<ReturnType<EventTypeRepository["findFirstByOwnerUsernameAndSlug"]>>
>;

// ambyt: Teams are not part of Cal.diy, so collective bookings for two people run over dynamic group
// links (/alice+bob/intro). Out of the box those links only offer a generic "Group Meeting" without
// custom booking questions. To qualify leads the same way as on single-host links, the group link
// borrows title, duration and booking questions from the first member's own event type with the same
// slug. Organizations are out of scope (the owner must not belong to one); without a matching event
// type the stock defaults apply unchanged.
export async function findDynamicGroupTemplate({
  eventTypeRepo,
  users,
  slug,
}: {
  eventTypeRepo: Pick<EventTypeRepository, "findFirstByOwnerUsernameAndSlug">;
  users: string | string[] | undefined;
  slug: string | null | undefined;
}): Promise<DynamicGroupTemplate | null> {
  const [firstUsername] = getUsernameList(users);
  if (!firstUsername || !slug || slug === "dynamic") return null;
  return eventTypeRepo.findFirstByOwnerUsernameAndSlug({ username: firstUsername, slug });
}

export function applyDynamicGroupTemplate<T extends DefaultEvent>(
  event: T,
  template: DynamicGroupTemplate | null
): Omit<T, "bookingFields"> & { bookingFields: DynamicGroupTemplate["bookingFields"] } {
  if (!template) return event;
  return {
    ...event,
    slug: template.slug,
    title: template.title,
    eventName: template.eventName ?? template.title,
    description: template.description ?? event.description,
    length: template.length,
    bookingFields: template.bookingFields,
    // A fixed duration from the template replaces the 15-90 min picker of the stock group event.
    metadata: { ...event.metadata, multipleDuration: undefined },
  };
}
