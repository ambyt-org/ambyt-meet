import { describe, expect, it, vi } from "vitest";

import { getDefaultEvent } from "./defaultEvents";
import type { DynamicGroupTemplate } from "./dynamicGroupTemplate";
import { applyDynamicGroupTemplate, findDynamicGroupTemplate } from "./dynamicGroupTemplate";

const template: DynamicGroupTemplate = {
  id: 7,
  slug: "erstgespraech",
  title: "GEO-Audit Erstgespräch",
  eventName: null,
  description: "Wir gehen das Audit gemeinsam durch",
  length: 45,
  bookingFields: [{ name: "company", type: "text", label: "Firma", required: true }],
};

describe("findDynamicGroupTemplate", () => {
  it("looks up the first member's event type with the requested slug", async () => {
    const findFirstByOwnerUsernameAndSlug = vi.fn().mockResolvedValue(template);

    const result = await findDynamicGroupTemplate({
      eventTypeRepo: { findFirstByOwnerUsernameAndSlug },
      users: "konrad+kerem",
      slug: "erstgespraech",
    });

    expect(findFirstByOwnerUsernameAndSlug).toHaveBeenCalledWith({
      username: "konrad",
      slug: "erstgespraech",
    });
    expect(result).toBe(template);
  });

  it("uses the URL order when users come as a list", async () => {
    const findFirstByOwnerUsernameAndSlug = vi.fn().mockResolvedValue(null);

    await findDynamicGroupTemplate({
      eventTypeRepo: { findFirstByOwnerUsernameAndSlug },
      users: ["kerem", "konrad"],
      slug: "erstgespraech",
    });

    expect(findFirstByOwnerUsernameAndSlug).toHaveBeenCalledWith({ username: "kerem", slug: "erstgespraech" });
  });

  it("skips the lookup for the stock dynamic slug or missing input", async () => {
    const findFirstByOwnerUsernameAndSlug = vi.fn();

    expect(
      await findDynamicGroupTemplate({
        eventTypeRepo: { findFirstByOwnerUsernameAndSlug },
        users: "konrad+kerem",
        slug: "dynamic",
      })
    ).toBeNull();
    expect(
      await findDynamicGroupTemplate({
        eventTypeRepo: { findFirstByOwnerUsernameAndSlug },
        users: undefined,
        slug: "erstgespraech",
      })
    ).toBeNull();
    expect(findFirstByOwnerUsernameAndSlug).not.toHaveBeenCalled();
  });
});

describe("applyDynamicGroupTemplate", () => {
  it("keeps the stock group event when there is no template", () => {
    const event = getDefaultEvent("dynamic");

    expect(applyDynamicGroupTemplate(event, null)).toBe(event);
  });

  it("takes title, duration and booking questions from the template and stays collective", () => {
    const result = applyDynamicGroupTemplate(getDefaultEvent("erstgespraech"), template);

    expect(result).toMatchObject({
      slug: "erstgespraech",
      title: "GEO-Audit Erstgespräch",
      eventName: "GEO-Audit Erstgespräch",
      description: "Wir gehen das Audit gemeinsam durch",
      length: 45,
      bookingFields: template.bookingFields,
      isDynamic: true,
      schedulingType: "COLLECTIVE",
    });
    expect(result.metadata?.multipleDuration).toBeUndefined();
    expect(result.disableGuests).toBe(false);
  });
});
