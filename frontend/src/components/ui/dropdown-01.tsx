import React, { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, ChevronDown, Plus, Search } from "lucide-react";

export type DropdownOption = {
  id: string | number;
  label: string;
  description?: string;
  badge?: string;
};

type DropdownComponentProps = {
  title?: string;
  subtitle?: string;
  options?: DropdownOption[];
  value?: string | number | null;
  onSelect?: (option: DropdownOption) => void;
  onAddNew?: (name: string) => Promise<void> | void;
  showAddNew?: boolean;
  addNewLabel?: string;
  addNewPlaceholder?: string;
  placeholder?: string;
  selectedLabel?: string;
  currentSelectionLabel?: string;
  className?: string;
  descriptionText?: string;
  searchPlaceholder?: string;
  emptyTitle?: string;
  emptyBody?: string;
  menuMode?: "absolute" | "fixed";
  menuMaxHeight?: number;
};

export default function DropdownComponent({
  title = "Select",
  subtitle,
  options = [],
  value,
  onSelect,
  onAddNew,
  showAddNew = false,
  addNewLabel = "Create New",
  addNewPlaceholder = "Name...",
  placeholder = "Select an option",
  selectedLabel,
  currentSelectionLabel,
  className = "",
  descriptionText = "Search, switch, and keep your current context visible.",
  searchPlaceholder = "Search options...",
  emptyTitle = "No matches yet",
  emptyBody = "Try a different keyword or clear the search to view every option.",
  menuMode = "absolute",
  menuMaxHeight = 320,
}: DropdownComponentProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [showAddForm, setShowAddForm] = useState(false);
  const [newName, setNewName] = useState("");
  const [addBusy, setAddBusy] = useState(false);
  const [menuStyles, setMenuStyles] = useState<React.CSSProperties>({});
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  const selectedOption = useMemo(() => {
    if (value == null) return null;
    return options.find((option) => String(option.id) === String(value)) ?? null;
  }, [options, value]);

  const filteredOptions = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return options;
    return options.filter((option) =>
      `${option.label} ${option.description ?? ""} ${option.badge ?? ""}`.toLowerCase().includes(needle)
    );
  }, [options, query]);

  useEffect(() => {
    if (!isOpen) return;
    const handlePointer = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) {
        setIsOpen(false);
        setShowAddForm(false);
      }
    };
    document.addEventListener("mousedown", handlePointer);
    return () => document.removeEventListener("mousedown", handlePointer);
  }, [isOpen]);

  useEffect(() => {
    if (isOpen) setTimeout(() => searchRef.current?.focus(), 40);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || menuMode !== "fixed") return;

    const updateMenuPosition = () => {
      const rect = triggerRef.current?.getBoundingClientRect();
      if (!rect) return;

      const viewportWidth = window.innerWidth;
      const viewportHeight = window.innerHeight;
      const preferredGap = 12;
      const minimumHeight = 180;
      const spaceBelow = viewportHeight - rect.bottom - preferredGap;
      const spaceAbove = rect.top - preferredGap;
      const openUpward = spaceBelow < minimumHeight && spaceAbove > spaceBelow;
      const resolvedMaxHeight = Math.max(
        140,
        Math.min(menuMaxHeight, openUpward ? spaceAbove : spaceBelow)
      );
      const nextTop = openUpward
        ? Math.max(preferredGap, rect.top - resolvedMaxHeight - preferredGap)
        : Math.min(viewportHeight - preferredGap, rect.bottom + preferredGap);
      const nextLeft = Math.min(
        Math.max(preferredGap, rect.left),
        Math.max(preferredGap, viewportWidth - rect.width - preferredGap)
      );

      setMenuStyles({
        position: "fixed",
        top: nextTop,
        left: nextLeft,
        width: rect.width,
        maxHeight: resolvedMaxHeight,
        zIndex: 1200,
      });
    };

    updateMenuPosition();
    window.addEventListener("resize", updateMenuPosition);
    window.addEventListener("scroll", updateMenuPosition, true);
    return () => {
      window.removeEventListener("resize", updateMenuPosition);
      window.removeEventListener("scroll", updateMenuPosition, true);
    };
  }, [isOpen, menuMaxHeight, menuMode]);

  const handleAddNew = async () => {
    const trimmed = newName.trim();
    if (!trimmed || addBusy) return;
    setAddBusy(true);
    try {
      await onAddNew?.(trimmed);
      setNewName("");
      setShowAddForm(false);
      setIsOpen(false);
    } finally {
      setAddBusy(false);
    }
  };

  return (
    <div ref={rootRef} className={`relative w-full ${className}`}>
      {(title || subtitle) && (
        <div className="mb-2">
          {title ? <div className="text-[11px] font-extrabold uppercase tracking-[0.12em] text-slate-400">{title}</div> : null}
          {subtitle ? <div className="mt-1 text-xs text-slate-500">{subtitle}</div> : null}
        </div>
      )}

      <button
        ref={triggerRef}
        type="button"
        onClick={() => {
          setIsOpen((value) => !value);
          setQuery("");
          setShowAddForm(false);
        }}
        className={`group relative flex min-h-[62px] w-full min-w-0 items-center justify-between gap-3 overflow-hidden rounded-2xl border px-4 py-3 text-left shadow-sm transition duration-200 ${
          isOpen
            ? "border-cyan-300 bg-[linear-gradient(135deg,rgba(236,254,255,1),rgba(248,250,252,1))] shadow-[0_16px_40px_rgba(8,145,178,0.14)]"
            : "border-slate-200 bg-[linear-gradient(135deg,rgba(255,255,255,1),rgba(248,250,252,1))] hover:border-cyan-200 hover:shadow-[0_14px_30px_rgba(15,23,42,0.08)]"
        }`}
      >
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(34,211,238,0.18),transparent_48%),radial-gradient(circle_at_bottom_right,rgba(14,165,233,0.12),transparent_44%)] opacity-80" />
        <div className="relative flex min-w-0 flex-1 items-center gap-3 overflow-hidden">
          <div className="min-w-0 flex-1 overflow-hidden">
            <div className="truncate text-sm font-extrabold text-slate-950">
              {selectedOption?.label || selectedLabel || placeholder}
            </div>
            <div className="mt-0.5 truncate text-xs text-slate-500">
              {selectedOption?.description || currentSelectionLabel || "Choose a workspace"}
            </div>
          </div>
          {selectedOption?.badge ? (
            <span className="hidden shrink-0 rounded-full border border-cyan-100 bg-white/85 px-2.5 py-1 text-[10px] font-extrabold tracking-[0.1em] text-cyan-700 sm:inline-flex">
              {selectedOption.badge}
            </span>
          ) : null}
        </div>
        <div className={`relative flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border ${
          isOpen ? "border-cyan-200 bg-white text-cyan-700" : "border-slate-200 bg-white/85 text-slate-500"
        }`}>
          <ChevronDown className={`h-5 w-5 transition ${isOpen ? "rotate-180" : ""}`} />
        </div>
      </button>

      <AnimatePresence>
        {isOpen ? (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.16 }}
            className={`${menuMode === "fixed" ? "" : "absolute right-0 mt-3 w-full"} overflow-hidden rounded-[22px] border border-slate-200 bg-[linear-gradient(180deg,rgba(255,255,255,0.98),rgba(248,250,252,0.98))] shadow-[0_30px_80px_rgba(15,23,42,0.18)] backdrop-blur`}
            style={menuMode === "fixed" ? menuStyles : undefined}
          >
            <div className="border-b border-slate-100 bg-[radial-gradient(circle_at_top_left,rgba(34,211,238,0.16),transparent_42%)] p-3">
              <div className="mb-3 flex items-center justify-between gap-3">
                <div>
                  <div className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-slate-400">{title || "Workspace selector"}</div>
                  <div className="mt-1 text-xs text-slate-500">{descriptionText}</div>
                </div>
                <div className="rounded-full border border-slate-200 bg-white px-2.5 py-1 text-[10px] font-bold text-slate-500">
                  {options.length} options
                </div>
              </div>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  ref={searchRef}
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder={searchPlaceholder}
                  className="w-full rounded-2xl border border-slate-200 bg-white/85 py-2.5 pl-9 pr-3 text-sm text-slate-900 outline-none transition focus:border-cyan-400 focus:bg-white focus:shadow-[0_0_0_4px_rgba(34,211,238,0.12)]"
                />
              </div>
            </div>

            <div className="overflow-y-auto p-2.5" style={{ maxHeight: menuMode === "fixed" ? menuStyles.maxHeight ?? menuMaxHeight : menuMaxHeight }}>
              {filteredOptions.length ? (
                filteredOptions.map((option) => {
                  const selected = selectedOption && String(selectedOption.id) === String(option.id);
                  return (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() => {
                        onSelect?.(option);
                        setIsOpen(false);
                      }}
                      className={`mb-1 flex w-full items-center justify-between gap-3 rounded-2xl px-3.5 py-3.5 text-left transition ${
                        selected
                          ? "bg-[linear-gradient(135deg,#0f172a,#155e75)] text-white shadow-[0_16px_32px_rgba(8,145,178,0.18)]"
                          : "text-slate-900 hover:bg-white hover:shadow-[0_10px_24px_rgba(15,23,42,0.06)]"
                      }`}
                    >
                      <div className="min-w-0 flex-1 overflow-hidden">
                        <div className="truncate text-sm font-extrabold">{option.label}</div>
                        <div className={`mt-0.5 truncate text-xs ${selected ? "text-slate-300" : "text-slate-500"}`}>
                          {option.description || "Team workspace"}
                        </div>
                      </div>
                      <div className="flex shrink-0 items-center gap-2">
                        {option.badge ? (
                          <span className={`rounded-full px-2.5 py-1 text-[10px] font-extrabold tracking-[0.1em] ${selected ? "bg-white/15 text-white" : "bg-cyan-50 text-cyan-700"}`}>
                            {option.badge}
                          </span>
                        ) : null}
                        {selected ? <Check className="h-4 w-4" /> : null}
                      </div>
                    </button>
                  );
                })
              ) : (
                <div className="px-3 py-8 text-center">
                  <div className="text-sm font-extrabold text-slate-700">{emptyTitle}</div>
                  <div className="mt-1 text-xs text-slate-500">{emptyBody}</div>
                </div>
              )}
            </div>

            {showAddNew ? (
              <div className="border-t border-slate-100 bg-white/75 p-3">
                {showAddForm ? (
                  <div className="flex gap-2">
                    <input
                      value={newName}
                      onChange={(event) => setNewName(event.target.value)}
                      onKeyDown={(event) => {
                        if (event.key === "Enter") handleAddNew();
                        if (event.key === "Escape") setShowAddForm(false);
                      }}
                      placeholder={addNewPlaceholder}
                      className="min-w-0 flex-1 rounded-2xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-cyan-400"
                    />
                    <button
                      type="button"
                      onClick={handleAddNew}
                      disabled={!newName.trim() || addBusy}
                      className="rounded-2xl bg-slate-950 px-4 py-2.5 text-sm font-extrabold text-white disabled:opacity-50"
                    >
                      {addBusy ? "..." : "Create"}
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setShowAddForm(true)}
                    className="flex w-full items-center justify-center gap-2 rounded-2xl border border-dashed border-cyan-300 bg-cyan-50 px-3 py-2.5 text-sm font-extrabold text-cyan-700 hover:bg-cyan-100"
                  >
                    <Plus className="h-4 w-4" /> {addNewLabel}
                  </button>
                )}
              </div>
            ) : null}
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
