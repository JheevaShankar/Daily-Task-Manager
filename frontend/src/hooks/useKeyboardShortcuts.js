import { useEffect } from 'react';

const useKeyboardShortcuts = (shortcuts) => {
  useEffect(() => {
    const handleKeyDown = (event) => {
      const { key, ctrlKey, metaKey, shiftKey, altKey } = event;
      
      shortcuts.forEach(({ keys, callback, preventDefault = true }) => {
        const matches = 
          (!keys.ctrl || ctrlKey || metaKey) &&
          (!keys.shift || shiftKey) &&
          (!keys.alt || altKey) &&
          (keys.key.toLowerCase() === key.toLowerCase());

        if (matches) {
          if (preventDefault) {
            event.preventDefault();
          }
          callback(event);
        }
      });
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [shortcuts]);
};

export default useKeyboardShortcuts;
