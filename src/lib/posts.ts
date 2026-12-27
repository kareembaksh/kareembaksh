import { AUTHORS } from "./authors";

/** Blog posts. A string is a paragraph, a list of strings is a bullet list, { steps } is a numbered list. */
export type Block = string | string[] | { steps: string[] } | { calculator: true };
export interface Post {
  slug: string;
  title: string;
  summary: string;
  date: string;
  /** id in authors.ts. Leave it out for the KB team. */
  author?: string;
  /** id of the service this belongs to; its picture is the cover */
  service: string;
  intro: string[];
  sections: { heading: string; body: Block[] }[];
  sources?: { label: string; url: string }[];
}

export const POSTS: Post[] = [
  {
    slug: "do-you-need-an-llc-to-sell-online",
    title: "Do you need an LLC to start selling online?",
    summary: "What an LLC changes, when it can wait, and the order to do things in if you want one.",
    date: "2026-12-23",
    service: "business",
    intro: [
      "Many people wait months to start selling because they think they need a company first. Often they don’t. In the United States, if you do business without registering a company, you are treated as a sole proprietor automatically.",
      "That doesn’t mean an LLC is a waste of money. It means you should know what it gives you before you pay for it.",
    ],
    sections: [
      { heading: "What an LLC changes", body: [
        "The main difference is what happens when something goes wrong. As a sole proprietor, you and the business are the same. If a customer sues or the business owes money, your own savings can be at risk. An LLC is separate from you, so in most cases your personal property is protected.",
        "An LLC doesn’t lower your tax bill by itself. The profit normally passes to your personal tax return, and you may still owe self-employment tax.",
      ] },
      { heading: "When it makes sense to form one early", body: [
        ["You sell something that could hurt someone, such as food, cosmetics, toys or electrical items.", "You buy wholesale. Many suppliers only open accounts for registered businesses.", "You have a partner, and need to agree on who owns what.", "You are putting real money into stock."],
        "If you are testing one low-risk product with a small budget, you may decide to start as yourself and form the company once it sells. Check the rules of your state and platform first.",
      ] },
      { heading: "The order to do it in", body: [
        "The order matters, because each step needs the paper from the one before it.",
        { steps: ["Choose the state and check that the company name is free.", "File the formation papers with the state. You also need a registered agent there.", "Apply for an EIN, the federal tax number for a business. The IRS says to form the LLC with the state first, or the application may be delayed.", "Open a business bank account, and keep business money out of your personal one.", "Open the seller account, using exactly the same name and address as on your papers."] },
        "The last step causes more trouble than people expect. If your bank statement, your company papers and your seller account show three versions of your address, verification can fail.",
      ] },
      { heading: "What it costs", body: [
        "The US Small Business Administration says registering usually costs less than $300 in total, depending on the state. Some states also charge a yearly fee, so check that before you choose.",
        "The EIN is free. Websites that charge for one are selling you a form you can fill in on irs.gov. If your main place of business is outside the United States, you can’t use the online form, but you can apply by phone, fax or mail.",
        "This article is general information. Ask a lawyer or an accountant about your own case, above all if you live outside the United States.",
      ] },
    ],
    sources: [
      { label: "US Small Business Administration: Launch your business", url: "https://www.sba.gov/business-guide/launch-your-business" },
      { label: "IRS: Get an employer identification number", url: "https://www.irs.gov/businesses/small-businesses-self-employed/get-an-employer-identification-number" },
    ],
  },
  {
    slug: "brand-approval-for-wholesale",
    title: "How to get brand approval when you sell wholesale",
    summary: "There are two approvals, not one. Find out which you are missing before you buy stock.",
    date: "2026-12-23",
    service: "wholesale",
    intro: [
      "You find a brand that sells well, a supplier offers you a good price, and you order 200 units. Then you try to list the product and see that you need approval. Now your money is in boxes that you can’t sell.",
      "You can avoid this by checking first. It takes a few minutes.",
    ],
    sections: [
      { heading: "Two different approvals", body: [
        "People use “brand approval” for two things, and they are easy to confuse.",
        ["The platform’s approval lets your account list that brand or category.", "The brand’s permission means that the brand agrees to you reselling its products there."],
        "Having one doesn’t give you the other. A platform can let you list a brand that later complains about you. A brand can be happy with you while the platform still asks for papers.",
      ] },
      { heading: "Check before you buy", body: [
        { steps: ["Start to list the product in your own seller account. If it is restricted, you will usually see a message or a request for approval.", "Ask the supplier if they are an authorised distributor for that brand, and ask for proof.", "Ask if the brand allows sales on online marketplaces. Many wholesale agreements don’t.", "Only then place a first order, and keep it small."] },
      ] },
      { heading: "What to have ready", body: [
        "Requirements differ by platform, brand and category, so read what your application asks for. These are the papers that come up most often:",
        ["Invoices from the supplier. A receipt from a shop is normally not enough.", "Your company name and address on the invoice, written as they are in your seller account.", "The supplier’s name, address, phone number and website, so that they can be checked.", "A letter from the brand that names your company and says where you may sell."],
      ] },
      { heading: "If you are refused", body: [
        "Don’t send the same papers again. Compare the invoice with your account, line by line. An old address or a missing company name is a common problem, and an easy one to fix.",
        "If the papers match, the supplier may be the problem. In that case a different invoice from the same supplier won’t help, and you need a source closer to the brand.",
        "Never edit an invoice to make it fit. Platforms contact suppliers to check, and a changed document can cost you the whole account.",
      ] },
      { heading: "Sometimes the answer is to move on", body: [
        "Some brands don’t want resellers, and no document will change that. Smaller brands are often easier, because they gain from a seller who writes better listings and keeps stock available. Offer them that, and you compete with fewer sellers.",
      ] },
    ],
  },
  {
    slug: "views-but-no-sales",
    title: "Your product gets views but no sales. What is wrong?",
    summary: "Three questions that show whether to fix the search, the photo, the page or the price.",
    date: "2026-12-23",
    service: "listings",
    intro: [
      "When a product doesn’t sell, most sellers lower the price or raise the ad budget. Both cost money, and neither helps if the problem is somewhere else.",
      "Ask three questions in this order instead. Stop at the first “no”, because that is the one to fix.",
    ],
    sections: [
      { heading: "1. Do the right people see it?", body: [
        "Open the search report for your product and read the words people typed. If you sell an enamel camping mug and people find you with “coffee gifts for mom”, you have views from people who want something else.",
        "Fix this with the title and the product details. Say what it is, what it is made of, how big it is and what it is for. Fill in every field that buyers can filter by, such as size, colour and material. An empty field can keep you out of the filtered results.",
      ] },
      { heading: "2. Do they click?", body: [
        "In the search results, a buyer sees your main photo, the start of your title, the price and the rating. If people see you and don’t click, one of those four is losing.",
        "Search for your own product on your phone and look at the results from a distance. Can you tell what yours is? Products that fill the frame are easier to recognise than small ones in a sea of white.",
      ] },
      { heading: "3. Do they buy?", body: [
        "If people click and leave, the page left a question open. Common ones are:",
        ["How big is it? Show it in a hand or next to something familiar.", "What exactly is in the box?", "When will it arrive, and what does delivery cost?", "What do the bad reviews say, and have you answered them?"],
        "Read the reviews of your closest competitors too. The complaints there tell you what buyers worry about. If your product solves one of those problems, say so in the second photo.",
      ] },
      { heading: "Then look at the price", body: [
        "Price comes last because it is the hardest to take back. Compare the full amount the buyer pays, with delivery, against the products next to yours. Being a little more expensive is fine if the page shows why.",
      ] },
      { heading: "Change one thing at a time", body: [
        "If you change the photo, the title and the price on the same day, you won’t know which one worked. Change one, write down the date, and wait until enough people have seen it before you judge. For a small product, that can take a few weeks.",
      ] },
    ],
  },
  {
    slug: "are-your-ads-making-money",
    title: "Are your ads making money? A simple way to check",
    summary: "Find the most you can spend on ads per order before you start paying to sell.",
    date: "2026-12-23",
    service: "ads",
    intro: [
      "An ad report can show thousands of dollars in sales while you lose money on every order. The report knows what you spent and what you sold. It doesn’t know what the product cost you.",
      "You need one number to judge it: your break-even point.",
    ],
    sections: [
      { heading: "Find your break-even point", body: [
        "Take the selling price. Subtract the product, the platform’s fees, and packing and shipping. What is left is the most you can pay in ads for one order without losing money.",
        "Here is an example. A mug sells for $25. The product costs $6, fees are $4 and shipping is $5. That leaves $10. If an order costs you $10 in ads, you earn nothing. If it costs $7, you keep $3.",
        "Try it with your own numbers:",
        { calculator: true },
      ] },
      { heading: "Compare it with your report", body: [
        "Amazon and other platforms show ACOS, the advertising cost of sales. It is your ad spend divided by the sales from those ads. If you spend $50 to sell $100, your ACOS is 50%.",
        "In the example above, $10 of a $25 price is 40%. So an ACOS below 40% makes money on that order, and one above 40% loses it. Each product has its own number, so don’t use one target for the whole store.",
      ] },
      { heading: "Stop the searches that never sell", body: [
        "Most wasted money hides in the search report. Sort it by spend and look for searches that cost more than your break-even amount without a single order. Block those first.",
        "Be fair to the others. A search with three clicks and no order proves nothing yet.",
      ] },
      { heading: "When losing money on ads is a choice", body: [
        "A new product may need ads that lose money for a while, because it has no reviews and few people find it by themselves. That can be fine if you decide the amount and the end date before you start. It becomes a problem when nobody decided it.",
        "And if the break-even amount is only one or two dollars, better ads won’t save the product. Look at the price, the product cost or the shipping first.",
      ] },
    ],
    sources: [{ label: "Amazon Ads: What is advertising cost of sales (ACOS)?", url: "https://advertising.amazon.com/library/guides/acos-advertising-cost-of-sales" }],
  },
  {
    slug: "account-suspended-first-24-hours",
    title: "Seller account suspended? What to do in the first 24 hours",
    summary: "Your first reply matters most. Here is how to read the notice and write an answer that gets read.",
    date: "2026-12-23",
    service: "account",
    intro: [
      "The message arrives, your listings disappear, and you want to answer at once. Wait. A quick, angry reply often makes the case longer, because the next person to read it starts with a bad answer from you.",
      "Use the first day to understand the problem.",
    ],
    sections: [
      { heading: "First, check that the notice is real", body: [
        "Fake suspension emails are common. Don’t use the link in the email. Open your seller account the way you always do, and look for the same message there. If it isn’t there, someone may be after your password.",
      ] },
      { heading: "Then find out what it is about", body: [
        "Read the notice twice and write down three things: which rule it names, which products or orders it lists, and what it asks you to send. Most cases fall into one of these groups:",
        ["Your identity, address or bank details could not be confirmed.", "A brand or a buyer says that a product is not genuine.", "Too many orders arrived late, were cancelled or were returned.", "A product isn’t allowed, or needs papers you haven’t sent."],
      ] },
      { heading: "What not to do", body: [
        ["Don’t open a second account. It can turn a problem you could solve into a permanent one.", "Don’t send several appeals on the same day.", "Don’t blame the buyer, the platform or a competitor.", "Don’t copy an appeal letter from the internet. The people who read them have seen it before."],
        "Orders you already received still need care. Ship what you can, and answer your buyers.",
      ] },
      { heading: "Write a short, honest answer", body: [
        { steps: ["What happened, and why. Name the real cause, even if it was your mistake.", "What you have already done about it, such as refunding buyers or removing the product.", "What you have changed so that it won’t happen again."] },
        "Add the proof the notice asks for, and nothing else. Clear scans of real invoices help. Ten pages about how hard you work don’t.",
        "Keep it to one page. The reader should find the cause in the first lines.",
      ] },
      { heading: "While you wait", body: [
        "Replies can take days, and the platform makes the decision. Nobody outside it can promise you a result, so be careful with anyone who sells one.",
        "Use the time to save your reports, invoices and messages in one folder. And if all your income comes from one account, start planning a second platform once this is over.",
      ] },
    ],
  },
];

export const postMinutes = (p: Post) => {
  const text = JSON.stringify([p.intro, p.sections]);
  return Math.max(1, Math.round(text.split(/\s+/).length / 220));
};
export const postDate = (iso: string) => new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" });

export const postAuthor = (p: Post) => AUTHORS[p.author ?? "kb"] ?? AUTHORS.kb;
