export function dcCardSx(accentBorder: string) {
  return {
    bgcolor: "var(--pp-chat-card)",
    border: "1px solid rgba(255, 255, 255, 0.06)",
    borderLeft: `3px solid ${accentBorder}`,
    borderRadius: "8px",
    color: "#dbdee1",
  };
}

export const dcBtnSx = {
  bgcolor: "#383c47",
  color: "#f2f3f5",
  border: "1px solid rgba(255,255,255,0.08)",
  fontSize: "0.76rem",
  px: 1.35,
  py: 0.45,
  minWidth: "auto",
  borderRadius: "5px",
  "&:hover": { bgcolor: "#464b59" },
};

export const dcDividerSx = {
  borderColor: "rgba(255,255,255,0.07)",
};
