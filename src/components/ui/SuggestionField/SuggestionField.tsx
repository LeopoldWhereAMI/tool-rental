"use client";

import { useEffect, useRef, useState } from "react";
import { Loader2 } from "lucide-react";
import styles from "./SuggestionField.module.css";

interface SuggestionFieldProps<T> {
  label?: string;
  isLoading?: boolean;
  suggestions: T[];
  renderInput: () => React.ReactNode;
  onSelect: (item: T) => void;
  getLabel: (item: T) => string;
}

export function SuggestionField<T>({
  label,
  isLoading,
  suggestions,
  renderInput,
  onSelect,
  getLabel,
}: SuggestionFieldProps<T>) {
  const [isFocused, setIsFocused] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const shouldShowSuggestions = isFocused && suggestions.length > 0;

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsFocused(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSelect = (item: T) => {
    onSelect(item);
    setIsFocused(false);
  };

  return (
    <div
      className={styles.fieldGroup}
      style={{ position: "relative" }}
      ref={containerRef}
      onFocus={() => setIsFocused(true)}
    >
      {label && <label className={styles.label}>{label}</label>}
      <div className={styles.inputWrapper}>
        {renderInput()}
        {isLoading && <Loader2 className={styles.innerSpinner} size={16} />}
      </div>

      {shouldShowSuggestions && (
        <ul className={styles.suggestionList}>
          {suggestions.map((s, i) => (
            <li key={i} onClick={() => handleSelect(s)}>
              {getLabel(s)}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
