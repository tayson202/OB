-- Incremental migration: expand garment_archetype enum for Hoodie, Pants & Shirt
alter type public.garment_archetype add value if not exists 'hoodie';
alter type public.garment_archetype add value if not exists 'pants';
alter type public.garment_archetype add value if not exists 'shirt';
