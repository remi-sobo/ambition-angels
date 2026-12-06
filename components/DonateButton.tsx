"use client";

import { useDonateModal, type DonateOptions } from "@/components/DonateModalProvider";
import { trackEvent } from "@/lib/analytics";

interface Props extends DonateOptions {
  className?: string;
  style?: React.CSSProperties;
  children?: React.ReactNode;
}

export default function DonateButton({ className, style, children, campaign, amount }: Props) {
  const { openModal } = useDonateModal();
  const handleClick = () => {
    // "Become an Angel" framed CTAs get a more specific second event
    const label = typeof children === "string" ? children : "";
    if (/angel/i.test(label)) {
      trackEvent("become_angel_clicked");
    }
    // openModal itself fires donate_button_clicked
    openModal(campaign || amount ? { campaign, amount } : undefined);
  };
  return (
    <button type="button" onClick={handleClick} className={className} style={style}>
      {children ?? "Donate Now"}
    </button>
  );
}
