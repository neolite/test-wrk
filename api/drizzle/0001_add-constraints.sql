-- qty > 0
ALTER TABLE "order_items"
  ADD CONSTRAINT "order_items_qty_positive"
  CHECK ("qty" > 0);

-- sku не пустой (и не пробелы)
ALTER TABLE "order_items"
  ADD CONSTRAINT "order_items_sku_nonempty"
  CHECK (char_length(btrim("sku")) > 0);

-- email не пустой (и не пробелы)
ALTER TABLE "orders"
  ADD CONSTRAINT "orders_customer_email_nonempty"
  CHECK (char_length(btrim("customer_email")) > 0);

-- (опционально) запретить дубли SKU в одном заказе
ALTER TABLE "order_items"
  ADD CONSTRAINT "order_items_order_sku_unique"
  UNIQUE ("order_id", "sku");