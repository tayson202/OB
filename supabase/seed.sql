-- =============================================================================
-- KHORA — Seed Data (Capsules, Architectural Garments, Variants, Images)
-- Run after applying 20261227000001_initial_schema.sql
-- =============================================================================

insert into public.categories (id, code, name, slug, subtitle, description, hero_image_url, environment_preset, sort_order, is_active)
values
  (
    '11111111-1111-4111-8111-111111111101',
    '01',
    'Obsidian Monolith',
    'obsidian-monolith',
    '420 GSM Bonded Japanese Wool',
    'Structured outerwear engineered around architectural cantilevers, storm collars, and anodized titanium closures.',
    '/images/capsule-obsidian.jpg',
    'obsidian',
    1,
    true
  ),
  (
    '11111111-1111-4111-8111-111111111102',
    '02',
    'Liquid Chrome',
    'liquid-chrome',
    '3-Layer Metallic Technical Membrane',
    'Reflective weatherproof shells fused from micro-sputtered silver nylon membranes with razor-taped internal seams.',
    '/images/capsule-chrome.jpg',
    'chrome',
    2,
    true
  ),
  (
    '11111111-1111-4111-8111-111111111103',
    '03',
    'Kinetic Tailoring',
    'kinetic-tailoring',
    'Articulated Wool-Silk Drapery',
    'Fluid asymmetric coats and sculptural capes pattern-drafted in 3D for zero-waste shear and effortless motion.',
    '/images/capsule-kinetic.jpg',
    'kinetic',
    3,
    true
  ),
  (
    '11111111-1111-4111-8111-111111111104',
    '04',
    'Void Knitwear',
    'void-knitwear',
    'Heavy-Gauge Merino Architecture',
    'High-density ribbed knit structures shaped whole-garment on flatbed looms with engineered neck geometry.',
    '/images/capsule-void.jpg',
    'void',
    4,
    true
  ),
  (
    '11111111-1111-4111-8111-111111111105',
    '05',
    'Daily Uniform',
    'daily-uniform',
    'Heavyweight Fleece, Twill & Poplin',
    'Architectural everyday essentials — boxy fleece hoodies, wide-leg cargo pants, and crisp cotton poplin overshirts.',
    '/images/capsule-hoodie.jpg',
    'atelier',
    5,
    true
  )
on conflict (slug) do nothing;

