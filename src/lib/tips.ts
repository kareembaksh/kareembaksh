/**
 * Short tips, one page each at /tips/[slug]. The Facebook posts link to them, so keep the slugs.
 * Each has its picture in /public/share/tips. In `text`, a new line starts a new row.
 */
export type Tip = { slug: string; title: string; description: string; date: string; text: string[]; ask: string };

export const TIPS: Tip[] = [
  {
    "slug": "find-profit-before-product",
    "title": "Find the profit before the product",
    "description": "See what is really left from a $30 sale after product, shipping, fees, ads and returns.",
    "date": "2026-12-31",
    "text": [
      "Most products look profitable until you count everything.",
      "Take a $30 sale. This is an example, so use your own numbers:",
      "📦 Product: $7\n🚢 Shipping to you: $2\n🏷️ Selling fee: $4.50\n🚚 Delivery to the buyer: $5\n📣 Ads: $4\n↩️ Returns: $1.50",
      "You keep $6, which is 20%.",
      "How to use this when you hunt for products:\n1️⃣ Start with the price buyers already pay, not the price you hope for.\n2️⃣ Take off every cost, including ads and returns.\n3️⃣ If only a dollar or two is left, drop it and check the next one."
    ],
    "ask": "Want us to check a product with you?"
  },
  {
    "slug": "product-page-that-sells",
    "title": "What a product page that sells looks like",
    "description": "Five parts buyers look at: photo, extra photos, title, price and reasons to buy.",
    "date": "2027-01-01",
    "text": [
      "Buyers decide fast. These five parts of your listing do the work:",
      "1️⃣ Main photo: the product alone, large, on plain white. Amazon asks for pure white with the product filling at least 85% of the picture.\n2️⃣ More photos: size, use and what is in the box.\n3️⃣ Title: say what it is first, then size and the main feature. Most Amazon titles can have up to 200 characters. eBay allows 80.\n4️⃣ Price: one that still leaves you a profit.\n5️⃣ Reasons to buy: \"Lid stays shut in a bag\" says more than \"silicone seal\".",
      "Open your best product on your phone. Can you see all five without searching?"
    ],
    "ask": "We write and fix listings for you."
  },
  {
    "slug": "dropshipping-or-private-label",
    "title": "Dropshipping or private label?",
    "description": "Follow the parcel from supplier to buyer and see the difference in cost, profit and control.",
    "date": "2027-01-02",
    "text": [
      "Dropshipping or private label? Follow the parcel.",
      "🚚 Dropshipping: your supplier sends the order straight to your buyer.\n✅ Low cost to start\n⚠️ Thin profit, and less control over stock and packing\n⚠️ If the parcel is late or wrong, you answer for it",
      "🏷️ Private label: a factory makes the product with your brand on it, and you hold the stock.\n✅ More room for profit and more control\n⚠️ Your money sits in stock before the first sale",
      "Small budget and still learning? Dropshipping can help you test, if you follow each platform's rules. Already know what sells? Private label gives you something of your own."
    ],
    "ask": "Not sure which fits you?"
  },
  {
    "slug": "keep-your-store-safe",
    "title": "Four numbers that keep your store open",
    "description": "The Amazon limits for problem orders, late shipping, cancellations and tracking.",
    "date": "2027-01-03",
    "text": [
      "A store is rarely blocked out of nowhere. The numbers usually warn you first.",
      "If you ship your own Amazon orders, watch these four:",
      "🟢 Orders with a problem: under 1%\n🟢 Orders shipped late: under 4%\n🟢 Orders you cancelled: under 2.5%\n🟢 Parcels with valid tracking: over 95%",
      "How we work to keep them green:\n1️⃣ Check the numbers every week, on the same day.\n2️⃣ Only list stock you really have.\n3️⃣ Answer every policy notice early, with proof.\n4️⃣ Keep supplier invoices in one folder."
    ],
    "ask": "Want a second pair of eyes on your store's health?"
  },
  {
    "slug": "one-product-three-stores",
    "title": "One product, three different stores",
    "description": "What to change for Amazon, eBay and Temu instead of copying the same page.",
    "date": "2027-01-04",
    "text": [
      "Same product, same photos, same text on every store? You are leaving sales behind.",
      "🔎 Amazon: win the search\nUse the words buyers type in your title, show a clean white main photo and don't run out of stock.",
      "📝 eBay: fill in the details\nUse the 80 letters you get for the title. Add brand, size and color. You can add up to 24 photos for free.",
      "💲 Temu: get the price right\nBuyers expect a low price, so make sure yours still covers shipping. Show the real size in your photos and ship on time.",
      "Start with the store that sells the most for you, then do the next one."
    ],
    "ask": "We run all three for you."
  },
  {
    "slug": "product-hunting-five-filters",
    "title": "Many product ideas in, one out",
    "description": "Five filters to use before you spend money on stock.",
    "date": "2027-01-05",
    "text": [
      "Don't fall in love with a product. Put it through five filters first:",
      "1️⃣ Does it sell all year, or only in one season?\n2️⃣ Do the top sellers get complaints you could fix? Read their 1 to 3 star reviews.\n3️⃣ Is it small, light and hard to break? That keeps shipping and returns down.\n4️⃣ Is it free of brand and approval problems?\n5️⃣ Does it still leave a profit after every cost?",
      "One \"no\" is enough to move on. If a product passes all five, order a small batch and test it before you buy big.",
      "Tip: if you sell on Amazon, Product Opportunity Explorer in Seller Central shows what buyers search for and why they return items."
    ],
    "ask": "Want help finding yours?"
  },
  {
    "slug": "where-to-find-suppliers",
    "title": "Where to find suppliers",
    "description": "Supplier platforms for dropshipping and for private label, and three checks before you order.",
    "date": "2027-01-06",
    "text": [
      "Where do sellers find their suppliers? It depends on how you sell.",
      "🚚 Dropshipping\n▪️ DropCommerce: ships from the US and Canada\n▪️ Syncee: suppliers in the US, Canada, Europe and the UK\n▪️ CJdropshipping: China, with a US warehouse\n▪️ Zendrop: US suppliers and centers in China",
      "🏷️ Private label\n▪️ Alibaba: factories that can add your brand\n▪️ Global Sources: mostly factories in Asia\n▪️ Thomasnet: makers in the US and Canada\n▪️ Trade shows: meet them and hold the product",
      "Before you order from anyone: get a sample, ask for a proper invoice and ask where the stock is. Then check that the way they ship fits the rules of the store you sell on.",
      "These are starting points, not recommendations. We are not paid by any of them."
    ],
    "ask": "Want help choosing?"
  },
  {
    "slug": "six-photos-six-questions",
    "title": "Six photos, six answered questions",
    "description": "The six product photos that answer what buyers ask before they buy.",
    "date": "2027-01-07",
    "text": [
      "Buyers can't pick up your product. Your photos have to do that for them.",
      "Take six photos, and let each one answer one question:",
      "📸 What is it? The product alone on white.\n📏 How big is it? Add the real measurements.\n📦 What is in the box? Show every piece.\n🙋 How do I use it? Show it in someone's hands.\n🔍 Is it well made? Go close on the material.\n🚗 Does it fit my life? Show it where it will be used.",
      "The size photo is the one many sellers skip, and \"smaller than I expected\" is an easy return to avoid.",
      "Which of the six is missing from your listing?"
    ],
    "ask": "We plan and build listings for you."
  },
  {
    "slug": "good-reviews-the-safe-way",
    "title": "Good reviews start before the sale",
    "description": "Five steps that earn good reviews, and three shortcuts that can get a store in trouble.",
    "date": "2027-01-08",
    "text": [
      "Good reviews are earned before you ask for them.",
      "✅ Write an honest listing, so nobody is surprised.\n✅ Ship on time.\n✅ Send the right item, packed well.\n✅ Answer problems fast and kindly.\n✅ Ask every buyer the same way. On Amazon, use the \"Request a Review\" button.",
      "Never do this:\n❌ Pay or give gifts for a review\n❌ Ask a buyer to change a bad review\n❌ Use reviews from friends or family",
      "Amazon bans all three, and US rules also ban fake reviews and paying for positive ones.",
      "Got a bad review? Fix the cause first. The next ten buyers matter more than that one."
    ],
    "ask": "We look after reviews and store health for you."
  },
  {
    "slug": "one-stock-three-stores",
    "title": "Sold on three stores, stock for one?",
    "description": "Why one shared stock count matters on Amazon, eBay and Temu, and when to reorder.",
    "date": "2027-01-09",
    "text": [
      "You have 5 left. Amazon sells 3, eBay sells 2 and Temu sells 2. Now you must cancel two orders, and cancelled orders hurt your store.",
      "Here is how to avoid that:",
      "1️⃣ Keep one stock count for all your stores, not one for each.\n2️⃣ Hold a few pieces back, so two sales at the same moment don't catch you out.\n3️⃣ Know your reorder number.",
      "An example: you sell 10 a day and new stock takes 30 days. That is 300, plus 100 spare. So you reorder when 400 are left, not when the shelf is empty.",
      "Work out this number for your best seller today."
    ],
    "ask": "We manage stock across all your stores."
  }
];
