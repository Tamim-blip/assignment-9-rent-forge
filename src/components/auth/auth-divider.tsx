type AuthDividerProps = {
  label?: string;
};

export function AuthDivider({
  label = "or continue with email",
}: AuthDividerProps) {
  return (
    <div
      role="separator"
      aria-label={label}
      className="flex items-center gap-3"
    >
      <span aria-hidden="true" className="h-px flex-1 bg-border" />
      <span className="text-[0.7rem] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
        {label}
      </span>
      <span aria-hidden="true" className="h-px flex-1 bg-border" />
    </div>
  );
}
