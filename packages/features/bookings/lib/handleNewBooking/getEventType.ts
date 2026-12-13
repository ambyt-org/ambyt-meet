import { getDefaultEvent } from "@calcom/features/eventtypes/lib/defaultEvents";
import {
  applyDynamicGroupTemplate,
  findDynamicGroupTemplate,
} from "@calcom/features/eventtypes/lib/dynamicGroupTemplate";
import { EventTypeRepository } from "@calcom/features/eventtypes/repositories/eventTypeRepository";
import { HttpError } from "@calcom/lib/http-error";
import { withReporting } from "@calcom/lib/sentryWrapper";
import { prisma } from "@calcom/prisma";

import { getBookingFieldsWithSystemFields } from "../getBookingFields";
import { getEventTypesFromDB } from "./getEventTypesFromDB";

const getDynamicEventType = async ({
  eventTypeSlug,
  users,
}: {
  eventTypeSlug: string;
  users?: string | string[];
}) => {
  // ambyt: must resolve the same template as getPublicEvent, otherwise the booking page shows
  // questions the server would not validate or store.
  const template = await findDynamicGroupTemplate({
    eventTypeRepo: new EventTypeRepository(prisma),
    users,
    slug: eventTypeSlug,
  });
  const eventType = applyDynamicGroupTemplate(getDefaultEvent(eventTypeSlug), template);
  return {
    ...eventType,
    bookingFields: getBookingFieldsWithSystemFields({ ...eventType }),
  };
};

const _getEventType = async ({
  eventTypeId,
  eventTypeSlug,
  users,
}: {
  eventTypeId: number;
  eventTypeSlug?: string;
  users?: string | string[];
}) => {
  if (!eventTypeId && !eventTypeSlug) {
    throw new HttpError({ statusCode: 400, message: "Either eventTypeId or eventTypeSlug must be provided" });
  }

  // handle dynamic user
  if (!eventTypeId && !!eventTypeSlug) {
    return getDynamicEventType({ eventTypeSlug, users });
  }

  const eventType = await getEventTypesFromDB(eventTypeId);

  const isOrgTeamEvent = !!eventType?.team && !!eventType?.team?.parentId;

  return {
    ...eventType,
    bookingFields: getBookingFieldsWithSystemFields({ ...eventType, isOrgTeamEvent }),
  };
};

export const getEventType = withReporting(_getEventType, "getEventType");
