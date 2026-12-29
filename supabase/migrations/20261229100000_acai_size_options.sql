-- Store the required size choices for the açaí with hazelnut cream.

update public.catalog_products
set
  product_name = 'Açaí com creme de avelã',
  price = 15,
  bases = '[{"id":"300ml","name":"300 ml","price":0},{"id":"500ml","name":"500 ml","price":5}]'::jsonb,
  updated_at = now()
where product_id = 'batida-acai-creme-avela-400ml';
