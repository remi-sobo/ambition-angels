"use client";

import { createContext, useContext, useState, useCallback, ReactNode } from "react";
import DonateModal from "./DonateModal";
import { trackEvent } from "@/lib/analytics";

/** Optional context for a donate trigger. With a campaign the modal shows that
 *  campaign's giving levels and tags the gift in Stripe. */
export interface DonateOptions {
  campaign?: "ambition-everywhere";
  amount?: number;
}

interface DonateModalContextType {
  openModal: (opts?: DonateOptions) => void;
  closeModal: () => void;
}

const DonateModalContext = createContext<DonateModalContextType>({
  openModal: () => {},
  closeModal: () => {},
});

export function useDonateModal() {
  return useContext(DonateModalContext);
}

export default function DonateModalProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [opts, setOpts] = useState<DonateOptions>({});

  const openModal = useCallback((o?: DonateOptions) => {
    // Single chokepoint for every donate trigger on the site
    trackEvent("donate_button_clicked", o?.campaign ? { campaign: o.campaign } : undefined);
    setOpts(o ?? {});
    setIsOpen(true);
  }, []);
  const closeModal = useCallback(() => setIsOpen(false), []);

  return (
    <DonateModalContext.Provider value={{ openModal, closeModal }}>
      {children}
      {isOpen && <DonateModal onClose={closeModal} campaign={opts.campaign} initialAmount={opts.amount} />}
    </DonateModalContext.Provider>
  );
}
