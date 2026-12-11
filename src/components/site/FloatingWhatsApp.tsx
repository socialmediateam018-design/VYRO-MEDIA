import { whatsappLink } from "@/lib/utils";
import { WhatsAppIcon } from "../icons";

export default function FloatingWhatsApp({ number }: { number?: string }) {
  const href = whatsappLink(number, "Hi VYRO MEDIA, I'd like to know more about your services.");
  if (!href) return null;
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with VYRO MEDIA on WhatsApp"
      className="pulse-ring fixed bottom-5 right-5 z-40 grid h-14 w-14 place-items-center rounded-full bg-accent text-white shadow-[0_8px_30px_var(--accent-glow)] transition-transform duration-300 ease-vyro hover:scale-110 md:bottom-8 md:right-8"
    >
      <WhatsAppIcon className="relative h-6 w-6" />
    </a>
  );
}
