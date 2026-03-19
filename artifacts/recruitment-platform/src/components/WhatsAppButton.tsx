import { MessageCircle } from "lucide-react";

export function WhatsAppButton() {
  const phone = "923334199233";
  const message = encodeURIComponent("Hi, I'd like to know more about GetHired360!");
  const url = `https://wa.me/${phone}?text=${message}`;

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="fixed bottom-16 right-4 z-40 w-14 h-14 bg-[#25D366] text-white rounded-full shadow-lg hover:shadow-xl hover:scale-110 transition-all flex items-center justify-center"
      aria-label="Chat on WhatsApp"
    >
      <MessageCircle className="w-7 h-7" />
    </a>
  );
}
