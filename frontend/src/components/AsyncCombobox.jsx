import { useEffect, useId, useRef, useState } from "react";
import { useDebounce } from "../hooks";
import { isAbort } from "../api";

const MAX_VISIBLE = 45;

export default function AsyncCombobox({
  id, placeholder, minChars = 2, disabled = false, fetchOptions,
  onSelect, getKey, renderOption, isSelected,
}) {
  const [text, setText] = useState("");
  const [result, setResult] = useState(null);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const query = text.trim();
  const debounced = useDebounce(query, 250);
  const listId = useId();
  const listRef = useRef(null);
  const current = result?.query === query && debounced === query ? result : null;
  const visible = (current?.items ?? []).filter((item) => !isSelected(item)).slice(0, MAX_VISIBLE);
  const showPanel = !disabled && open && query.length >= minChars;
  const showList = showPanel && visible.length > 0;
  const message = !current ? "Searching…" : current.error ?? (!visible.length ? "No matches" : "");
  const activeId = showPanel && visible[active] ? `${listId}-opt-${active}` : undefined;

  useEffect(() => {
    if (disabled || debounced.length < minChars || debounced !== query) return;
    const controller = new AbortController();
    fetchOptions(debounced, controller.signal).then((items) => {
      if (!controller.signal.aborted) setResult({ query: debounced, items });
    }).catch((error) => {
      if (!controller.signal.aborted && !isAbort(error)) {
        setResult({ query: debounced, error: error.message || "Search failed." });
      }
    });
    return () => controller.abort();
  }, [debounced, query, minChars, disabled, fetchOptions]);

  function pick(item) {
    onSelect(item);
    setText("");
    setOpen(false);
    setActive(-1);
  }

  function onKeyDown(event) {
    const { key } = event;
    if ((key === "ArrowDown" || key === "ArrowUp") && query.length >= minChars) {
      event.preventDefault();
      setOpen(true);
      if (visible.length) {
        const next = active === -1
          ? (key === "ArrowDown" ? 0 : visible.length - 1)
          : (active + (key === "ArrowDown" ? 1 : -1) + visible.length) % visible.length;
        setActive(next);
        requestAnimationFrame(() => listRef.current?.children[next]?.scrollIntoView({ block: "nearest" }));
      }
    } else if (key === "Enter" && showPanel) {
      event.preventDefault();
      if (showList) pick(visible[active] ?? visible[0]);
    } else if (key === "Escape" && showPanel) {
      event.preventDefault();
      event.stopPropagation();
      setOpen(false);
      setActive(-1);
    }
  }

  return (
    <div className="combo">
      <input id={id} type="text" role="combobox" aria-expanded={showList}
        aria-controls={showList ? listId : undefined} aria-autocomplete="list" aria-activedescendant={activeId}
        disabled={disabled} placeholder={disabled ? "Selection limit reached" : placeholder}
        value={disabled ? "" : text} autoComplete="off"
        onChange={(event) => {
          setText(event.target.value);
          setOpen(true);
          setActive(-1);
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => { setOpen(false); setActive(-1); }}
        onKeyDown={onKeyDown} />
      <span role="status" className="sr-only">{showPanel ? message || `${visible.length} suggestions available.` : ""}</span>
      {showPanel && (
        <div className="combo-list">
          {message && <p className={current?.error ? "combo-note error" : "combo-note"} aria-hidden="true">{message}</p>}
          {showList && <ul className="combo-options" id={listId} ref={listRef} role="listbox"
            aria-labelledby={id + "-label"}>
            {visible.map((item, index) => (
              <li id={`${listId}-opt-${index}`} key={getKey(item)} role="option" aria-selected={index === active}
                className={index === active ? "combo-option active" : "combo-option"}
                onMouseEnter={() => setActive(index)} onMouseDown={(event) => event.preventDefault()}
                onClick={() => pick(item)}>
                {renderOption(item)}
              </li>
            ))}
          </ul>}
        </div>
      )}
    </div>
  );
}
