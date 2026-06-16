import { describe, expect, test } from "bun:test";
import { DEFAULT_SETTINGS } from "@/giveaway/giveaway.constants";
import { createInitialSessionState } from "@/server/giveaway/giveawaySessionLogic";
import {
  mergeIncomingSessionState,
  serializeGiveawaySettings,
} from "@/hooks/giveawaySessionMerge.utils";

describe("mergeIncomingSessionState", () => {
  test("preserves unsynced keyword edits when server state arrives", () => {
    const incoming = {
      ...createInitialSessionState("session-1"),
      settings: { ...DEFAULT_SETTINGS, keyword: "!giveaway" },
      updatedAt: Date.now(),
    };

    const localSettings = {
      ...DEFAULT_SETTINGS,
      keyword: "!my-custom-keyword",
    };

    const merged = mergeIncomingSessionState(incoming, {
      channelName: "xqc",
      settings: localSettings,
      syncedChannelName: "xqc",
      syncedSettingsSnapshot: serializeGiveawaySettings(DEFAULT_SETTINGS),
    });

    expect(merged.settings.keyword).toBe("!my-custom-keyword");
  });

  test("accepts server settings after local edits were synced", () => {
    const incoming = {
      ...createInitialSessionState("session-1"),
      settings: { ...DEFAULT_SETTINGS, keyword: "!synced" },
      updatedAt: Date.now(),
    };

    const merged = mergeIncomingSessionState(incoming, {
      channelName: "xqc",
      settings: { ...DEFAULT_SETTINGS, keyword: "!synced" },
      syncedChannelName: "xqc",
      syncedSettingsSnapshot: serializeGiveawaySettings({
        ...DEFAULT_SETTINGS,
        keyword: "!synced",
      }),
    });

    expect(merged.settings.keyword).toBe("!synced");
  });
});
