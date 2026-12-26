/** One page per platform, at /platforms/[slug]. `scene` is the picture, `services` the most useful service ids. */
type Source = { label: string; url: string };

export type Platform = {
  slug: string;
  name: string;
  title: string;
  headline: string;
  summary: string;
  /** What goes wrong for sellers there, and what we do about it. `source` is the platform’s own page. */
  pains: { title: string; text: string; fix: string; source?: Source }[];
  start: string[];
  /** Only link the platform’s own pages. Leave `source` out when there is none. */
  rule: { title: string; text: string; source?: Source };
  question: { q: string; a: string };
  scene: string;
  services: string[];
};

export const PLATFORM_PAGES: Platform[] = [
  {
    slug: "amazon",
    name: "Amazon",
    title: "Amazon store and private label management",
    headline: "Stop fees and ads from eating your Amazon profit",
    summary: "Amazon has the most buyers, and many ways to lose money on each sale. We find yours, fix them and run the store.",
    pains: [
      {
        title: "Storage fees rise while your stock sits",
        text: "Amazon charges more for stock the longer it stays in its warehouses. Order too much and slow products eat the profit of the fast ones.",
        fix: "We set an order size for each product and clear slow stock before it gets expensive.",
        source: { label: "Amazon: 2027 US fee changes", url: "https://sellercentral.amazon.com/seller-forums/discussions/t/bc3deccc-28c6-47c1-ade3-9fbed1f29316" },
      },
      {
        title: "Too little stock costs you as well",
        text: "With less than 28 days of supply, a low-inventory fee can apply. If you run out, your place in search usually drops too.",
        fix: "We watch the days of supply for each product and reorder before you reach the line.",
        source: { label: "Amazon: low-inventory-level fee", url: "https://sellercentral.amazon.com/seller-forums/discussions/t/aa9f98e5-fa91-4949-af8f-6cf918c86a77" },
      },
      {
        title: "Ads bring sales but no profit",
        text: "Sales look good on the screen while the ad cost per order is higher than your margin.",
        fix: "We block searches that never sell and set bids from your margin, not from Amazon’s suggestion.",
      },
      {
        title: "Lost stock you never claimed",
        text: "When a warehouse loses or damages your units, you have 60 days to claim. Many sellers never look.",
        fix: "We check the reports and file the claims in time.",
        source: { label: "Amazon: time limit for claims", url: "https://sellercentral.amazon.com/seller-forums/discussions/t/81c3235d-4c44-47ba-96c5-883cecab3244" },
      },
      {
        title: "A warning can stop the whole store",
        text: "A policy notice, a rejected invoice or a removed listing stops your sales, and a rushed reply makes it worse.",
        fix: "We watch account health and prepare the reply and the proof with you.",
      },
    ],
    start: ["A seller account in your own or your company’s name", "A product with a clear profit after Amazon’s fees", "For Brand Registry, a trademark that is registered or pending"],
    rule: {
      title: "Brand Registry needs more than a logo",
      text: "Amazon asks for a registered or pending trademark, and a photo of the brand name fixed permanently on the product or its packaging. A sticker does not count. Plan this before you order your first batch.",
      source: { label: "Amazon: Brand Registry requirements", url: "https://sell.amazon.com/blog/brand-registry-requirements" },
    },
    question: { q: "Can you help me sell another company’s brand?", a: "Yes, that is wholesale. We check the supplier and the invoices, and prepare the approval request. Amazon and the brand make the decision." },
    scene: "ads",
    services: ["brand", "wholesale", "ads"],
  },
  {
    slug: "ebay",
    name: "eBay",
    title: "eBay store management and dropshipping",
    headline: "Keep more from every eBay sale",
    summary: "On eBay the fee is taken from more than your price, and weak service makes it higher. We sort out both.",
    pains: [
      {
        title: "The fee is bigger than you planned",
        text: "eBay takes its percentage from the whole sale, with shipping and sales tax included. Most categories pay 13.6%, plus a fee per order.",
        fix: "We put the full fee into your price before the item goes live.",
        source: { label: "eBay: selling fees", url: "https://www.ebay.com/help/selling/fees-credits-invoices/selling-fees?id=4822" },
      },
      {
        title: "A poor seller level costs 6% more",
        text: "Late parcels and cancelled orders can put you Below Standard. eBay then adds 6 percentage points to your fee.",
        fix: "We keep shipping times honest, answer buyers and close cases before they count against you.",
        source: { label: "eBay: selling fees", url: "https://www.ebay.com/help/selling/fees-credits-invoices/selling-fees?id=4822" },
      },
      {
        title: "You pay for ads on sales you might have made anyway",
        text: "In a general campaign the ad fee applies when an item sells within 30 days of any buyer’s click on the ad.",
        fix: "We promote the items that need it, at a rate your margin can carry.",
        source: { label: "eBay: general campaign strategy", url: "https://www.ebay.com/help/selling/ebay-advertising/promoted-listings/general-campaign-strategy?id=4164" },
      },
      {
        title: "Buyers filter and you disappear",
        text: "Missing item details, such as brand, size or type, keep a listing out of filtered results.",
        fix: "We fill in the item details and use the 80 characters of the title well.",
      },
      {
        title: "Your supplier runs out after you sell",
        text: "You cancel, the buyer is upset and your seller level drops.",
        fix: "We compare your listings with the supplier’s stock and price, and take items down in time.",
      },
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
    headline: "Sell at Temu prices and still make a profit",
    summary: "Temu buyers look at price first. We choose products that survive it, and keep returns and late orders down.",
    pains: [
      {
        title: "The price is pushed down",
        text: "Buyers compare on price, so a product that earns well elsewhere can lose money here.",
        fix: "We work out product, packing and shipping costs first, and only list what still earns.",
      },
      {
        title: "Buyers have up to 90 days to return",
        text: "Most items can go back within 90 days, and the first return from an order is free for the buyer.",
        fix: "We show the real size, material and contents, so fewer orders come back.",
        source: { label: "Temu: return and refund policy", url: "https://www.temu.com/return-and-refund-policy.html" },
      },
      {
        title: "Many orders, little left over",
        text: "A busy store can hide products that lose a little on every order.",
        fix: "We check profit per product, then raise, bundle or remove the ones that lose.",
      },
      {
        title: "Stock counts go wrong at speed",
        text: "A product takes off, the count is wrong and you have sold what you don’t have.",
        fix: "We keep the count right and hold back a safety stock on fast products.",
      },
      {
        title: "Your papers don’t match",
        text: "A different business name or an old address on one document can hold up your application.",
        fix: "We compare every document before you send it.",
      },
    ],
    start: ["Your registered business name, tax number (EIN) and address", "A government ID for the person who represents the business", "Stock or a supplier that can ship on time"],
    rule: {
      title: "Get your papers in order first",
      text: "Before you apply, we compare your business name, tax number and address on every document. We sort out small differences, such as an old address, so they don’t slow you down.",
    },
    question: { q: "Can a supplier ship my Temu orders for me?", a: "It depends on the supplier, where the stock is and Temu’s rules at that time. We check all three with you before you list, because late or badly packed orders put the store at risk." },
    scene: "stock",
    services: ["setup", "stock", "listings"],
  },
  {
    slug: "walmart",
    name: "Walmart",
    title: "Walmart Marketplace management",
    headline: "Get approved on Walmart, then stay in stock and in profit",
    summary: "Walmart is strict about who sells, at what price and how fast. We prepare you for all three.",
    pains: [
      {
        title: "Your application is turned down",
        text: "Walmart wants business papers, a record of selling online and US returns. One gap can end the application.",
        fix: "We go through every point with you before you apply.",
        source: { label: "Walmart: before you start selling", url: "https://marketplacelearn.walmart.com/guides/Getting%20started/Onboarding/Before-you-start-selling-on-Walmart-Marketplace" },
      },
      {
        title: "Your product is taken offline over its price",
        text: "Walmart unpublishes an offer that is priced far above the same item’s current or recent prices, or that looks too low to be right.",
        fix: "We check prices across your stores, so one change doesn’t take a Walmart listing down.",
        source: { label: "Walmart: unpublished items", url: "https://marketplacelearn.walmart.com/guides/Catalog%20management/Troubleshooting/Troubleshoot-unpublished-items" },
      },
      {
        title: "The service rules are tight",
        text: "Walmart expects 90% of orders on time, 99% with valid tracking and no more than 2% cancelled. Missing a standard can lead to suspension.",
        fix: "We watch these numbers every week and compare your own shipping with Walmart’s.",
        source: { label: "Walmart: seller performance standards", url: "https://marketplacelearn.walmart.com/guides/Seller-performance-standards" },
      },
      {
        title: "You are listed but nobody finds you",
        text: "Listings copied from Amazon often miss the details Walmart’s filters use.",
        fix: "We rewrite titles and fill in the attributes for Walmart.",
      },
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
    headline: "Get paid properly for what you make on Etsy",
    summary: "Small fees add up on handmade prices, and copies are everywhere. We protect your margin and help buyers find you.",
    pains: [
      {
        title: "Fees take more than you expect",
        text: "Etsy charges $0.20 per listing and 6.5% of the order, shipping included. Payment fees come on top.",
        fix: "We price each item with every fee and your own hours in it.",
        source: { label: "Etsy: fee basics", url: "https://help.etsy.com/hc/en-us/articles/360035902374-Etsy-Fee-Basics" },
      },
      {
        title: "Offsite ads can take another 12% to 15%",
        text: "If a buyer clicks one and orders within 30 days, Etsy takes 15%, or 12% once you have made $10,000 in a year. From then on you can’t switch the ads off.",
        fix: "We leave room for that fee in your price, and tell you if opting out makes sense.",
        source: { label: "Etsy: how Offsite Ads work", url: "https://help.etsy.com/hc/en-us/articles/360000338367-How-Etsy-s-Offsite-Ads-Work" },
      },
      {
        title: "Your shop is lost among look-alikes",
        text: "Buyers see many similar items at once, and the cheapest is rarely the handmade one.",
        fix: "We use all 13 tags, the words buyers type, and photos that show why yours is different.",
      },
      {
        title: "The gift season buries you",
        text: "Orders come in faster than you can make them, and late gifts bring bad reviews.",
        fix: "We set production times and stock before the season, and adjust them during it.",
      },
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
    headline: "Turn Shopify visitors into profitable orders",
    summary: "Your own store has no crowd walking past, so every visitor costs money. We make more of them count.",
    pains: [
      {
        title: "Nobody comes unless you pay",
        text: "There is no marketplace search to bring buyers. If ads cost more than an order earns, growth makes it worse.",
        fix: "We work out what you can pay for an order, then run ads to that number.",
      },
      {
        title: "Buyers leave at the checkout",
        text: "Surprise shipping costs, a slow page or a forced account sends them away.",
        fix: "We show costs early, allow guest checkout and follow up abandoned carts.",
      },
      {
        title: "Chargebacks take the money at once",
        text: "When a buyer disputes a payment, the bank takes back the amount and adds a fee, before anyone decides who is right.",
        fix: "We keep tracking and order proof ready, and prepare your reply.",
        source: { label: "Shopify: chargebacks", url: "https://help.shopify.com/en/manual/payments/chargebacks" },
      },
      {
        title: "Small charges stack up",
        text: "Apps, themes and a transaction fee when you use an outside payment provider all come out of your margin.",
        fix: "We list every monthly cost and remove what doesn’t earn its place.",
        source: { label: "Shopify: third-party transaction fees", url: "https://help.shopify.com/en/manual/your-account/manage-billing/billing-charges/types-of-charges/third-party-charges/third-party-transaction-fees" },
      },
      {
        title: "Customers buy once and never return",
        text: "You pay for a new buyer every time, and the first order often earns the least.",
        fix: "We set up emails and offers that bring past buyers back.",
      },
    ],
    start: ["A Shopify plan in your name", "A business address and a payment account", "Product photos, or samples we can plan photos for"],
    rule: {
      title: "Check three things before you open",
      text: "Shopify asks you to choose a plan, add your business address and set up a payment method with test mode switched off. If test mode stays on, buyers can’t really pay.",
      source: { label: "Shopify: prepare for launch", url: "https://help.shopify.com/en/manual/intro-to-shopify/initial-setup/setup-prepare-for-launch" },
    },
    question: { q: "Should I open a Shopify store or sell on a marketplace first?", a: "If nobody knows your brand yet, a marketplace is often a quicker test. Shopify makes more sense when you can bring your own visitors, or already have customers who come back." },
    scene: "setup",
    services: ["setup", "ads", "brand"],
  },
  {
    slug: "tiktok-shop",
    name: "TikTok Shop",
    title: "TikTok Shop and white label management",
    headline: "Make TikTok Shop sales that leave a profit",
    summary: "One video can sell out a product and still lose money. We plan the margin, the stock and the shipping behind it.",
    pains: [
      {
        title: "Views without orders",
        text: "People watch, but the video never shows why they need the product or where to buy it.",
        fix: "We plan each video around one problem and link the product in it.",
      },
      {
        title: "Fees, creators and samples eat the margin",
        text: "TikTok takes 6% in most categories. The creator’s commission, samples and discounts come on top.",
        fix: "We set the price and the commission together, so each order still earns.",
        source: { label: "TikTok Shop: referral fees", url: "https://seller-us.tiktok.com/university/essay?knowledge_id=5988482086864682&lang=en" },
      },
      {
        title: "A hit video ends in late orders",
        text: "If more than 10% of orders leave late, TikTok can limit your order volume and pay you later.",
        fix: "We keep stock ready before a push and check dispatch every day.",
        source: { label: "TikTok Shop: late dispatch rate", url: "https://seller-us.tiktok.com/university/essay?knowledge_id=3668989549299511&lang=en" },
      },
      {
        title: "Your money is held back",
        text: "TikTok can hold part of each order’s earnings for 30 days after delivery. That hurts when you need to buy more stock.",
        fix: "We plan reorders around the payout dates and work on the shop score that improves them.",
        source: { label: "TikTok Shop: settlement and reserve", url: "https://seller-us.tiktok.com/university/essay?knowledge_id=3995852763531009" },
      },
      {
        title: "Anyone can sell the same white label item",
        text: "If ten shops sell it, the lowest price wins.",
        fix: "We give yours its own brand, bundle and videos.",
      },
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
