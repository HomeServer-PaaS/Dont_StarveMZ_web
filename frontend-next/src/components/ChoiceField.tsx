import styles from "./ChoiceField.module.css";

/** Picks one of a few options, or none. */
export function ChoiceField<Value extends string | number>({
  label,
  name,
  options,
  noneLabel,
  labelOf = String,
  value,
  onChange,
}: {
  label: string;
  name: string;
  options: readonly Value[];
  noneLabel: string;
  labelOf?: (option: Value) => string;
  value: Value | null;
  onChange: (value: Value | null) => void;
}) {
  return (
    <fieldset className={styles.field}>
      <legend>{label}</legend>
      <div className={styles.choices}>
        {[null, ...options].map((option) => (
          <label className={styles.choice} key={option ?? "none"}>
            <input
              type="radio"
              name={name}
              checked={value === option}
              onChange={() => onChange(option)}
            />
            <span>{option === null ? noneLabel : labelOf(option)}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
