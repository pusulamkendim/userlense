interface AvatarProps {
  initials: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}

export function Avatar({ initials, size = "md", className = "" }: AvatarProps) {
  return (
    <div className={`avatar avatar-${size} ${className}`.trim()}>
      {initials}
    </div>
  );
}
