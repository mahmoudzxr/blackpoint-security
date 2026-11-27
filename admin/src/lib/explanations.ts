export interface FeatureExplanation {
  name: string;
  what: string;
  why: string;
  how: string;
}

export interface PageExplanation {
  title: string;
  description: string;
  features: FeatureExplanation[];
  bestPractices: string[];
}

export const PAGE_EXPLANATIONS: Record<string, PageExplanation> = {
  dashboard: {
    title: "Dashboard Overview",
    description: "The primary administrative command center of the platform. Provides a high-level operational summary of recent sales, pending verification logs, and quick status metrics.",
    features: [
      {
        name: "Sidebar Brand Logo & Header",
        what: "The brand identity header containing the 'BP' initials and 'Admin Portal' label at the top of the sidebar menu.",
        why: "Provides visual branding and acts as a quick navigation home trigger to return to this overview page.",
        how: "Clicking the 'Admin Portal' logo header at any time instantly resets the layout to the main Dashboard Overview."
      },
      {
        name: "Sidebar Navigation Links",
        what: "A vertical list of navigation paths (Dashboard, Products, Categories, Orders, Shipping Zones, Pages CMS, Blog Posts, Redirects, Robots, Settings) leading to administrative sub-panels.",
        why: "To allow quick routing between different functional areas of the e-commerce and cms platform.",
        how: "Click on any navigation link (e.g., 'Orders' or 'Settings') to route the dashboard view to that specific panel."
      },
      {
        name: "Log Out Button",
        what: "A destructive action button located at the bottom of the sidebar panel.",
        why: "Terminates the active administrator session and clears authentication tokens (JWT) from client storage to prevent unauthorized workspace access.",
        how: "Click the 'Log Out' button to clear credentials and immediately return to the secure /login page."
      },
      {
        name: "Sidebar Version Info Label",
        what: "A small text indicator displaying 'v1.0.0 (MVP) • Egypt Zone' at the bottom-left of the sidebar.",
        why: "Tells developers and admins which release version is active and confirms the localized currency and shipping area.",
        how: "Read it to check system version compliance during deployments or support queries."
      },
      {
        name: "Header Operational Title",
        what: "A prominent label in the top header bar displaying 'Operational Management' or context paths.",
        why: "Gives administrators constant context on what section of the platform is currently being viewed.",
        how: "Read the title to verify your current workspace location."
      },
      {
        name: "Explain Page Button",
        what: "A help trigger button with a question mark icon next to the API status in the header.",
        why: "Launches the dynamic, screen-specific modal documentation window detailing every control and input on the active page.",
        how: "Click this button on any page to open a detailed, field-by-field user guide."
      },
      {
        name: "API Online Status Badge",
        what: "A green status indicator dot in the header bar showing 'API Online'.",
        why: "Provides immediate confirmation that the admin dashboard is communicating with the NestJS server (port 5000) successfully.",
        how: "If the dot turns red or shows 'API Offline', check the NestJS API server connection immediately."
      },
      {
        name: "Total Orders Metric Card",
        what: "A real-time numeric indicator card displaying the total number of orders stored in the system.",
        why: "Gives a high-level view of cumulative transaction volume across storefront history.",
        how: "Read the number to estimate overall user purchase activity. A high number suggests active storefront traffic."
      },
      {
        name: "Pending Orders Metric Card",
        what: "A red-bordered numeric card indicating checkouts that have not been confirmed by customers.",
        why: "Identifies draft or incomplete checkouts where customers have initiated checkout but not finished WhatsApp confirmation.",
        how: "Keep this number as close to zero as possible. Contact customers immediately to complete unconfirmed checkouts."
      },
      {
        name: "Confirmed Sales Metric Card",
        what: "A green-themed metric card showing total verified revenue generated in EGP (Egyptian Pounds).",
        why: "Tracks validated storefront revenue from finalized purchases, excluding unconfirmed drafts.",
        how: "Used to assess marketing campaign efficacy and monthly sales goals."
      },
      {
        name: "Recent WhatsApp Orders Grid / Table",
        what: "A tabular grid displaying the most recent transactions, showing order numbers, customer names, phones, amounts, and statuses.",
        why: "To inspect newly incoming orders and quickly trigger details sidebar popups.",
        how: "Hover over and click any order row to slide out the detailed order fulfillment sidebar."
      },
      {
        name: "Recent Order Detail Trigger Link",
        what: "The clickable interactive rows and links within the recent orders grid.",
        why: "Launches the order details sidebar to perform status updates or view shipping coordinates.",
        how: "Click on a row in the table to open details on the right side of the screen."
      }
    ],
    bestPractices: [
      "Review the Pending Orders card first thing in the morning to follow up on unconfirmed customer checkouts.",
      "Cross-reference the Confirmed Sales total against your bank or payment logs to ensure synchronization."
    ]
  },
  productsList: {
    title: "Product Catalog",
    description: "The central inventory directory for security equipment. Lists all biometric scanners, POE IP cameras, security gates, and accessories.",
    features: [
      {
        name: "Add Product Button",
        what: "A cyan action button at the top right of the catalog page.",
        why: "To launch the creation wizard for adding a new device or item listing to the catalog.",
        how: "Click the button to open a fresh Product Editor template."
      },
      {
        name: "Product Search Input",
        what: "A client-side filter input field that searches products in real-time.",
        why: "To quickly locate products without paginating. It scans English names, Arabic names, and URL slugs.",
        how: "Type any partial phrase (e.g., 'CCTV' or 'بصمة') to filter the catalog immediately."
      },
      {
        name: "Thumbnail Column Image",
        what: "Displays a small 40x40 image preview of the product's primary media file.",
        why: "To visually verify that the correct image is attached and loaded without checking the edit page.",
        how: "If an icon is displayed instead, it indicates that no featured image has been assigned."
      },
      {
        name: "Product Name & ID Column Details",
        what: "Shows the English product title alongside its unique database ID.",
        why: "Uniquely identifies catalog items and provides database IDs for system linking.",
        how: "Copy the ID (e.g., `prod_123`) if you need it for redirect mappings or JSON-LD configuration."
      },
      {
        name: "URL Slug Column Text",
        what: "Displays the relative URL path slug (e.g., `bp-500-biometric-scanner`) assigned to the product.",
        why: "Confirms that the product has a clean, readable URL for storefront indexing.",
        how: "Verify that the slug contains no uppercase letters or invalid characters."
      },
      {
        name: "Pricing Column Details",
        what: "Shows the active base price or the discounted sale price in EGP.",
        why: "Confirms pricing numbers match your commercial catalog at a glance.",
        how: "If a discount is active, the price displays in primary color. Ensure prices are updated regularly."
      },
      {
        name: "Category Slug Column Tag",
        what: "Displays the slug of the category (e.g., `access-control` or `cctv`) this product belongs to.",
        why: "Verifies the product is mapped to the correct storefront navigation group.",
        how: "Check this column to ensure products do not show 'uncategorized' bindings."
      },
      {
        name: "Status Column Tag",
        what: "Color-coded pills signifying whether a product is 'published' (green), 'draft' (yellow), or 'archived' (red).",
        why: "To prevent unfinished products from appearing on the storefront.",
        how: "Only publish products that have complete EN/AR translations and pricing details."
      },
      {
        name: "View Storefront Link",
        what: "An external link ('View') next to the Edit action that opens the storefront.",
        why: "To inspect how the product looks on the live customer storefront (port 3000) in a new tab.",
        how: "Click it after making catalog edits to verify live layout, pricing displays, and translations."
      },
      {
        name: "Edit Product Link",
        what: "A navigation action button that routes to the product's detailed configuration screen.",
        why: "To modify specifications, languages, photos, and SEO metadata.",
        how: "Click 'Edit' to open the Product Editor for that item."
      },
      {
        name: "Delete Product Button",
        what: "A destructive action button that initiates the deletion process.",
        why: "To remove outdated inventory listings from the catalog.",
        how: "Click 'Delete' to show the inline safety confirm prompt."
      },
      {
        name: "Delete Confirm Button",
        what: "A red confirmation button showing 'Confirm' after clicking Delete.",
        why: "Safety lock to prevent accidental clicks from immediately deleting products.",
        how: "Click 'Confirm' to permanently delete the product from the catalog."
      },
      {
        name: "Delete Cancel Button",
        what: "A button showing 'Cancel' next to the Delete Confirm button.",
        why: "Allows resetting the deletion state if the user changes their mind.",
        how: "Click 'Cancel' to hide the deletion confirm prompt and restore normal actions."
      }
    ],
    bestPractices: [
      "Ensure all items show active thumbnails so storefront listings are visual and appealing.",
      "Check the 'View Storefront' link for both English and Arabic locales to verify translation formats."
    ]
  },
  productEditorNew: {
    title: "Create Product Wizard",
    description: "The drafting template for listing a new catalog item. Requires basic catalog details, inventory, and translation configurations before going live.",
    features: [
      {
        name: "Back Button",
        what: "An arrow back button located next to the main header title.",
        why: "Aborts current creation and routes back to the main catalog listing.",
        how: "Click the back arrow button to return to `/products` without saving."
      },
      {
        name: "Save Product Button",
        what: "A primary submit button located at the top-right of the page.",
        why: "Validates all tabs and submits the new product payload to the NestJS API.",
        how: "Click 'Save Product' to commit the product details to the database."
      },
      {
        name: "General Tab Switcher",
        what: "Toggles general fields: Slug, Category, price, sale price, status.",
        why: "To group base inventory configuration fields on a single layout tab.",
        how: "Click the 'General' tab button to view and edit basic configurations."
      },
      {
        name: "Content (Languages) Tab Switcher",
        what: "Toggles translation fields: English Name, English Description, Arabic Name, Arabic Description.",
        why: "To manage localized content configurations for bilingual Cairo customers.",
        how: "Click 'Content (Languages)' to enter localized titles and copy."
      },
      {
        name: "Media Tab Switcher",
        what: "Toggles media attachment settings: image URL and file upload.",
        why: "To upload or link catalog product photos.",
        how: "Click 'Media' to add a primary featured image."
      },
      {
        name: "SEO Meta Tab Switcher",
        what: "Toggles SEO configuration fields for English and Arabic tabs.",
        why: "To optimize the new product for search engines before publication.",
        how: "Click 'SEO Meta' to enter title tags, canonical URLs, and schema strings."
      },
      {
        name: "Product Slug Input",
        what: "The unique relative path text used in the storefront browser address bar.",
        why: "Provides clean, readable search engine friendly URLs (e.g., `/products/turnstile-gate`).",
        how: "Input a hyphen-separated lowercase string. Example: `bp-security-gate-900`."
      },
      {
        name: "Category Dropdown Selector",
        what: "Associates the product with a category from the hierarchical tree.",
        why: "Determines where the product appears in storefront navigation, catalog grids, and sitemaps.",
        how: "Select the most specific subcategory available (e.g., choose 'IP Cameras' rather than generic 'Products')."
      },
      {
        name: "Price (EGP) Input",
        what: "The standard selling price of the product in Egyptian Pounds.",
        why: "Establishes a baseline cost for storefront checkouts and WhatsApp total calculations.",
        how: "Input a positive number. Example: `4500` (represents 4,500 EGP)."
      },
      {
        name: "Sale Price (EGP) Input",
        what: "An optional discounted promotional price (must be lower than the base price).",
        why: "Displays discount styling (original price struck-through with red sale price next to it) to increase conversions.",
        how: "Input the discounted value. Example: `3900`. Leave empty if no discount is active."
      },
      {
        name: "Publishing Status Dropdown Selection",
        what: "Sets the initial status level of the product (Draft, Published, Archived).",
        why: "Allows you to save your progress without displaying half-finished listings to customers.",
        how: "Keep it as 'Draft' while entering translations, and change to 'Published' only when completely ready."
      }
    ],
    bestPractices: [
      "Keep the publishing status as 'Draft' while writing Arabic translations to prevent broken frontend view updates.",
      "Ensure the slug matches target search terms (e.g. 'cctv-ip-camera-cairo') to improve search indexing ranking."
    ]
  },
  productEditorEdit: {
    title: "Product & SEO Editor",
    description: "The complete product control panel. Used to update specifications, assign gallery media, and manage advanced search indexing schemas.",
    features: [
      {
        name: "Back Button",
        what: "An arrow back button located next to the main header title.",
        why: "Returns to the product catalog list.",
        how: "Click the back arrow button to return to `/products`."
      },
      {
        name: "Save Product Button",
        what: "A primary submit button located at the top-right of the page.",
        why: "Submits all general configuration, media fields, descriptions, and SEO meta tags to the NestJS API.",
        how: "Click 'Save Product' to commit your edits. The page will redirect back to `/products` upon success."
      },
      {
        name: "General Tab Switcher",
        what: "Toggles basic settings: Slug, Category, price, sale price, status.",
        why: "To edit core product pricing and status parameters.",
        how: "Click the 'General' tab button to view general fields."
      },
      {
        name: "Content (Languages) Tab Switcher",
        what: "Toggles translation fields: English Name, English Description, Arabic Name, Arabic Description.",
        why: "To edit localized content details for the bilingual storefront.",
        how: "Click 'Content (Languages)' to modify product titles and descriptions."
      },
      {
        name: "Media Tab Switcher",
        what: "Toggles media settings: image URL and file upload.",
        why: "To edit or upload new product catalog photos.",
        how: "Click 'Media' to upload an image file or edit image paths."
      },
      {
        name: "SEO Meta Tab Switcher",
        what: "Toggles SEO configuration fields for English and Arabic tabs.",
        why: "To optimize search engine settings for crawlers and social media preview cards.",
        how: "Click 'SEO Meta' to configure meta titles, canonical links, and schemas."
      },
      {
        name: "English Fields / Arabic Fields buttons",
        what: "Language toggle buttons inside the Content tab.",
        why: "Allows switching the editor between English and Arabic fields to provide translations.",
        how: "Click 'English Fields' to edit English text. Click 'المجالات العربية (Arabic)' to edit Arabic text."
      },
      {
        name: "Product Name Input (EN/AR)",
        what: "The localized product name input.",
        why: "Crucial for catalog index search and storefront display in both languages.",
        how: "Example (EN): `BP-500 Biometric Turnstile`. Example (AR): `بوابة مرور الأفراد بصمة BP-500`."
      },
      {
        name: "Description Textarea (EN/AR)",
        what: "The localized product detailed description editor.",
        why: "Provides technical specifications and details to storefront users.",
        how: "Enter clean, descriptive parameters in the text area."
      },
      {
        name: "Product Image URL Input",
        what: "A text field holding the absolute or relative path to the featured product image.",
        why: "Determines the primary photo rendered on storefront listings and product pages.",
        how: "Enter a valid path, e.g., `/stitch_designs/turnstile.png`."
      },
      {
        name: "Upload Image File Input",
        what: "A file selection input that uploads image files to the media library.",
        why: "Allows uploading pictures directly from your computer instead of typing URL paths.",
        how: "Click 'Choose File' or 'Browse', select an image, and the system uploads it and populates the Image URL field automatically."
      },
      {
        name: "Image Preview Box",
        what: "A small thumbnail rendering the active Image URL value.",
        why: "Allows administrators to visually confirm that the image path matches the correct file.",
        how: "If the preview image is broken, check the Image URL path for spelling errors."
      },
      {
        name: "English SEO / Arabic SEO tabs",
        what: "Language toggle buttons inside the SEO Meta tab.",
        why: "Allows configuring localized SEO tags for English and Arabic search crawlers separately.",
        how: "Click 'English SEO' to edit English tags, and 'سيو بالعربية (Arabic SEO)' to edit Arabic tags."
      },
      {
        name: "Meta Title Input",
        what: "A search engine optimization HTML title tag defining the page name on Google Search Results.",
        why: "The single most critical on-page SEO element. Directly impacts CTR and keyword rankings.",
        how: "Example: `BP-900 Biometric Fingerprint Scanner | Black Point Egypt`. Keep it under 60 characters."
      },
      {
        name: "Meta Description Textarea",
        what: "The page description snippet displayed underneath search results links in Google.",
        why: "Provides searchers a summary of the product to drive clicks.",
        how: "Example: `Buy the BP-900 biometric fingerprint scanner in Egypt. Features 3000 capacity, TCP/IP, and high-speed recognition.` Keep it under 160 characters."
      },
      {
        name: "Focus Keyword Input",
        what: "The primary search term or phrase you want this specific page to rank for on Google.",
        why: "Guides search indexers to categorize the search intent of this product page.",
        how: "Example: `fingerprint scanner Cairo`. Ensure this phrase appears in page titles and descriptions."
      },
      {
        name: "Canonical URL Input",
        what: "Specifies the master, authoritative URL of this product page.",
        why: "Prevents search engines from penalizing the site for duplicate content.",
        how: "Example: `https://blackpointsecurity.com/en/products/bp-900`."
      },
      {
        name: "OG / OpenGraph Title Input",
        what: "The heading displayed when this product link is shared in chat apps like WhatsApp.",
        why: "Ensures links shared by customer support look clean and engaging, promoting customer clicks.",
        how: "Example: `🔥 Get the BP-900 Biometric Turnstile - 15% Off!`."
      },
      {
        name: "OG / OpenGraph Description Input",
        what: "The description snippet shown under the OG Title in social share cards.",
        why: "Captures user interest in preview bubbles when sending product links.",
        how: "Example: `Heavy-duty fingerprint turnstile gates for security management in Cairo. Click to check our current inventory.`"
      },
      {
        name: "Robots Policy Input",
        what: "Directives for search bots crawling the page (e.g. `index, follow` or `noindex, nofollow`).",
        why: "Tells search engines whether to display this product in search results and follow links.",
        how: "Use `index, follow` for normal products. Use `noindex, nofollow` if you want to hide a specialty product."
      },
      {
        name: "Custom JSON-LD Schema Textarea",
        what: "A structured data block in JSON format describing the product details (price, brand, availability).",
        why: "Enables search engines to display rich snippets (prices, stock badges) directly in search results.",
        how: "Input a valid JSON block. Example:\n```json\n{\n  \"@context\": \"https://schema.org\",\n  \"@type\": \"Product\",\n  \"name\": \"CC-900 PoE Camera\",\n  \"offers\": {\n    \"@type\": \"Offer\",\n    \"price\": \"4500\",\n    \"priceCurrency\": \"EGP\",\n    \"availability\": \"https://schema.org/InStock\"\n  }\n}\n```"
      }
    ],
    bestPractices: [
      "Always fill out OpenGraph tags so product shares look professional when customer service agents send links over WhatsApp.",
      "Validate your custom JSON-LD schema with Google's Rich Results Test tool before pasting it."
    ]
  },
  categories: {
    title: "Category Hierarchies",
    description: "Manage product groupings and layout structures. Organizes listings into parent-child categories for catalog navigation grids.",
    features: [
      {
        name: "Hierarchical Tree Nodes",
        what: "A clickable tree node display in the category listing grid representing the category relationships.",
        why: "To visually select categories for editing, and to understand parent-child relationships.",
        how: "Click any category node (e.g., 'CCTV Systems') to load its details into the configuration form."
      },
      {
        name: "Add New Category Button",
        what: "A cyan action button showing '+ Add New' inside the tree list header.",
        why: "To reset the category form on the right, switching the mode from 'editing' to 'creating' a new category.",
        how: "Click '+ Add New' to clear all inputs and start drafting a new category node."
      },
      {
        name: "Category Delete Action Button",
        what: "A destructive action link ('Delete') next to each category node in the tree list.",
        why: "To remove categories that are no longer needed in the catalog.",
        how: "Click 'Delete' next to the category you want to remove."
      },
      {
        name: "Category Delete Confirm Button",
        what: "A red 'Confirm' trigger button showing after clicking Delete.",
        why: "A safety lock to ensure categories are not deleted accidentally.",
        how: "Click 'Confirm' to finalize the deletion. Associated products are kept but will lose this category binding."
      },
      {
        name: "Category Delete Cancel Button",
        what: "A 'Cancel' trigger button showing next to Confirm.",
        why: "To abort the deletion flow.",
        how: "Click 'Cancel' to reset the action buttons back to the normal 'Delete' display."
      },
      {
        name: "Slug Input",
        what: "The relative path used for category pages on the storefront (e.g. `cctv-cameras`).",
        why: "Generates clean SEO URLs for category catalog grids.",
        how: "Enter a lowercase alphanumeric string separated by hyphens."
      },
      {
        name: "Parent Category Selector Dropdown",
        what: "A dropdown listing all active categories to nest the current category under.",
        why: "Allows building nested category hierarchies (e.g., placing 'Dome Cameras' under 'CCTV Systems').",
        how: "Select 'None' for top-level categories. Select an existing category name to nest it as a subcategory."
      },
      {
        name: "Sort Order Input",
        what: "A numeric value determining the display order of categories in storefront navigation.",
        why: "To manually order category menu lists instead of relying on default alphabetical sorting.",
        how: "Enter a positive number. Lower numbers display first (e.g., `0` will appear before `5`)."
      },
      {
        name: "Status Select Dropdown",
        what: "Sets the publishing status of the category (Published, Draft, Archived).",
        why: "Prevents unfinished categories from showing in menus.",
        how: "Select 'Draft' during configuration, and 'Published' to display it on the live site."
      },
      {
        name: "Translation Language Switcher (EN/AR tabs)",
        what: "Toggle buttons to switch category name and description fields between English (EN) and Arabic (AR) translations.",
        why: "Ensures categories are localized correctly when customers switch storefront languages.",
        how: "Click 'EN' for English. Click 'AR' to write Arabic names and descriptions."
      },
      {
        name: "Category Name Input (EN/AR)",
        what: "The localized category name input.",
        why: "Used as the heading on category grid pages and navigation links.",
        how: "Example (EN): `Security Turnstiles`. Example (AR): `بوابات أفراد أمنية`."
      },
      {
        name: "Category Description Textarea (EN/AR)",
        what: "The localized category description textarea.",
        why: "Used as an introductory description at the top of category pages on the storefront.",
        how: "Provide a detailed summary of the product category."
      },
      {
        name: "Create / Update Category Button",
        what: "A submit button at the bottom of the category form.",
        why: "Saves form values to the database. Updates the category tree automatically on success.",
        how: "Click 'Create Category' (or 'Update Category' if editing) to commit values to the database."
      },
      {
        name: "Cancel Edit Button",
        what: "A cancel action button showing next to the category update button.",
        why: "To discard active edits and return the form to create mode.",
        how: "Click 'Cancel' to clear all inputs and reset the form title to 'Create New Category'."
      }
    ],
    bestPractices: [
      "Keep slugs simple and clean. Use keywords matching search intent (e.g., 'ip-cctv-cameras').",
      "Avoid nesting categories deeper than 3 levels to maintain storefront design aesthetics."
    ]
  },
  orders: {
    title: "Orders & Fulfillment",
    description: "Operate and track order checkouts. View customer delivery coordinates, compile item summaries, and update delivery cycles.",
    features: [
      {
        name: "Orders Search Input",
        what: "A search input at the top of the orders panel.",
        why: "To find orders by customer name, order number, or phone number in real-time.",
        how: "Type a partial phrase (e.g. `BP-` or a phone number) to filter orders."
      },
      {
        name: "Refresh Orders Button",
        what: "A refresh icon button next to the search input.",
        why: "Pulls the latest checkout records from the backend API without reloading the browser page.",
        how: "Click the refresh icon button to sync order lists."
      },
      {
        name: "Orders Table Rows",
        what: "Selectable rows representing transactions.",
        why: "Clicking a row loads the order details and fulfillment controls into the right sidebar panel.",
        how: "Click any order row. The row highlights to show it is selected."
      },
      {
        name: "Order Info Column Details",
        what: "Displays the order number (e.g., `BP-1002`) and tracking number (e.g., `TR-123456`).",
        why: "Allows identifying orders and tracking parcels.",
        how: "Use the order number for administrative queries and the tracking number to monitor shipments."
      },
      {
        name: "Customer Details Column Details",
        what: "Displays customer name and phone number.",
        why: "Confirms customer identity.",
        how: "Used to cross-reference checkout details with customer records."
      },
      {
        name: "Total Price Column Details",
        what: "Shows the total checkout invoice cost in EGP.",
        why: "Provides payment totals for orders.",
        how: "Verify that payments received match this total."
      },
      {
        name: "Order Status Badge",
        what: "A color-coded pill showing the order stage.",
        why: "Tells admins at a glance which orders need immediate action (e.g., pending orders).",
        how: "Pending orders require admin review. Confirmed orders are ready for packaging."
      },
      {
        name: "Details Sidebar Panel",
        what: "The panel on the right rendering the selected order specifications.",
        why: "Provides shipping coordinates, product breakdowns, and transition controls.",
        how: "Select an order row to open the panel on the right side of the screen."
      },
      {
        name: "Fulfillment Customer Coordinates",
        what: "Shows customer address details.",
        why: "Provides coordinates for packaging, labeling, and shipping.",
        how: "Copy address details to compile shipping labels or invoices."
      },
      {
        name: "Ordered Items Summary List",
        what: "A detailed list inside the sidebar showing products, quantities, prices, and line totals.",
        why: "Ensures staff packages the correct products and quantities.",
        how: "Verify that the subtotal and shipping match the expected customer invoice."
      },
      {
        name: "Invoice Totals Breakdown",
        what: "Shows subtotal, shipping fee, and grand total in EGP.",
        why: "Lists financial totals for orders.",
        how: "Used to write invoice totals."
      },
      {
        name: "Customer Notes Info Box",
        what: "Displays comments left by customers during checkout.",
        why: "Captures custom customer requests (e.g., preferred delivery timing).",
        how: "Read the notes to ensure specific requests are met during packaging."
      },
      {
        name: "Confirm Order Button",
        what: "Fulfillment control button to confirm orders.",
        why: "Transition state showing that customer details have been verified and the order is approved.",
        how: "Click 'Confirm Order' after contacting the customer to confirm the purchase."
      },
      {
        name: "Prepare Devices Button",
        what: "Fulfillment control button to set status to 'preparing'.",
        why: "Indicates that items are being picked from warehouse inventory.",
        how: "Click 'Prepare Devices' when starting the packaging process."
      },
      {
        name: "Out for Delivery Button",
        what: "Fulfillment control button to set status to 'out_for_delivery'.",
        why: "Indicates that the package has been handed over to the courier.",
        how: "Click 'Out for Delivery' once the package is dispatched."
      },
      {
        name: "Mark Delivered Button",
        what: "Fulfillment control button to set status to 'delivered'.",
        why: "Closes the order cycle. Confirms that the customer has received their package.",
        how: "Click 'Mark Delivered' after delivery is confirmed."
      },
      {
        name: "WhatsApp Log Verified Send Button",
        what: "Log control to set WhatsApp status to 'confirmed_by_admin'.",
        why: "Logs that the customer confirmed checkout via the WhatsApp link.",
        how: "Click 'Verified Send' once customer confirmation is received."
      },
      {
        name: "WhatsApp Log Abandoned Button",
        what: "Log control to set WhatsApp status to 'abandoned'.",
        why: "Identifies orders where the customer did not complete confirmation.",
        how: "Click 'Abandoned' if follow-up contacts do not resolve confirmation issues."
      }
    ],
    bestPractices: [
      "Always verify customer addresses via phone or WhatsApp before purchasing shipping labels or dispatching couriers.",
      "Check checkout notes for specific customer requests (e.g., delivery timing, gate codes)."
    ]
  },
  shipping: {
    title: "Egypt Shipping Zones",
    description: "Adjust delivery pricing scales and transit expectations per Egyptian governorate.",
    features: [
      {
        name: "Shipping Search Input",
        what: "A search input at the top of the shipping zones page.",
        why: "Filters shipping zones by governorate name or code in real-time.",
        how: "Type any partial search term (e.g. `Cairo`) to find specific zones."
      },
      {
        name: "Shipping Zones Table Rows",
        what: "Selectable rows representing Egypt governorates.",
        why: "Loads governorate shipping parameters into the editor form.",
        how: "Click a row to edit its shipping cost or code."
      },
      {
        name: "Zone Cost Column Details",
        what: "Shows the shipping fee charged in EGP.",
        why: "Lists shipping costs for each governorate.",
        how: "Ensure fees match current courier partner rates."
      },
      {
        name: "Zone Delete Action Button",
        what: "A delete link next to shipping zone table rows.",
        why: "Removes governorate zones from shipping options.",
        how: "Click 'Delete' and confirm to remove the zone."
      },
      {
        name: "Zone Form Title & New Indicator",
        what: "The title header of the shipping form on the right.",
        why: "Displays whether the form is in edit or create mode.",
        how: "Verify the form mode before entering data."
      },
      {
        name: "Zone Name Input",
        what: "A text field to enter the governorate name.",
        why: "Displays the governorate name to customers during checkout.",
        how: "Example: `Alexandria`."
      },
      {
        name: "Zone Code Input",
        what: "A unique code identifying the governorate (e.g. `ALEXANDRIA`).",
        why: "Acts as a database key and translates selection values.",
        how: "Enter an uppercase string matching governorate names."
      },
      {
        name: "Shipping Cost (EGP) Input",
        what: "A numeric field to set the flat rate delivery fee.",
        why: "Sets shipping fees charged to customer checkouts.",
        how: "Example: `60` (charges 60 EGP shipping)."
      },
      {
        name: "Create / Update Zone Button",
        what: "The submit button at the bottom of the shipping form.",
        why: "Saves shipping zone changes to the database.",
        how: "Click the button to update or create the shipping zone."
      },
      {
        name: "Cancel Edit Button",
        what: "A button next to the Update button.",
        why: "Discards active form changes and resets to create mode.",
        how: "Click 'Cancel' to reset form fields."
      }
    ],
    bestPractices: [
      "Keep shipping fees updated according to courier partners' current fuel surcharges and pricing guides.",
      "Set wider transit estimates for distant governorates (e.g., Upper Egypt, Red Sea) to prevent customer complaints."
    ]
  },
  pagesList: {
    title: "CMS Pages Catalog",
    description: "The repository for storefront text pages and landing modules (e.g., About Us, Privacy Policy, Terms).",
    features: [
      {
        name: "Create New Page Button",
        what: "A cyan action button at the top right of the CMS manager.",
        why: "To open the new page creation dialog.",
        how: "Click 'Create New Page' to open the creation wizard."
      },
      {
        name: "Pages Table List",
        what: "A tabular list of static pages.",
        why: "Lists all CMS pages and details page status.",
        how: "Use the list to navigate, edit, or delete storefront pages."
      },
      {
        name: "Page Title text",
        what: "Displays page headings.",
        why: "Identifies pages in the catalog.",
        how: "Click 'Edit' on a page row to edit its title."
      },
      {
        name: "Slug / Path text",
        what: "Displays relative storefront paths (e.g. `/pages/about-us`).",
        why: "Confirms storefront page URL mappings.",
        how: "Ensure slugs are search engine friendly."
      },
      {
        name: "Page Type text",
        what: "Displays page template types (custom, policy, faq).",
        why: "Identifies layouts used to render pages.",
        how: "Configure page blocks according to the layout type."
      },
      {
        name: "Status badge",
        what: "Color-coded tags showing page status (published, draft, archived).",
        why: "Confirms search engines and visitors can view the page.",
        how: "Ensure pages are published to make them live on the storefront."
      },
      {
        name: "Created At date text",
        what: "Displays page creation dates.",
        why: "Tracks content updates over time.",
        how: "Read page creation dates for reference."
      },
      {
        name: "Edit Page Action Button",
        what: "A button that opens the detailed CMS blocks editor for the selected page.",
        why: "To modify headings, text blocks, FAQs, and layout elements.",
        how: "Click to enter the multi-block page editor."
      },
      {
        name: "View Page Action Button",
        what: "A button next to Edit that opens the storefront page.",
        why: "To check how page content renders on the live storefront.",
        how: "Click to view the page on the storefront in a new tab."
      },
      {
        name: "Delete Page Action Button",
        what: "A button next to View that deletes the page.",
        why: "To delete outdated pages from the catalog.",
        how: "Click 'Delete' and confirm to delete the page."
      }
    ],
    bestPractices: [
      "Use CMS pages to publish FAQs and terms, reducing customer service calls.",
      "Check page status regularly. Draft pages will return 404 errors on the storefront to prevent half-finished views."
    ]
  },
  pageEditorNew: {
    title: "Create CMS Page Wizard",
    description: "Initiates a new content page configuration.",
    features: [
      {
        name: "Create Page Modal Header Close Button",
        what: "A close button at the top right of the modal.",
        why: "Closes the wizard without saving.",
        how: "Click the close icon button to exit."
      },
      {
        name: "English Title Input",
        what: "A text field to enter the page name in English.",
        why: "Sets the page title used in menus and sitemaps.",
        how: "Example: `About Us`."
      },
      {
        name: "Arabic Title Input",
        what: "A text field to enter the page name in Arabic.",
        why: "Sets page titles for localized Arabic pages.",
        how: "Example: `من نحن`."
      },
      {
        name: "Slug Input",
        what: "A text field to configure the page URL path.",
        why: "Generates clean SEO URLs for storefront pages.",
        how: "Example: `about-us`."
      },
      {
        name: "Page Type Dropdown Selection",
        what: "Sets the layout blueprint of the page.",
        why: "Determines storefront component styling.",
        how: "Choose custom layout, plain policy sheet, or FAQ grids."
      },
      {
        name: "Cancel Button",
        what: "A button next to Save & Continue.",
        why: "Closes the wizard without saving.",
        how: "Click 'Cancel' to close the modal."
      },
      {
        name: "Save & Continue Button",
        what: "A submit button at the bottom of the modal.",
        why: "Creates a draft page and opens the block layout editor.",
        how: "Click the button to save the page and open the block editor."
      }
    ],
    bestPractices: [
      "Decide on the layout style early; changing page types later can alter storefront layouts."
    ]
  },
  pageEditorEdit: {
    title: "CMS Blocks Layout Editor",
    description: "The core layout builder. Build rich landing pages, modify copy blocks, and optimize SEO metadata.",
    features: [
      {
        name: "Back Button Link",
        what: "An arrow back button next to the page title.",
        why: "Returns to the pages catalog listing.",
        how: "Click the back arrow button to return to `/pages`."
      },
      {
        name: "Cancel Button",
        what: "A button next to Save Page.",
        why: "Returns to `/pages` without saving changes.",
        how: "Click 'Cancel' to discard edits."
      },
      {
        name: "Save Page Button",
        what: "A primary submit button at the top right of the editor.",
        why: "Saves page blocks, settings, and SEO configurations to the database.",
        how: "Click 'Save Page' to update the page."
      },
      {
        name: "Configuration Status Select Dropdown",
        what: "Sets the page publishing status (Draft, Published, Archived).",
        why: "Prevents unfinished pages from showing on the storefront.",
        how: "Select 'Published' once the page content is finalized."
      },
      {
        name: "Configuration Slug Input",
        what: "A text field to modify the page URL slug.",
        why: "Sets relative paths for storefront pages.",
        how: "Example: `privacy-policy`."
      },
      {
        name: "Configuration Page Type Dropdown",
        what: "Sets page template types (custom, policy, faq).",
        why: "Determines storefront component styling.",
        how: "Select the template matching your page content."
      },
      {
        name: "Link to Storefront Preview URL",
        what: "A preview link at the bottom of the configuration panel.",
        why: "Opens the storefront page in a new tab.",
        how: "Click `/pages/about-us` to view the page on the storefront."
      },
      {
        name: "Content Blocks / SEO Metadata Tab Switchers",
        what: "Tab switchers in the editor workspace.",
        why: "Toggles workspace between editing page blocks and SEO configuration.",
        how: "Click 'Content Blocks' to edit page blocks. Click 'SEO Metadata' to edit page metadata."
      },
      {
        name: "Language EN / AR selector",
        what: "Bilingual tabs to edit English or Arabic page versions.",
        why: "Enables localization of static page layouts.",
        how: "Click 'EN' to edit English content, and 'العربية' to edit Arabic content."
      },
      {
        name: "Page Title Input",
        what: "A text field to edit the localized page title.",
        why: "Sets main headings displayed on storefront pages.",
        how: "Input a descriptive page title."
      },
      {
        name: "Excerpt / Subtitle Textarea",
        what: "A textarea to write page summaries or subtitles.",
        why: "Provides quick content summaries for search snippets and shared cards.",
        how: "Input a brief summary of the page."
      },
      {
        name: "Block Sort Order Buttons (Move Up/Down)",
        what: "Sort arrow buttons at the top right of block cards.",
        why: "Reorders blocks in page layouts.",
        how: "Click the up arrow to move blocks up, and the down arrow to move them down."
      },
      {
        name: "Block Delete Action Button",
        what: "A delete icon button next to sorting arrow buttons.",
        why: "Deletes blocks from page layouts.",
        how: "Click the delete icon button to remove blocks."
      },
      {
        name: "Block Heading Editor",
        what: "Heading block text fields and level dropdowns (H1-H4).",
        why: "Creates heading structure for SEO indexing.",
        how: "Input heading text and select appropriate levels (e.g. H2)."
      },
      {
        name: "Block Paragraph Textarea",
        what: "Rich text block textareas.",
        why: "Creates page copy sections.",
        how: "Input paragraph copy using HTML or text."
      },
      {
        name: "Block Image URL & Alt Inputs",
        what: "Image block URL and alt text inputs.",
        why: "Adds images to page layouts.",
        how: "Input image paths and alt descriptions."
      },
      {
        name: "Block Product Grid Parameters",
        what: "Product grid block inputs for titles and display limits.",
        why: "Adds product catalogs to landing pages.",
        how: "Input a grid title and set display limits."
      },
      {
        name: "Block FAQ Accordion Items",
        what: "FAQ block accordion question/answer lists.",
        why: "Creates collapsible FAQ accordion lists.",
        how: "Input FAQ questions and answers."
      },
      {
        name: "Block Contact Form Embed Parameters",
        what: "Contact form embed title and ID inputs.",
        why: "Adds contact forms to pages.",
        how: "Input form titles and system IDs."
      },
      {
        name: "Add Block Options",
        what: "Buttons at the bottom of the blocks editor.",
        why: "Adds new blocks to page layouts.",
        how: "Click block type buttons (e.g. '+ heading') to insert new blocks."
      },
      {
        name: "SEO Metadata fields",
        what: "Page SEO configurations (Meta Title, Meta Description, Focus Keyword, Canonical URL, OG Title, Robots Policy, OG Description, Custom JSON-LD Schema).",
        why: "Optimizes pages for Google search indexing.",
        how: "Ensure all SEO fields are configured for both languages."
      }
    ],
    bestPractices: [
      "Use Headings logically to create structured content that search engine crawlers can read easily.",
      "Draft page content in English and Arabic tabs so localized visitors get full context."
    ]
  },
  blogList: {
    title: "Blog & Article Manager",
    description: "Publish security advisories, camera comparison guides, and company news updates.",
    features: [
      {
        name: "Manage Categories Button",
        what: "A button at the top right of the blog catalog page.",
        why: "Opens the blog categories modal.",
        how: "Click 'Manage Categories' to open the categories editor."
      },
      {
        name: "Manage Tags Button",
        what: "A button next to Manage Categories.",
        why: "Opens the blog tags modal.",
        how: "Click 'Manage Tags' to open the tags editor."
      },
      {
        name: "Create Article Button",
        what: "A button at the top right of the blog page.",
        why: "Opens the blog article wizard.",
        how: "Click 'Create Article' to open the article wizard."
      },
      {
        name: "Blog Posts Table",
        what: "A tabular list of articles.",
        why: "Lists all blog posts in the catalog.",
        how: "Use the list to navigate, edit, or delete posts."
      },
      {
        name: "Edit Article Button",
        what: "A button next to article listings.",
        why: "Opens the article composer page.",
        how: "Click 'Edit' to edit the article."
      },
      {
        name: "View Article External Link",
        what: "A storefront preview link next to Edit.",
        why: "Opens the blog article on the storefront.",
        how: "Click 'View' to view the article in a new tab."
      },
      {
        name: "Delete Article Button",
        what: "A delete button next to View.",
        why: "Deletes the blog post.",
        how: "Click 'Delete' and confirm to delete the article."
      },
      {
        name: "Manage Categories Modal Name Input",
        what: "A text field to enter the category name.",
        why: "Sets categories for blog posts.",
        how: "Example: `Home Security`."
      },
      {
        name: "Manage Categories Modal Slug Input",
        what: "A text field to enter the category URL slug.",
        why: "Sets category URL slugs for storefront pages.",
        how: "Example: `home-security`."
      },
      {
        name: "Manage Categories Modal Add Category Button",
        what: "A submit button in the category manager.",
        why: "Saves new categories to the database.",
        how: "Click the button to save the category."
      },
      {
        name: "Manage Categories Modal Delete Button",
        what: "A delete button next to category lists.",
        why: "Deletes categories.",
        how: "Click 'Delete' to delete categories."
      },
      {
        name: "Manage Tags Modal Name Input",
        what: "A text field to enter the tag name.",
        why: "Sets tags for blog posts.",
        how: "Example: `IP Camera`."
      },
      {
        name: "Manage Tags Modal Slug Input",
        what: "A text field to enter the tag URL slug.",
        why: "Sets tag URL slugs for storefront pages.",
        how: "Example: `ip-camera`."
      },
      {
        name: "Manage Tags Modal Add Tag Button",
        what: "A submit button in the tag manager.",
        why: "Saves new tags to the database.",
        how: "Click the button to save the tag."
      },
      {
        name: "Manage Tags Modal Delete Button",
        what: "A delete button next to tag lists.",
        why: "Deletes tags.",
        how: "Click 'Delete' to delete tags."
      },
      {
        name: "Create Article Modal English Title Input",
        what: "A text field to enter the article title.",
        why: "Sets article title tags.",
        how: "Example: `CCTV Buying Guide`."
      },
      {
        name: "Create Article Modal Slug Input",
        what: "A text field to configure the article URL path.",
        why: "Sets URL slugs for storefront pages.",
        how: "Example: `cctv-buying-guide`."
      },
      {
        name: "Create Article Modal Category Select Dropdown",
        what: "A dropdown selector to set the article category.",
        why: "Assigns categories to articles.",
        how: "Select a category from the dropdown."
      },
      {
        name: "Create Article Modal Save & Continue Button",
        what: "A submit button in the article modal.",
        why: "Creates a draft post and opens the article composer.",
        how: "Click the button to save the article and open the editor."
      }
    ],
    bestPractices: [
      "Categorize and tag blog posts accurately to help readers find related content easily.",
      "Regularly publish blog articles containing target keywords to boost organic search traffic."
    ]
  },
  blogEditorNew: {
    title: "Create Article Wizard",
    description: "Sets up a new blog post template.",
    features: [
      {
        name: "Close Modal Button",
        what: "A close button at the top right of the modal.",
        why: "Closes the wizard without saving.",
        how: "Click the close icon button to exit."
      },
      {
        name: "English Title Input",
        what: "A text field to enter the article title.",
        why: "Sets article title tags.",
        how: "Example: `CCTV Buying Guide`."
      },
      {
        name: "Slug Input",
        what: "A text field to configure the article URL path.",
        why: "Sets URL slugs for storefront pages.",
        how: "Example: `cctv-buying-guide`."
      },
      {
        name: "Category Select Dropdown",
        what: "A dropdown selector to set the article category.",
        why: "Assigns categories to articles.",
        how: "Select a category from the dropdown."
      },
      {
        name: "Cancel Button",
        what: "A button next to Save & Continue.",
        why: "Closes the wizard without saving.",
        how: "Click 'Cancel' to close the modal."
      },
      {
        name: "Save & Continue Button",
        what: "A submit button at the bottom of the modal.",
        why: "Creates a draft post and opens the article composer.",
        how: "Click the button to save the article and open the editor."
      }
    ],
    bestPractices: [
      "Choose categories that best match your article content to help users navigate the blog."
    ]
  },
  blogEditorEdit: {
    title: "Article Composer",
    description: "Compose blog post body, upload featured images, and setup search engine metadata.",
    features: [
      {
        name: "Cancel Button",
        what: "A button next to Save Article.",
        why: "Discards changes and returns to the blog list.",
        how: "Click 'Cancel' to discard edits."
      },
      {
        name: "Save Article Button",
        what: "A primary submit button at the top right of the editor.",
        why: "Saves article blocks, configuration settings, and SEO meta tags to the database.",
        how: "Click 'Save Article' to update the post."
      },
      {
        name: "Status Dropdown Selector",
        what: "Sets the blog publishing status (Draft, Published, Archived).",
        why: "Prevents unfinished posts from showing in sitemaps and blog catalogs.",
        how: "Select 'Published' once the blog post is finalized."
      },
      {
        name: "Slug / URL Path Input",
        what: "A text field to edit the article URL slug.",
        why: "Sets relative paths for storefront pages.",
        how: "Example: `cctv-buying-guide`."
      },
      {
        name: "Category Select",
        what: "A dropdown selector to set the article category.",
        why: "Assigns categories to articles.",
        how: "Select a category from the dropdown."
      },
      {
        name: "Featured Image ID Input",
        what: "A text field to enter the header image URL or ID.",
        why: "Sets header images displayed on blog posts.",
        how: "Example: `/images/featured-blog.png`."
      },
      {
        name: "Article Tags Buttons",
        what: "Toggles to select tags for the article.",
        why: "Assigns tags to articles to facilitate recommendations.",
        how: "Click tags to toggle selection."
      },
      {
        name: "Content / SEO Tab Switcher",
        what: "Tab switchers in the editor workspace.",
        why: "Toggles workspace between editing article blocks and SEO configurations.",
        how: "Click 'Article Content' to edit page blocks. Click 'SEO & Metadata' to edit page metadata."
      },
      {
        name: "Language EN / AR switcher",
        what: "Bilingual tabs to edit English or Arabic article versions.",
        why: "Enables localization of blog post content.",
        how: "Click 'EN' to edit English content, and 'العربية' to edit Arabic content."
      },
      {
        name: "Headline / Title Input (EN/AR)",
        what: "A text field to edit localized blog titles.",
        why: "Sets article headlines displayed on blog pages.",
        how: "Input a descriptive blog headline."
      },
      {
        name: "Excerpt / Summary Textarea (EN/AR)",
        what: "A textarea to write localized blog summaries.",
        why: "Provides preview snippets for sitemaps and shared cards.",
        how: "Input a brief summary of the article."
      },
      {
        name: "Add Block Buttons",
        what: "Buttons at the bottom of the blocks editor.",
        why: "Adds heading, paragraph, or image blocks to page layouts.",
        how: "Click block type buttons (e.g. '+ heading') to insert new blocks."
      },
      {
        name: "Block Heading Editor",
        what: "Heading block text fields and level dropdowns (H2-H4).",
        why: "Creates heading structure for SEO indexing.",
        how: "Input heading text and select appropriate levels (e.g. H2)."
      },
      {
        name: "Block Paragraph Editor",
        what: "Rich text block textareas.",
        why: "Creates page copy sections.",
        how: "Input paragraph copy using HTML or text."
      },
      {
        name: "Block Image URL & Alt Inputs",
        what: "Image block URL and alt text inputs.",
        why: "Adds images to page layouts.",
        how: "Input image paths and alt descriptions."
      },
      {
        name: "SEO Metadata fields",
        what: "Page SEO configurations (Meta Title, Meta Description, Focus Keyword, Canonical URL, OG Title, Robots Policy, OG Description).",
        why: "Optimizes pages for Google search indexing.",
        how: "Ensure all SEO fields are configured for both languages."
      }
    ],
    bestPractices: [
      "Write catchy headlines and summaries to increase user engagement and article reads.",
      "Optimize headings and paragraphs in body blocks with target keywords for better SEO."
    ]
  },
  redirects: {
    title: "URL Redirect Manager",
    description: "Manage 301/302 URL redirects. Intercept outdated page links and send users/crawlers to active storefront paths.",
    features: [
      {
        name: "Add Redirect Rule Button",
        what: "A button at the top right of the redirects panel.",
        why: "Opens the redirect rule modal.",
        how: "Click the button to open the rule modal."
      },
      {
        name: "Redirect list Table",
        what: "A tabular list of redirect rules.",
        why: "Lists all rules and details redirect status.",
        how: "Use the list to navigate, edit, or delete rules."
      },
      {
        name: "Edit Rule Action",
        what: "A button next to redirect listings.",
        why: "Opens the redirect rule modal.",
        how: "Click 'Edit' to edit the redirect rule."
      },
      {
        name: "Delete Rule Action",
        what: "A delete button next to Edit.",
        why: "Deletes the redirect rule.",
        how: "Click 'Delete' and confirm to delete the rule."
      },
      {
        name: "Product Link Helper Card",
        what: "A card at the top of the redirect modal.",
        why: "To quickly create redirects for products without typing path strings manually.",
        how: "Select old and new products from the dropdowns to auto-populate path fields."
      },
      {
        name: "Old Link Product Dropdown Selector",
        what: "A dropdown in the helper card.",
        why: "Sets old product paths.",
        how: "Select the old product from the dropdown."
      },
      {
        name: "New Link Product Dropdown Selector",
        what: "A dropdown in the helper card.",
        why: "Sets new product paths.",
        how: "Select the new product from the dropdown."
      },
      {
        name: "Source Path (From) Input",
        what: "A text field to enter old URL paths (must start with a slash `/`).",
        why: "Intercepts outdated links.",
        how: "Example: `/old-camera`."
      },
      {
        name: "Target Path (To) Input",
        what: "A text field to enter new URL paths.",
        why: "Determines redirect targets.",
        how: "Example: `/en/products/cctv-camera`."
      },
      {
        name: "Redirect Type select",
        what: "A dropdown to set redirect types (301 Permanent, 302 Temporary).",
        why: "Tells search engines how to handle indexing of redirects.",
        how: "Select 301 for permanent redirects, and 302 for temporary changes."
      },
      {
        name: "Rule Enabled checkbox",
        what: "A checkbox to toggle rule status.",
        why: "Enables or disables redirect rules.",
        how: "Toggle checkbox selection."
      },
      {
        name: "Cancel Button",
        what: "A button next to Save Rule.",
        why: "Closes the modal without saving.",
        how: "Click 'Cancel' to exit."
      },
      {
        name: "Save Rule Button",
        what: "A submit button in the modal.",
        why: "Saves redirect rules to the database.",
        how: "Click the button to save the redirect rule."
      }
    ],
    bestPractices: [
      "Always use 301 redirects when replacing old pages permanently to preserve search engine optimization rankings.",
      "Check the target path on the live site to make sure it does not lead to a 404 page."
    ]
  },
  robots: {
    title: "Robots & Sitemap Manager",
    description: "Manage search engine crawler indexing rules and monitor dynamic XML sitemap links.",
    features: [
      {
        name: "Add Robots Rule Button",
        what: "A button at the top right of the robots panel.",
        why: "Opens the robots rule modal.",
        how: "Click the button to open the rule modal."
      },
      {
        name: "Open Robots.txt External Link Card",
        what: "A card opening live `robots.txt` files.",
        why: "Verifies search engine robot crawler rules.",
        how: "Click 'Open robots.txt' to view live files."
      },
      {
        name: "Open Sitemap.xml External Link Card",
        what: "A card opening sitemap XML files.",
        why: "Verifies dynamic page listings in sitemaps.",
        how: "Click 'Open sitemap.xml' to view the sitemap index."
      },
      {
        name: "Robots Rules Table",
        what: "A tabular list of robots.txt rules.",
        why: "Lists all crawler access directives.",
        how: "Use the list to navigate, edit, or delete rules."
      },
      {
        name: "Edit Rule Action",
        what: "A button next to robots.txt rules.",
        why: "Opens the robots rule modal.",
        how: "Click 'Edit' to edit rules."
      },
      {
        name: "Delete Rule Action",
        what: "A delete button next to Edit.",
        why: "Deletes robots.txt rules.",
        how: "Click 'Delete' and confirm to delete the rule."
      },
      {
        name: "User Agent Input",
        what: "A text field to target specific search bots (e.g. `*` for all or `Googlebot`).",
        why: "Allows setting rules for specific crawlers.",
        how: "Example: `*`."
      },
      {
        name: "Rule Type Dropdown Select",
        what: "A select dropdown to set rule types (Allow / Disallow).",
        why: "Sets crawler access permissions.",
        how: "Select Disallow to block crawler access."
      },
      {
        name: "Path Pattern Input",
        what: "A text field to enter restricted paths.",
        why: "Tells crawlers which paths they should not index.",
        how: "Example: `/admin/`."
      },
      {
        name: "Sort Order Input",
        what: "A numeric field to set rule evaluation rank.",
        why: "Determines rule evaluation order.",
        how: "Example: `0`."
      },
      {
        name: "Rule Enabled Checkbox",
        what: "A checkbox to toggle rule status.",
        why: "Enables or disables robots rules.",
        how: "Toggle checkbox selection."
      },
      {
        name: "Cancel Button",
        what: "A button next to Save Rule.",
        why: "Closes the modal without saving.",
        how: "Click 'Cancel' to exit."
      },
      {
        name: "Save Rule Button",
        what: "A submit button in the modal.",
        why: "Saves robots rules to the database.",
        how: "Click the button to save the robots rule."
      }
    ],
    bestPractices: [
      "Disallow `/checkout/` and `/cart/` in robots rules to prevent crawlers from wasting resource budgets on dynamic paths.",
      "Ensure all sitemap links are enabled and indexed properly to maximize search engine discoverability."
    ]
  },
  settings: {
    title: "Global Platform Settings",
    description: "Manage global settings keys. Update support phone numbers, logos, WhatsApp checkouts, and layout links instantly.",
    features: [
      {
        name: "Settings list Grid",
        what: "A grid of configuration entries.",
        why: "Lists all settings in the catalog.",
        how: "Click configurations to edit values."
      },
      {
        name: "Delete Setting button",
        what: "A delete link next to configurations.",
        why: "Deletes configurations.",
        how: "Click 'Delete' and confirm to delete configurations."
      },
      {
        name: "Namespace Input",
        what: "A text field to enter setting namespaces.",
        why: "Groups configurations by function.",
        how: "Example: `system`."
      },
      {
        name: "Config Key Input",
        what: "A text field to enter config keys.",
        why: "Unique key identifying settings.",
        how: "Example: `whatsapp_number`."
      },
      {
        name: "Value Textarea",
        what: "A textarea to configure values.",
        why: "Sets values for configurations.",
        how: "Example: `+201012345678`."
      },
      {
        name: "Expose in Public API Checkbox",
        what: "A checkbox to toggle API exposure.",
        why: "Allows website client storefronts to read setting values.",
        how: "Toggle checkbox selection."
      },
      {
        name: "Create/Update Setting Button",
        what: "A submit button at the bottom of the settings form.",
        why: "Saves configurations to the database.",
        how: "Click the button to save configurations."
      },
      {
        name: "Cancel Edit Button",
        what: "A button next to Update.",
        why: "Discards active form changes and resets form.",
        how: "Click 'Cancel' to reset form fields."
      }
    ],
    bestPractices: [
      "Ensure the WhatsApp checkout number is active and capable of receiving messages to prevent checkout breakage.",
      "Format support phone numbers correctly so users can call directly from mobile storefront pages."
    ]
  },
  auditLogs: {
    title: "Audit & Activity Logs",
    description: "Inspect changes made to database records, administrative sessions, and actions taken by management staff.",
    features: [
      {
        name: "Activity Table & Actors",
        what: "A chronological list of actions showing what was done, when, by whom (email), and from which IP.",
        why: "To maintain security auditing and track operational updates.",
        how: "Scroll through the table and use pagination controls at the bottom to browse past actions."
      },
      {
        name: "Inspect Changes (Details Drawer)",
        what: "A side drawer showing before/after JSON snapshots of database records for the selected action.",
        why: "To view exactly what fields were added, updated, or removed.",
        how: "Click the eye visibility icon on any log row to open the details panel on the right."
      }
    ],
    bestPractices: [
      "Review logs regularly to ensure admin actions comply with company security policies.",
      "Check before/after snapshots if an unexpected database state is discovered."
    ]
  },
  default: {
    title: "Operational Admin Panel",
    description: "Operational management section for Black Point Security.",
    features: [
      {
        name: "Module Grid",
        what: "Real-time management interfaces.",
        why: "Allows quick configuration of platform assets.",
        how: "Interact with tables, forms, and toggle controls."
      }
    ],
    bestPractices: [
      "Regularly review configuration settings to keep information accurate."
    ]
  }
};

