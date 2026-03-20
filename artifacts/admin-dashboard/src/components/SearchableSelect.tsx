import { useState, useRef, useEffect, useCallback } from "react";
import { Search, X, ChevronDown, Check } from "lucide-react";
import { createPortal } from "react-dom";

interface SearchableSelectProps {
  label: string;
  options: string[];
  value: string | string[];
  onChange: (value: string | string[]) => void;
  placeholder?: string;
  multiple?: boolean;
  disabled?: boolean;
}

export function SearchableSelect({
  label,
  options,
  value,
  onChange,
  placeholder = "Select...",
  multiple = false,
  disabled = false,
}: SearchableSelectProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const triggerRef = useRef<HTMLButtonElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [pos, setPos] = useState<{ top: number; left: number; width: number; openUp: boolean } | null>(null);

  const selectedSet = new Set(Array.isArray(value) ? value : value ? [value] : []);
  const filtered = query
    ? options.filter(o => o.toLowerCase().includes(query.toLowerCase()))
    : options;

  useEffect(() => {
    if (!open || !triggerRef.current) return;
    const rect = triggerRef.current.getBoundingClientRect();
    const spaceBelow = window.innerHeight - rect.bottom;
    const menuH = Math.min(filtered.length * 32 + 44, 280);
    const openUp = spaceBelow < menuH && rect.top > spaceBelow;
    setPos({
      top: openUp ? rect.top : rect.bottom + 2,
      left: rect.left,
      width: rect.width,
      openUp,
    });
    setTimeout(() => inputRef.current?.focus(), 0);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const handleEsc = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("keydown", handleEsc);
    return () => document.removeEventListener("keydown", handleEsc);
  }, [open]);

  const handleSelect = useCallback((opt: string) => {
    if (multiple) {
      const arr = Array.isArray(value) ? [...value] : [];
      const idx = arr.indexOf(opt);
      if (idx >= 0) arr.splice(idx, 1);
      else arr.push(opt);
      onChange(arr);
    } else {
      onChange(opt === value ? "" : opt);
      setOpen(false);
    }
    setQuery("");
  }, [multiple, value, onChange]);

  const clearAll = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    onChange(multiple ? [] : "");
    setQuery("");
  }, [multiple, onChange]);

  const displayValue = multiple
    ? (Array.isArray(value) && value.length > 0 ? `${value.length} selected` : "")
    : (typeof value === "string" ? value : "");

  return (
    <div>
      <label className="text-xs font-medium text-slate-500 mb-1 block">{label}</label>
      <button
        ref={triggerRef}
        type="button"
        disabled={disabled}
        onClick={() => setOpen(!open)}
        className={`w-full h-8 text-sm border rounded-md px-2 bg-white flex items-center gap-1 text-left hover:border-slate-400 transition-colors ${
          disabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer"
        } ${selectedSet.size > 0 ? "border-primary/50" : ""}`}
      >
        <span className={`flex-1 truncate ${displayValue ? "text-slate-900" : "text-slate-400"}`}>
          {displayValue || placeholder}
        </span>
        {selectedSet.size > 0 && (
          <span onClick={clearAll} className="p-0.5 hover:bg-slate-100 rounded">
            <X className="w-3 h-3 text-slate-400" />
          </span>
        )}
        <ChevronDown className="w-3 h-3 text-slate-400 flex-shrink-0" />
      </button>

      {open && pos && createPortal(
        <>
          <div className="fixed inset-0 z-[9998]" onClick={() => { setOpen(false); setQuery(""); }} />
          <div
            className="fixed z-[9999] bg-white border rounded-lg shadow-xl overflow-hidden"
            style={{
              top: pos.openUp ? undefined : pos.top,
              bottom: pos.openUp ? window.innerHeight - pos.top + 2 : undefined,
              left: pos.left,
              width: pos.width,
              maxHeight: 280,
            }}
          >
            <div className="p-1.5 border-b">
              <div className="relative">
                <Search className="w-3.5 h-3.5 absolute left-2 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  ref={inputRef}
                  type="text"
                  value={query}
                  onChange={e => setQuery(e.target.value)}
                  placeholder={`Search ${label.toLowerCase()}...`}
                  className="w-full h-7 text-xs border rounded px-7 bg-slate-50 focus:outline-none focus:ring-1 focus:ring-primary/30"
                />
                {query && (
                  <button onClick={() => setQuery("")} className="absolute right-2 top-1/2 -translate-y-1/2">
                    <X className="w-3 h-3 text-slate-400" />
                  </button>
                )}
              </div>
            </div>
            <div className="overflow-y-auto max-h-[220px]">
              {filtered.length === 0 ? (
                <div className="px-3 py-3 text-xs text-slate-400 text-center">No matches</div>
              ) : (
                filtered.map(opt => {
                  const isSelected = selectedSet.has(opt);
                  return (
                    <button
                      key={opt}
                      className={`w-full px-3 py-1.5 text-left text-xs hover:bg-slate-50 flex items-center gap-2 ${
                        isSelected ? "bg-primary/5 text-primary font-medium" : "text-slate-700"
                      }`}
                      onClick={() => handleSelect(opt)}
                    >
                      {multiple && (
                        <span className={`w-3.5 h-3.5 rounded border flex items-center justify-center flex-shrink-0 ${
                          isSelected ? "bg-primary border-primary" : "border-slate-300"
                        }`}>
                          {isSelected && <Check className="w-2.5 h-2.5 text-white" />}
                        </span>
                      )}
                      <span className="truncate">{opt}</span>
                      {!multiple && isSelected && <Check className="w-3 h-3 ml-auto text-primary flex-shrink-0" />}
                    </button>
                  );
                })
              )}
            </div>
            {multiple && selectedSet.size > 0 && (
              <div className="border-t px-3 py-1.5 flex items-center justify-between bg-slate-50">
                <span className="text-[10px] text-slate-500">{selectedSet.size} selected</span>
                <button onClick={clearAll} className="text-[10px] text-primary hover:underline">Clear all</button>
              </div>
            )}
          </div>
        </>,
        document.body
      )}
    </div>
  );
}
