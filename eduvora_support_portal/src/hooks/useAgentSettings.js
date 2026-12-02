import { useState, useEffect, useCallback } from 'react';
import { DEFAULT_AGENT_SETTINGS } from '../config/env';
import { getAgentSettingsApi, saveAgentSettingsApi } from '../services/supportApi';

const EMPTY_META = {
  toneStyles: {},
  availabilityOptions: [],
  shortcuts: [],
  navSections: [],
  notifRows: [],
};

function mergeWithEnvDefaults(dbSettings = {}, sessionProfile = {}) {
  const pick = (val, fallback) =>
    val !== undefined && val !== null && val !== '' ? val : fallback;

  const pickBool = (val, fallback) =>
    typeof val === 'boolean' ? val : fallback;

  return {
    agentId: pick(dbSettings.agentId, sessionProfile.agentId || ''),
    displayAgentId: sessionProfile.displayAgentId || pick(dbSettings.agentId, ''),
    displayName: pick(dbSettings.displayName, sessionProfile.displayName || ''),
    roleTitle: pick(dbSettings.roleTitle, sessionProfile.roleTitle || ''),
    email: pick(dbSettings.email, sessionProfile.email || ''),
    availability: pick(dbSettings.availability, DEFAULT_AGENT_SETTINGS.availability),
    oooEnabled: pickBool(dbSettings.oooEnabled, DEFAULT_AGENT_SETTINGS.oooEnabled),
    oooMessage: pick(dbSettings.oooMessage, DEFAULT_AGENT_SETTINGS.oooMessage),
    signature: pick(dbSettings.signature, DEFAULT_AGENT_SETTINGS.signature),
    enterToSend: pickBool(dbSettings.enterToSend, DEFAULT_AGENT_SETTINGS.enterToSend),
    autoAssignOnReply: pickBool(
      dbSettings.autoAssignOnReply,
      DEFAULT_AGENT_SETTINGS.autoAssignOnReply
    ),
    includeSignatureByDefault: pickBool(
      dbSettings.includeSignatureByDefault,
      DEFAULT_AGENT_SETTINGS.includeSignatureByDefault
    ),
    defaultTab: pick(dbSettings.defaultTab, DEFAULT_AGENT_SETTINGS.defaultTab),
    ticketSort: pick(dbSettings.ticketSort, DEFAULT_AGENT_SETTINGS.ticketSort),
    autoRefreshSec: pick(
      dbSettings.autoRefreshSec,
      DEFAULT_AGENT_SETTINGS.autoRefreshSec
    ),
    compactQueue: pickBool(
      dbSettings.compactQueue,
      DEFAULT_AGENT_SETTINGS.compactQueue
    ),
    language: pick(dbSettings.language, DEFAULT_AGENT_SETTINGS.language),
    notifications: {
      newTicket: {
        ...DEFAULT_AGENT_SETTINGS.notifications.newTicket,
        ...(dbSettings.notifications?.newTicket || {}),
      },
      customerReply: {
        ...DEFAULT_AGENT_SETTINGS.notifications.customerReply,
        ...(dbSettings.notifications?.customerReply || {}),
      },
      slaWarning: {
        ...DEFAULT_AGENT_SETTINGS.notifications.slaWarning,
        ...(dbSettings.notifications?.slaWarning || {}),
      },
      mentions: {
        ...DEFAULT_AGENT_SETTINGS.notifications.mentions,
        ...(dbSettings.notifications?.mentions || {}),
      },
    },
    macros: Array.isArray(dbSettings.macros)
      ? dbSettings.macros
      : DEFAULT_AGENT_SETTINGS.macros,
  };
}

export function useAgentSettings(sessionProfile = {}) {
  const normalizedProfile =
    typeof sessionProfile === 'string'
      ? { agentId: sessionProfile }
      : sessionProfile || {};

  const agentId = normalizedProfile.agentId || '';

  const [settings, setSettings] = useState(() =>
    mergeWithEnvDefaults({}, normalizedProfile)
  );
  const [meta, setMeta] = useState(EMPTY_META);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');

  const fetchSettings = useCallback(async () => {
    setIsLoading(true);
    setError('');
    try {
      const res = await getAgentSettingsApi(agentId);
      setSettings(mergeWithEnvDefaults(res?.settings || {}, normalizedProfile));
      if (res?.meta) {
        setMeta({
          toneStyles: res.meta.toneStyles || {},
          availabilityOptions: res.meta.availabilityOptions || [],
          shortcuts: res.meta.shortcuts || [],
          navSections: res.meta.navSections || [],
          notifRows: res.meta.notifRows || [],
        });
      }
    } catch (err) {
      setError(err.message || 'Unable to load user preferences.');
      setSettings(mergeWithEnvDefaults({}, normalizedProfile));
    } finally {
      setIsLoading(false);
    }
  }, [
    agentId,
    normalizedProfile.displayName,
    normalizedProfile.roleTitle,
    normalizedProfile.email,
  ]);

  useEffect(() => {
    fetchSettings();
  }, [fetchSettings]);

  const saveSettings = useCallback(
    async (updatedForm) => {
      setIsSaving(true);
      setError('');
      try {
        const payload = {
          ...updatedForm,
          agentId: updatedForm.agentId || agentId,
        };
        const res = await saveAgentSettingsApi(payload);
        const merged = mergeWithEnvDefaults(
          res?.settings || payload,
          normalizedProfile
        );
        setSettings(merged);
        return merged;
      } catch (err) {
        setError(err.message || 'Failed to save preferences.');
        throw err;
      } finally {
        setIsSaving(false);
      }
    },
    [
      agentId,
      normalizedProfile.displayName,
      normalizedProfile.roleTitle,
      normalizedProfile.email,
    ]
  );

  return {
    settings,
    meta,
    isLoading,
    isSaving,
    error,
    saveSettings,
    refreshSettings: fetchSettings,
  };
}