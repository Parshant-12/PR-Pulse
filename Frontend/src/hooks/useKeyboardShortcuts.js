import { useEffect } from "react";

export default function useKeyboardShortcuts(inputRef, clearInput, closeModal) {
  useEffect(() => {
    function onKeyDown(event) {
      const target = event.target;
      const typing = target instanceof HTMLElement && ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName);
      if ((event.key === "/" && !typing) || ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k")) {
        event.preventDefault();
        inputRef.current?.focus();
      } else if (event.key === "Escape") {
        closeModal();
        if (document.activeElement === inputRef.current) clearInput();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [inputRef, clearInput, closeModal]);
}