-- Products
insert into public.products (
  id, category_id, sku, name, slug, subtitle, description,
  material_composition, gsm_weight, origin, care_instructions,
  base_price_cents, currency, featured, is_active,
  model_url, model_archetype, default_finish, edition_size, specs
)
values
  (
    '22222222-2222-4222-8222-222222222201',
    '11111111-1111-4111-8111-111111111101',
    'KH-MT-01',
    'Monolith Trench 01',
    'monolith-trench-01',
    'Sculpted Storm-Collar Overcoat',
    'Our flagship architectural silhouette. Pattern-engineered in 3D from a single bolt of 420 GSM bonded Japanese wool twill with magnetic anodized titanium clasps, articulated storm collar, and laser-cut internal harness.',
    '78% Japanese Virgin Wool, 22% Technical Bonded Membrane',
    '420 GSM',
    'Osaka, Japan',
    'Specialist dry clean only. Store on broad cedar form.',
    245000,
    'USD',
    true,
    true,
    null,
    'trench',
    'obsidian-wool',
    50,
    '[
      {"label":"Seam Architecture","value":"Ultrasonically bonded, 0.8mm tolerance"},
      {"label":"Hardware","value":"Grade-5 brushed titanium magnetic clasps"},
      {"label":"Weather Rating","value":"18,000mm hydrostatic head"},
      {"label":"Edition","value":"Numbered run of 50 pieces"}
    ]'::jsonb
  ),
  (
    '22222222-2222-4222-8222-222222222202',
    '11111111-1111-4111-8111-111111111102',
    'KH-CS-02',
    'Chrome Shell 02',
    'chrome-shell-02',
    'Articulated 3L Liquid Membrane Jacket',
    'Cropped brutalist outerwear shell laminated with a vacuum-metallized polymer face that catches studio and architectural light like liquid mercury. Fully seam-taped with asymmetric throat guard.',
    '100% Recycled Micro-Ripstop Nylon with Metallic PVD Finish',
    '210 GSM',
    'Milan, Italy',
    'Wipe clean with damp microfiber cloth. Do not press.',
    189000,
    'USD',
    true,
    true,
    null,
    'shell',
    'liquid-chrome',
    75,
    '[
      {"label":"Membrane","value":"3-layer vapor-deposited metallic film"},
      {"label":"Articulation","value":"14-panel ergonomic sleeve gusset"},
      {"label":"Closure","value":"Concealed matte waterproof AquaGuard zip"},
      {"label":"Edition","value":"Numbered run of 75 pieces"}
    ]'::jsonb
  ),
  (
    '22222222-2222-4222-8222-222222222203',
    '11111111-1111-4111-8111-111111111103',
    'KH-KC-03',
    'Kinetic Cape 03',
    'kinetic-cape-03',
    'Asymmetric Draped Wool-Silk Cloak',
    'Suspended from a single sculpted shoulder yoke, the Kinetic Cape moves as a dynamic architectural plane. Uncut selvage edges and weighted lead-free hem strips ensure calibrated drape under motion.',
    '65% Super 140s Merino Wool, 35% Mulberry Silk Twill',
    '310 GSM',
    'Paris, France',
    'Steam vertically. Specialist dry clean only.',
    218000,
    'USD',
    true,
    true,
    null,
    'cape',
    'obsidian-wool',
    40,
    '[
      {"label":"Pattern Method","value":"Zero-waste 3D cloth simulation"},
      {"label":"Drape Weight","value":"Calibrated weighted interior hem tape"},
      {"label":"Yoke","value":"Hand-felled structural shoulder stay"},
      {"label":"Edition","value":"Numbered run of 40 pieces"}
    ]'::jsonb
  ),
  (
    '22222222-2222-4222-8222-222222222204',
    '11111111-1111-4111-8111-111111111104',
    'KH-VK-04',
    'Void Knit 04',
    'void-knit-04',
    'Sculptural High-Neck Ribbed Pullover',
    'Knitted whole-garment on a 5-gauge flatbed machine with zero shoulder seams. Architectural vertical rib channels compress around the torso and flare subtly across the cuff and funnel neck.',
    '90% Extra-Fine Australian Merino, 10% Core-Spun Elastane',
    '540 GSM',
    'Kyoto, Japan',
    'Hand wash cold with wool balm. Dry flat in shade.',
    98000,
    'USD',
    true,
    true,
    null,
    'knit',
    'void-slate',
    120,
    '[
      {"label":"Knit Gauge","value":"5-gauge seamless whole-garment rib"},
      {"label":"Neck Architecture","value":"Double-linked structured funnel collar"},
      {"label":"Dye Process","value":"Low-impact mineral carbon vat dye"},
      {"label":"Edition","value":"Numbered run of 120 pieces"}
    ]'::jsonb
  ),
  (
    '22222222-2222-4222-8222-222222222205',
    '11111111-1111-4111-8111-111111111101',
    'KH-AT-05',
    'Axis Overcoat 05',
    'axis-overcoat-05',
    'Columnar Belted Atelier Coat',
    'A distilled floor-grazing column coat with concealed welt pockets, recessed horn buttons, and architectural vent geometry calibrated for winter layering over structured knits.',
    '100% Double-Faced Cashmere-Wool Blend',
    '480 GSM',
    'Biella, Italy',
    'Specialist dry clean only.',
    285000,
    'USD',
    false,
    true,
    null,
    'trench',
    'slate-navy',
    35,
    '[
      {"label":"Construction","value":"Hand-split double-faced seams"},
      {"label":"Belt System","value":"Internal anchor with matte titanium buckle"},
      {"label":"Origin","value":"Milled in Biella, finished in Paris"},
      {"label":"Edition","value":"Numbered run of 35 pieces"}
    ]'::jsonb
  ),
  (
    '22222222-2222-4222-8222-222222222206',
    '11111111-1111-4111-8111-111111111102',
    'KH-AS-06',
    'Aero Shell 06',
    'aero-shell-06',
    'Storm-Cut Technical Field Jacket',
    'An architectural field shell balancing matte graphite carbon-weave panels against reflective seam ribs. Built with detachable hood gusset and articulated drop-tail hem.',
    '82% Recycled Technical Polyamide, 18% Carbon Filament',
    '240 GSM',
    'Zurich, Switzerland',
    'Gentle cold wash. Tumble low to reactivate DWR.',
    164000,
    'USD',
    false,
    true,
    null,
    'shell',
    'crimson-oxide',
    60,
    '[
      {"label":"Weave","value":"Carbon-reinforced anti-static ripstop"},
      {"label":"Ventilation","value":"Laser-perforated back yoke exhaust"},
      {"label":"Hardware","value":"Custom anodized aluminum snaps"},
      {"label":"Edition","value":"Numbered run of 60 pieces"}
    ]'::jsonb
  ),
  (
    '22222222-2222-4222-8222-222222222207',
    '11111111-1111-4111-8111-111111111105',
    'KH-HD-07',
    'Heavyweight Hoodie 07',
    'heavyweight-hoodie-07',
    'Boxy Double-Layer Fleece Pullover',
    'Engineered from 560 GSM garment-washed loopback cotton fleece with dropped oversized shoulders, structured double-layer draped hood, deep kangaroo pocket, and matte brushed-steel drawstring aglets.',
    '100% Organic Loopback Cotton Fleece',
    '560 GSM',
    'Porto, Portugal',
    'Machine wash cold inside out. Dry flat.',
    42000,
    'USD',
    true,
    true,
    null,
    'hoodie',
    'cotton-fleece',
    200,
    '[{"label":"Fabric Weight","value":"560 GSM heavyweight loopback cotton"},{"label":"Hood","value":"Double-layer self-lined architectural hood"},{"label":"Hardware","value":"Brushed steel custom drawstring aglets"},{"label":"Fit","value":"Boxy dropped shoulder, cropped rib waist"}]'::jsonb
  ),
  (
    '22222222-2222-4222-8222-222222222208',
    '11111111-1111-4111-8111-111111111105',
    'KH-PT-08',
    'Wide Cargo Pants 08',
    'wide-cargo-pants-08',
    'Pleated Technical Twill Trousers',
    'Tailored wide-leg trousers cut from crisp Japanese cotton-nylon twill with double front pleats, structured waistband with brushed titanium buckle, belt loops, and gusseted matte cargo flap pockets.',
    '70% Combed Cotton, 30% Technical Nylon Twill',
    '340 GSM',
    'Okayama, Japan',
    'Cold gentle wash or dry clean.',
    54000,
    'USD',
    true,
    true,
    null,
    'pants',
    'heavy-twill',
    160,
    '[{"label":"Silhouette","value":"Full wide-leg drape with knee articulation"},{"label":"Closure","value":"Concealed hook-bar & titanium waist buckle"},{"label":"Pockets","value":"Twin pleated cargo pockets + rear welt"},{"label":"Finish","value":"Enzyme stone-washed matte handfeel"}]'::jsonb
  ),
  (
    '22222222-2222-4222-8222-222222222209',
    '11111111-1111-4111-8111-111111111105',
    'KH-SH-09',
    'Poplin Overshirt 09',
    'poplin-overshirt-09',
    'Structured Boxy Cotton Shirt',
    'A crisp architectural short-sleeve overshirt sewn from high-density long-staple cotton poplin. Detailed with a sharp folded point collar, concealed matte horn button placket, tailored chest pocket, and curved shirttail hem.',
    '100% High-Density Long-Staple Cotton Poplin',
    '195 GSM',
    'Milan, Italy',
    'Machine wash cold. Warm steam iron.',
    36000,
    'USD',
    true,
    true,
    null,
    'shirt',
    'crisp-poplin',
    180,
    '[{"label":"Weave","value":"120/2 tightly spun Italian cotton poplin"},{"label":"Buttons","value":"Natural matte dark horn buttons"},{"label":"Collar","value":"Reinforced structured point collar"},{"label":"Fit","value":"Relaxed architectural boxy cut"}]'::jsonb
  )
