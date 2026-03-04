interface ToggleProps {
  checked: boolean;
  onChange: () => void;
  id?: string;
}

export function Toggle({ checked, onChange, id }: ToggleProps) {
  return (
    <label className="toggle">
      <input type="checkbox" id={id} checked={checked} onChange={onChange} />
      <span className="toggle-slider" />
    </label>
  );
}
