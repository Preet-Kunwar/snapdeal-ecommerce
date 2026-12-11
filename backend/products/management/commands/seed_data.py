from decimal import Decimal
from io import BytesIO

from django.contrib.auth.models import User
from django.core.files.base import ContentFile
from django.core.management.base import BaseCommand
from PIL import Image, ImageDraw

from accounts.models import UserProfile
from orders.models import Order, OrderItem, generate_order_number
from products.models import Category, Product
from wishlist.models import Wishlist


def create_placeholder_image(title, bg_color, accent_color):
    """Generate a clean PNG product image locally using Pillow."""
    img = Image.new("RGB", (600, 450), color=bg_color)
    draw = ImageDraw.Draw(img)

    # Decorative geometric frame
    draw.rectangle([28, 28, 572, 422], outline=accent_color, width=6)
    draw.ellipse([215, 110, 385, 280], fill=accent_color)
    draw.rectangle([160, 315, 440, 365], fill=(255, 255, 255))
    draw.text((180, 332), title[:28], fill=(30, 41, 59))

    buffer = BytesIO()
    img.save(buffer, format="PNG")
    return ContentFile(buffer.getvalue())


class Command(BaseCommand):
    help = "Seed sample users, categories, products, and an initial order."

    def handle(self, *args, **options):
        self.stdout.write("Seeding e-commerce sample data...")

        # 1. Sample Admin User
        admin_user, created = User.objects.get_or_create(
            username="admin",
            defaults={
                "email": "admin@example.com",
                "first_name": "Store",
                "last_name": "Admin",
                "is_staff": True,
                "is_superuser": True,
            },
        )
        if created:
            admin_user.set_password("Admin@123")
            admin_user.save()
        admin_profile, _ = UserProfile.objects.get_or_create(user=admin_user)
        admin_profile.role = UserProfile.ROLE_ADMIN
        admin_profile.phone = "+1-555-0100"
        admin_profile.city = "San Francisco"
        admin_profile.country = "USA"
        admin_profile.save()

        # 2. Sample Customer User
        customer_user, created = User.objects.get_or_create(
            username="customer",
            defaults={
                "email": "customer@example.com",
                "first_name": "Alex",
                "last_name": "Morgan",
            },
        )
        if created:
            customer_user.set_password("Customer@123")
            customer_user.save()
        customer_profile, _ = UserProfile.objects.get_or_create(user=customer_user)
        customer_profile.role = UserProfile.ROLE_CUSTOMER
        customer_profile.phone = "+1-555-0142"
        customer_profile.address = "42 Market Street, Suite 3B"
        customer_profile.city = "Austin"
        customer_profile.postal_code = "78701"
        customer_profile.country = "USA"
        customer_profile.save()

        # 3. Categories
        categories_data = [
            ("Electronics", "Smartphones, audio gear, keyboards, and accessories."),
            ("Fashion", "Everyday apparel, sneakers, and travel bags."),
            ("Home & Kitchen", "Coffee makers, desk lamps, and modern essentials."),
            ("Sports & Fitness", "Training gear, yoga mats, and hydration bottles."),
            ("Books", "Software engineering, design, and technical guides."),
        ]
        categories = {}
        for name, desc in categories_data:
            cat, _ = Category.objects.get_or_create(
                name=name,
                defaults={"description": desc},
            )
            categories[name] = cat

        # 4. Products (12 items across categories for pagination & filtering)
        products_data = [
            {
                "category": "Electronics",
                "name": "Wireless Noise-Cancelling Headphones",
                "brand": "SoundCore",
                "price": Decimal("149.99"),
                "stock": 25,
                "description": (
                    "Over-ear Bluetooth 5.3 headphones with active noise cancellation, "
                    "40-hour battery life, and USB-C fast charging."
                ),
                "colors": ((226, 232, 240), (37, 99, 235)),
            },
            {
                "category": "Electronics",
                "name": "Mechanical RGB Keyboard",
                "brand": "NovaTech",
                "price": Decimal("89.50"),
                "stock": 18,
                "description": (
                    "Compact 75% mechanical keyboard with hot-swappable tactile switches, "
                    "aluminum frame, and customizable backlighting."
                ),
                "colors": ((224, 231, 255), (79, 70, 229)),
            },
            {
                "category": "Electronics",
                "name": "4K USB-C Docking Station",
                "brand": "NovaTech",
                "price": Decimal("64.00"),
                "stock": 30,
                "description": (
                    "8-in-1 aluminum USB-C hub featuring 4K HDMI output, 100W PD charging, "
                    "Gigabit Ethernet, and dual USB 3.2 ports."
                ),
                "colors": ((219, 234, 254), (29, 78, 216)),
            },
            {
                "category": "Fashion",
                "name": "Classic Canvas Travel Backpack",
                "brand": "UrbanWear",
                "price": Decimal("59.99"),
                "stock": 20,
                "description": (
                    "Water-resistant 24L commuter backpack with padded 16-inch laptop sleeve "
                    "and breathable mesh shoulder straps."
                ),
                "colors": ((254, 243, 199), (217, 119, 6)),
            },
            {
                "category": "Fashion",
                "name": "Lightweight Running Sneakers",
                "brand": "StridePro",
                "price": Decimal("112.00"),
                "stock": 14,
                "description": (
                    "Breathable knit running shoes with responsive foam midsole and "
                    "high-traction rubber outsole for road or track."
                ),
                "colors": ((254, 226, 226), (220, 38, 38)),
            },
            {
                "category": "Fashion",
                "name": "Merino Wool Crewneck Sweater",
                "brand": "UrbanWear",
                "price": Decimal("74.00"),
                "stock": 12,
                "description": (
                    "Soft, temperature-regulating extra-fine merino wool sweater designed "
                    "for year-round layering."
                ),
                "colors": ((243, 232, 255), (147, 51, 234)),
            },
            {
                "category": "Home & Kitchen",
                "name": "Pour-Over Gooseneck Kettle",
                "brand": "HomeCraft",
                "price": Decimal("48.50"),
                "stock": 22,
                "description": (
                    "Stainless steel electric kettle with precision gooseneck spout and "
                    "variable temperature presets for coffee and tea."
                ),
                "colors": ((209, 250, 229), (5, 150, 105)),
            },
            {
                "category": "Home & Kitchen",
                "name": "Minimalist LED Desk Lamp",
                "brand": "HomeCraft",
                "price": Decimal("39.99"),
                "stock": 35,
                "description": (
                    "Dimmable architectural desk lamp with adjustable color temperature, "
                    "touch controls, and integrated USB charging port."
                ),
                "colors": ((236, 253, 245), (16, 185, 129)),
            },
            {
                "category": "Sports & Fitness",
                "name": "Non-Slip Natural Cork Yoga Mat",
                "brand": "FitPulse",
                "price": Decimal("54.00"),
                "stock": 16,
                "description": (
                    "Eco-friendly 5mm cork and natural rubber yoga mat offering superior grip "
                    "for stretching, pilates, and home workouts."
                ),
                "colors": ((254, 249, 195), (202, 138, 4)),
            },
            {
                "category": "Sports & Fitness",
                "name": "Insulated Stainless Water Bottle",
                "brand": "FitPulse",
                "price": Decimal("24.99"),
                "stock": 40,
                "description": (
                    "Double-wall vacuum insulated 32oz bottle that keeps drinks cold for 24 hours "
                    "or hot for 12 hours."
                ),
                "colors": ((207, 250, 254), (8, 145, 178)),
            },
            {
                "category": "Books",
                "name": "Full-Stack Web APIs with Django",
                "brand": "TechPress",
                "price": Decimal("34.99"),
                "stock": 28,
                "description": (
                    "Practical guide covering Django ORM relationships, DRF serializers, "
                    "JWT authentication, and automated testing."
                ),
                "colors": ((241, 245, 249), (51, 65, 85)),
            },
            {
                "category": "Books",
                "name": "Modern React Patterns",
                "brand": "TechPress",
                "price": Decimal("32.50"),
                "stock": 0,
                "description": (
                    "Hands-on handbook for building scalable React applications with Hooks, "
                    "Context API, and component testing."
                ),
                "colors": ((224, 242, 254), (2, 132, 199)),
            },
        ]

        created_products = []
        for idx, item in enumerate(products_data, start=1):
            product, _ = Product.objects.get_or_create(
                name=item["name"],
                defaults={
                    "category": categories[item["category"]],
                    "brand": item["brand"],
                    "price": item["price"],
                    "stock": item["stock"],
                    "is_available": True,
                    "description": item["description"],
                },
            )
            if not product.image:
                bg_color, accent_color = item["colors"]
                img_file = create_placeholder_image(item["name"], bg_color, accent_color)
                product.image.save(f"product_{idx}.png", img_file, save=True)
            created_products.append(product)

        # 5. Sample wishlist & sample order for customer
        wishlist, _ = Wishlist.objects.get_or_create(user=customer_user)
        if wishlist.products.count() == 0 and len(created_products) >= 2:
            wishlist.products.add(created_products[0], created_products[3])

        if not Order.objects.filter(user=customer_user).exists() and len(created_products) >= 2:
            p1, p2 = created_products[0], created_products[6]
            total = p1.price + (p2.price * 2)
            order = Order.objects.create(
                user=customer_user,
                order_number=generate_order_number(),
                status=Order.STATUS_CONFIRMED,
                total_amount=total,
                shipping_address=customer_profile.address,
                shipping_city=customer_profile.city,
                shipping_postal_code=customer_profile.postal_code,
                shipping_country=customer_profile.country,
                phone=customer_profile.phone,
                notes="Leave package at front reception.",
            )
            OrderItem.objects.create(
                order=order,
                product=p1,
                product_name=p1.name,
                product_price=p1.price,
                quantity=1,
                subtotal=p1.price,
            )
            OrderItem.objects.create(
                order=order,
                product=p2,
                product_name=p2.name,
                product_price=p2.price,
                quantity=2,
                subtotal=p2.price * 2,
            )

        self.stdout.write(
            self.style.SUCCESS(
                "Seed completed! Admin: admin / Admin@123 | Customer: customer / Customer@123"
            )
        )
