"use client";

import { createContext, useContext, type ReactNode } from "react";
import { profile } from "@/lib/data";

export interface SiteContactInfo {
  whatsapp: string;
  whatsappHref: string;
}

const defaultSiteContact: SiteContactInfo = {
  whatsapp: profile.whatsapp,
  whatsappHref: profile.whatsappHref,
};

const SiteContactContext = createContext<SiteContactInfo>(defaultSiteContact);

export function SiteContactProvider({
  value,
  children,
}: {
  value?: SiteContactInfo;
  children: ReactNode;
}) {
  return (
    <SiteContactContext.Provider value={value ?? defaultSiteContact}>
      {children}
    </SiteContactContext.Provider>
  );
}

export function useSiteContact(): SiteContactInfo {
  return useContext(SiteContactContext);
}
