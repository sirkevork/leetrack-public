import PricingClient from "./PricingClient";

export const metadata = {
  title: "Pricing | Leetrack",
  description:
    "Start free, upgrade when you're ready. Leetrack Pro gives you unlimited coaching sessions, all DAWs, and the full genre library.",
  openGraph: {
    title: "Pricing | Leetrack",
    description:
      "Start free, upgrade when you're ready. Leetrack Pro gives you unlimited coaching sessions, all DAWs, and the full genre library.",
  },
};

export default function PricingPage() {
  return <PricingClient />;
}