export const PAGE_EXPLANATIONS_AR: Record<string, PageExplanation> = {
  dashboard: {
    title: "نظرة عامة على لوحة التحكم",
    description: "مركز التحكم الإداري الرئيسي للمنصة. يوفر ملخصًا تشغيليًا عالي المستوى للمبيعات الأخيرة، والطلبات المعلقة، والمقاييس السريعة.",
    features: [
      {
        name: "شعار Sidebar والعنوان",
        what: "رأس الهوية التجارية يحتوي على الحروف الأولى 'BP' وعلامة بوابة التحكم في شريط القائمة الجانبي.",
        why: "يوفر هوية بصرية ويعمل كزر انتقال سريع للعودة للرئيسية.",
        how: "الضغط على شعار بوابة التحكم يعيد توجيهك للصفحة الرئيسية للوحة التحكم."
      },
      {
        name: "روابط التنقل بالSidebar",
        what: "قائمة رأسية للتنقل (لوحة التحكم، المنتجات، الفئات، الطلبات، مناطق الشحن، الصفحات، المقالات، التوجيهات، الروبوتات، الإعدادات).",
        why: "للسماح بالتنقل السريع بين الوظائف المختلفة للمنصة.",
        how: "اضغط على أي رابط (مثل 'الطلبات' أو 'الإعدادات') لتغيير طريقة العرض."
      },
      {
        name: "زر تسجيل الخروج",
        what: "زر إجراء لإنهاء الجلسة يقع في نهاية شريط القائمة الجانبي.",
        why: "ينهي جلسة المشرف النشطة ويمسح الرمز الأمني (JWT) لحماية النظام.",
        how: "اضغط على زر تسجيل الخروج للمسح الفوري لبيانات الاعتماد والعودة لصفحة الدخول."
      },
      {
        name: "شعار الإصدار والمنطقة",
        what: "علامة نصية صغيرة في أسفل القائمة 'v1.0.0 • منطقة مصر'.",
        why: "تأكيد الإصدار الفعال حالياً والمنطقة الجغرافية المدعومة.",
        how: "قراءته للتأكد من مطابقة إصدار النظام عند حدوث تحديثات."
      },
      {
        name: "العنوان التشغيلي للرأس",
        what: "تسمية بارزة في شريط الرأس العلوي تعرض 'الإدارة التشغيلية'.",
        why: "تمنح المشرفين سياقًا مستمرًا للقسم الذي يتم عرضه حاليًا.",
        how: "اقرأ العنوان للتحقق من موقع مساحة العمل الحالي."
      },
      {
        name: "زر شرح الصفحة",
        what: "زر مساعدة برمز علامة استفهام بجوار حالة اتصال الخادم بالرأس.",
        why: "يطلق نافذة توثيق مخصصة لكل شاشة توضح بالتفصيل كل عنصر تحكم ومدخل بالصفحة النشطة.",
        how: "اضغط على هذا الزر بأي صفحة لفتح دليل مستخدم تفصيلي."
      },
      {
        name: "مؤشر حالة اتصال الخادم",
        what: "نقطة حالة خضراء في شريط الرأس تعرض 'الخادم نشط'.",
        why: "تأكيد فوري لاتصال لوحة التحكم بخادم NestJS (منفذ 5000) بنجاح.",
        how: "إذا تحولت النقطة للأحمر أو عرضت 'الخادم غير متصل'، فتحقق من اتصال خادم NestJS فوراً."
      },
      {
        name: "إجمالي الطلبات",
        what: "بطاقة مؤشر رقمي يعرض العدد الإجمالي للطلبات المسجلة بالنظام.",
        why: "تمنح نظرة عامة على حجم المعاملات التراكمية بالمتجر.",
        how: "اقرأ الرقم لتقدير نشاط الشراء الإجمالي للمتجر."
      },
      {
        name: "الطلبات المعلقة",
        what: "بطاقة رقمية بإطار أصفر تشير إلى عمليات الدفع التي لم يؤكدها العملاء.",
        why: "تحدد الطلبات التي بدأها العملاء ولم يكملوا تأكيدها عبر واتساب.",
        how: "حافظ على هذا الرقم قريباً من الصفر ومتابعة العملاء لإتمام الطلب."
      },
      {
        name: "المبيعات المؤكدة",
        what: "بطاقة رقمية خضراء تعرض إجمالي الإيرادات المؤكدة بالجنيه المصري.",
        why: "تتبع الإيرادات الحقيقية من المبيعات النهائية المستلمة.",
        how: "تستخدم لتقييم فعالية حملات التسويق وأهداف المبيعات."
      },
      {
        name: "جدول طلبات واتساب الأخيرة",
        what: "شبكة تعرض أحدث المعاملات مع أرقام الطلبات وأسماء العملاء وهواتفهم وقيمها وحالاتها.",
        why: "لفحص الطلبات الواردة حديثاً وفتح شريط التفاصيل الجانبي بسرعة.",
        how: "اضغط على أي صف بالجدول لفتح تفاصيل الطلب الجانبية."
      }
    ],
    bestPractices: [
      "راجع بطاقة الطلبات المعلقة أول شيء في الصباح لمتابعة العملاء الذين لم يؤكدوا طلباتهم.",
      "طابق إجمالي المبيعات المؤكدة مع حسابك البنكي بانتظام لضمان مزامنة البيانات."
    ]
  },
  productsList: {
    title: "دليل المنتجات",
    description: "قائمة المخزون المركزية لأجهزة الأمن. تسرد جميع أجهزة الفحص البيومتري، كاميرات المراقبة، البوابات الأمنية، والإكسسوارات.",
    features: [
      {
        name: "زر إضافة منتج",
        what: "زر إجراء سماوي أعلى يسار صفحة الدليل.",
        why: "لإطلاق معالج إنشاء منتج جديد أو إضافة عنصر للدليل.",
        how: "اضغط على الزر لفتح قالب محرر المنتجات الجديد."
      },
      {
        name: "حقل البحث عن المنتجات",
        what: "حقل تصفية ذكي يبحث في المنتجات في الوقت الفعلي.",
        why: "لتحديد موقع المنتجات بسرعة بدون تصفح طويل. يبحث بالاسم الإنجليزي والعربي والرابط البديل.",
        how: "اكتب أي كلمة (مثل 'كاميرا' أو 'بصمة') لتصفية الدليل فوراً."
      },
      {
        name: "الصورة المصغرة",
        what: "تعرض صورة مصغرة 40x40 للمنتج للتحقق البصري السريع.",
        why: "للتحقق البصري السريع من إرفاق الصورة الصحيحة دون الدخول لصفحة التعديل.",
        how: "إذا ظهر رمز افتراضي، فهذا يعني أنه لم يتم تعيين صورة بارزة للمنتج."
      },
      {
        name: "اسم المنتج والمعرف الفريد",
        what: "يعرض الاسم الإنجليزي للمنتج إلى جانب معرفه الفريد في قاعدة البيانات.",
        why: "يحدد المنتجات بشكل فريد ويوفر معرفات للربط وتتبع المبيعات.",
        how: "انسخ المعرف إذا كنت بحاجة لربطه بالتوجيهات أو إعدادات سيو."
      },
      {
        name: "الرابط البديل",
        what: "يعرض مسار الرابط النسبي للمنتج (مثل `bp-500-biometric-scanner`).",
        why: "يؤكد أن المنتج يمتلك رابطاً نظيفاً ومحسناً لمحركات البحث.",
        how: "تأكد من أن الرابط يحتوي على أحرف صغيرة وشرطات فقط."
      },
      {
        name: "تفاصيل الأسعار",
        what: "تعرض السعر الأساسي أو سعر العرض الترويجي المخفض بالجنيه المصري.",
        why: "تأكيد مطابقة الأسعار مع الكتالوج التجاري في لمحة سريعة.",
        how: "إذا كان العرض فعالاً، يعرض السعر الترويجي باللون الرئيسي."
      },
      {
        name: "فئة المنتج",
        what: "تعرض الفئة التي ينتمي إليها المنتج (مثل `access-control` أو `cctv`).",
        why: "التحقق من تعيين المنتج بشكل صحيح في مجموعات تصفح المتجر.",
        how: "راجع هذا العمود للتأكد من عدم وجود منتجات غير مصنفة."
      },
      {
        name: "حالة المنتج",
        what: "أوسمة ملونة توضح ما إذا كان المنتج 'منشور' (أخضر)، 'مسودة' (أصفر)، أو 'مؤرشف' (أحمر).",
        why: "لمنع ظهور المنتجات غير المكتملة للعملاء على المتجر.",
        how: "قم بنشر المنتجات فقط عندما تكتمل ترجماتها وتفاصيل تسعيرها."
      },
      {
        name: "عمود أضيف بواسطة",
        what: "يعرض اسم المشرف الذي قام بإنشاء هذا المنتج في النظام.",
        why: "توفير المساءلة وتتبع من أضاف كل جهاز ومواصفات للكتالوج.",
        how: "يظهر 'بيانات النظام' للمنتجات الأساسية التي تم تزويدها كبذور."
      },
      {
        name: "عرض على المتجر",
        what: "رابط خارجي ('عرض') يفتح المنتج مباشرة على متجر العملاء.",
        why: "لمعاينة مظهر وتنسيق المنتج الفعلي والتأكد من صحة البيانات.",
        how: "اضغط عليه بعد تعديل المنتج للتحقق من التنسيقات واللغات."
      }
    ],
    bestPractices: [
      "تأكد من إرفاق صورة مصغرة للمنتج لتسهيل التعرف البصري عليها.",
      "تحقق من الروابط على المتجر باللغتين الإنجليزية والعربية للتأكد من تنسيقات الترجمة."
    ]
  },
  productEditorNew: {
    title: "معالج إنشاء منتج جديد",
    description: "قالب مسودة لإضافة منتج أمني جديد. يتطلب تفاصيل الكتالوج الأساسية، التسعير، والترجمات قبل النشر.",
    features: [
      {
        name: "زر العودة للكتالوج",
        what: "زر سهم عودة يقع بجوار العنوان الرئيسي.",
        why: "يلغي عملية الإنشاء الحالية ويعود لقائمة المنتجات.",
        how: "اضغط على سهم العودة للرجوع لصفحة المنتجات بدون حفظ."
      },
      {
        name: "زر حفظ المنتج",
        what: "زر الإرسال الرئيسي أعلى يسار الصفحة.",
        why: "يتحقق من صحة الحقول في جميع التبويبات ويرسل بيانات المنتج للخادم.",
        how: "اضغط على 'حفظ المنتج' لحفظ البيانات بقاعدة البيانات."
      },
      {
        name: "تبويب عام",
        what: "حقول التهيئة الأساسية: الرابط البديل، الفئة، السعر، سعر العرض، الحالة.",
        why: "لتجميع حقول المخزون الأساسية في تخطيط واحد.",
        how: "اضغط على تبويب 'عام' لعرض وتعديل الحقول الأساسية."
      },
      {
        name: "تبويب المحتوى واللغات",
        what: "حقول نصوص الترجمة: الاسم والوصف باللغتين الإنجليزية والعربية.",
        why: "لإدارة المحتوى ثنائي اللغة لعملائنا.",
        how: "اضغط على 'المحتوى واللغات' لإدخال العناوين والأوصاف المترجمة."
      },
      {
        name: "تبويب الوسائط والصور",
        what: "حقول إرفاق الصور والرفع المباشر للمخزن.",
        why: "لرفع وتعيين الصورة البارزة للمنتج.",
        how: "اضغط على 'الوسائط' لإضافة رابط الصورة أو رفعها."
      },
      {
        name: "تبويب سيو والبيانات الوصفية",
        what: "حقول تحسين محركات البحث باللغتين العربية والإنجليزية.",
        why: "لتحسين ظهور صفحة المنتج على محركات البحث قبل نشرها.",
        how: "اضغط على 'سيو والبيانات الوصفية' لإدخال العناوين الوصفية والمقتطفات والخرائط."
      }
    ],
    bestPractices: [
      "احرص على إبقاء حالة المنتج كـ 'مسودة' أثناء كتابة التراجم لمنع ظهور صفحات فارغة للعملاء.",
      "اختر رابطاً بديلاً يحتوي على الكلمات الدلالية المستهدفة لتحسين ترتيب الصفحة."
    ]
  },
  productEditorEdit: {
    title: "محرر المنتجات وسيو",
    description: "لوحة تحكم كاملة بالمنتج. تستخدم لتحديث المواصفات، تعديل الصور والوسائط، وإدارة الكتل المتقدمة للتوجيه وسيو.",
    features: [
      {
        name: "زر حفظ التغييرات",
        what: "زر الإرسال الرئيسي في الأعلى لحفظ التحديثات.",
        why: "لحفظ كافة تفاصيل التعديلات وإرسالها للخادم.",
        how: "اضغط على 'حفظ المنتج' لحفظ التغييرات والعودة لقائمة الكتالوج."
      },
      {
        name: "تبويب اللغات وتغيير الحقول",
        what: "أزرار تبديل الحقول بين اللغتين الإنجليزية والعربية داخل تبويب المحتوى.",
        why: "تسمح بإدخال الترجمات وعناوين المنتجات بدقة بكل لغة.",
        how: "اضغط على 'English Fields' للإنجليزية أو 'المجالات العربية' لكتابة العربي."
      },
      {
        name: "محرر المواصفات الفنية",
        what: "جدول مفتاح وقيمة يسمح بإضافة وإلغاء المواصفات الفنية للمنتج بكل لغة.",
        why: "لتوضيح مواصفات أجهزة الأمن بدقة للمشترين.",
        how: "اكتب اسم المواصفة (مثل 'الدقة') وقيمتها واضغط حفظ."
      }
    ],
    bestPractices: [
      "املأ بيانات سيو والبيانات الوصفية بعناية فائقة لتسهيل أرشفة الصفحة على محركات البحث.",
      "راجع التعديلات على المتجر فور الحفظ للتأكد من تناسق النصوص."
    ]
  },
  categories: {
    title: "شجرة الفئات الهيكلية",
    description: "إدارة مجموعات المنتجات وتصنيفاتها. تنظم المنتجات في مجموعات هرمية لتسهيل تصفحها على المتجر.",
    features: [
      {
        name: "شجرة الفئات الهرمية",
        what: "عرض هرمي تفاعلي للفئات يوضح الفئات الرئيسية والفرعية.",
        why: "لفهم العلاقات الهرمية وتحديد الفئات للتعديل بسهولة.",
        how: "اضغط على أي عقدة فئة (مثل 'كاميرات المراقبة') لتحميل بياناتها في النموذج."
      },
      {
        name: "زر إضافة فئة جديدة",
        what: "زر إجراء أعلى الشجرة لإعادة تعيين النموذج للبدء بفئة جديدة.",
        why: "للتبديل من وضع تعديل فئة قائمة إلى وضع إنشاء فئة جديدة.",
        how: "اضغط على '+ إضافة جديد' لتفريغ الحقول وبدء كتابة فئة جديدة."
      }
    ],
    bestPractices: [
      "حافظ على روابط بديلة بسيطة ومعبرة عن المحتوى.",
      "تجنب تعشيق الفئات لأكثر من ثلاثة مستويات لسهولة التصفح بالمتجر."
    ]
  },
  orders: {
    title: "الطلبات والوفاء",
    description: "إدارة طلبات المتجر وتتبعها. عرض إحداثيات شحن العملاء وتفاصيل الفواتير وحالات التوصيل.",
    features: [
      {
        name: "حقل البحث عن الطلبات",
        what: "حقل بحث ذكي لتصفية الطلبات بالاسم أو رقم الهاتف أو رقم التتبع.",
        why: "لتحديد موقع الطلبات بسرعة للمتابعة والرد على استفسارات العملاء.",
        how: "اكتب الاسم أو الهاتف لتظهر النتائج المطابقة فوراً."
      },
      {
        name: "أزرار تغيير حالة الطلب",
        what: "مجموعة أزرار إجراءات (تأكيد، تجهيز، قيد التوصيل، تم التسليم) في شريط التفاصيل.",
        why: "تحديث حالة الطلب وإرسال إشعارات وسجلات التاريخ للعملاء والمشرفين.",
        how: "اضغط على زر الحالة الحالية للطلب لنقله للمرحلة التالية."
      }
    ],
    bestPractices: [
      "اتصل بالعميل دائماً لتأكيد تفاصيل العنوان والطلب قبل الشحن.",
      "حافظ على سجل حالات دقيق لتسهيل تتبع المشاكل والشكاوى."
    ]
  },
  shipping: {
    title: "مناطق شحن مصر",
    description: "ضبط أسعار وتكاليف التوصيل لمحافظات مصر.",
    features: [
      {
        name: "جدول مناطق الشحن",
        what: "يسرد المحافظات، الأكواد، وتكاليف الشحن بالجنيه المصري.",
        why: "تعديل تسعيرة الشحن بدقة لكل محافظة.",
        how: "اضغط على صف المحافظة لتعديل قيمتها في النموذج الجانبي."
      }
    ],
    bestPractices: [
      "طابق أسعار الشحن مع تحديثات شركات الشحن المتعاقد معها لضمان تغطية التكاليف."
    ]
  },
  pagesList: {
    title: "صفحات المحتوى (CMS)",
    description: "إدارة صفحات النصوص الثابتة على المتجر مثل الشروط والأحكام وFAQ.",
    features: [
      {
        name: "قائمة الصفحات والعمليات",
        what: "جدول يسرد الصفحات مع حالتها ونوعها وإجراءات التعديل والحذف والمعاينة.",
        why: "للتحكم الكامل بصفحات المحتوى والروابط الخاصة بها.",
        how: "اضغط على 'تعديل' لفتح مصمم الكتل للصفحة المحددة."
      }
    ],
    bestPractices: [
      "نظم الأسئلة الشائعة في صفحة مخصصة لتقليل الضغط على الدعم الفني."
    ]
  },
  pageEditorNew: {
    title: "معالج صفحات المحتوى",
    description: "تهيئة صفحة محتوى جديدة وتعيين نوع تخطيطها.",
    features: [
      { name: "حفظ ومتابعة", what: "زر إنشاء مسودة صفحة والذهاب لمحرر الكتل.", why: "لبدء بناء كتل وتخطيطات الصفحة.", how: "اضغط للذهاب لصفحة البناء الفعلي." }
    ],
    bestPractices: [
      "اختر نوع الصفحة بدقة (تخطيط مخصص، سياسة، أسئلة شائعة) ليظهر بالشكل الأمثل."
    ]
  },
  pageEditorEdit: {
    title: "محرر كتل تخطيط الصفحات",
    description: "محرر كتل مرئي لإضافة العناوين، الفقرات، الصور، وشبكات المنتجات للصفحة.",
    features: [
      { name: "إضافة كتل تخطيطية", what: "أزرار لإضافة كتل جديدة مثل العناوين والفقرات والأسئلة الشائعة.", why: "لبناء هيكل المحتوى للصفحة بسهولة دون كتابة أكواد.", how: "اضغط على نوع الكتلة المطلوبة لتضاف مباشرة لنهاية الصفحة." }
    ],
    bestPractices: [
      "استخدم العناوين الهيكلية بترتيب منطقي لتحسين محركات البحث وسهولة القراءة."
    ]
  },
  blogList: {
    title: "إدارة مقالات المدونة",
    description: "نشر التحديثات التقنية وأدلة مقارنة الكاميرات الأمنية لعملائنا.",
    features: [
      { name: "إدارة الفئات والوسوم", what: "أزرار تفتح نوافذ منبثقة لإضافة وتعديل وحذف فئات ووسوم المقالات.", why: "لتنظيم وتصنيف المقالات ليسهل تصفحها بالمتجر.", how: "اضغط على 'إدارة الفئات' لإضافة فئات جديدة للمدونة." }
    ],
    bestPractices: [
      "انشر مقالات تحتوي على الكلمات الدلالية الأكثر بحثاً لجلب عملاء جدد للموقع."
    ]
  },
  blogEditorNew: {
    title: "معالج إنشاء مقال جديد",
    description: "البدء بإنشاء مسودة مقال جديد بالمدونة وتحديد الفئة.",
    features: [
      { name: "العنوان الرئيسي", what: "تسمية المقال الرئيسية.", why: "التعريف بالمقال وتوجيه سيو.", how: "اكتب عنواناً جذاباً واضحاً للمقال." }
    ],
    bestPractices: [
      "اختر عناوين تعبر بوضوح عن مشكلة يبحث القراء عن حل لها."
    ]
  },
  blogEditorEdit: {
    title: "مؤلف المقالات التفصيلي",
    description: "كتابة محتوى المقال وإرفاق الصور وإعداد بيانات سيو للمدونة.",
    features: [
      { name: "اللغة والترجمة", what: "تبديل المحتوى بين العربية والإنجليزية لكتابة المقال باللغتين.", why: "لتوفير المحتوى لجمهور المدونة ثنائي اللغة.", how: "اضغط على التبويب المناسب لترجمة نصوص المقال." }
    ],
    bestPractices: [
      "اكتب مقالاً متناسقاً ثرياً بالمعلومات للحفاظ على وقت تصفح الزوار."
    ]
  },
  redirects: {
    title: "إدارة توجيه الروابط",
    description: "تحويل الروابط القديمة والملغاة لروابط جديدة نشطة بالمتجر للحفاظ على أرشفة سيو.",
    features: [
      { name: "مساعد توجيه المنتجات السريع", what: "صندوق ذكي يسمح باختيار المنتج القديم والجديد لتوليد الرابط تلقائياً.", why: "لتوفير الوقت وتجنب الأخطاء الإملائية في كتابة المسارات يدوياً.", how: "اختر المنتج القديم من القائمة ثم الجديد ليمتلئ حقلي المسار تلقائياً." }
    ],
    bestPractices: [
      "استخدم التوجيه الدائم 301 دائماً لإخبار محركات البحث بنقل الصفحة بشكل نهائي."
    ]
  },
  robots: {
    title: "إدارة أرشفة محركات البحث والخرائط",
    description: "التحكم في زحف عناكب محركات البحث للموقع وعرض روابط خرائط الموقع xml.",
    features: [
      { name: "روابط ملفات Sitemap و Robots المباشرة", what: "أزرار تفتح الملفات الفعلية النشطة على خادم الويب.", why: "للتحقق السريع من مطابقة القواعد والروابط لنتائج محركات البحث.", how: "اضغط على 'فتح خريطة sitemap.xml المباشرة' لمعاينة محتويات الخريطة." }
    ],
    bestPractices: [
      "امنع عناكب البحث من أرشفة الصفحات الإدارية وصفحات الدفع لتركيز الأرشفة على المنتجات."
    ]
  },
  settings: {
    title: "إعدادات النظام المشتركة وحسابات المشرفين",
    description: "لوحة تحكم إعدادات النظام وتوفير واجهة إدارة حسابات المشرفين الأخرى.",
    features: [
      {
        name: "إدارة حسابات المشرفين",
        what: "تبويب خاص بالمشرف الرئيسي يتيح عرض وإضافة وحذف حسابات الإدارة الأخرى للمتجر.",
        why: "لإتاحة لوحة التحكم لموظفي المتجر بصلاحيات محددة مع تتبع العمليات.",
        how: "اضغط على تبويب 'حسابات المشرفين' لملء الاسم والبريد وكلمة المرور لإنشاء مشرف جديد."
      }
    ],
    bestPractices: [
      "لا تشارك بيانات المشرف الرئيسي مع الآخرين، وقم بإنشاء حسابات منفصلة لموظفي التعبئة وخدمة العملاء."
    ]
  },
  auditLogs: {
    title: "سجلات العمليات والمراجعة",
    description: "مراجعة وفحص التغييرات التي طرأت على سجلات قاعدة البيانات، وجلسات الإدارة، والعمليات التي قام بها المشرفون.",
    features: [
      {
        name: "جدول العمليات والفاعلين",
        what: "قائمة مرتبة زمنياً توضح العملية وتاريخها والمشرف المسؤول وعنوان IP الخاص به.",
        why: "للحفاظ على أمان المنصة ومراجعة العمليات التشغيلية.",
        how: "تصفح الجدول واستخدم أزرار التنقل بالأسفل لمشاهدة العمليات السابقة."
      },
      {
        name: "معاينة التغييرات (درج التفاصيل)",
        what: "عرض جانبي يوضح لقطة البيانات قبل وبعد التعديل بصيغة JSON.",
        why: "لمعرفة الحقول التي تم تعديلها أو إضافتها أو حذفها بدقة.",
        how: "اضغط على أيقونة العين في أي صف لفتح لوحة التفاصيل الجانبية."
      }
    ],
    bestPractices: [
      "راجع سجلات العمليات بانتظام للتأكد من مطابقتها لسياسات أمان الشركة.",
      "افحص لقطات البيانات قبل/بعد لمعرفة تفاصيل التعديلات عند حدوث حالات غير متوقعة."
    ]
  },
  default: {
    title: "بوابة التحكم الإدارية",
    description: "لوحة التحكم التشغيلية للأنظمة الأمنية بلاك بوينت.",
    features: [
      {
        name: "مساحة العمل التشغيلية",
        what: "واجهات تفاعلية لتعديل كافة جوانب المتجر والكتالوج.",
        why: "لإدارة وتوجيه عمليات المتجر بسهولة.",
        how: "تفاعل مع الجداول والمدخلات لإتمام العمليات."
      }
    ],
    bestPractices: [
      "راجع التوثيق ودليل الاستخدام بانتظام لضمان تحقيق الاستفادة القصوى من النظام."
    ]
  }
};

export function getExplanationForPath(path: string, locale: string = "en"): PageExplanation {
  const exps = locale === "ar" ? PAGE_EXPLANATIONS_AR : PAGE_EXPLANATIONS;
  const key = path === "/" ? "dashboard" :
              path === "/products/new" ? "productEditorNew" :
              path.startsWith("/products/") ? "productEditorEdit" :
              path === "/products" ? "productsList" :
              path === "/categories" ? "categories" :
              path === "/orders" ? "orders" :
              path === "/shipping" ? "shipping" :
              path === "/pages/new" ? "pageEditorNew" :
              path.startsWith("/pages/") ? "pageEditorEdit" :
              path === "/pages" ? "pagesList" :
              path === "/blog/new" ? "blogEditorNew" :
              path.startsWith("/blog/") ? "blogEditorEdit" :
              path === "/blog" ? "blogList" :
              path === "/redirects" ? "redirects" :
              path === "/robots" ? "robots" :
              path === "/audit-logs" ? "auditLogs" :
              path === "/settings" ? "settings" : "default";

  return exps[key] || exps.default;
}

