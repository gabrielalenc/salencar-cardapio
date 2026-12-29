-- Apply the new product photos and add the three flavors missing from the catalog.

update public.catalog_products
set product_image = case product_id
  when 'batida-morango-geleia-400ml' then '/images/batida-morango-geleia.jpg'
  when 'batida-maracuja-creme-avela-400ml' then '/images/batida-maracuja-creme-avela.jpg'
  else product_image
end,
updated_at = now()
where product_id in (
  'batida-morango-geleia-400ml',
  'batida-maracuja-creme-avela-400ml'
);

insert into public.catalog_products (
  product_id, product_name, product_image, price, active, available, bases, extras, bundle_quantity, bundle_price
)
values
  (
    'batida-limao-lisa-400ml', 'Limão liso - 400 ml', '/images/batida-limao-lisa.jpg', 16, true, true,
    '[{"id":"com-alcool","name":"Com álcool","price":0},{"id":"sem-alcool","name":"Sem álcool","price":0}]'::jsonb,
    '[]'::jsonb,
    2, 30
  ),
  (
    'batida-acai-400ml', 'Açaí normal - 400 ml', '/images/batida-acai.jpg', 16, true, true,
    '[{"id":"com-alcool","name":"Com álcool","price":0},{"id":"sem-alcool","name":"Sem álcool","price":0}]'::jsonb,
    '[]'::jsonb,
    2, 30
  ),
  (
    'batida-acai-creme-avela-400ml', 'Açaí com creme de avelã - 400 ml', '/images/batida-acai-creme-avela.jpg', 16, true, true,
    '[{"id":"com-alcool","name":"Com álcool","price":0},{"id":"sem-alcool","name":"Sem álcool","price":0}]'::jsonb,
    '[]'::jsonb,
    2, 30
  )
on conflict (product_id) do update set
  product_name = excluded.product_name,
  product_image = excluded.product_image,
  bases = excluded.bases,
  extras = excluded.extras,
  bundle_quantity = excluded.bundle_quantity,
  bundle_price = excluded.bundle_price,
  updated_at = now();

insert into public.inventory_items (stock_item_id, name)
values
  ('batida-limao-lisa-400ml', 'Limão liso'),
  ('batida-acai-400ml', 'Açaí normal'),
  ('batida-acai-creme-avela-400ml', 'Açaí com creme de avelã')
on conflict (stock_item_id) do nothing;
