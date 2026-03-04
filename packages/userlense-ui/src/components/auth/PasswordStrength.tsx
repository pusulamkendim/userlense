const strengthLabels = ["Very weak", "Weak", "Fair", "Strong", "Very strong"];

interface StrengthResult {
  label: string;
  color: string;
  width: string;
}

export function getPasswordStrength(password: string): StrengthResult {
  let score = 0;
  if (password.length >= 8) score++;
  if (password.length >= 12) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;

  if (score <= 1) return { label: strengthLabels[0]!, color: "#ef4444", width: "20%" };
  if (score === 2) return { label: strengthLabels[1]!, color: "#f97316", width: "40%" };
  if (score === 3) return { label: strengthLabels[2]!, color: "#eab308", width: "60%" };
  if (score === 4) return { label: strengthLabels[3]!, color: "#22c55e", width: "80%" };
  return { label: strengthLabels[4]!, color: "#16a34a", width: "100%" };
}

interface PasswordStrengthProps {
  password: string;
}

export function PasswordStrength({ password }: PasswordStrengthProps) {
  if (!password) return null;
  const strength = getPasswordStrength(password);
  return (
    <div className="password-strength">
      <div className="strength-bar">
        <div
          className="strength-fill"
          style={{ width: strength.width, background: strength.color }}
        />
      </div>
      <span className="strength-text" style={{ color: strength.color }}>
        {strength.label}
      </span>
    </div>
  );
}