on conflict (slug) do nothing;

-- Product Images
insert into public.product_images (product_id, url, alt_text, finish_key, sort_order, is_primary)
values
  ('22222222-2222-4222-8222-222222222201', '/images/capsule-obsidian.jpg', 'Monolith Trench 01 in Obsidian Wool', 'obsidian-wool', 0, true),
  ('22222222-2222-4222-8222-222222222201', '/images/gallery-hero.jpg', 'Monolith Trench 01 displayed on travertine plinth', null, 1, false),
  ('22222222-2222-4222-8222-222222222202', '/images/capsule-chrome.jpg', 'Chrome Shell 02 in Liquid Chrome', 'liquid-chrome', 0, true),
  ('22222222-2222-4222-8222-222222222203', '/images/capsule-kinetic.jpg', 'Kinetic Cape 03 in draped obsidian wool-silk', 'obsidian-wool', 0, true),
  ('22222222-2222-4222-8222-222222222204', '/images/capsule-void.jpg', 'Void Knit 04 sculptural ribbed turtleneck', 'void-slate', 0, true),
  ('22222222-2222-4222-8222-222222222205', '/images/gallery-hero.jpg', 'Axis Overcoat 05 atelier plinth view', 'slate-navy', 0, true),
  ('22222222-2222-4222-8222-222222222206', '/images/capsule-chrome.jpg', 'Aero Shell 06 technical storm view', 'crimson-oxide', 0, true),
  ('22222222-2222-4222-8222-222222222207', '/images/capsule-hoodie.jpg', 'Heavyweight Hoodie 07 in Washed Charcoal Fleece', 'cotton-fleece', 0, true),
  ('22222222-2222-4222-8222-222222222208', '/images/capsule-pants.jpg', 'Wide Cargo Pants 08 in Washed Black Twill', 'heavy-twill', 0, true),
  ('22222222-2222-4222-8222-222222222209', '/images/capsule-shirt.jpg', 'Poplin Overshirt 09 in Bone Cotton Poplin', 'crisp-poplin', 0, true)
