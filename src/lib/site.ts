/** Business details used across the site. Change them here only. */
export const SITE = {
  url: "https://kareembaksh.com",
  legalName: "Kareem Baksh LLC",
  email: "support@kareembaksh.com",
  phone: "+1 307-430-1170",
  phoneHref: "tel:+13074301170",
  address: "Jamaica, NY 11432, United States",
  hours: "Mon–Fri, 9am–5pm Eastern",
  /**
   * The Calendly event link, such as https://calendly.com/your-name/30min
   * Until it is filled in, the booking section offers email and phone instead.
   */
  calendly: "",
};

export const PLATFORMS = ["Amazon", "eBay", "Temu", "Walmart", "Etsy", "Shopify", "TikTok Shop"];

export const SERVICES = [
  {
    id: "listings",
    name: "Product listings",
    problem: "People see your product but don’t click, or click and don’t buy.",
    work: "We rewrite the title, photos and details for the way buyers search on each platform.",
    get: ["Titles built on real search terms", "A photo plan for each product", "Details and filters filled in"],
  },
  {
    id: "ads",
    name: "Ads",
    problem: "Ad spend keeps rising and you can’t tell which part of it sells.",
    work: "We move the budget from searches that waste money to the ones that bring orders.",
    get: ["Wasted searches blocked", "Bids set around your margin", "Spend shown next to sales"],
  },
  {
    id: "setup",
    name: "Store setup",
    problem: "You want to start selling and don’t know what to do first.",
    work: "We take you from an empty account to a store that is ready for its first order.",
    get: ["A platform that suits your product", "Account and store set up", "First products listed"],
  },
  {
    id: "stock",
    name: "Stock and shipping",
    problem: "You run out of your best seller, or pay to store things that don’t move.",
    work: "We work out when to reorder and which way of shipping suits each platform.",
    get: ["A reorder point for each product", "Fulfilment options compared", "A plan for slow stock"],
  },
  {
    id: "account",
    name: "Account problems",
    problem: "A product is taken down or a warning arrives, and the reason is unclear.",
    work: "We read the notice, gather what the platform asks for and draft the reply with you.",
    get: ["The notice in plain words", "A list of documents to collect", "A reply ready to send"],
  },
  {
    id: "expand",
    name: "New platforms",
    problem: "All your sales depend on one marketplace.",
    work: "We take what already sells and bring it to the next platform without starting again.",
    get: ["The next platform chosen", "Listings adapted, not copied", "Stock kept in step"],
  },
];
