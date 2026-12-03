import { useEffect, useRef } from 'react';

function isTypingElement(target) {
  if (!target || !(target instanceof Element)) return false;
  const tag = target.tagName.toLowerCase();
  if (tag === 'input' || tag === 'textarea' || tag === 'select') return true;
  if (target.getAttribute('contenteditable') === 'true') return true;
  return Boolean(target.closest('[contenteditable="true"]'));
}

function normalizeAction(shortcutItem) {
  const action = String(shortcutItem?.action || '').trim().toLowerCase();
  const id = String(shortcutItem?.id || '').trim().toLowerCase();
  const keys = Array.isArray(shortcutItem?.keys)
    ? shortcutItem.keys.map((k) => String(k).trim().toLowerCase())
    : [];

  if (action === 'focus_search' || id === 'focus_search' || (keys.length === 1 && keys[0] === '/')) {
    return 'focus_search';
  }
  if (action === 'new_ticket' || id === 'new_ticket' || (keys.length === 1 && keys[0] === 'n')) {
    return 'new_ticket';
  }
  if (action === 'refresh' || id === 'refresh_desk' || (keys.length === 1 && keys[0] === 'r')) {
    return 'refresh';
  }
  if (action === 'escape' || id === 'close_modal' || (keys.length === 1 && (keys[0] === 'esc' || keys[0] === 'escape'))) {
    return 'escape';
  }
  if (action.startsWith('navigate:')) {
    return action; // e.g. 'navigate:tickets', 'navigate:kb'
  }
  if (id === 'go_tickets' || (keys.length === 2 && keys[0] === 'g' && keys[1] === 't')) {
    return 'navigate:tickets';
  }
  if (id === 'go_kb' || (keys.length === 2 && keys[0] === 'g' && keys[1] === 'k')) {
    return 'navigate:kb';
  }
  return action || id;
}

export function useKeyboardShortcuts({
  enabled = true,
  shortcuts = null,
  onNewTicket,
  onRefresh,
  onNavigate,
  onEscape,
  onFocusSearch,
}) {
  const callbacksRef = useRef({
    shortcuts,
    onNewTicket,
    onRefresh,
    onNavigate,
    onEscape,
    onFocusSearch,
  });

  useEffect(() => {
    callbacksRef.current = {
      shortcuts,
      onNewTicket,
      onRefresh,
      onNavigate,
      onEscape,
      onFocusSearch,
    };
  }, [shortcuts, onNewTicket, onRefresh, onNavigate, onEscape, onFocusSearch]);

  const chordRef = useRef({ key: null, timer: null });

  useEffect(() => {
    if (!enabled) return undefined;

    const clearChord = () => {
      if (chordRef.current.timer) {
        clearTimeout(chordRef.current.timer);
      }
      chordRef.current = { key: null, timer: null };
    };

    const isAllowed = (actionName) => {
      const list = callbacksRef.current.shortcuts;
      // If shortcuts config isn't passed yet, allow default actions
      if (!Array.isArray(list)) return true;
      return list.some((item) => normalizeAction(item) === actionName);
    };

    const handleKeyDown = (event) => {
      const {
        onNewTicket: handleNewTicket,
        onRefresh: handleRefresh,
        onNavigate: handleNavigate,
        onEscape: handleEscape,
        onFocusSearch: handleFocusSearch,
      } = callbacksRef.current;

      if (event.key === 'Escape') {
        clearChord();
        if (isTypingElement(event.target) && event.target instanceof HTMLElement) {
          event.target.blur();
        }
        if (isAllowed('escape')) {
          handleEscape?.();
        }
        return;
      }

      if (event.ctrlKey || event.metaKey || event.altKey) return;
      if (isTypingElement(event.target)) return;

      const key = String(event.key || '').toLowerCase();

      if (chordRef.current.key === 'g') {
        clearChord();
        if (key === 't' && isAllowed('navigate:tickets')) {
          event.preventDefault();
          handleNavigate?.('tickets');
          return;
        }
        if (key === 'k' && isAllowed('navigate:kb')) {
          event.preventDefault();
          handleNavigate?.('kb');
          return;
        }
      }

      if (key === 'g') {
        clearChord();
        chordRef.current.key = 'g';
        chordRef.current.timer = setTimeout(clearChord, 1200);
        return;
      }

      if (event.key === '/' && isAllowed('focus_search')) {
        event.preventDefault();
        if (handleFocusSearch) {
          handleFocusSearch();
        } else {
          const input = document.querySelector('[data-shortcut-search="true"]');
          if (input instanceof HTMLElement) {
            input.focus();
          }
        }
        return;
      }

      if (key === 'n' && isAllowed('new_ticket')) {
        event.preventDefault();
        handleNewTicket?.();
        return;
      }

      if (key === 'r' && isAllowed('refresh')) {
        event.preventDefault();
        handleRefresh?.();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      clearChord();
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [enabled]);
}