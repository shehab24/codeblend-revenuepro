"use client";

import NextLink from "next/link";
import type { ComponentProps } from "react";
import { localizeHref } from "@/lib/i18n/config";
import { useOptionalLocale } from "./LocaleProvider";

// Drop-in replacement for next/link on the marketing site: marketing paths get
// the current locale prefix ("/pricing" -> "/bn/pricing"); dashboard, auth and
// external links pass through unchanged.
export default function LocaleLink({ href, ...props }: ComponentProps<typeof NextLink>) {
  const ctx = useOptionalLocale();
  const localized = ctx && typeof href === "string" ? localizeHref(href, ctx.locale) : href;
  return <NextLink href={localized} {...props} />;
}