on conflict do nothing;

-- Product Variants (Colors/Finishes x Sizes)
insert into public.product_variants (product_id, sku, color_name, color_hex, finish_key, size, price_override_cents, stock_quantity, material_params)
values
  -- Monolith Trench 01
  ('22222222-2222-4222-8222-222222222201', 'KH-MT-01-OB-XS', 'Obsidian Wool', '#14171D', 'obsidian-wool', 'XS', null, 4, '{"roughness":0.86,"metalness":0.06,"sheen":0.55}'::jsonb),
  ('22222222-2222-4222-8222-222222222201', 'KH-MT-01-OB-S',  'Obsidian Wool', '#14171D', 'obsidian-wool', 'S',  null, 7, '{"roughness":0.86,"metalness":0.06,"sheen":0.55}'::jsonb),
  ('22222222-2222-4222-8222-222222222201', 'KH-MT-01-OB-M',  'Obsidian Wool', '#14171D', 'obsidian-wool', 'M',  null, 9, '{"roughness":0.86,"metalness":0.06,"sheen":0.55}'::jsonb),
  ('22222222-2222-4222-8222-222222222201', 'KH-MT-01-OB-L',  'Obsidian Wool', '#14171D', 'obsidian-wool', 'L',  null, 6, '{"roughness":0.86,"metalness":0.06,"sheen":0.55}'::jsonb),
  ('22222222-2222-4222-8222-222222222201', 'KH-MT-01-OB-XL', 'Obsidian Wool', '#14171D', 'obsidian-wool', 'XL', null, 3, '{"roughness":0.86,"metalness":0.06,"sheen":0.55}'::jsonb),
  ('22222222-2222-4222-8222-222222222201', 'KH-MT-01-LC-M',  'Liquid Chrome', '#8A94A0', 'liquid-chrome', 'M',  269000, 3, '{"roughness":0.16,"metalness":0.92,"clearcoat":0.9}'::jsonb),
  ('22222222-2222-4222-8222-222222222201', 'KH-MT-01-LC-L',  'Liquid Chrome', '#8A94A0', 'liquid-chrome', 'L',  269000, 2, '{"roughness":0.16,"metalness":0.92,"clearcoat":0.9}'::jsonb),
  ('22222222-2222-4222-8222-222222222201', 'KH-MT-01-SN-M',  'Midnight Navy', '#16253A', 'slate-navy',    'M',  null, 5, '{"roughness":0.82,"metalness":0.08,"sheen":0.6}'::jsonb),
  ('22222222-2222-4222-8222-222222222201', 'KH-MT-01-SN-L',  'Midnight Navy', '#16253A', 'slate-navy',    'L',  null, 4, '{"roughness":0.82,"metalness":0.08,"sheen":0.6}'::jsonb),

  -- Chrome Shell 02
  ('22222222-2222-4222-8222-222222222202', 'KH-CS-02-LC-S',  'Liquid Chrome', '#96A0AC', 'liquid-chrome', 'S',  null, 5, '{"roughness":0.14,"metalness":0.95,"clearcoat":1.0}'::jsonb),
  ('22222222-2222-4222-8222-222222222202', 'KH-CS-02-LC-M',  'Liquid Chrome', '#96A0AC', 'liquid-chrome', 'M',  null, 8, '{"roughness":0.14,"metalness":0.95,"clearcoat":1.0}'::jsonb),
  ('22222222-2222-4222-8222-222222222202', 'KH-CS-02-LC-L',  'Liquid Chrome', '#96A0AC', 'liquid-chrome', 'L',  null, 6, '{"roughness":0.14,"metalness":0.95,"clearcoat":1.0}'::jsonb),
  ('22222222-2222-4222-8222-222222222202', 'KH-CS-02-OB-M',  'Graphite Film', '#232830', 'obsidian-wool', 'M',  null, 7, '{"roughness":0.34,"metalness":0.68,"clearcoat":0.55}'::jsonb),
  ('22222222-2222-4222-8222-222222222202', 'KH-CS-02-CO-M',  'Oxide Coral',   '#A94436', 'crimson-oxide', 'M',  196000, 3, '{"roughness":0.28,"metalness":0.55,"clearcoat":0.75}'::jsonb),

  -- Kinetic Cape 03
  ('22222222-2222-4222-8222-222222222203', 'KH-KC-03-OB-OS', 'Obsidian Silk', '#12151B', 'obsidian-wool', 'S/M', null, 6, '{"roughness":0.65,"metalness":0.08,"sheen":0.75}'::jsonb),
  ('22222222-2222-4222-8222-222222222203', 'KH-KC-03-OB-ML', 'Obsidian Silk', '#12151B', 'obsidian-wool', 'M/L', null, 5, '{"roughness":0.65,"metalness":0.08,"sheen":0.75}'::jsonb),
  ('22222222-2222-4222-8222-222222222203', 'KH-KC-03-SN-ML', 'Deep Navy',     '#152338', 'slate-navy',    'M/L', null, 4, '{"roughness":0.62,"metalness":0.10,"sheen":0.75}'::jsonb),

  -- Void Knit 04
  ('22222222-2222-4222-8222-222222222204', 'KH-VK-04-VS-XS', 'Void Charcoal', '#23262C', 'void-slate',    'XS', null, 8, '{"roughness":0.94,"metalness":0.02,"sheen":0.35}'::jsonb),
  ('22222222-2222-4222-8222-222222222204', 'KH-VK-04-VS-S',  'Void Charcoal', '#23262C', 'void-slate',    'S',  null, 12, '{"roughness":0.94,"metalness":0.02,"sheen":0.35}'::jsonb),
  ('22222222-2222-4222-8222-222222222204', 'KH-VK-04-VS-M',  'Void Charcoal', '#23262C', 'void-slate',    'M',  null, 14, '{"roughness":0.94,"metalness":0.02,"sheen":0.35}'::jsonb),
  ('22222222-2222-4222-8222-222222222204', 'KH-VK-04-VS-L',  'Void Charcoal', '#23262C', 'void-slate',    'L',  null, 9, '{"roughness":0.94,"metalness":0.02,"sheen":0.35}'::jsonb),
  ('22222222-2222-4222-8222-222222222204', 'KH-VK-04-BG-M',  'Warm Bone',     '#D7CFC2', 'warm-bone',     'M',  null, 5, '{"roughness":0.95,"metalness":0.0,"sheen":0.4}'::jsonb),

  -- Axis Overcoat 05
  ('22222222-2222-4222-8222-222222222205', 'KH-AT-05-SN-S',  'Midnight Navy', '#142235', 'slate-navy',    'S',  null, 3, '{"roughness":0.88,"metalness":0.04,"sheen":0.6}'::jsonb),
  ('22222222-2222-4222-8222-222222222205', 'KH-AT-05-SN-M',  'Midnight Navy', '#142235', 'slate-navy',    'M',  null, 5, '{"roughness":0.88,"metalness":0.04,"sheen":0.6}'::jsonb),
  ('22222222-2222-4222-8222-222222222205', 'KH-AT-05-OB-L',  'Obsidian',      '#12151B', 'obsidian-wool', 'L',  null, 4, '{"roughness":0.88,"metalness":0.04,"sheen":0.6}'::jsonb),

  -- Aero Shell 06
  ('22222222-2222-4222-8222-222222222206', 'KH-AS-06-CO-S',  'Coral Oxide',   '#B34636', 'crimson-oxide', 'S',  null, 6, '{"roughness":0.32,"metalness":0.48,"clearcoat":0.6}'::jsonb),
  ('22222222-2222-4222-8222-222222222206', 'KH-AS-06-CO-M',  'Coral Oxide',   '#B34636', 'crimson-oxide', 'M',  null, 8, '{"roughness":0.32,"metalness":0.48,"clearcoat":0.6}'::jsonb),
  ('22222222-2222-4222-8222-222222222206', 'KH-AS-06-OB-L',  'Carbon Black',  '#1B1F26', 'obsidian-wool', 'L',  null, 5, '{"roughness":0.35,"metalness":0.52,"clearcoat":0.5}'::jsonb),

  -- Heavyweight Hoodie 07
  ('22222222-2222-4222-8222-222222222207', 'KH-HD-07-CF-S',  'Washed Charcoal', '#2b2c30', 'cotton-fleece', 'S', null, 14, '{"roughness":0.96,"metalness":0,"sheen":0.48}'::jsonb),
  ('22222222-2222-4222-8222-222222222207', 'KH-HD-07-CF-M',  'Washed Charcoal', '#2b2c30', 'cotton-fleece', 'M', null, 18, '{"roughness":0.96,"metalness":0,"sheen":0.48}'::jsonb),
  ('22222222-2222-4222-8222-222222222207', 'KH-HD-07-CF-L',  'Washed Charcoal', '#2b2c30', 'cotton-fleece', 'L', null, 12, '{"roughness":0.96,"metalness":0,"sheen":0.48}'::jsonb),
  ('22222222-2222-4222-8222-222222222207', 'KH-HD-07-WB-M',  'Warm Bone',       '#d4ccc0', 'warm-bone',     'M', null, 10, '{"roughness":0.94,"metalness":0,"sheen":0.38}'::jsonb),
  ('22222222-2222-4222-8222-222222222207', 'KH-HD-07-OL-L',  'Stone Olive',     '#4d5243', 'olive-earth',   'L', null, 8,  '{"roughness":0.92,"metalness":0,"sheen":0.35}'::jsonb),

  -- Wide Cargo Pants 08
  ('22222222-2222-4222-8222-222222222208', 'KH-PT-08-HT-S',  'Washed Black',    '#1b1c1f', 'heavy-twill',   'S', null, 11, '{"roughness":0.88,"metalness":0.02,"sheen":0.32}'::jsonb),
  ('22222222-2222-4222-8222-222222222208', 'KH-PT-08-HT-M',  'Washed Black',    '#1b1c1f', 'heavy-twill',   'M', null, 15, '{"roughness":0.88,"metalness":0.02,"sheen":0.32}'::jsonb),
  ('22222222-2222-4222-8222-222222222208', 'KH-PT-08-HT-L',  'Washed Black',    '#1b1c1f', 'heavy-twill',   'L', null, 9,  '{"roughness":0.88,"metalness":0.02,"sheen":0.32}'::jsonb),
  ('22222222-2222-4222-8222-222222222208', 'KH-PT-08-OL-M',  'Stone Olive',     '#4d5243', 'olive-earth',   'M', null, 7,  '{"roughness":0.90,"metalness":0.02,"sheen":0.35}'::jsonb),
  ('22222222-2222-4222-8222-222222222208', 'KH-PT-08-SN-L',  'Midnight Navy',   '#162840', 'slate-navy',    'L', null, 6,  '{"roughness":0.86,"metalness":0.04,"sheen":0.40}'::jsonb),

  -- Poplin Overshirt 09
  ('22222222-2222-4222-8222-222222222209', 'KH-SH-09-CP-S',  'Bone Poplin',     '#dcd6cb', 'crisp-poplin',  'S', null, 13, '{"roughness":0.78,"metalness":0,"sheen":0.25}'::jsonb),
  ('22222222-2222-4222-8222-222222222209', 'KH-SH-09-CP-M',  'Bone Poplin',     '#dcd6cb', 'crisp-poplin',  'M', null, 16, '{"roughness":0.78,"metalness":0,"sheen":0.25}'::jsonb),
  ('22222222-2222-4222-8222-222222222209', 'KH-SH-09-CP-L',  'Bone Poplin',     '#dcd6cb', 'crisp-poplin',  'L', null, 10, '{"roughness":0.78,"metalness":0,"sheen":0.25}'::jsonb),
  ('22222222-2222-4222-8222-222222222209', 'KH-SH-09-OB-M',  'Obsidian Black',  '#14171d', 'obsidian-wool', 'M', null, 11, '{"roughness":0.80,"metalness":0.02,"sheen":0.28}'::jsonb),
  ('22222222-2222-4222-8222-222222222209', 'KH-SH-09-SN-M',  'Midnight Navy',   '#162840', 'slate-navy',    'M', null, 8,  '{"roughness":0.80,"metalness":0.04,"sheen":0.35}'::jsonb)
on conflict (sku) do nothing;
