import type { GiveawaySessionState } from "@/server/giveaway/giveawaySession.types";
import type { GiveawaySettings } from "@/giveaway/giveaway.types";

export interface LocalSessionEdits {
  channelName: string;
  settings: GiveawaySettings;
  syncedChannelName: string;
  syncedSettingsSnapshot: string;
}

export const serializeGiveawaySettings = (value: GiveawaySettings): string =>
  JSON.stringify(value);

export const mergeIncomingSessionState = (
  incoming: GiveawaySessionState,
  local: LocalSessionEdits,
): GiveawaySessionState => {
  const localChannelName = local.channelName.trim();
  const localSettingsSnapshot = serializeGiveawaySettings(local.settings);
  const hasUnsyncedSettings =
    localSettingsSnapshot !== local.syncedSettingsSnapshot;
  const hasUnsyncedChannel = local.channelName !== local.syncedChannelName;

  let mergedState =
    incoming.channelName.trim() || !localChannelName
      ? incoming
      : { ...incoming, channelName: local.channelName };

  if (hasUnsyncedSettings) {
    mergedState = { ...mergedState, settings: local.settings };
  }

  if (hasUnsyncedChannel && localChannelName) {
    mergedState = { ...mergedState, channelName: local.channelName };
  }

  return mergedState;
};

export const getSyncedSessionRefsAfterMerge = (
  mergedState: GiveawaySessionState,
  local: LocalSessionEdits,
): { syncedChannelName: string; syncedSettingsSnapshot: string } => {
  const localSettingsSnapshot = serializeGiveawaySettings(local.settings);
  const hasUnsyncedSettings =
    localSettingsSnapshot !== local.syncedSettingsSnapshot;
  const hasUnsyncedChannel = local.channelName !== local.syncedChannelName;

  return {
    syncedChannelName:
      hasUnsyncedChannel && local.channelName.trim()
        ? local.channelName
        : mergedState.channelName,
    syncedSettingsSnapshot: hasUnsyncedSettings
      ? local.syncedSettingsSnapshot
      : serializeGiveawaySettings(mergedState.settings),
  };
};
