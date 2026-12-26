-- Incremental migration: expand garment_archetype enum for all apparel silhouettes
alter type public.garment_archetype add value if not exists 'hoodie';
alter type public.garment_archetype add value if not exists 'pants';
alter type public.garment_archetype add value if not exists 'shirt';
alter type public.garment_archetype add value if not exists 'tee';
alter type public.garment_archetype add value if not exists 'compression-ss';
alter type public.garment_archetype add value if not exists 'compression-ls';
alter type public.garment_archetype add value if not exists 'jogger';
