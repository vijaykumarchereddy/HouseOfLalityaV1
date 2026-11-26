// Demo-mode catalogue (mirrors supabase/seed.sql). Used only when Supabase is not configured.
export const SEED = {
 "categories": [
  {
   "id": "abb60a2b-ab8f-5fd0-9fe3-b082b1a49726",
   "name": "Sarees",
   "slug": "sarees",
   "description": "Handwoven Banarasi Katan, Tissue Organza & Kanjeevaram drapes",
   "imageUrl": "/assets/img/cat_silk_sarees.webp",
   "isActive": true,
   "displayOrder": 1
  },
  {
   "id": "960283fb-547f-5b98-bfa1-89b108cce686",
   "name": "Kurtis",
   "slug": "kurtis",
   "description": "Lucknowi Chikankari, Chanderi & breathable everyday silhouettes",
   "imageUrl": "/assets/img/cat_designer_kurtis.webp",
   "isActive": true,
   "displayOrder": 2
  },
  {
   "id": "65c89639-2707-5cd0-a5a8-92d1d201c627",
   "name": "Dresses",
   "slug": "dresses",
   "description": "Pleated georgette midis, floral wraps & resort silhouettes",
   "imageUrl": "/assets/img/cat_floral_dresses.webp",
   "isActive": true,
   "displayOrder": 3
  },
  {
   "id": "c6010394-963a-5fa3-8bbd-b6e853a806af",
   "name": "Western Wear",
   "slug": "western-wear",
   "description": "Tailored linen suiting, structured blazers & co-ord ensembles",
   "imageUrl": "/assets/img/cat_western_wear.webp",
   "isActive": true,
   "displayOrder": 4
  },
  {
   "id": "88f54c6f-f43e-55c8-b09c-61cb17e809de",
   "name": "Tops",
   "slug": "tops",
   "description": "Silk satin cowl blouses, organza shirts & pearl-buttoned tops",
   "imageUrl": "/assets/img/cat_chic_tops.webp",
   "isActive": true,
   "displayOrder": 5
  },
  {
   "id": "0319f285-5928-5488-87f6-58308d3d24ba",
   "name": "Ethnic Wear",
   "slug": "ethnic-wear",
   "description": "Zardozi Anarkali sets, festive shararas & bridal trousseaus",
   "imageUrl": "/assets/img/cat_ethnic_lehenga.webp",
   "isActive": true,
   "displayOrder": 6
  },
  {
   "id": "1188131d-89ad-5045-a11d-2b72945cd715",
   "name": "Party Wear",
   "slug": "party-wear",
   "description": "Champagne sequin gowns, cocktail drapes & evening couture",
   "imageUrl": "/assets/img/cat_party_wear.webp",
   "isActive": true,
   "displayOrder": 7
  },
  {
   "id": "3ddfa32e-c193-516f-85eb-c6d94f444c6f",
   "name": "Night Wear",
   "slug": "night-wear",
   "description": "Mulberry silk-satin piped loungewear & kimono robes",
   "imageUrl": "/assets/img/cat_night_wear.webp",
   "isActive": true,
   "displayOrder": 8
  }
 ],
 "collections": [
  {
   "id": "2488a878-6cf9-5c63-98f8-26328ea50bc3",
   "name": "The Wedding Trousseau",
   "slug": "wedding-trousseau-2026",
   "tagline": "Heirloom drapes for the season of vows",
   "description": "Kanjeevaram, Banarasi and zardozi couture handpicked for mehendi mornings through reception nights.",
   "bannerUrl": "/assets/img/cat_ethnic_lehenga.webp",
   "isActive": true,
   "displayOrder": 1
  },
  {
   "id": "b627dec1-aa0b-567c-beaa-28ba97735cad",
   "name": "Blush Hour",
   "slug": "blush-hour",
   "tagline": "Our signature rose-gold evening edit",
   "description": "Sequins, satin and velvet in wine, blush and champagne — dressed for the golden hour and after.",
   "bannerUrl": "/assets/img/cat_party_wear.webp",
   "isActive": true,
   "displayOrder": 2
  },
  {
   "id": "a40bc22c-1f07-5d58-b5e6-f0baf1824f60",
   "name": "Soft Tailoring",
   "slug": "soft-tailoring",
   "tagline": "Workwear that whispers",
   "description": "Linen blazers, wide trousers and silk blouses in ivory and powder tones for the modern workday.",
   "bannerUrl": "/assets/img/cat_western_wear.webp",
   "isActive": true,
   "displayOrder": 3
  }
 ],
 "products": [
  {
   "id": "52a30070-2901-5a39-8e41-38eda6f24a4c",
   "sku": "HL-SAR-101",
   "name": "Gulabi Banarasi Katan Silk Saree",
   "slug": "gulabi-banarasi-katan-silk-saree",
   "categoryId": "abb60a2b-ab8f-5fd0-9fe3-b082b1a49726",
   "collectionId": "2488a878-6cf9-5c63-98f8-26328ea50bc3",
   "description": "Handwoven in Varanasi over 14 days, the Gulabi Katan Silk Saree drapes effortlessly with floral kadhua motifs and a luminous rose-gold pallu. Includes an unstitched matching silk blouse piece.",
   "fabricDetails": "100% Pure Katan Mulberry Silk with Antique Rose-Gold Zari",
   "careInstructions": "Dry clean recommended for silk & embroidered pieces; gentle cold wash for cotton-linen.",
   "images": [
    "/assets/img/cat_silk_sarees.webp",
    "/assets/img/craftsmanship_atelier.webp",
    "/assets/img/hero_lalitya_editorial.webp"
   ],
   "originalPrice": 12999,
   "discountPrice": 9499,
   "sizes": [
    "Free Size"
   ],
   "colours": [
    {
     "name": "Blush Rose",
     "hex": "#E8B4BC"
    },
    {
     "name": "Wine Berry",
     "hex": "#6B1E35"
    },
    {
     "name": "Champagne Gold",
     "hex": "#D4B483"
    }
   ],
   "occasions": [
    "Wedding",
    "Festive"
   ],
   "stockQuantity": 18,
   "isActive": true,
   "isFeatured": true,
   "isNewArrival": false,
   "isTrending": true,
   "isBestSeller": true,
   "rating": 4.6,
   "reviewCount": 15,
   "createdAt": "2026-11-13T10:22:49.410Z"
  },
  {
   "id": "917dfcb6-239c-5c31-a98f-1bc26e093197",
   "sku": "HL-SAR-102",
   "name": "Noorani Blush Organza Saree Gown",
   "slug": "noorani-blush-organza-saree-gown",
   "categoryId": "abb60a2b-ab8f-5fd0-9fe3-b082b1a49726",
   "collectionId": "2488a878-6cf9-5c63-98f8-26328ea50bc3",
   "description": "A dreamy pre-stitched silhouette blending heirloom embroidery with modern ease. Tailored for sunlit receptions and intimate sangeet soirées.",
   "fabricDetails": "Pure Silk Organza with Hand-Embroidered Zardosi Scallop Border",
   "careInstructions": "Dry clean recommended for silk & embroidered pieces; gentle cold wash for cotton-linen.",
   "images": [
    "/assets/img/hero_lalitya_editorial.webp",
    "/assets/img/cat_silk_sarees.webp",
    "/assets/img/craftsmanship_atelier.webp"
   ],
   "originalPrice": 14500,
   "discountPrice": 10999,
   "sizes": [
    "Free Size"
   ],
   "colours": [
    {
     "name": "Blush Rose",
     "hex": "#E8B4BC"
    },
    {
     "name": "Pearl White",
     "hex": "#FAF8F5"
    }
   ],
   "occasions": [
    "Wedding",
    "Festive"
   ],
   "stockQuantity": 14,
   "isActive": true,
   "isFeatured": true,
   "isNewArrival": true,
   "isTrending": true,
   "isBestSeller": false,
   "rating": 4.7,
   "reviewCount": 18,
   "createdAt": "2026-11-12T10:22:49.411Z"
  },
  {
   "id": "a12fa5fd-cad9-5c17-96a9-f4b7ab15ab12",
   "sku": "HL-SAR-103",
   "name": "Kesar Ivory Tissue Chanderi Saree",
   "slug": "kesar-ivory-tissue-chanderi-saree",
   "categoryId": "abb60a2b-ab8f-5fd0-9fe3-b082b1a49726",
   "collectionId": "2488a878-6cf9-5c63-98f8-26328ea50bc3",
   "description": "Luminous champagne sheen woven with delicate coin butis along the border. Ideal for daytime pujas and bridal gifting.",
   "fabricDetails": "Featherlight Chanderi Silk-Tissue Blend",
   "careInstructions": "Dry clean recommended for silk & embroidered pieces; gentle cold wash for cotton-linen.",
   "images": [
    "/assets/img/cat_silk_sarees.webp",
    "/assets/img/craftsmanship_atelier.webp"
   ],
   "originalPrice": 8999,
   "discountPrice": 6799,
   "sizes": [
    "Free Size"
   ],
   "colours": [
    {
     "name": "Ivory Cream",
     "hex": "#F6EFE8"
    },
    {
     "name": "Champagne Gold",
     "hex": "#D4B483"
    },
    {
     "name": "Dusty Mauve",
     "hex": "#B78490"
    }
   ],
   "occasions": [
    "Wedding",
    "Festive"
   ],
   "stockQuantity": 22,
   "isActive": true,
   "isFeatured": false,
   "isNewArrival": true,
   "isTrending": false,
   "isBestSeller": false,
   "rating": 4.8,
   "reviewCount": 21,
   "createdAt": "2026-11-11T10:22:49.411Z"
  },
  {
   "id": "6cc22a4f-c24c-50e4-8cd1-484a6d8e5d38",
   "sku": "HL-SAR-104",
   "name": "Maharani Wine Kanjeevaram Saree",
   "slug": "maharani-wine-kanjeevaram-saree",
   "categoryId": "abb60a2b-ab8f-5fd0-9fe3-b082b1a49726",
   "collectionId": "2488a878-6cf9-5c63-98f8-26328ea50bc3",
   "description": "Heirloom-grade Kanjeevaram silk crafted with rich korvai borders and classic zari checks.",
   "fabricDetails": "Heavyweight Pure Mulberry Kanjeevaram with Temple Border",
   "careInstructions": "Dry clean recommended for silk & embroidered pieces; gentle cold wash for cotton-linen.",
   "images": [
    "/assets/img/cat_silk_sarees.webp",
    "/assets/img/cat_ethnic_lehenga.webp",
    "/assets/img/craftsmanship_atelier.webp"
   ],
   "originalPrice": 18999,
   "discountPrice": 14999,
   "sizes": [
    "Free Size"
   ],
   "colours": [
    {
     "name": "Wine Berry",
     "hex": "#6B1E35"
    },
    {
     "name": "Champagne Gold",
     "hex": "#D4B483"
    }
   ],
   "occasions": [
    "Wedding",
    "Festive"
   ],
   "stockQuantity": 9,
   "isActive": true,
   "isFeatured": false,
   "isNewArrival": false,
   "isTrending": false,
   "isBestSeller": true,
   "rating": 4.9,
   "reviewCount": 24,
   "createdAt": "2026-11-10T10:22:49.411Z"
  },
  {
   "id": "df5dad10-e5be-59e5-bf70-cc5f322c5a61",
   "sku": "HL-KUR-105",
   "name": "Aafreen Lucknowi Chikankari Kurti Set",
   "slug": "aafreen-lucknowi-chikankari-kurti-set",
   "categoryId": "960283fb-547f-5b98-bfa1-89b108cce686",
   "collectionId": null,
   "description": "Authentic Lucknowi shadow-work chikankari in soft blush and ivory threadwork, paired with scalloped-hem palazzos for effortless daytime grace.",
   "fabricDetails": "Hand-Embroidered Modal Mulmul with Wide-Leg Palazzo",
   "careInstructions": "Dry clean recommended for silk & embroidered pieces; gentle cold wash for cotton-linen.",
   "images": [
    "/assets/img/cat_designer_kurtis.webp",
    "/assets/img/craftsmanship_atelier.webp"
   ],
   "originalPrice": 4999,
   "discountPrice": 3699,
   "sizes": [
    "XS",
    "S",
    "M",
    "L",
    "XL",
    "XXL"
   ],
   "colours": [
    {
     "name": "Ivory Cream",
     "hex": "#F6EFE8"
    },
    {
     "name": "Blush Rose",
     "hex": "#E8B4BC"
    },
    {
     "name": "Sage Mist",
     "hex": "#A9B7AA"
    }
   ],
   "occasions": [
    "Everyday",
    "Office",
    "Festive"
   ],
   "stockQuantity": 34,
   "isActive": true,
   "isFeatured": true,
   "isNewArrival": false,
   "isTrending": true,
   "isBestSeller": true,
   "rating": 4.5,
   "reviewCount": 27,
   "createdAt": "2026-11-09T10:22:49.411Z"
  },
  {
   "id": "2cbc729f-653d-5bb6-8e92-31e6cf964e7b",
   "sku": "HL-KUR-106",
   "name": "Suhani Rose Chanderi Straight Kurti",
   "slug": "suhani-rose-chanderi-straight-kurti",
   "categoryId": "960283fb-547f-5b98-bfa1-89b108cce686",
   "collectionId": null,
   "description": "Refined straight-cut silhouette finished with freshwater pearl buttons and gota-patti sleeve cuffs.",
   "fabricDetails": "Lined Chanderi Silk-Cotton with Pearl Placket",
   "careInstructions": "Dry clean recommended for silk & embroidered pieces; gentle cold wash for cotton-linen.",
   "images": [
    "/assets/img/cat_designer_kurtis.webp",
    "/assets/img/craftsmanship_atelier.webp"
   ],
   "originalPrice": 3499,
   "discountPrice": 2599,
   "sizes": [
    "XS",
    "S",
    "M",
    "L",
    "XL"
   ],
   "colours": [
    {
     "name": "Blush Rose",
     "hex": "#E8B4BC"
    },
    {
     "name": "Dusty Mauve",
     "hex": "#B78490"
    }
   ],
   "occasions": [
    "Everyday",
    "Office",
    "Festive"
   ],
   "stockQuantity": 28,
   "isActive": true,
   "isFeatured": false,
   "isNewArrival": true,
   "isTrending": false,
   "isBestSeller": false,
   "rating": 4.6,
   "reviewCount": 30,
   "createdAt": "2026-11-08T10:22:49.411Z"
  },
  {
   "id": "81f2f112-cdf8-513e-8ec8-31f5cc96a09d",
   "sku": "HL-KUR-107",
   "name": "Tarana Ivory Cotton A-Line Kurti",
   "slug": "tarana-ivory-cotton-a-line-kurti",
   "categoryId": "960283fb-547f-5b98-bfa1-89b108cce686",
   "collectionId": null,
   "description": "Crisp, airy everyday kurti designed for workdays and warm afternoons, accented with tonal French knots.",
   "fabricDetails": "Breathable 60s Cambric Cotton with Pintuck Yoke",
   "careInstructions": "Dry clean recommended for silk & embroidered pieces; gentle cold wash for cotton-linen.",
   "images": [
    "/assets/img/cat_designer_kurtis.webp",
    "/assets/img/cat_floral_dresses.webp"
   ],
   "originalPrice": 2499,
   "discountPrice": 1799,
   "sizes": [
    "S",
    "M",
    "L",
    "XL",
    "XXL"
   ],
   "colours": [
    {
     "name": "Pearl White",
     "hex": "#FAF8F5"
    },
    {
     "name": "Blush Rose",
     "hex": "#E8B4BC"
    },
    {
     "name": "Midnight Charcoal",
     "hex": "#2A2528"
    }
   ],
   "occasions": [
    "Everyday",
    "Office",
    "Festive"
   ],
   "stockQuantity": 42,
   "isActive": true,
   "isFeatured": false,
   "isNewArrival": false,
   "isTrending": false,
   "isBestSeller": true,
   "rating": 4.7,
   "reviewCount": 33,
   "createdAt": "2026-11-07T10:22:49.411Z"
  },
  {
   "id": "0b5ea2f2-90e2-5701-8e59-4ffb9208d4f0",
   "sku": "HL-KUR-108",
   "name": "Meher Angrakha Mulmul Kurti",
   "slug": "meher-angrakha-mulmul-kurti",
   "categoryId": "960283fb-547f-5b98-bfa1-89b108cce686",
   "collectionId": null,
   "description": "Flattering wrap-tie angrakha silhouette adorned with delicate mirror accents and flared sleeves.",
   "fabricDetails": "100% Organic Cotton Mulmul with Handcrafted Tassels",
   "careInstructions": "Dry clean recommended for silk & embroidered pieces; gentle cold wash for cotton-linen.",
   "images": [
    "/assets/img/cat_designer_kurtis.webp",
    "/assets/img/cat_ethnic_lehenga.webp"
   ],
   "originalPrice": 3899,
   "discountPrice": 2899,
   "sizes": [
    "XS",
    "S",
    "M",
    "L",
    "XL"
   ],
   "colours": [
    {
     "name": "Dusty Mauve",
     "hex": "#B78490"
    },
    {
     "name": "Ivory Cream",
     "hex": "#F6EFE8"
    }
   ],
   "occasions": [
    "Everyday",
    "Office",
    "Festive"
   ],
   "stockQuantity": 19,
   "isActive": true,
   "isFeatured": false,
   "isNewArrival": false,
   "isTrending": true,
   "isBestSeller": false,
   "rating": 4.8,
   "reviewCount": 36,
   "createdAt": "2026-11-06T10:22:49.411Z"
  },
  {
   "id": "4c8f3516-b448-56f8-8761-d12e93dfa6f5",
   "sku": "HL-DRE-109",
   "name": "Camellia Pleated Georgette Midi Dress",
   "slug": "camellia-pleated-georgette-midi-dress",
   "categoryId": "65c89639-2707-5cd0-a5a8-92d1d201c627",
   "collectionId": null,
   "description": "Graceful wrap-front bodice with softly gathered blouson sleeves and a fluid accordion-pleated skirt that moves like poetry.",
   "fabricDetails": "Sunburst-Pleated Viscose Georgette with Satin Lining",
   "careInstructions": "Dry clean recommended for silk & embroidered pieces; gentle cold wash for cotton-linen.",
   "images": [
    "/assets/img/cat_floral_dresses.webp",
    "/assets/img/craftsmanship_atelier.webp"
   ],
   "originalPrice": 5499,
   "discountPrice": 3999,
   "sizes": [
    "XS",
    "S",
    "M",
    "L",
    "XL"
   ],
   "colours": [
    {
     "name": "Blush Rose",
     "hex": "#E8B4BC"
    },
    {
     "name": "Ivory Cream",
     "hex": "#F6EFE8"
    },
    {
     "name": "Sage Mist",
     "hex": "#A9B7AA"
    }
   ],
   "occasions": [
    "Brunch",
    "Vacation",
    "Evening"
   ],
   "stockQuantity": 30,
   "isActive": true,
   "isFeatured": true,
   "isNewArrival": true,
   "isTrending": false,
   "isBestSeller": true,
   "rating": 4.9,
   "reviewCount": 39,
   "createdAt": "2026-11-05T10:22:49.411Z"
  },
  {
   "id": "a5f20518-4ac2-58d4-bf7b-3e129eadd2e0",
   "sku": "HL-DRE-110",
   "name": "Amara Floral Chiffon Wrap Dress",
   "slug": "amara-floral-chiffon-wrap-dress",
   "categoryId": "65c89639-2707-5cd0-a5a8-92d1d201c627",
   "collectionId": null,
   "description": "Romantic flutter sleeves and a tailored waist tie create an effortlessly feminine day-to-dinner silhouette.",
   "fabricDetails": "Sheer Silk-Blend Chiffon with Self-Tie Waist",
   "careInstructions": "Dry clean recommended for silk & embroidered pieces; gentle cold wash for cotton-linen.",
   "images": [
    "/assets/img/cat_floral_dresses.webp",
    "/assets/img/cat_chic_tops.webp"
   ],
   "originalPrice": 4799,
   "discountPrice": 3499,
   "sizes": [
    "XS",
    "S",
    "M",
    "L",
    "XL"
   ],
   "colours": [
    {
     "name": "Blush Rose",
     "hex": "#E8B4BC"
    },
    {
     "name": "Dusty Mauve",
     "hex": "#B78490"
    }
   ],
   "occasions": [
    "Brunch",
    "Vacation",
    "Evening"
   ],
   "stockQuantity": 25,
   "isActive": true,
   "isFeatured": false,
   "isNewArrival": false,
   "isTrending": true,
   "isBestSeller": false,
   "rating": 4.5,
   "reviewCount": 42,
   "createdAt": "2026-11-04T10:22:49.411Z"
  },
  {
   "id": "bde92f6e-7d1b-59a8-91a6-213ec6867205",
   "sku": "HL-DRE-111",
   "name": "Serena Ivory Linen Tiered Sundress",
   "slug": "serena-ivory-linen-tiered-sundress",
   "categoryId": "65c89639-2707-5cd0-a5a8-92d1d201c627",
   "collectionId": null,
   "description": "Structured sweetheart neckline paired with breathable tiered volume for summer brunches and getaways.",
   "fabricDetails": "European Flax Linen with Cotton Voile Lining",
   "careInstructions": "Dry clean recommended for silk & embroidered pieces; gentle cold wash for cotton-linen.",
   "images": [
    "/assets/img/cat_floral_dresses.webp",
    "/assets/img/cat_western_wear.webp"
   ],
   "originalPrice": 4299,
   "discountPrice": 3199,
   "sizes": [
    "XS",
    "S",
    "M",
    "L",
    "XL",
    "XXL"
   ],
   "colours": [
    {
     "name": "Ivory Cream",
     "hex": "#F6EFE8"
    },
    {
     "name": "Pearl White",
     "hex": "#FAF8F5"
    }
   ],
   "occasions": [
    "Brunch",
    "Vacation",
    "Evening"
   ],
   "stockQuantity": 27,
   "isActive": true,
   "isFeatured": false,
   "isNewArrival": true,
   "isTrending": false,
   "isBestSeller": false,
   "rating": 4.6,
   "reviewCount": 45,
   "createdAt": "2026-11-03T10:22:49.411Z"
  },
  {
   "id": "68d33a1d-ccd2-5739-9f74-04e4578999ec",
   "sku": "HL-DRE-112",
   "name": "Valerie Wine Satin Slip Dress",
   "slug": "valerie-wine-satin-slip-dress",
   "categoryId": "65c89639-2707-5cd0-a5a8-92d1d201c627",
   "collectionId": null,
   "description": "Fluid bias-cut silhouette that skims gracefully with adjustable spaghetti straps and cowl back detail.",
   "fabricDetails": "Bias-Cut Heavyweight Crepe Satin",
   "careInstructions": "Dry clean recommended for silk & embroidered pieces; gentle cold wash for cotton-linen.",
   "images": [
    "/assets/img/cat_party_wear.webp",
    "/assets/img/cat_floral_dresses.webp"
   ],
   "originalPrice": 5999,
   "discountPrice": 4499,
   "sizes": [
    "XS",
    "S",
    "M",
    "L"
   ],
   "colours": [
    {
     "name": "Wine Berry",
     "hex": "#6B1E35"
    },
    {
     "name": "Midnight Charcoal",
     "hex": "#2A2528"
    },
    {
     "name": "Champagne Gold",
     "hex": "#D4B483"
    }
   ],
   "occasions": [
    "Brunch",
    "Vacation",
    "Evening"
   ],
   "stockQuantity": 16,
   "isActive": true,
   "isFeatured": false,
   "isNewArrival": false,
   "isTrending": true,
   "isBestSeller": false,
   "rating": 4.7,
   "reviewCount": 48,
   "createdAt": "2026-11-02T10:22:49.411Z"
  },
  {
   "id": "e6417041-430b-54b0-be75-72fe585d09d3",
   "sku": "HL-WES-113",
   "name": "Atelier Cream Linen Blazer Co-ord",
   "slug": "atelier-cream-linen-blazer-co-ord",
   "categoryId": "c6010394-963a-5fa3-8bbd-b6e853a806af",
   "collectionId": "a40bc22c-1f07-5d58-b5e6-f0baf1824f60",
   "description": "Double-breasted tailored blazer paired with crisp high-waisted wide-leg trousers. Sharp architectural tailoring softened in warm cream.",
   "fabricDetails": "Pure Belgian Linen with Horn Buttons & Cupro Lining",
   "careInstructions": "Dry clean recommended for silk & embroidered pieces; gentle cold wash for cotton-linen.",
   "images": [
    "/assets/img/cat_western_wear.webp",
    "/assets/img/cat_chic_tops.webp"
   ],
   "originalPrice": 7999,
   "discountPrice": 5999,
   "sizes": [
    "XS",
    "S",
    "M",
    "L",
    "XL"
   ],
   "colours": [
    {
     "name": "Ivory Cream",
     "hex": "#F6EFE8"
    },
    {
     "name": "Midnight Charcoal",
     "hex": "#2A2528"
    },
    {
     "name": "Blush Rose",
     "hex": "#E8B4BC"
    }
   ],
   "occasions": [
    "Office",
    "Brunch"
   ],
   "stockQuantity": 20,
   "isActive": true,
   "isFeatured": true,
   "isNewArrival": false,
   "isTrending": true,
   "isBestSeller": true,
   "rating": 4.8,
   "reviewCount": 51,
   "createdAt": "2026-11-01T10:22:49.411Z"
  },
  {
   "id": "e362652b-34af-5e80-bbef-c6a44c4239e0",
   "sku": "HL-WES-114",
   "name": "Celeste Blush Tailored Wide Trousers",
   "slug": "celeste-blush-tailored-wide-trousers",
   "categoryId": "c6010394-963a-5fa3-8bbd-b6e853a806af",
   "collectionId": "a40bc22c-1f07-5d58-b5e6-f0baf1824f60",
   "description": "High-rise pleated front trousers with concealed side pockets and an elongating wide-leg drape.",
   "fabricDetails": "Crease-Resistant Tencel Twill Blend",
   "careInstructions": "Dry clean recommended for silk & embroidered pieces; gentle cold wash for cotton-linen.",
   "images": [
    "/assets/img/cat_western_wear.webp",
    "/assets/img/cat_chic_tops.webp"
   ],
   "originalPrice": 3299,
   "discountPrice": 2499,
   "sizes": [
    "XS",
    "S",
    "M",
    "L",
    "XL",
    "XXL"
   ],
   "colours": [
    {
     "name": "Blush Rose",
     "hex": "#E8B4BC"
    },
    {
     "name": "Ivory Cream",
     "hex": "#F6EFE8"
    },
    {
     "name": "Midnight Charcoal",
     "hex": "#2A2528"
    }
   ],
   "occasions": [
    "Office",
    "Brunch"
   ],
   "stockQuantity": 38,
   "isActive": true,
   "isFeatured": false,
   "isNewArrival": false,
   "isTrending": false,
   "isBestSeller": true,
   "rating": 4.9,
   "reviewCount": 54,
   "createdAt": "2026-10-31T10:22:49.411Z"
  },
  {
   "id": "fc43e21b-d22b-5748-9874-602d69d43065",
   "sku": "HL-WES-115",
   "name": "Milan Rose Belted Trench Coat",
   "slug": "milan-rose-belted-trench-coat",
   "categoryId": "c6010394-963a-5fa3-8bbd-b6e853a806af",
   "collectionId": "a40bc22c-1f07-5d58-b5e6-f0baf1824f60",
   "description": "Timeless tailored trench featuring storm flaps, tortoise buckle cuffs, and a structured waist belt.",
   "fabricDetails": "Water-Repellent Cotton Gabardine",
   "careInstructions": "Dry clean recommended for silk & embroidered pieces; gentle cold wash for cotton-linen.",
   "images": [
    "/assets/img/cat_western_wear.webp",
    "/assets/img/cat_floral_dresses.webp"
   ],
   "originalPrice": 8499,
   "discountPrice": 6499,
   "sizes": [
    "S",
    "M",
    "L",
    "XL"
   ],
   "colours": [
    {
     "name": "Dusty Mauve",
     "hex": "#B78490"
    },
    {
     "name": "Ivory Cream",
     "hex": "#F6EFE8"
    }
   ],
   "occasions": [
    "Office",
    "Brunch"
   ],
   "stockQuantity": 12,
   "isActive": true,
   "isFeatured": false,
   "isNewArrival": true,
   "isTrending": false,
   "isBestSeller": false,
   "rating": 4.5,
   "reviewCount": 57,
   "createdAt": "2026-10-30T10:22:49.411Z"
  },
  {
   "id": "7557a73f-9d96-51ff-81b8-2f6953840fb0",
   "sku": "HL-WES-116",
   "name": "Sienna Charcoal Pencil Midi Skirt",
   "slug": "sienna-charcoal-pencil-midi-skirt",
   "categoryId": "c6010394-963a-5fa3-8bbd-b6e853a806af",
   "collectionId": "a40bc22c-1f07-5d58-b5e6-f0baf1824f60",
   "description": "Sculpted high-waist midi skirt with clean back vent for boardroom-to-evening versatility.",
   "fabricDetails": "Stretch Ponte Roma Knit",
   "careInstructions": "Dry clean recommended for silk & embroidered pieces; gentle cold wash for cotton-linen.",
   "images": [
    "/assets/img/cat_western_wear.webp",
    "/assets/img/cat_chic_tops.webp"
   ],
   "originalPrice": 2999,
   "discountPrice": 2199,
   "sizes": [
    "XS",
    "S",
    "M",
    "L",
    "XL"
   ],
   "colours": [
    {
     "name": "Midnight Charcoal",
     "hex": "#2A2528"
    },
    {
     "name": "Wine Berry",
     "hex": "#6B1E35"
    }
   ],
   "occasions": [
    "Office",
    "Brunch"
   ],
   "stockQuantity": 26,
   "isActive": true,
   "isFeatured": false,
   "isNewArrival": false,
   "isTrending": false,
   "isBestSeller": false,
   "rating": 4.6,
   "reviewCount": 60,
   "createdAt": "2026-10-29T10:22:49.411Z"
  },
  {
   "id": "392296a3-8636-58c0-9e9d-436b58f63570",
   "sku": "HL-TOP-117",
   "name": "Champagne Rose Satin Cowl Blouse",
   "slug": "champagne-rose-satin-cowl-blouse",
   "categoryId": "88f54c6f-f43e-55c8-b09c-61cb17e809de",
   "collectionId": "a40bc22c-1f07-5d58-b5e6-f0baf1824f60",
   "description": "Effortlessly draped cowl neckline in liquid champagne rose satin, styled seamlessly with tailored trousers or sarees.",
   "fabricDetails": "Lustrous Silk-Blend Hammered Satin",
   "careInstructions": "Dry clean recommended for silk & embroidered pieces; gentle cold wash for cotton-linen.",
   "images": [
    "/assets/img/cat_chic_tops.webp",
    "/assets/img/cat_western_wear.webp"
   ],
   "originalPrice": 2899,
   "discountPrice": 2099,
   "sizes": [
    "XS",
    "S",
    "M",
    "L",
    "XL",
    "XXL"
   ],
   "colours": [
    {
     "name": "Champagne Gold",
     "hex": "#D4B483"
    },
    {
     "name": "Blush Rose",
     "hex": "#E8B4BC"
    },
    {
     "name": "Ivory Cream",
     "hex": "#F6EFE8"
    }
   ],
   "occasions": [
    "Office",
    "Brunch",
    "Evening"
   ],
   "stockQuantity": 36,
   "isActive": true,
   "isFeatured": true,
   "isNewArrival": true,
   "isTrending": false,
   "isBestSeller": true,
   "rating": 4.7,
   "reviewCount": 63,
   "createdAt": "2026-10-28T10:22:49.411Z"
  },
  {
   "id": "065bc43b-af86-5abb-aead-c577e663e1b5",
   "sku": "HL-TOP-118",
   "name": "Pearl Organza Puff-Sleeve Blouse",
   "slug": "pearl-organza-puff-sleeve-blouse",
   "categoryId": "88f54c6f-f43e-55c8-b09c-61cb17e809de",
   "collectionId": "a40bc22c-1f07-5d58-b5e6-f0baf1824f60",
   "description": "Delicate sheer organza sleeves framed by hand-sewn pearl buttons along the front placket.",
   "fabricDetails": "Sheer Silk Organza with Camisole Slip",
   "careInstructions": "Dry clean recommended for silk & embroidered pieces; gentle cold wash for cotton-linen.",
   "images": [
    "/assets/img/cat_chic_tops.webp",
    "/assets/img/cat_floral_dresses.webp"
   ],
   "originalPrice": 2699,
   "discountPrice": 1949,
   "sizes": [
    "XS",
    "S",
    "M",
    "L",
    "XL"
   ],
   "colours": [
    {
     "name": "Pearl White",
     "hex": "#FAF8F5"
    },
    {
     "name": "Blush Rose",
     "hex": "#E8B4BC"
    }
   ],
   "occasions": [
    "Office",
    "Brunch",
    "Evening"
   ],
   "stockQuantity": 29,
   "isActive": true,
   "isFeatured": false,
   "isNewArrival": false,
   "isTrending": true,
   "isBestSeller": false,
   "rating": 4.8,
   "reviewCount": 66,
   "createdAt": "2026-10-27T10:22:49.411Z"
  },
  {
   "id": "51476529-a72d-5a59-a733-e3c3816cb28a",
   "sku": "HL-TOP-119",
   "name": "Iris Ruffled Georgette Work Shirt",
   "slug": "iris-ruffled-georgette-work-shirt",
   "categoryId": "88f54c6f-f43e-55c8-b09c-61cb17e809de",
   "collectionId": null,
   "description": "Romantic micro-ruffle collar with concealed button closure for polished everyday styling.",
   "fabricDetails": "Soft Matte Georgette",
   "careInstructions": "Dry clean recommended for silk & embroidered pieces; gentle cold wash for cotton-linen.",
   "images": [
    "/assets/img/cat_chic_tops.webp",
    "/assets/img/cat_western_wear.webp"
   ],
   "originalPrice": 2499,
   "discountPrice": 1799,
   "sizes": [
    "XS",
    "S",
    "M",
    "L",
    "XL"
   ],
   "colours": [
    {
     "name": "Blush Rose",
     "hex": "#E8B4BC"
    },
    {
     "name": "Sage Mist",
     "hex": "#A9B7AA"
    },
    {
     "name": "Midnight Charcoal",
     "hex": "#2A2528"
    }
   ],
   "occasions": [
    "Office",
    "Brunch",
    "Evening"
   ],
   "stockQuantity": 31,
   "isActive": true,
   "isFeatured": false,
   "isNewArrival": false,
   "isTrending": false,
   "isBestSeller": false,
   "rating": 4.9,
   "reviewCount": 69,
   "createdAt": "2026-10-26T10:22:49.411Z"
  },
  {
   "id": "8a0e85c5-59ee-541f-b48d-78aa5096272e",
   "sku": "HL-TOP-120",
   "name": "Naina Wine Velvet Corset Top",
   "slug": "naina-wine-velvet-corset-top",
   "categoryId": "88f54c6f-f43e-55c8-b09c-61cb17e809de",
   "collectionId": null,
   "description": "Structured sweetheart bodice crafted for evening layering with high-waist skirts or denim.",
   "fabricDetails": "Silk-Blend Micro Velvet with Boning",
   "careInstructions": "Dry clean recommended for silk & embroidered pieces; gentle cold wash for cotton-linen.",
   "images": [
    "/assets/img/cat_party_wear.webp",
    "/assets/img/cat_chic_tops.webp"
   ],
   "originalPrice": 3599,
   "discountPrice": 2699,
   "sizes": [
    "XS",
    "S",
    "M",
    "L"
   ],
   "colours": [
    {
     "name": "Wine Berry",
     "hex": "#6B1E35"
    },
    {
     "name": "Midnight Charcoal",
     "hex": "#2A2528"
    }
   ],
   "occasions": [
    "Office",
    "Brunch",
    "Evening"
   ],
   "stockQuantity": 17,
   "isActive": true,
   "isFeatured": false,
   "isNewArrival": true,
   "isTrending": false,
   "isBestSeller": false,
   "rating": 4.5,
   "reviewCount": 72,
   "createdAt": "2026-10-25T10:22:49.411Z"
  },
  {
   "id": "bbbf310c-d052-5983-b673-a73683185699",
   "sku": "HL-ETH-121",
   "name": "Rajkumari Zardozi Anarkali Ensemble",
   "slug": "rajkumari-zardozi-anarkali-ensemble",
   "categoryId": "0319f285-5928-5488-87f6-58308d3d24ba",
   "collectionId": "2488a878-6cf9-5c63-98f8-26328ea50bc3",
   "description": "Floor-sweeping kali-cut Anarkali encrusted with antique gold dabka, resham, and pearl embroidery along the bodice and hem.",
   "fabricDetails": "Pure Chanderi Silk Anarkali with Hand Zardozi & Organza Dupatta",
   "careInstructions": "Dry clean recommended for silk & embroidered pieces; gentle cold wash for cotton-linen.",
   "images": [
    "/assets/img/cat_ethnic_lehenga.webp",
    "/assets/img/craftsmanship_atelier.webp",
    "/assets/img/hero_lalitya_editorial.webp"
   ],
   "originalPrice": 15999,
   "discountPrice": 11999,
   "sizes": [
    "XS",
    "S",
    "M",
    "L",
    "XL",
    "XXL"
   ],
   "colours": [
    {
     "name": "Dusty Mauve",
     "hex": "#B78490"
    },
    {
     "name": "Blush Rose",
     "hex": "#E8B4BC"
    },
    {
     "name": "Wine Berry",
     "hex": "#6B1E35"
    }
   ],
   "occasions": [
    "Wedding",
    "Festive"
   ],
   "stockQuantity": 15,
   "isActive": true,
   "isFeatured": true,
   "isNewArrival": false,
   "isTrending": true,
   "isBestSeller": true,
   "rating": 4.6,
   "reviewCount": 75,
   "createdAt": "2026-10-24T10:22:49.411Z"
  },
  {
   "id": "782341bf-dd92-5800-93bc-e1a47fdb4bc3",
   "sku": "HL-ETH-122",
   "name": "Tara Blush Mirrorwork Sharara Set",
   "slug": "tara-blush-mirrorwork-sharara-set",
   "categoryId": "0319f285-5928-5488-87f6-58308d3d24ba",
   "collectionId": "2488a878-6cf9-5c63-98f8-26328ea50bc3",
   "description": "Festive three-piece sharara set shimmering with delicate real-mirror embroidery and scalloped gota borders.",
   "fabricDetails": "Georgette Peplum Kurti with Flared Sharara & Dupatta",
   "careInstructions": "Dry clean recommended for silk & embroidered pieces; gentle cold wash for cotton-linen.",
   "images": [
    "/assets/img/cat_ethnic_lehenga.webp",
    "/assets/img/cat_designer_kurtis.webp"
   ],
   "originalPrice": 9999,
   "discountPrice": 7499,
   "sizes": [
    "XS",
    "S",
    "M",
    "L",
    "XL"
   ],
   "colours": [
    {
     "name": "Blush Rose",
     "hex": "#E8B4BC"
    },
    {
     "name": "Champagne Gold",
     "hex": "#D4B483"
    }
   ],
   "occasions": [
    "Wedding",
    "Festive"
   ],
   "stockQuantity": 19,
   "isActive": true,
   "isFeatured": false,
   "isNewArrival": true,
   "isTrending": true,
   "isBestSeller": false,
   "rating": 4.7,
   "reviewCount": 78,
   "createdAt": "2026-10-23T10:22:49.411Z"
  },
  {
   "id": "dae63632-e5a0-5ca8-ba07-d6ee606eeb2b",
   "sku": "HL-ETH-123",
   "name": "Devika Ivory Silk Lehenga Choli",
   "slug": "devika-ivory-silk-lehenga-choli",
   "categoryId": "0319f285-5928-5488-87f6-58308d3d24ba",
   "collectionId": "2488a878-6cf9-5c63-98f8-26328ea50bc3",
   "description": "Voluminous 16-panel lehenga crafted in warm ivory raw silk paired with a delicately hand-beaded blouse and sheer dupatta.",
   "fabricDetails": "Raw Silk Bridal & Bridesmaid Lehenga with Zari Borders",
   "careInstructions": "Dry clean recommended for silk & embroidered pieces; gentle cold wash for cotton-linen.",
   "images": [
    "/assets/img/cat_ethnic_lehenga.webp",
    "/assets/img/craftsmanship_atelier.webp"
   ],
   "originalPrice": 19999,
   "discountPrice": 15499,
   "sizes": [
    "XS",
    "S",
    "M",
    "L",
    "XL"
   ],
   "colours": [
    {
     "name": "Ivory Cream",
     "hex": "#F6EFE8"
    },
    {
     "name": "Blush Rose",
     "hex": "#E8B4BC"
    }
   ],
   "occasions": [
    "Wedding",
    "Festive"
   ],
   "stockQuantity": 8,
   "isActive": true,
   "isFeatured": true,
   "isNewArrival": false,
   "isTrending": false,
   "isBestSeller": false,
   "rating": 4.8,
   "reviewCount": 81,
   "createdAt": "2026-10-22T10:22:49.411Z"
  },
  {
   "id": "91697c43-caeb-5c36-bf0c-2842fc7f5d78",
   "sku": "HL-ETH-124",
   "name": "Zoya Sage Pastel Festive Suit",
   "slug": "zoya-sage-pastel-festive-suit",
   "categoryId": "0319f285-5928-5488-87f6-58308d3d24ba",
   "collectionId": "2488a878-6cf9-5c63-98f8-26328ea50bc3",
   "description": "Understated sage elegance accented with antique rose-gold zari embroidery along the neckline.",
   "fabricDetails": "Tissue Silk Kurta, Trousers & Embroidered Dupatta",
   "careInstructions": "Dry clean recommended for silk & embroidered pieces; gentle cold wash for cotton-linen.",
   "images": [
    "/assets/img/cat_designer_kurtis.webp",
    "/assets/img/cat_ethnic_lehenga.webp"
   ],
   "originalPrice": 6499,
   "discountPrice": 4899,
   "sizes": [
    "S",
    "M",
    "L",
    "XL",
    "XXL"
   ],
   "colours": [
    {
     "name": "Sage Mist",
     "hex": "#A9B7AA"
    },
    {
     "name": "Ivory Cream",
     "hex": "#F6EFE8"
    }
   ],
   "occasions": [
    "Wedding",
    "Festive"
   ],
   "stockQuantity": 21,
   "isActive": true,
   "isFeatured": false,
   "isNewArrival": false,
   "isTrending": false,
   "isBestSeller": false,
   "rating": 4.9,
   "reviewCount": 84,
   "createdAt": "2026-10-21T10:22:49.411Z"
  },
  {
   "id": "7b82c704-120b-5487-9c77-4a55283ac12f",
   "sku": "HL-PAR-125",
   "name": "Aurelia Rose-Gold Sequin Cocktail Gown",
   "slug": "aurelia-rose-gold-sequin-cocktail-gown",
   "categoryId": "1188131d-89ad-5045-a11d-2b72945cd715",
   "collectionId": "b627dec1-aa0b-567c-beaa-28ba97735cad",
   "description": "Off-shoulder draped neckline and sculpted mermaid silhouette with a tasteful side slit, made to catch warm candlelight.",
   "fabricDetails": "Hand-Stitched Micro Sequins on Stretch Mesh with Satin Lining",
   "careInstructions": "Dry clean recommended for silk & embroidered pieces; gentle cold wash for cotton-linen.",
   "images": [
    "/assets/img/cat_party_wear.webp",
    "/assets/img/craftsmanship_atelier.webp"
   ],
   "originalPrice": 11999,
   "discountPrice": 8999,
   "sizes": [
    "XS",
    "S",
    "M",
    "L",
    "XL"
   ],
   "colours": [
    {
     "name": "Champagne Gold",
     "hex": "#D4B483"
    },
    {
     "name": "Wine Berry",
     "hex": "#6B1E35"
    },
    {
     "name": "Midnight Charcoal",
     "hex": "#2A2528"
    }
   ],
   "occasions": [
    "Evening",
    "Wedding"
   ],
   "stockQuantity": 16,
   "isActive": true,
   "isFeatured": true,
   "isNewArrival": false,
   "isTrending": true,
   "isBestSeller": true,
   "rating": 4.5,
   "reviewCount": 87,
   "createdAt": "2026-10-20T10:22:49.411Z"
  },
  {
   "id": "0f5b382f-116f-59ce-a72b-5af6b59024ab",
   "sku": "HL-PAR-126",
   "name": "Celestia Blush Feather-Trim Mini Dress",
   "slug": "celestia-blush-feather-trim-mini-dress",
   "categoryId": "1188131d-89ad-5045-a11d-2b72945cd715",
   "collectionId": "b627dec1-aa0b-567c-beaa-28ba97735cad",
   "description": "Tailored cocktail mini silhouette accented with delicate shimmer piping and concealed back zip.",
   "fabricDetails": "Heavyweight Crepe with Detachable Ostrich-Style Trim",
   "careInstructions": "Dry clean recommended for silk & embroidered pieces; gentle cold wash for cotton-linen.",
   "images": [
    "/assets/img/cat_party_wear.webp",
    "/assets/img/cat_floral_dresses.webp"
   ],
   "originalPrice": 6999,
   "discountPrice": 5299,
   "sizes": [
    "XS",
    "S",
    "M",
    "L"
   ],
   "colours": [
    {
     "name": "Blush Rose",
     "hex": "#E8B4BC"
    },
    {
     "name": "Pearl White",
     "hex": "#FAF8F5"
    }
   ],
   "occasions": [
    "Evening",
    "Wedding"
   ],
   "stockQuantity": 14,
   "isActive": true,
   "isFeatured": false,
   "isNewArrival": true,
   "isTrending": false,
   "isBestSeller": false,
   "rating": 4.6,
   "reviewCount": 90,
   "createdAt": "2026-10-19T10:22:49.411Z"
  },
  {
   "id": "809807e6-4be1-546e-ba86-afdf34d904bb",
   "sku": "HL-PAR-127",
   "name": "Vesper Wine Draped Velvet Gown",
   "slug": "vesper-wine-draped-velvet-gown",
   "categoryId": "1188131d-89ad-5045-a11d-2b72945cd715",
   "collectionId": "b627dec1-aa0b-567c-beaa-28ba97735cad",
   "description": "Rich jewel-toned evening gown with a dramatic asymmetrical shoulder drape.",
   "fabricDetails": "Plush Silk-Blend Velvet with Ruched Waist",
   "careInstructions": "Dry clean recommended for silk & embroidered pieces; gentle cold wash for cotton-linen.",
   "images": [
    "/assets/img/cat_party_wear.webp",
    "/assets/img/cat_ethnic_lehenga.webp"
   ],
   "originalPrice": 9499,
   "discountPrice": 6999,
   "sizes": [
    "S",
    "M",
    "L",
    "XL"
   ],
   "colours": [
    {
     "name": "Wine Berry",
     "hex": "#6B1E35"
    },
    {
     "name": "Midnight Charcoal",
     "hex": "#2A2528"
    }
   ],
   "occasions": [
    "Evening",
    "Wedding"
   ],
   "stockQuantity": 11,
   "isActive": true,
   "isFeatured": false,
   "isNewArrival": false,
   "isTrending": false,
   "isBestSeller": false,
   "rating": 4.7,
   "reviewCount": 93,
   "createdAt": "2026-10-18T10:22:49.411Z"
  },
  {
   "id": "319aba4c-4d14-5df0-bf81-c2805c5855c5",
   "sku": "HL-PAR-128",
   "name": "Lyra Champagne Cape Jumpsuit",
   "slug": "lyra-champagne-cape-jumpsuit",
   "categoryId": "1188131d-89ad-5045-a11d-2b72945cd715",
   "collectionId": "b627dec1-aa0b-567c-beaa-28ba97735cad",
   "description": "Modern cocktail alternative featuring wide-leg tailoring and a flowing crystal-edged cape.",
   "fabricDetails": "Crepe Tailored Jumpsuit with Sheer Georgette Cape",
   "careInstructions": "Dry clean recommended for silk & embroidered pieces; gentle cold wash for cotton-linen.",
   "images": [
    "/assets/img/cat_western_wear.webp",
    "/assets/img/cat_party_wear.webp"
   ],
   "originalPrice": 7499,
   "discountPrice": 5499,
   "sizes": [
    "XS",
    "S",
    "M",
    "L",
    "XL"
   ],
   "colours": [
    {
     "name": "Champagne Gold",
     "hex": "#D4B483"
    },
    {
     "name": "Ivory Cream",
     "hex": "#F6EFE8"
    }
   ],
   "occasions": [
    "Evening",
    "Wedding"
   ],
   "stockQuantity": 20,
   "isActive": true,
   "isFeatured": false,
   "isNewArrival": false,
   "isTrending": true,
   "isBestSeller": false,
   "rating": 4.8,
   "reviewCount": 96,
   "createdAt": "2026-10-17T10:22:49.411Z"
  },
  {
   "id": "033050ec-aabc-5eb3-aab8-c7a378779f12",
   "sku": "HL-NIG-129",
   "name": "Silken Blush Mulberry Lounge Set & Robe",
   "slug": "silken-blush-mulberry-lounge-set-robe",
   "categoryId": "3ddfa32e-c193-516f-85eb-c6d94f444c6f",
   "collectionId": null,
   "description": "Three-piece luxury sleepwear set including a relaxed button-down shirt, drawstring trousers, and matching belted kimono robe.",
   "fabricDetails": "22-Momme Mulberry Silk Satin with Ivory Contrast Piping",
   "careInstructions": "Dry clean recommended for silk & embroidered pieces; gentle cold wash for cotton-linen.",
   "images": [
    "/assets/img/cat_night_wear.webp",
    "/assets/img/craftsmanship_atelier.webp"
   ],
   "originalPrice": 4499,
   "discountPrice": 3299,
   "sizes": [
    "XS",
    "S",
    "M",
    "L",
    "XL",
    "XXL"
   ],
   "colours": [
    {
     "name": "Blush Rose",
     "hex": "#E8B4BC"
    },
    {
     "name": "Ivory Cream",
     "hex": "#F6EFE8"
    },
    {
     "name": "Dusty Mauve",
     "hex": "#B78490"
    }
   ],
   "occasions": [
    "Lounge"
   ],
   "stockQuantity": 32,
   "isActive": true,
   "isFeatured": true,
   "isNewArrival": true,
   "isTrending": false,
   "isBestSeller": true,
   "rating": 4.9,
   "reviewCount": 99,
   "createdAt": "2026-10-16T10:22:49.411Z"
  },
  {
   "id": "9a51036e-1678-5f14-bf18-2fc3ad91bd8b",
   "sku": "HL-NIG-130",
   "name": "Lullaby Ivory Lace Satin Chemise",
   "slug": "lullaby-ivory-lace-satin-chemise",
   "categoryId": "3ddfa32e-c193-516f-85eb-c6d94f444c6f",
   "collectionId": null,
   "description": "Featherlight nightdress finished with delicate floral lace trim along the bust and hem.",
   "fabricDetails": "Breathable Silk-Touch Satin with French Chantilly Lace",
   "careInstructions": "Dry clean recommended for silk & embroidered pieces; gentle cold wash for cotton-linen.",
   "images": [
    "/assets/img/cat_night_wear.webp",
    "/assets/img/cat_floral_dresses.webp"
   ],
   "originalPrice": 2499,
   "discountPrice": 1799,
   "sizes": [
    "XS",
    "S",
    "M",
    "L",
    "XL"
   ],
   "colours": [
    {
     "name": "Ivory Cream",
     "hex": "#F6EFE8"
    },
    {
     "name": "Blush Rose",
     "hex": "#E8B4BC"
    },
    {
     "name": "Wine Berry",
     "hex": "#6B1E35"
    }
   ],
   "occasions": [
    "Lounge"
   ],
   "stockQuantity": 28,
   "isActive": true,
   "isFeatured": false,
   "isNewArrival": false,
   "isTrending": true,
   "isBestSeller": false,
   "rating": 4.5,
   "reviewCount": 102,
   "createdAt": "2026-10-15T10:22:49.411Z"
  },
  {
   "id": "d82e06ba-4ce9-517f-8198-db74c8d6d456",
   "sku": "HL-NIG-131",
   "name": "Moonlit Mauve Cotton Modal Pajama Set",
   "slug": "moonlit-mauve-cotton-modal-pajama-set",
   "categoryId": "3ddfa32e-c193-516f-85eb-c6d94f444c6f",
   "collectionId": null,
   "description": "All-season breathable two-piece pajama set with mother-of-pearl buttons and relaxed pockets.",
   "fabricDetails": "Ultra-Soft Beechwood Modal Cotton",
   "careInstructions": "Dry clean recommended for silk & embroidered pieces; gentle cold wash for cotton-linen.",
   "images": [
    "/assets/img/cat_night_wear.webp"
   ],
   "originalPrice": 2199,
   "discountPrice": 1599,
   "sizes": [
    "XS",
    "S",
    "M",
    "L",
    "XL",
    "XXL"
   ],
   "colours": [
    {
     "name": "Dusty Mauve",
     "hex": "#B78490"
    },
    {
     "name": "Sage Mist",
     "hex": "#A9B7AA"
    }
   ],
   "occasions": [
    "Lounge"
   ],
   "stockQuantity": 45,
   "isActive": true,
   "isFeatured": false,
   "isNewArrival": false,
   "isTrending": false,
   "isBestSeller": true,
   "rating": 4.6,
   "reviewCount": 105,
   "createdAt": "2026-10-14T10:22:49.411Z"
  },
  {
   "id": "a6e90147-5980-54ed-951b-d1cea9c334d1",
   "sku": "HL-NIG-132",
   "name": "Bridal Pearl Silk Kimono Robe",
   "slug": "bridal-pearl-silk-kimono-robe",
   "categoryId": "3ddfa32e-c193-516f-85eb-c6d94f444c6f",
   "collectionId": null,
   "description": "Heirloom bridal trousseau robe wrapped with a generous sash belt and internal tie.",
   "fabricDetails": "Pure Mulberry Satin with Wide Sleeve Cuffs",
   "careInstructions": "Dry clean recommended for silk & embroidered pieces; gentle cold wash for cotton-linen.",
   "images": [
    "/assets/img/cat_night_wear.webp",
    "/assets/img/craftsmanship_atelier.webp"
   ],
   "originalPrice": 3699,
   "discountPrice": 2799,
   "sizes": [
    "S",
    "M",
    "L",
    "XL"
   ],
   "colours": [
    {
     "name": "Pearl White",
     "hex": "#FAF8F5"
    },
    {
     "name": "Blush Rose",
     "hex": "#E8B4BC"
    }
   ],
   "occasions": [
    "Lounge"
   ],
   "stockQuantity": 24,
   "isActive": true,
   "isFeatured": false,
   "isNewArrival": true,
   "isTrending": false,
   "isBestSeller": false,
   "rating": 4.7,
   "reviewCount": 108,
   "createdAt": "2026-10-13T10:22:49.411Z"
  }
 ],
 "reviews": [
  {
   "id": "e6b3130f-ce15-56cf-926e-bac155750b3b",
   "productId": "52a30070-2901-5a39-8e41-38eda6f24a4c",
   "userName": "Ananya Deshmukh",
   "rating": 5,
   "title": "Looks even richer in person",
   "comment": "The zari has a soft rose-gold glow and the drape is light for a Katan. Wore it to my cousin's sangeet and got so many compliments.",
   "verified": true,
   "createdAt": "2026-11-18T10:00:00.000Z"
  },
  {
   "id": "39fa36f0-5372-5657-97ff-289a44fd5199",
   "productId": "52a30070-2901-5a39-8e41-38eda6f24a4c",
   "userName": "Riya Sharma",
   "rating": 4,
   "title": "Beautiful weave",
   "comment": "Gorgeous colour. Delivery took 5 days to Bengaluru, packaging was lovely.",
   "verified": true,
   "createdAt": "2026-11-16T10:00:00.000Z"
  },
  {
   "id": "0a9678a6-6d87-5cf4-bf8a-5be65a30dfdc",
   "productId": "df5dad10-e5be-59e5-bf70-cc5f322c5a61",
   "userName": "Meera Kapoor",
   "rating": 5,
   "title": "Softest chikankari mulmul",
   "comment": "Very breathable fabric and delicate embroidery. Fits true to size.",
   "verified": true,
   "createdAt": "2026-11-14T10:00:00.000Z"
  },
  {
   "id": "00323697-596a-567e-b1fa-f939d9811a3e",
   "productId": "4c8f3516-b448-56f8-8761-d12e93dfa6f5",
   "userName": "Sana Iqbal",
   "rating": 5,
   "title": "Twirl-worthy",
   "comment": "The pleats hold beautifully and the blush shade is so flattering.",
   "verified": true,
   "createdAt": "2026-11-12T10:00:00.000Z"
  },
  {
   "id": "603f5503-9a03-5edf-8fb1-0d0976efbb20",
   "productId": "bbbf310c-d052-5983-b673-a73683185699",
   "userName": "Kavya Reddy",
   "rating": 5,
   "title": "Bridal-worthy finish",
   "comment": "The zardozi work is intricate and the dupatta is generous. Worth every rupee.",
   "verified": true,
   "createdAt": "2026-11-10T10:00:00.000Z"
  },
  {
   "id": "cd8f2344-3e81-54aa-90e9-2e35a097b5ee",
   "productId": "7b82c704-120b-5487-9c77-4a55283ac12f",
   "userName": "Ishita Mehra",
   "rating": 4,
   "title": "Showstopper",
   "comment": "Sparkles under every light. Size up if you are between sizes.",
   "verified": true,
   "createdAt": "2026-11-08T10:00:00.000Z"
  },
  {
   "id": "059c839f-5f6d-5355-b27b-6d992c9e411c",
   "productId": "033050ec-aabc-5eb3-aab8-c7a378779f12",
   "userName": "Pooja Nair",
   "rating": 5,
   "title": "Pure comfort",
   "comment": "Silky, cool and so elegant. The robe piping is a lovely detail.",
   "verified": true,
   "createdAt": "2026-11-06T10:00:00.000Z"
  },
  {
   "id": "51e2b492-b270-54ad-9451-697c049cbb6b",
   "productId": "e6417041-430b-54b0-be75-72fe585d09d3",
   "userName": "Aditi Rao",
   "rating": 5,
   "title": "Sharp yet soft",
   "comment": "The linen is crisp and the fit is perfect for office days.",
   "verified": true,
   "createdAt": "2026-11-04T10:00:00.000Z"
  }
 ],
 "coupons": [
  {
   "code": "LALITYA10",
   "description": "10% off your order (min ₹999)",
   "discountType": "percent",
   "value": 10,
   "minOrder": 999,
   "maxDiscount": 1500,
   "isActive": true
  },
  {
   "code": "WELCOME500",
   "description": "Flat ₹500 off orders above ₹4,999",
   "discountType": "flat",
   "value": 500,
   "minOrder": 4999,
   "maxDiscount": null,
   "isActive": true
  },
  {
   "code": "FESTIVE15",
   "description": "15% off festive orders above ₹9,999",
   "discountType": "percent",
   "value": 15,
   "minOrder": 9999,
   "maxDiscount": 3000,
   "isActive": true
  }
 ]
};
