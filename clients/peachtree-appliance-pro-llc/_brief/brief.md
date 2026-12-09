# Client Demo Brief (2-Minute Cold-Call Intake)

Copy this file into `_websites/00_demo-sites/clients/<demo-client>/_brief/brief.md` before building a client demo. All raw client logos, inspiration screenshots, and notes placed in `clients/<demo-client>/_brief/` remain private and are excluded from public Cloudflare asset uploads via `.assetsignore`. When generating the live demo site, images copied from `_brief/` to `clients/<demo-client>/assets/` are automatically converted and compressed into `.webp` or `.svg` strictly under 500 KB.

- **Business Name:** Peachtree Appliance Pro LLC (Peachtree Appliance Repair)
- **Target Subfolder Slug:** `clients/peachtree-appliance-pro-llc` -\> `/clients/peachtree-appliance-pro-llc/`
- **Selected Industry Template:** `home-services` (customized to `_brief/inspiration/inspiration.png` + `_brief/` spec)
- **Core Offer \& Key Services:**
    - Primary offer / headline hook: Dependable Appliance Repair in Gainesville, GA — Fast, affordable, and reliable appliance repair for your home + $10 OFF Your Next Repair (Code `143205`).
    - Top 3–6 services: Washer & Dryers; Ovens, Stoves & Ranges; Refrigerators; Garbage Disposals.
- **Brand Colors \& Theme Preference:** Forest Green (`#064B28`), Dark Green (`#063B24`), Bright Orange (`#F47716`), Peach Yellow (`#FFC928`), Cream (`#FFFDF5`), Light Green (`#EAF2E9`), Charcoal (`#252B27`).
- **Logo Filename (placed in** **`_brief/`):** `logo.png` (converted to `assets/logo.webp`)
- **Reference Screenshots \& Competitor URLs (placed in** **`_brief/`):**
    - Screenshot files in `_brief/`: `1.png`, `2.png`, `1_washer.png`, `2_ovens.png`, `3_ref.png`, `4_trash.png`, `existing-site/full_page_screenshot.png`, `inspiration/inspiration.png`
    - Competitor / inspiration URLs: `https://peachtreerepair.com/`
- **Contact Info:**
    - Phone: +1 470-779-9177
    - Email: `service@peachtreerepair.com` (placeholder for demo `mailto:` until owner confirms)
    - Location / Service Area: Gainesville, GA and Surrounding Areas (17 cities)
    - Business Hours: Pending owner confirmation
    - Form / Booking Destination: Static preview modal with `mailto:` & `tel:` fallback (configurable `ESTIMATE_ENDPOINT`)

## Existing Website Revamp (`_brief/existing-site/`)

