import { useState, useEffect, useCallback } from 'react';
import { DEFAULT_AGENT_SETTINGS } from '../config/env';
import { getAgentSettingsApi, saveAgentSettingsApi } from '../services/supportApi';

function mergeWithEnvDefaults(dbSettings = {}) {
  const pick = (val, fallback) =>
    val !== undefined && val !== null && val !== '' ? val : fallback;

  const pickBool = (val, fallback) =>
    typeof val === 'boolean' ? val : fallback;

  return {
    agentId: dbSettings.agentId || '',
    displayName: dbSettings.displayName || '',
    roleTitle: dbSettings.roleTitle || '',
    email: dbSettings.email || '',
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

export function useAgentSettings(agentId) {
  const [settings, setSettings] = useState(() => mergeWithEnvDefaults({}));
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');

  const fetchSettings = useCallback(async () => {
    setIsLoading(true);
    setError('');
    try {
      const res = await getAgentSettingsApi(agentId);
      setSettings(mergeWithEnvDefaults(res?.settings || {}));
    } catch (err) {
      setError(err.message || 'Unable to load user preferences.');
      setSettings(mergeWithEnvDefaults({ agentId: agentId || '' }));
    } finally {
      setIsLoading(false);
    }
  }, [agentId]);

  useEffect(() => {
    fetchSettings();
  }, [fetchSettings]);

  const saveSettings = useCallback(async (updatedForm) => {
    setIsSaving(true);
    setError('');
    try {
      const res = await saveAgentSettingsApi(updatedForm);
      const merged = mergeWithEnvDefaults(res?.settings || updatedForm);
      setSettings(merged);
      return merged;
    } catch (err) {
      setError(err.message || 'Failed to save preferences.');
      throw err;
    } finally {
      setIsSaving(false);
    }
  }, []);

  return {
    settings,
    isLoading,
    isSaving,
    error,
    saveSettings,
    refreshSettings: fetchSettings,
  };
}