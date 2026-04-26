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
}: DropdownComponentProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [showAddForm, setShowAddForm] = useState(false);
  const [newName, setNewName] = useState("");
  const [addBusy, setAddBusy] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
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
        type="button"
        onClick={() => {
          setIsOpen((value) => !value);
          setQuery("");
          setShowAddForm(false);
        }}
        className="flex min-h-[54px] w-full min-w-0 items-center justify-between gap-3 overflow-hidden rounded-xl border border-slate-200 bg-white px-4 py-3 text-left shadow-sm transition hover:border-slate-300 hover:shadow-md"
      >
        <div className="min-w-0 flex-1 overflow-hidden">
          <div className="truncate text-sm font-extrabold text-slate-950">
            {selectedOption?.label || selectedLabel || placeholder}
          </div>
          <div className="mt-0.5 truncate text-xs text-slate-500">
            {selectedOption?.description || currentSelectionLabel || "Choose a workspace"}
          </div>
        </div>
        <ChevronDown className={`h-5 w-5 shrink-0 text-slate-500 transition ${isOpen ? "rotate-180" : ""}`} />
      </button>

      <AnimatePresence>
        {isOpen ? (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.16 }}
            className="absolute right-0 z-40 mt-2 w-full overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xl"
          >
            <div className="border-b border-slate-100 p-3">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  ref={searchRef}
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search options..."
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-sm text-slate-900 outline-none transition focus:border-cyan-400 focus:bg-white"
                />
              </div>
            </div>

            <div className="max-h-72 overflow-y-auto p-2">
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
                      className={`flex w-full items-center justify-between gap-3 rounded-lg px-3 py-3 text-left transition ${
                        selected ? "bg-slate-950 text-white" : "text-slate-900 hover:bg-slate-50"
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
                          <span className={`rounded-full px-2 py-1 text-[10px] font-extrabold ${selected ? "bg-white/15 text-white" : "bg-cyan-50 text-cyan-700"}`}>
                            {option.badge}
                          </span>
                        ) : null}
                        {selected ? <Check className="h-4 w-4" /> : null}
                      </div>
                    </button>
                  );
                })
              ) : (
                <div className="px-3 py-6 text-center text-sm text-slate-500">No teams found.</div>
              )}
            </div>

            {showAddNew ? (
              <div className="border-t border-slate-100 p-3">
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
                      className="min-w-0 flex-1 rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-cyan-400"
                    />
                    <button
                      type="button"
                      onClick={handleAddNew}
                      disabled={!newName.trim() || addBusy}
                      className="rounded-lg bg-slate-950 px-3 py-2 text-sm font-extrabold text-white disabled:opacity-50"
                    >
                      {addBusy ? "..." : "Create"}
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setShowAddForm(true)}
                    className="flex w-full items-center justify-center gap-2 rounded-lg border border-dashed border-cyan-300 bg-cyan-50 px-3 py-2 text-sm font-extrabold text-cyan-700 hover:bg-cyan-100"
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
