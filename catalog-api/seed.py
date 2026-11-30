"""
Script de Seed idempotente para poblar el catálogo gourmet con categorías, marcas,
productos, modalidades de venta (Unidad / Caja / Porción), precios, stock y promociones.
Valida cada instancia con full_clean() antes de guardar.
"""

import os
import sys
from datetime import timedelta
from decimal import Decimal
import django
from django.utils import timezone

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "catalog.settings")
django.setup()

from products.models import (  # noqa: E402
    Brand,
    Category,
    Price,
    Product,
    ProductImage,
    ProductSaleMode,
    Promotion,
    Stock,
)


def _save_validated(instance: django.db.models.Model) -> None:
    instance.full_clean()
    instance.save()


def _upsert_category(name: str, description: str) -> Category:
    cat = Category.objects.filter(name=name).first()
    if not cat:
        cat = Category(name=name, description=description, is_active=True)
    else:
        cat.description = description
        cat.is_active = True
    _save_validated(cat)
    return cat


def _upsert_brand(name: str, description: str = "") -> Brand:
    brand = Brand.objects.filter(name=name).first()
    if not brand:
        brand = Brand(name=name, description=description, is_active=True)
    else:
        if description:
            brand.description = description
        brand.is_active = True
    _save_validated(brand)
    return brand


def _upsert_product_with_modes(
    *,
    category: Category,
    brand: Brand,
    name: str,
    description: str,
    image_url: str,
    modes: list[tuple[str, int, str, int]],
) -> Product:
    product = Product.objects.filter(name=name).first()
    if not product:
        product = Product(
            category=category,
            brand=brand,
            name=name,
            description=description,
            is_active=True,
        )
    else:
        product.category = category
        product.brand = brand
        product.description = description
        product.is_active = True
    _save_validated(product)

    primary_img = product.images.filter(is_primary=True).first() or product.images.first()
    if not primary_img:
        primary_img = ProductImage(
            product=product,
            url=image_url,
            is_primary=True,
            display_order=0,
        )
    else:
        primary_img.url = image_url
        primary_img.is_primary = True
    _save_validated(primary_img)

    now = timezone.now()
    for mode_type, units, price_str, stock_qty in modes:
        sm = ProductSaleMode.objects.filter(product=product, type=mode_type).first()
        if not sm:
            sm = ProductSaleMode(
                product=product,
                type=mode_type,
                units_per_package=units,
                is_active=True,
            )
        else:
            sm.units_per_package = units
            sm.is_active = True
        _save_validated(sm)

        active_price = sm.prices.filter(is_active=True).order_by("-valid_from").first()
        target_amount = Decimal(price_str)
        if not active_price or active_price.amount != target_amount:
            sm.prices.filter(is_active=True).update(is_active=False)
            new_price = Price(
                sale_mode=sm,
                amount=target_amount,
                valid_from=now,
                is_active=True,
            )
            _save_validated(new_price)

        stock_obj = Stock.objects.filter(sale_mode=sm).first()
        if not stock_obj:
            stock_obj = Stock(sale_mode=sm, quantity=stock_qty)
        else:
            stock_obj.quantity = stock_qty
        _save_validated(stock_obj)

    return product


