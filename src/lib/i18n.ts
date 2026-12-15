export type Language = "en" | "am";

export const languageLabels: Record<Language, string> = {
  en: "English",
  am: "አማርኛ",
};

const translations: Record<string, string> = {
  "Home": "መነሻ",
  "Shop": "ሱቅ",
  "Collection": "ስብስብ",
  "Workshop": "የስራ ቦታ",
  "Contact": "ያግኙን",
  "Cart": "ጋሪ",
  "Admin": "አስተዳዳሪ",
  "View website": "ድህረ ገጹን ይመልከቱ",
  "Sign out": "ውጣ",
  "Signing out…": "በመውጣት ላይ…",
  "Overview": "አጠቃላይ እይታ",
  "Products": "ምርቶች",
  "Orders": "ትዕዛዞች",
  "Messages": "መልዕክቶች",
  "Settings": "ቅንብሮች",
  "Workshop": "የስራ ቦታ",
  "Signed in as": "የገባው ተጠቃሚ",
  "Live data": "የቀጥታ መረጃ",
  "Enter the shop": "ወደ ሱቁ ይግቡ",
  "Shop equipment": "መሳሪያ ይግዙ",
  "Talk on Telegram": "በቴሌግራም ያነጋግሩ",
  "Built for the long haul": "ለረጅም ጊዜ የተሰራ",
  "Load tested": "የጭነት ሙከራ",
  "Frame warranty": "የፍሬም ዋስትና",
  "Finish": "አጨራረስ",
  "Scroll · Next": "ይሸብልሉ · ቀጣይ",
  "The rack.": "የመሳሪያ መደርደሪያው።",
  "Review your cart": "ጋሪዎን ይመልከቱ",
  "Back to the shop": "ወደ ሱቁ ተመለስ",
  "Keep shopping": "ግዢውን ይቀጥሉ",
  "Order received": "ትዕዛዙ ደርሷል",
  "Order number": "የትዕዛዝ ቁጥር",
  "Your equipment": "የእርስዎ መሳሪያ",
  "Confirmation details": "የማረጋገጫ ዝርዝሮች",
  "Name": "ስም",
  "Phone": "ስልክ",
  "Telegram": "ቴሌግራም",
  "Delivery": "ማድረስ",
  "Placed": "የተላከበት ጊዜ",
  "Total": "ጠቅላላ",
  "Subtotal": "ንዑስ ድምር",
  "Account": "መለያ",
  "Administrator": "አስተዳዳሪ",
  "Public channels": "የህዝብ ቻናሎች",
  "Environment": "አካባቢ",
  "Configuration": "ውቅር",
  "Back to overview": "ወደ አጠቃላይ እይታ",
  "Change password": "የይለፍ ቃል ቀይር",
  "Language": "ቋንቋ",
  "English": "እንግሊዝኛ",
  "አማርኛ": "አማርኛ",
  "Offline mode · saved pages remain available":
    "ከመስመር ውጭ ሁነታ · የተቀመጡ ገጾች አሁንም ይገኛሉ",
  "Install Habesha Iron for faster access.": "ለፈጣን መዳረሻ Habesha Ironን ይጫኑ።",
  "Install": "ጫን",
};

const originals = new WeakMap<Text, string>();

export function translateText(value: string, language: Language): string {
  if (language === "en") return value;
  const trimmed = value.trim();
  const translated = translations[trimmed];
  if (!translated) return value;
  return value.replace(trimmed, translated);
}

export function translateDocument(language: Language): void {
  if (typeof document === "undefined") return;
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  let node: Node | null = walker.nextNode();
  while (node) {
    const text = node as Text;
    if (!originals.has(text)) originals.set(text, text.nodeValue ?? "");
    const original = originals.get(text) ?? "";
    text.nodeValue = translateText(original, language);
    node = walker.nextNode();
  }
  document.documentElement.lang = language;
  document.documentElement.dir = "ltr";
}
