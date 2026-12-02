// Shared Clerk styling for the sign-in and sign-up pages, matching the
// marketing design language: ink (slate-950) + emerald accent, hairline rings.
export const authAppearance = {
  variables: {
    colorPrimary: "#020617",
    borderRadius: "0.75rem",
    fontFamily: "var(--font-geist-sans), ui-sans-serif, system-ui, sans-serif",
  },
  elements: {
    rootBox: "w-full",
    cardBox: "w-full !shadow-none !border-0 !rounded-none !bg-transparent",
    card: "!shadow-none !border-0 !bg-transparent !px-1 !py-1 gap-7",
    header: "items-start text-left",
    headerTitle: "!text-[1.75rem] !font-semibold !tracking-[-0.03em] text-slate-950",
    headerSubtitle: "text-sm text-slate-500",
    logoBox: "hidden",
    socialButtonsBlockButton:
      "h-11 rounded-xl bg-white !shadow-none ring-1 ring-slate-200 hover:bg-slate-50 hover:ring-slate-300 transition",
    socialButtonsBlockButtonText: "text-sm font-medium text-slate-700",
    dividerLine: "bg-slate-200",
    dividerText: "text-xs text-slate-400",
    formFieldLabel: "text-sm font-medium text-slate-700",
    formFieldInput:
      "h-11 rounded-xl bg-white !shadow-none ring-1 ring-slate-200 border-0 text-slate-900 focus:ring-2 focus:ring-emerald-500/40 transition",
    formFieldAction: "text-emerald-600 hover:text-emerald-700 font-medium",
    formButtonPrimary:
      "h-11 rounded-full bg-slate-950 text-sm font-semibold normal-case text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.15),0_8px_24px_-8px_rgb(15_23_42/0.5)] hover:bg-slate-800 transition",
    otpCodeFieldInput: "rounded-xl ring-1 ring-slate-200 border-0",
    identityPreview: "rounded-xl bg-slate-50 ring-1 ring-slate-200 border-0",
    footer: "!bg-none !bg-transparent !px-0 [&>div]:!border-slate-200/70",
    footerAction: "justify-center",
    footerActionText: "text-sm text-slate-500",
    footerActionLink: "text-sm !font-semibold !text-emerald-600 hover:!text-emerald-700",
  },
};
