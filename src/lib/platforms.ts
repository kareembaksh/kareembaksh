/** One page per platform, at /platforms/[slug]. `scene` is the picture, `services` the most useful service ids. */
export type Platform = {
  slug: string;
  name: string;
  title: string;
  headline: string;
  summary: string;
  jobs: { title: string; text: string }[];
  start: string[];
  rule: { title: string; text: string; source: { label: string; url: string } };
  question: { q: string; a: string };
  scene: string;
  services: string[];
};

export const PLATFORM_PAGES: Platform[] = [
  {
    slug: "amazon",
    name: "Amazon",
    title: "Amazon store and private label management",
    headline: "We run your Amazon store",
    summary: "For private label brands and wholesale sellers: listings, ads, stock and account health, looked after every week.",
    jobs: [
      { title: "Private label launch", text: "We compare product ideas by price, fees and competition, then prepare the listing, the photo plan and the first ads." },
      { title: "Ads around your margin", text: "We block the searches that never sell and set bids so an order still leaves a profit." },
      { title: "Account health", text: "We watch for warnings and removed listings, and prepare the reply before a small problem grows." },
    ],
    start: ["A seller account in your own or your company’s name", "A product with a clear profit after Amazon’s fees", "For Brand Registry, a trademark that is registered or pending"],
    rule: {
      title: "Brand Registry needs more than a logo",
      text: "Amazon asks for a registered or pending trademark, and a photo of the brand name fixed permanently on the product or its packaging. A sticker does not count. Plan this before you order your first batch.",
      source: { label: "Amazon: Brand Registry requirements", url: "https://sell.amazon.com/blog/brand-registry-requirements" },
    },
    question: { q: "Can you help me sell another company’s brand?", a: "Yes, that is wholesale. We check the supplier and the invoices, and prepare the approval request. Amazon and the brand make the decision." },
    scene: "brand",
    services: ["brand", "wholesale", "ads"],
  },
  {
    slug: "ebay",
    name: "eBay",
    title: "eBay store management and dropshipping",
    headline: "We run your eBay store",
    summary: "Clear titles, complete item details and prices that leave room for fees, for stock you hold or a supplier ships.",
    jobs: [
      { title: "Listings buyers can find", text: "We use the 80 characters of the title well and fill in the item details that eBay’s filters depend on." },
      { title: "Supplier and price checks", text: "We compare the supplier’s price and stock with your listing, so you don’t sell what you can’t ship." },
      { title: "Buyer messages and returns", text: "We follow up questions, late parcels and returns before they become bad feedback." },
    ],
    start: ["An eBay account in your own or your company’s name", "Stock at home, or a wholesale supplier who ships for you", "A return address and a return policy you can keep"],
    rule: {
      title: "Dropshipping is allowed from a wholesaler, not a shop",
      text: "eBay lets a wholesale supplier send orders to your buyer. It does not let you buy the item from another retailer or marketplace after it sells and have it sent on. You stay responsible for delivery on time.",
      source: { label: "eBay: dropshipping and product sourcing", url: "https://www.ebay.com/help/selling/posting-items/setting-postage-options/drop-shipping?id=4176" },
    },
    question: { q: "My eBay sales dropped. Where do you look first?", a: "At the listings that used to sell. We compare their price, delivery time, photos and item details with the ones buyers choose now." },
    scene: "wholesale",
    services: ["listings", "wholesale", "manage"],
  },
  {
    slug: "temu",
    name: "Temu",
    title: "Temu store management for US sellers",
    headline: "We run your Temu store",
    summary: "Temu buyers look at price first. We help you choose products that still earn money, and keep the store in order.",
    jobs: [
      { title: "Products that survive a low price", text: "We work out the product, packing and shipping cost before you list, and leave out what can’t make a profit." },
      { title: "Honest product pages", text: "Photos that show the real size and details that match the item, so fewer orders come back." },
      { title: "Stock and shipping", text: "We keep the stock count right and watch the shipping time you have promised." },
    ],
    start: ["Your registered business name, tax number (EIN) and address", "A government ID for the person who represents the business", "Stock or a supplier that can ship on time"],
    rule: {
      title: "Your papers must match",
      text: "When a US business signs up, its name, tax number and address should match its tax office letter. A small difference, such as an old address, can hold up the check.",
      source: { label: "Digital Commerce 360: Temu’s local seller program", url: "https://www.digitalcommerce360.com/2026/04/30/sell-locally-and-now-into-regional-markets-temus-local-seller-program-explained-2026-update/amp/" },
    },
    question: { q: "Can a supplier ship my Temu orders for me?", a: "It depends on the supplier, where the stock is and Temu’s rules at that time. We check all three with you before you list, because late or badly packed orders put the store at risk." },
    scene: "stock",
    services: ["setup", "stock", "listings"],
  },
  {
    slug: "walmart",
    name: "Walmart",
    title: "Walmart Marketplace management",
    headline: "We run your Walmart store",
    summary: "Walmart checks sellers before they start. We help you prepare the application, then look after the store.",
    jobs: [
      { title: "The application", text: "We go through your business papers, product codes and shipping set-up with you before you apply." },
      { title: "Attributes and filters", text: "We fill in the details that decide whether your product appears when a buyer filters the results." },
      { title: "Prices across stores", text: "We keep your Walmart price in line with your other stores and with your margin." },
    ],
    start: ["A business tax number or business license (a Social Security number is not accepted)", "Some history of selling online", "Products with GTIN or UPC codes", "A US warehouse that takes returns, or Walmart’s own fulfillment"],
    rule: {
      title: "Signing up is free, but not open to everyone",
      text: "Walmart charges a referral fee on each sale and nothing to join. It does ask for proof of your business and a record of selling online, so a brand new seller often does better to start elsewhere.",
      source: { label: "Walmart: before you start selling", url: "https://marketplacelearn.walmart.com/guides/Getting%20started/Onboarding/Before-you-start-selling-on-Walmart-Marketplace" },
    },
    question: { q: "I sell on Amazon. Can you move my products to Walmart?", a: "Yes. We start with the products that already sell, rewrite the listings for Walmart and keep the stock count shared between the two." },
    scene: "business",
    services: ["expand", "listings", "business"],
  },
  {
    slug: "etsy",
    name: "Etsy",
    title: "Etsy shop management",
    headline: "We run your Etsy shop",
    summary: "For makers and designers who want to spend their time on the product, and less of it on the shop.",
    jobs: [
      { title: "Tags and titles", text: "We use all 13 tags and write titles with the words buyers type, such as the occasion or the person it is for." },
      { title: "Photos and shop story", text: "We plan photos that show the item in use, and complete the shop pages buyers read before they trust you." },
      { title: "Busy seasons", text: "We prepare listings, stock and delivery dates before the gift seasons begin." },
    ],
    start: ["Items you made, designed, handpicked or sourced yourself", "Your own photos", "The name of any print or production partner, to state in the listing"],
    rule: {
      title: "Mass-produced items can’t be resold",
      text: "Etsy does not allow the resale of mass-produced goods. A partner may print or make your design, but the design must be yours and you must name the partner in the listing.",
      source: { label: "Etsy: what can I sell on Etsy?", url: "https://help.etsy.com/hc/en-us/articles/360024112614-What-Can-I-Sell-on-Etsy" },
    },
    question: { q: "Is print on demand allowed on Etsy?", a: "Yes, when the design is your own and the print partner is named in the listing. We check both before we publish anything for you." },
    scene: "account",
    services: ["listings", "brand", "account"],
  },
  {
    slug: "shopify",
    name: "Shopify",
    title: "Shopify store setup and management",
    headline: "We run your Shopify store",
    summary: "Your own shop has no marketplace crowd. We build a store that is easy to buy from, then help you bring people to it.",
    jobs: [
      { title: "Store setup", text: "We set up products, delivery, payments and policies, and place a test order before you open." },
      { title: "Pages that sell", text: "We make the page quick on a phone, show the delivery cost early and let buyers pay as a guest." },
      { title: "Ads and visitors", text: "We compare what a visitor costs with what an order earns, and change the ads or the page to suit." },
    ],
    start: ["A Shopify plan in your name", "A business address and a payment account", "Product photos, or samples we can plan photos for"],
    rule: {
      title: "Check three things before you open",
      text: "Shopify asks you to choose a plan, add your business address and set up a payment method with test mode switched off. If test mode stays on, buyers can’t really pay.",
      source: { label: "Shopify: prepare for launch", url: "https://help.shopify.com/en/manual/intro-to-shopify/initial-setup/setup-prepare-for-launch" },
    },
    question: { q: "Should I open a Shopify store or sell on a marketplace first?", a: "If nobody knows your brand yet, a marketplace is often a quicker test. Shopify makes more sense when you can bring your own visitors, or already have customers who come back." },
    scene: "ads",
    services: ["setup", "ads", "brand"],
  },
  {
    slug: "tiktok-shop",
    name: "TikTok Shop",
    title: "TikTok Shop and white label management",
    headline: "We run your TikTok Shop",
    summary: "A short video can sell a product in seconds. We look after the shop behind it, for your own or a white label brand.",
    jobs: [
      { title: "White label products", text: "We help you choose a ready-made product, put your brand on it and work out what is left after fees and samples." },
      { title: "Videos and creators", text: "We plan what each video shows, link the product in it and keep samples ready for creators." },
      { title: "Orders after a busy video", text: "We watch the stock and shipping time, so a video that does well doesn’t end in late orders." },
    ],
    start: ["An ID for each person who represents the company or owns 25% or more of it", "Your tax office letter with the business name, address and EIN, if TikTok asks for it", "A product that is easy to show in a video"],
    rule: {
      title: "Send full documents, not screenshots",
      text: "TikTok Shop rejects screenshots, cropped images and expired papers when it checks a business. The name and address must match your registration.",
      source: { label: "TikTok Shop: documents for a company", url: "https://seller-us.tiktok.com/university/essay?knowledge_id=258395901675310" },
    },
    question: { q: "What is a white label product?", a: "A product that a factory already makes and that you sell under your own brand. It is quicker than developing your own, but others can sell the same item, so the brand and the videos have to do more work." },
    scene: "listings",
    services: ["brand", "listings", "stock"],
  },
];

export const platformPath = (name: string) => `/platforms/${PLATFORM_PAGES.find(p => p.name === name)!.slug}`;
