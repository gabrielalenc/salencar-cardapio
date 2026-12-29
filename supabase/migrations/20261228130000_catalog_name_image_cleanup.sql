-- Keep the authoritative catalog aligned with the product cards.

update public.catalog_products
set
  product_name = case product_id
    when 'batida-maracuja-geleia-400ml' then 'Maracujá - 400 ml'
    when 'batida-limao-creme-avela-400ml' then 'Limão - 400 ml'
    else product_name
  end,
  product_image = case product_id
    when 'batida-morango-geleia-400ml' then '/images/batida-morango.jpg'
    when 'batida-morango-creme-avela-400ml' then '/images/batida-morango-geleia.jpg'
    else product_image
  end,
  updated_at = now()
where product_id in (
  'batida-maracuja-geleia-400ml',
  'batida-limao-creme-avela-400ml',
  'batida-morango-geleia-400ml',
  'batida-morango-creme-avela-400ml'
);

update public.catalog_products
set active = false, updated_at = now()
where product_id in (
  'batida-espanhola-creme-avela-400ml',
  'batida-limao-lisa-400ml'
);