- **Existing Website URL:** `https://peachtreerepair.com/`
- **Saved Webpage / Screenshot Filenames (placed in** **`_brief/existing-site/`):** `full_page_screenshot.png`
- **Elements / Copy to Keep:** Brand logo, Gainesville GA local intro copy ("since 1998" flagged for owner verification), $10 OFF coupon (`143205`) with original terms, 4 core repair categories, Washer & Dryer feature copy, Kitchen repair CTA, and 17-city service area list.
- **Pain Points to Fix:** Dated unbranded header/hero framing, static non-interactive coupon image, plain vertical service-area bullet list, and missing modern conversion modal + mobile drawer navigation.
- **Detected Primary / Accent Brand Colors:** `#064B28`, `#063B24`, `#F47716`, `#FFC928` (configured as Preset #1 `"Peachtree Classic Green & Orange"`).
- **"What We Improved" (3-Bullet Follow-Up Call Talking Points — internal reference only, not rendered in** **`#proposalPreviewBar`):** 1. Upgraded the top fold into a high-trust Gainesville, GA hero featuring a uniformed Peachtree technician, sticky navigation with Services dropdown, and instant mobile tap-to-call + estimate triggers. 2. Turned the flat $10 OFF coupon (`143205`) into an interactive, one-click copyable card wired directly into an 8-field repair estimate modal with optional model-tag photo upload. 3. Rebuilt the 4 core repair cards, Washer & Dryer editorial section, Kitchen Repair CTA banner, and 17-city Georgia map grid into lightweight `< 70 KB` `.webp` assets that load fast on mobile.

## Inspiration References (`_brief/inspiration/`)

- **Inspiration Website URLs:**
- **Saved Inspiration Sites / Screenshots (placed in** **`_brief/inspiration/`):** `inspiration.png`
- **Specific Layout / Visual Elements to Emulate:** Announcement bar -> Sticky Nav -> Forest-green gradient Hero -> Cream Intro & Dashed Folded-Corner Coupon -> Flanked Services Heading & 4 Icon-Badged Cards -> Vertical-Divided Washer & Dryer Feature -> Kitchen Repair Gradient Banner -> 3-Part GA Map & City List -> 4-Column Dark Green Footer.

## Research Intake Metadata (`01_research`)

- **Primary Category:** Professional Services
- **Google Maps URL:** https://www.google.com/maps/place/Peachtree+Appliance+Pro+LLC/data=!4m7!3m6!1s0x88f5a307ea29608d:0x2f68758bb96a890!8m2!3d33.9301606!4d-84.1659699!16s%2Fg%2F11p2c6sww0!19sChIJjWAp6gej9YgRkKiWu1iH9gI?authuser=0\&hl=en\&g\_ep=EgoyMDI2MTEwMy4wIJJjKgBIAVAD\&rclk=1
- **Discovered Website (Col N):** None
- **Social Links (Col O):** None
- **Discovered Email (Col P):** None
- **Qualification Notes:** \[Active: 1 reviews, latest 2 weeks ago\] \| https://www.facebook.com/PeachtreeApplianceRepairGA/ \|\| https://peachtreerepair.com/\
  \
  \
  \
  \
  \
  \
  \
  \
  \
  \
  \
  \
  \
  \
  Follow these instructions:\
  \
  PEACHTREE APPLIANCE REPAIR

## Website Design, User Experience \& Functional Specification

### 1. PROJECT OVERVIEW

Build a modern, professional, conversion-focused website for **Peachtree Appliance Repair**, a local appliance repair company based in Gainesville, Georgia.

The website should communicate reliability, affordability, professionalism, and local expertise.

The design should feel like an established local appliance repair company rather than a generic corporate service website.

**Primary objective:** Generate phone calls and appliance repair estimate requests.

**Secondary objectives:**

- Showcase available appliance repair services.
- Establish trust through professional technician photography.
- Promote the $10 discount coupon.
- Clearly communicate service coverage.
- Make contacting the business easy on desktop and mobile.

Use the supplied Peachtree Appliance Repair logo as the primary branding reference.

---

# 2. BRAND IDENTITY \& DESIGN SYSTEM

### Brand personality

- Professional and dependable.
- Friendly and approachable.
- Affordable and customer-focused.
- Experienced and knowledgeable.
- Local and community-oriented.

### Brand colors

Use the following color palette consistently.

| Color | Hex | Usage |
| --- | --- | --- |
| Forest Green | #064B28 | Primary brand color, backgrounds |
| Dark Green | #063B24 | Headings, footer |
| Bright Orange | #F47716 | Primary buttons, accents |
| Peach Yellow | #FFC928 | Highlights and decorative elements |
| Cream | #FFFDF5 | Main page background |
| White | #FFFFFF | Cards and navigation |
| Charcoal | #252B27 | Body text |
| Light Green | #EAF2E9 | Subtle backgrounds |

### Typography

Use a modern sans-serif font such as:

- Headings: Poppins or Plus Jakarta Sans.
- Body: Inter or similar.
- Buttons: Semi-bold sans-serif.

Headings should be bold, dark green, and easy to scan.

Body text should be readable and relatively compact.

### Visual direction

The website should have:

- Warm cream-colored backgrounds.
- Dark green section backgrounds where appropriate.
- Orange CTA buttons.
- Rounded image corners.
- Subtle card shadows.
- Thin orange decorative dividers.
- Consistent spacing.
- High-quality appliance and technician photography.

Avoid excessive gradients, animations, glassmorphism, and unnecessary decorative elements.

The overall aesthetic should be clean, welcoming, and professional.

---

# 3. WEBSITE ARCHITECTURE

Build a single-page landing website with the following sections in this exact order:

1. Announcement Bar
2. Main Navigation
3. Hero Section
4. Company Introduction \& Coupon
5. Appliance Repair Services
6. Washer \& Dryer Feature
7. Kitchen Appliance Repair CTA Banner
8. Service Areas
9. Footer

The entire page should feel cohesive, with consistent typography, spacing, colors, and component styling.

---

# 4. SECTION-BY-SECTION DESIGN AND BEHAVIOR

## SECTION 01 — ANNOUNCEMENT BAR

### Appearance

A narrow forest-green strip at the very top of the page.

Centered content:

Location pin icon followed by:

"Local Appliance Repair in Gainesville, Georgia and Surrounding Areas"

Use small white text and an orange location icon.

### Behavior

- Remains visually compact.
- Can link to the service areas section.
- On mobile, reduce font size and allow the text to wrap or scroll naturally without horizontal overflow.

---

## SECTION 02 — MAIN NAVIGATION

### Appearance

White or warm-cream navigation background.

Layout:

- Logo aligned left.
- Navigation links centered.
- Contact and estimate buttons aligned right.

Use the supplied transparent Peachtree Appliance Repair logo.

### Navigation items

- Home
- Services (dropdown)
- Service Areas
- Coupons
- Contact

### Right-side CTA buttons

**Call Us**

- White background.
- Dark green border.
- Green telephone icon.
- Dark green text.

**Get an Estimate**

- Orange background.
- White calendar icon.
- White bold text.

### Behavior

- Logo links to the homepage.
- Home scrolls to the hero.
- Services opens a dropdown containing:
    - Washer \& Dryers
    - Ovens, Stoves \& Ranges
    - Refrigerators
    - Garbage Disposals
- Service Areas scrolls to the service areas section.
- Coupons scrolls to the coupon.
- Contact scrolls to the footer/contact area.
- Call Us uses a clickable telephone link.
- Get an Estimate opens the estimate/contact workflow.

The navigation should become sticky after scrolling, if appropriate.

### Mobile behavior

- Replace desktop navigation with a hamburger menu.
- Keep the logo visible.
- Keep an accessible call button.
- Place the estimate CTA prominently.
- Menu items should close the menu after selection.
- Use a clean dropdown or slide-out menu.

---

## SECTION 03 — HERO SECTION

### Purpose

Immediately communicate the company's service, location, and primary value proposition.

### Layout

Full-width hero section with two visual areas:

**Left side:**

- Dark forest-green background or green gradient overlay.
- Headline.
- Supporting description.
- Two CTA buttons.

**Right side:**

- Large realistic photograph of an appliance repair technician working on a front-loading washing machine.

Use the supplied hero technician image as the visual reference.

The technician should wear a dark green Peachtree-branded uniform and cap.

### Headline

"Dependable Appliance Repair in Gainesville, GA"

Emphasize "Gainesville, GA" using peach-yellow or bright yellow typography.

### Supporting copy

"Fast, affordable, and reliable appliance repair for your home."

### CTA buttons

1. Get an Estimate
2. Call Us

### Behavior

- Get an Estimate opens the estimate/contact form.
- Call Us opens the phone dialer using the verified business number.
- Buttons have subtle hover effects.
- Hero image should maintain its proportions and focal point.
- Use a dark gradient overlay where necessary to preserve text readability.

### Responsive behavior

On mobile:

- Stack content vertically.
- Display headline and supporting copy first.
- Show both CTA buttons prominently.
- Display the technician image below the text.
- Avoid excessively large headline sizes.
- Maintain readable line lengths.

---

## SECTION 04 — COMPANY INTRODUCTION \& COUPON

### Layout

A two-column section on a warm cream background.

**Left column:**\
Company introduction.

**Right column:**\
Prominent $10 discount coupon.

### Left content

Small orange decorative line above the heading.

Heading:

"Offering the Quickest Appliance Repair in and Around Gainesville, GA"

Supporting copy:

"Welcome to Peachtree Appliance Repair! We are Georgia's go-to local home appliance repair company located in Gainesville, GA. Peachtree Appliance Repair has been proudly serving the community since 1998, providing services that are not only affordable but faster than any other team around."

Retain this as existing website copy, but verify the historical claim and comparative statement before publishing.

### Right content — Coupon

Create a large coupon graphic with:

- Dashed dark-green border.
- Rounded corners.
- Peachtree logo.
- Large "$10 OFF" typography.
- "YOUR NEXT REPAIR" underneath.
- Decorative folded yellow corner.

### Coupon interaction

The coupon should be visually prominent and functional.

Suggested behavior:

- Clicking the coupon opens the estimate/contact form.
- Provide a copyable coupon code if the business confirms one.
- Include coupon terms and conditions in small readable text.
- Make it easy for customers to mention the discount when calling.

Do not invent expiration dates, minimum purchase amounts, or coupon restrictions.

### Mobile behavior

Stack the introduction above the coupon.

Make the coupon full-width and preserve its proportions.

---

## SECTION 05 — APPLIANCE REPAIR SERVICES

### Heading

"Our Appliance Repair Services"

Center the heading.

Add thin orange decorative lines on both sides.

### Layout

Four service cards in a horizontal grid on desktop.

Each card includes:

- Large rectangular appliance photograph.
- Circular green icon overlapping the bottom edge of the image.
- Bold dark-green service title.
- Short description.
- Orange Learn More button.

### CARD 01 — Washer \& Dryers

Image: Modern front-loading washer and dryer in a bright residential laundry room.

Description:

"Fast and affordable repair services for washing machines and dryers."

Icon: Washing machine.

Button: Learn More.

### CARD 02 — Ovens, Stoves \& Ranges

Image: Stainless-steel gas range and oven in a modern kitchen.

Description:

"Repair and maintenance for electric or gas ovens, stoves, and ranges."

Icon: Oven.

Button: Learn More.

### CARD 03 — Refrigerators

Image: Stainless-steel French-door refrigerator in a modern kitchen.

Description:

"Keep your refrigerator running properly with expert repair services."

Icon: Refrigerator.

Button: Learn More.

### CARD 04 — Garbage Disposals

Image: Modern stainless-steel kitchen sink with running water and faucet.

Description:

"Fix your jammed or leaking garbage disposal quickly and efficiently."

Icon: Garbage disposal.

Button: Learn More.

### Card behavior

- Entire card can have a subtle hover elevation.
- Image can have a slight zoom effect on hover.
- Learn More scrolls to the appropriate service detail or opens its service page.
- Each card should have a consistent height.
- Keep button alignment consistent.

### Mobile behavior

- Two-column layout on suitable tablet screens.
- Single-column layout on narrow mobile screens.
- Maintain comfortable spacing and readable descriptions.

---

## SECTION 06 — WASHER \& DRYER FEATURE

### Purpose

Give additional attention to one of the primary appliance repair categories.

### Layout

Two-column horizontal section.

**Left side:**\
Large photograph of a white washer and dryer in a clean laundry room.

**Right side:**\
Heading and explanatory text.

Use a thin vertical orange divider between the columns.

### Heading

"Get Your Washing Machine \& Dryer Back Up and Running Efficiently"

### Supporting copy

"We understand how inconvenient it can be dealing with a broken appliance, which is why we are dedicated to providing our customers with the best quality service. When dealing with a washing machine or dryer issue, start by calling our experienced technicians. We will provide you with an accurate diagnosis, discuss your repair options, and get your appliances running again."

### Behavior

- Image should be responsive.
- Maintain a clean, editorial layout.
- Optional CTA linking to the estimate form.
- Avoid excessive animations.

### Mobile behavior

Stack the image above the text.

Remove the vertical divider on mobile.

---

## SECTION 07 — KITCHEN APPLIANCE REPAIR CTA BANNER

### Purpose

Provide another strong conversion opportunity before the service area section.

### Appearance

A wide horizontal banner with rounded corners.

Left side:

- Dark green gradient.
- Large white and peach-yellow headline.
- Short supporting copy.

Right side:

- Large realistic image of a technician repairing an open oven.

Use the supplied Peachtree kitchen repair technician image.

### Headline

"Schedule Professional Kitchen Appliance Repair with Us Today!"

### Supporting copy

"Is your oven not heating properly? Is your garbage disposal leaking? We can help. Contact Peachtree Appliance Repair today to schedule your kitchen appliance repair."

### CTA

Orange button with calendar icon:

"Get an Estimate"

### Behavior

- Button opens the estimate/contact form.
- Entire banner remains visually balanced.
- Maintain readable text over the dark green background.
- Technician photograph should remain the visual focal point.

### Mobile behavior

Stack headline, description, button, and image.

Keep the CTA prominent.

---

## SECTION 08 — SERVICE AREAS

### Heading

"Our Service Areas"

### Layout

A horizontal section with three visual areas:

1. Introduction on the left.
2. Georgia map illustration in the center.
3. City list on the right.

Use a simple Georgia state silhouette with:

- Dark green outline.
- Light cream fill.
- Orange location marker.
- Large "GA" label.

Add a thin orange vertical divider between the map and city list.

### Introduction

"We proudly provide appliance repair services in and around Gainesville, GA, including:"

### Locations

Display the following locations in three columns:

- Gainesville, GA
- Auburn, GA
- Braselton, GA
- Buford, GA
- Cumming, GA
- Dacula, GA
- Duluth, GA
- Flowery Branch, GA
- Hoschton, GA
- Jefferson, GA
- Johns Creek, GA
- Lawrenceville, GA
- Oakwood, GA
- Pendergrass, GA
- Sugar Hill, GA
- Suwanee, GA
- Winder, GA

### Behavior

- City names can link to location-specific service pages if those pages are created.
- The map can link to a Google Maps service-area view if a verified URL is provided.
- Use semantic location lists.
- Do not invent precise coverage boundaries.

### Mobile behavior

Stack the introduction, map, and location list.

Display the city list in two columns where screen width allows.

---

## SECTION 09 — FOOTER

### Appearance

Full-width dark forest-green background.

Use white text, yellow headings, and orange location accents.

Divide the footer into four main columns.

### COLUMN 01 — Company Logo

Display the Peachtree Appliance Repair logo.

### COLUMN 02 — Quick Links

- Home
- Services
- Service Areas
- Coupons

### COLUMN 03 — Service Area

Location icon.

"Gainesville, GA and Surrounding Areas"

### COLUMN 04 — Contact Us

- Call Us
- Email Us
- Get an Estimate button

### Behavior

- Links must work.
- Phone link uses tel:.
- Email link uses mailto:.
- Estimate button opens the estimate/contact form.
- Footer links navigate to their corresponding sections.

### Mobile behavior

Stack footer columns vertically.

Keep contact information and CTA easy to find.

---

# 5. FUNCTIONALITY AND USER INTERACTION

The website should not be a static visual mockup.

Implement all interactive elements properly.

### A. Navigation

- Smooth-scroll section navigation.
- Functional services dropdown.
- Sticky header where appropriate.
- Mobile hamburger menu.
- Active navigation state based on current section.

### B. Estimate Request Workflow

Every Get an Estimate button should lead to one consistent estimate request experience.

Create a clean form with:

1. Customer name.
2. Phone number.
3. Email address.
4. Appliance type.
5. Description of the problem.
6. Preferred appointment date.
7. Optional photo upload.
8. Submit button.

The form should validate required fields and display a clear success or error state.

Do not simulate successful submissions without a working backend or form integration.

Use a configurable submission endpoint or approved email/form service.

### C. Phone and Email

- All phone numbers should use clickable tel: links.
- All email addresses should use mailto: links.
- Display contact information consistently throughout the site.

Use placeholders until verified business details are supplied.

### D. Coupon

- Make the coupon clickable.
- Support copying a confirmed coupon code.
- Display terms when available.
- Do not invent promotional restrictions.

### E. Service Cards

- Each Learn More button should navigate to a relevant service section or dedicated service page.
- Provide visual hover feedback.
- Make cards keyboard accessible.

### F. Responsive Design

Test at:

- Desktop: 1440px.
- Laptop: 1280px.
- Tablet: 768px.
- Mobile: 390px.
- Small mobile: 360px.

Ensure:

- No horizontal scrolling.
- No overlapping content.
- Proper image cropping.
- Readable typography.
- Comfortable touch targets.
- Proper spacing between sections.

---

# 6. PHOTOGRAPHY AND IMAGE ASSETS

Use realistic, high-quality appliance photography.

The visual style should be consistent across the entire website.

### Required images

1. Hero: Technician repairing a front-loading washing machine.
2. Washer and Dryer service card.
3. Oven, Stove and Range service card.
4. Refrigerator service card.
5. Garbage Disposal service card.
6. Washer and Dryer feature section.
7. Kitchen Appliance Repair banner.

### Photography direction

- Natural indoor lighting.
- Modern but believable residential environments.
- Realistic appliance proportions.
- Professional technicians wearing dark green Peachtree uniforms.
- Avoid exaggerated muscular models.
- Avoid overly staged corporate stock imagery.
- Maintain consistent branding on technician clothing.

Use the supplied generated images where available instead of replacing them with unrelated stock photos.

Use image optimization and responsive image sizing.

---

# 7. SEO AND TECHNICAL REQUIREMENTS

### Suggested SEO title

Peachtree Appliance Repair \| Gainesville, GA Appliance Repair

### Suggested meta description

"Looking for dependable appliance repair in Gainesville, GA? Contact Peachtree Appliance Repair for washing machines, dryers, refrigerators, ovens, stoves, and garbage disposals."

### Technical requirements

- Semantic HTML.
- Proper heading hierarchy.
- Descriptive image alt text.
- Optimized images.
- Lazy loading below the fold.
- Fast page loading.
- Responsive layouts.
- Accessible buttons and forms.
- Search-engine-friendly section structure.
- Proper local business structured data using verified business information.
- Clear focus states and keyboard navigation.

---

# 8. DESIGN CONSISTENCY RULES

Maintain the following throughout implementation:

1. Use the supplied Peachtree logo consistently.
2. Use forest green as the primary brand color.
3. Use orange for primary CTAs.
4. Use yellow sparingly for highlights.
5. Maintain a warm cream background.
6. Use consistent rounded corners.
7. Maintain consistent card image proportions.
8. Use the same button style throughout.
9. Keep headings bold and dark green.
10. Avoid unnecessary decorative elements.

The website should feel like one cohesive brand experience.

Do not introduce unrelated colors or inconsistent component styles.

---

# 9. IMPORTANT BUSINESS AUTHENTICITY RULES

Preserve the business information from the existing website where possible.

However, verify before publishing:

- Business phone number.
- Business email.
- Operating hours.
- Exact service coverage.
- Years in business.
- Coupon conditions.
- Actual repair services offered.
- Appointment availability.

Do not fabricate:

- Customer testimonials.
- Google ratings.
- Licenses or certifications.
- Technician credentials.
- Guarantees.
- Service response times.

The existing website states that Peachtree Appliance Repair has served the community since 1998. Treat this as a claim requiring owner confirmation.

---

# 10. FINAL IMPLEMENTATION INSTRUCTION

Build a complete, polished, responsive website based on the supplied visual reference.

The final design should closely follow the visual hierarchy:

Announcement Bar → Navigation → Hero → Introduction \& Coupon → Services → Washer/Dryer Feature → Kitchen Repair Banner → Service Areas → Footer.

Prioritize:

- Professional visual quality.
- Clear conversion paths.
- Mobile usability.
- Realistic photography.
- Consistent branding.
- Functional navigation.
- Working estimate requests.
- Easy customer contact.

Do not simply recreate the screenshot as a flat image.

Build the actual website using reusable components, functional interactions, responsive layouts, and maintainable code.

The final result should look like a legitimate, established local appliance repair business that customers in Gainesville, Georgia would feel comfortable contacting.