def run(allow_remote: bool = False) -> None:
    db_mode = os.getenv("DB_MODE", "local").strip().lower()
    is_on_render = bool(os.getenv("RENDER") or os.getenv("RENDER_EXTERNAL_HOSTNAME"))
    if (is_on_render or db_mode == "render") and not allow_remote:
        print(
            "⛔ [PROTECCIÓN] DB_MODE apunta a 'render'. "
            "Para poblar de forma aditiva sin borrar registros existentes, ejecuta: python seed.py --allow-remote"
        )
        return

    print("1. Cargando categorías del catálogo...")
    cat_vinos = _upsert_category(
        "Vinos",
        "Vinos tintos, blancos de guarda y cortes de autor de viñedos seleccionados.",
    )
    cat_espumantes = _upsert_category(
        "Espumantes y Champagne",
        "Champagnes franceses y espumantes método tradicional de alta gama.",
    )
    cat_licores = _upsert_category(
        "Licores y Espirituosas",
        "Whiskies escoceses single malt, blends de guarda y destilados botánicos.",
    )
    cat_deli = _upsert_category(
        "Delicatessen",
        "Quesos afinados en cava, jamones ibéricos de bellota y conservas gourmet.",
    )
    cat_cofres = _upsert_category(
        "Cofres y Estuches",
        "Estuches de madera noble y selecciones de maridaje listas para obsequiar.",
    )

    print("2. Cargando bodegas y marcas...")
    b_rutini = _upsert_brand("Rutini Wines", "Bodega histórica de Valle de Uco, Mendoza.")
    b_catena = _upsert_brand("Catena Zapata", "Pioneros de la vitivinicultura de altura en Mendoza.")
    b_zuccardi = _upsert_brand("Familia Zuccardi", "Vinos de paraje y terruño del Valle de Uco.")
    b_aleanna = _upsert_brand("Bodega Aleanna", "Proyecto de autor de Alejandro Vigil y Adrianna Catena.")
    b_bosca = _upsert_brand("Luigi Bosca", "Tradición vitivinícola de Luján de Cuyo desde 1901.")
    b_salentein = _upsert_brand("Bodegas Salentein", "Corazón del Valle de Uco.")
    b_baronb = _upsert_brand("Baron B", "Espumantes argentinos de corte francés.")
    b_chandon = _upsert_brand("Bodegas Chandon", "Especialistas en burbujas de altura.")
    b_moet = _upsert_brand("Moët & Chandon", "Maison fundada en Épernay en 1743.")
    b_jw = _upsert_brand("Johnnie Walker", "Casa escocesa de blended scotch whisky.")
    b_macallan = _upsert_brand("The Macallan", "Single Malt Scotch Whisky de Speyside.")
    b_apostoles = _upsert_brand("Príncipe de los Apóstoles", "Destilados botánicos argentinos.")
    b_joselito = _upsert_brand("Joselito", "referente mundial en ibéricos y afinado artesanal.")
    b_atelier = _upsert_brand("Atelier Fromager", "Selección de quesos de guarda.")
    b_tgg = _upsert_brand("Tu Gusto Gourmet", "Curaduría exclusiva de la casa.")

    print("3. Cargando productos, modalidades, precios y stock...")
    catalog_specs = [
        (
            cat_vinos,
            b_rutini,
            "Rutini Cabernet Malbec",
            "Vino tinto elegante con notas de frutos rojos maduros, vainilla y crianza en roble francés. Ideal para carnes rojas y pastas trufadas.",
            "https://images.unsplash.com/photo-1586370434639-0fe43b2d32e6?q=80&w=900&auto=format&fit=crop",
            [("Unidad", 1, "18500.00", 48), ("Caja (6 un.)", 6, "105000.00", 12)],
        ),
        (
            cat_vinos,
            b_catena,
            "Catena Zapata Malbec Argentino",
            "Ícono de la vitivinicultura argentina elaborado con uvas de viñedos históricos. Aromas intensos a cassis, violetas y moca.",
            "https://images.unsplash.com/photo-1584916201218-f4242ceb4809?q=80&w=900&auto=format&fit=crop",
            [("Unidad", 1, "115000.00", 18), ("Caja (6 un.)", 6, "655000.00", 4)],
        ),
        (
            cat_vinos,
            b_zuccardi,
            "Zuccardi Aluvional Gualtallary",
            "Malbec profundo del Valle de Uco con marcada mineralidad, notas de tiza, frutas negras y gran potencial de guarda.",
            "https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?q=80&w=900&auto=format&fit=crop",
            [("Unidad", 1, "145000.00", 12), ("Caja (6 un.)", 6, "825000.00", 3)],
        ),
        (
            cat_licores,
            b_jw,
            "Johnnie Walker Blue Label",
            "Blend escocés extraordinario creado con algunos de los whiskies más raros de Escocia. Notas de miel, avellanas y humo sutil.",
            "https://images.unsplash.com/photo-1527661591475-527312dd65f5?q=80&w=900&auto=format&fit=crop",
            [("Unidad", 1, "320000.00", 7)],
        ),
        (
            cat_deli,
            b_joselito,
            "Queso Manchego Curado Añejo",
            "Auténtico queso manchego de leche cruda de oveja con maduración superior a 12 meses. Textura firme y retrogusto persistente.",
            "https://images.unsplash.com/photo-1486297678162-eb2a19b0a32d?q=80&w=900&auto=format&fit=crop",
            [("Porción 250g", 1, "25000.00", 24)],
        ),
        (
            cat_vinos,
            b_aleanna,
            "El Enemigo Cabernet Franc",
            "Cabernet Franc de Gualtallary con notas especiadas, pimiento asado sutil, fruta negra fresca y crianza en foudres centenarios.",
            "https://images.unsplash.com/photo-1553361371-9b22f78e8b1d?q=80&w=900&auto=format&fit=crop",
            [("Unidad", 1, "28500.00", 36), ("Caja (6 un.)", 6, "162000.00", 9)],
        ),
        (
            cat_vinos,
            b_bosca,
            "Luigi Bosca De Sangre Malbec DOC",
            "Malbec de Luján de Cuyo con Denominación de Origen Controlada. Taninos firmes, ciruela madura y notas de cacao amargo.",
            "https://images.unsplash.com/photo-1506377247377-2a5b3b417ebb?q=80&w=900&auto=format&fit=crop",
            [("Unidad", 1, "24000.00", 40), ("Caja (6 un.)", 6, "136000.00", 10)],
        ),
        (
            cat_vinos,
            b_catena,
            "Angélica Zapata Chardonnay Alta",
            "Blanco de guarda untuoso y complejo proveniente de Gualtallary, con notas cítricas, durazno blanco y manteca avellanada.",
            "https://images.unsplash.com/photo-1568213816046-0ee1c42bd559?q=80&w=900&auto=format&fit=crop",
            [("Unidad", 1, "34000.00", 22), ("Caja (6 un.)", 6, "192000.00", 5)],
        ),
        (
            cat_vinos,
            b_salentein,
            "Salentein Numina Gran Corte",
            "Blend de altura de Malbec, Cabernet Sauvignon, Merlot, Cabernet Franc y Petit Verdot con 16 meses en barrica de roble francés.",
            "https://images.unsplash.com/photo-1474722883778-792e7990302f?q=80&w=900&auto=format&fit=crop",
            [("Unidad", 1, "31500.00", 28), ("Caja (6 un.)", 6, "178000.00", 6)],
        ),
        (
            cat_espumantes,
            b_baronb,
            "Baron B Extra Brut Cuvée Especial",
            "Espumante elaborado con Chardonnay y Pinot Noir de altura, reposado sobre levaduras para lograr burbujas finas y notas de brioche.",
            "https://images.unsplash.com/photo-1594498653385-d5172c532c00?q=80&w=900&auto=format&fit=crop",
            [("Unidad", 1, "32000.00", 30), ("Caja (6 un.)", 6, "182000.00", 8)],
        ),
        (
            cat_espumantes,
            b_chandon,
            "Chandon Rosé Cuvée Réserve",
            "Espumante rosado fresco y sedoso con delicados aromas de frutilla, cereza y flores blancas.",
            "https://images.unsplash.com/photo-1578911373434-0cb395d2cbfb?q=80&w=900&auto=format&fit=crop",
            [("Unidad", 1, "19500.00", 35), ("Caja (6 un.)", 6, "110000.00", 9)],
        ),
        (
            cat_espumantes,
            b_moet,
            "Moët & Chandon Impérial Brut",
            "Champagne francés emblemático de paladar vibrante con manzana verde, flores blancas y notas minerales elegantes.",
            "https://images.unsplash.com/photo-1547595628-c61a29f496f0?q=80&w=900&auto=format&fit=crop",
            [("Unidad", 1, "135000.00", 10)],
        ),
        (
            cat_licores,
            b_macallan,
            "The Macallan Double Cask 12 Years",
            "Single Malt madurado 12 años en barricas de roble americano y europeo sazonadas con jerez Oloroso. Notas de caramelo, cítricos y especias.",
            "https://images.unsplash.com/photo-1569529465841-dfecdab7503b?q=80&w=900&auto=format&fit=crop",
            [("Unidad", 1, "195000.00", 9)],
        ),
        (
            cat_licores,
            b_apostoles,
            "Gin Príncipe de los Apóstoles Mate",
            "Gin artesanal argentino destilado con yerba mate, eucalipto, peperina, pomelo rosado y bayas de enebro patagónico.",
            "https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?q=80&w=900&auto=format&fit=crop",
            [("Unidad", 1, "22500.00", 26), ("Caja (6 un.)", 6, "126000.00", 6)],
        ),
        (
            cat_deli,
            b_joselito,
            "Jamón Ibérico de Bellota 100%",
            "Fetas cortadas a cuchillo de jamón ibérico de bellota con más de 36 meses de curación natural en bodega.",
            "https://images.unsplash.com/photo-1544025162-d76694265947?q=80&w=900&auto=format&fit=crop",
            [("Porción 250g", 1, "42000.00", 16)],
        ),
        (
            cat_deli,
            b_atelier,
            "Queso Brie Fermier Trufado",
            "Queso de pasta blanda y corteza florida relleno con crema artesanal de trufa negra de invierno.",
            "https://images.unsplash.com/photo-1452195100486-9cc805987862?q=80&w=900&auto=format&fit=crop",
            [("Porción 250g", 1, "18900.00", 20)],
        ),
        (
            cat_cofres,
            b_tgg,
            "Cofre Gran Reserva Malbec & Ibérico",
            "Estuche de madera lustrada con 1 Catena Zapata Malbec Argentino, 1 Queso Manchego Curado Añejo y 1 selección de Ibérico de Bellota.",
            "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?q=80&w=900&auto=format&fit=crop",
            [("Unidad", 1, "168000.00", 8)],
        ),
        (
            cat_cofres,
            b_tgg,
            "Dúo Degustación Valle de Uco",
            "Estuche de regalo con 1 El Enemigo Cabernet Franc y 1 Angélica Zapata Chardonnay Alta con tarjeta de notas de cata.",
            "https://images.unsplash.com/photo-1560512823-829485b8bf24?q=80&w=900&auto=format&fit=crop",
            [("Estuche x2", 2, "64000.00", 14)],
        ),
    ]

    created_products: list[Product] = []
    for cat, brand, name, desc, img_url, modes in catalog_specs:
        prod = _upsert_product_with_modes(
            category=cat,
            brand=brand,
            name=name,
            description=desc,
            image_url=img_url,
            modes=modes,
        )
        created_products.append(prod)

    print("4. Configurando promociones activas...")
    now = timezone.now()
    promo = Promotion.objects.filter(name="Selección Cava de Invierno").first()
    if not promo:
        promo = Promotion(
            name="Selección Cava de Invierno",
            description="10% de bonificación en etiquetas seleccionadas de Valle de Uco.",
            discount_type="PERCENTAGE",
            discount_value=Decimal("10.00"),
            starts_at=now - timedelta(days=2),
            ends_at=now + timedelta(days=30),
            is_active=True,
        )
        _save_validated(promo)
        promo.products.set(created_products[:4])

    print(
        f"✅ Catálogo actualizado con éxito: {Category.objects.count()} categorías, "
        f"{Brand.objects.count()} marcas y {Product.objects.count()} productos."
    )


if __name__ == "__main__":
    allow = "--allow-remote" in sys.argv
    run(allow_remote=allow)
