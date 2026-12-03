CREATE TABLE case_studies (
    id text PRIMARY KEY,
    branch text NOT NULL CHECK (branch IN ('presencia', 'negocio', 'custom')),
    title jsonb NOT NULL,
    sector jsonb NOT NULL,
    challenge jsonb NOT NULL,
    approach jsonb NOT NULL,
    features jsonb NOT NULL,
    display_order integer NOT NULL
);

-- Demonstration scenarios based on Aethelyn's service catalog.
INSERT INTO case_studies (id, branch, title, sector, challenge, approach, features, display_order)
VALUES
    (
        'restaurant-qr-menu',
        'presencia',
        '{"es":"Menú QR para un restaurante","en":"QR menu for a restaurant"}',
        '{"es":"Restaurantes","en":"Restaurants"}',
        '{"es":"Los comensales necesitan consultar la carta desde su teléfono y saber cómo contactar al restaurante.","en":"Diners need to check the menu on their phones and find out how to contact the restaurant."}',
        '{"es":"Una carta digital accesible mediante un código QR, con fotos, precios y datos del local actualizables.","en":"A digital menu that opens from a QR code, with photos, prices, and venue information that can be updated."}',
        '[{"es":"Carta con fotos y precios","en":"Menu with photos and prices"},{"es":"Horario y ubicación","en":"Hours and location"},{"es":"Contacto por WhatsApp","en":"WhatsApp contact"}]',
        10
    ),
    (
        'apparel-catalog',
        'negocio',
        '{"es":"Catálogo para una tienda de ropa","en":"Catalog for a clothing shop"}',
        '{"es":"Indumentaria","en":"Apparel"}',
        '{"es":"Quien compra quiere conocer las prendas, tallas y precios disponibles antes de consultar por un producto.","en":"Shoppers want to see styles, sizes, and prices before asking about an item."}',
        '{"es":"Un catálogo organizado por categorías y tallas, con fichas de producto y consultas por WhatsApp.","en":"A catalog organized by category and size, with product pages and WhatsApp inquiries."}',
        '[{"es":"Filtros por categoría y talla","en":"Category and size filters"},{"es":"Fichas con precios y disponibilidad","en":"Product pages with prices and availability"},{"es":"Consultas por WhatsApp","en":"WhatsApp inquiries"}]',
        20
    ),
    (
        'florist-orders',
        'negocio',
        '{"es":"Catálogo y encargos para una floristería","en":"Catalog and orders for a florist"}',
        '{"es":"Floristerías","en":"Florists"}',
        '{"es":"Quien compra necesita elegir un arreglo para una ocasión y especificar cuándo lo necesita.","en":"Customers need to choose an arrangement for an occasion and say when they need it."}',
        '{"es":"Un escaparate por ocasión que reúne los datos del encargo antes de consultar su disponibilidad.","en":"A storefront organized by occasion that collects order details before checking availability."}',
        '[{"es":"Catálogo por ocasión","en":"Catalog by occasion"},{"es":"Fecha y dedicatoria opcionales","en":"Optional date and gift message"},{"es":"Consulta de disponibilidad","en":"Availability inquiry"}]',
        30
    ),
    (
        'apparel-inventory-delivery',
        'custom',
        '{"es":"Inventario y entregas para indumentaria","en":"Inventory and delivery for an apparel business"}',
        '{"es":"Indumentaria","en":"Apparel"}',
        '{"es":"El negocio necesita consultar existencias por talla y color y coordinar la preparación de cada pedido.","en":"The business needs to check stock by size and color and coordinate order preparation."}',
        '{"es":"Un sistema a medida podría vincular inventario, reservas, pagos y entregas según las reglas del negocio.","en":"Custom software could connect stock, reservations, payments, and delivery according to the business’s rules."}',
        '[{"es":"Inventario por talla y color","en":"Stock by size and color"},{"es":"Reservas y estados de pago","en":"Reservations and payment status"},{"es":"Preparación y entrega de pedidos","en":"Order preparation and delivery"}]',
        40
    )
ON CONFLICT (id) DO NOTHING;
