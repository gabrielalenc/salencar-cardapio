-- Synchronize the product names shown in cards and authoritative order records.

update public.catalog_products
set
  product_name = case product_id
    when 'batida-acai-400ml' then 'Açaí normal'
    when 'batida-espanhola-lisa-400ml' then 'Espanhola'
    else product_name
  end,
  updated_at = now()
where product_id in (
  'batida-acai-400ml',
  'batida-espanhola-lisa-400ml'
);
