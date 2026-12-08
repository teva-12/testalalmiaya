// Live websites we built, shown to visitors as proof of work. Add a screenshot at web/public/examples/<key>.jpg
// (16:10, about 1200x750) and it appears automatically; until then the card shows the address.
export interface LiveExample { key: string; name: string; kind: string; blurb: string; url: string }

export const EXAMPLES: LiveExample[] = [
  { key: "easyshop", name: "EasyShop", kind: "Online store", url: "https://easyshop.runasp.net", blurb: "A complete online store: products, cart and orders." },
  { key: "practora", name: "Practora", kind: "E-commerce for students", url: "https://practora.runasp.net", blurb: "A shop for dental students with a searchable catalogue." },
];
