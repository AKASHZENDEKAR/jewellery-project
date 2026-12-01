from decimal import Decimal
from django.core.management.base import BaseCommand
from store.models import Category, Product


MAIN_CATEGORIES = [
    {
        'name': 'Gold Ornaments',
        'slug': 'gold-ornaments',
        'description': 'Timeless 22K hallmark gold craftsmanship inspired by royal heritage.',
        'image': 'categories/gold-ornaments.jpg',
    },
    {
        'name': 'Silver Ornaments',
        'slug': 'silver-ornaments',
        'description': 'Pure 925 sterling silver pieces crafted for everyday elegance.',
        'image': 'categories/silver-ornaments.jpg',
    },
    {
        'name': 'Diamond Jewellery',
        'slug': 'diamond-jewellery',
        'description': 'Ethically sourced, certified brilliant-cut diamonds set in fine gold.',
        'image': 'categories/diamond-jewellery.jpg',
    },
]

SUBCATEGORIES = [
    # Gold
    ('Gold necklaces', 'gold-necklaces', 'gold-ornaments', 'Handcrafted 22K gold chokers, collars, and heritage necklaces.'),
    ('Gold rings', 'gold-rings', 'gold-ornaments', 'Classic gold bands and statement motif rings.'),
    ('Gold earrings', 'gold-earrings', 'gold-ornaments', 'Temple jhumkas, drops, and sculpted gold studs.'),
    ('Gold bracelets', 'gold-bracelets', 'gold-ornaments', 'Carved gold bangles, kadas, and link bracelets.'),
    # Silver
    ('Silver chains', 'silver-chains', 'silver-ornaments', 'Fine 925 sterling silver chains and pendant pairings.'),
    ('Silver rings', 'silver-rings', 'silver-ornaments', 'Minimalist and artisan-carved 925 silver rings.'),
    ('Silver bracelets', 'silver-bracelets', 'silver-ornaments', 'Sleek sterling silver cuffs and delicate chain bracelets.'),
    ('Silver anklets', 'silver-anklets', 'silver-ornaments', 'Traditional and contemporary sterling silver anklets.'),
    # Diamond
    ('Diamond rings', 'diamond-rings', 'diamond-jewellery', 'Solitaire engagement rings and eternity diamond bands.'),
    ('Diamond necklaces', 'diamond-necklaces', 'diamond-jewellery', 'Radiant diamond tennis necklaces and bridal collars.'),
    ('Diamond earrings', 'diamond-earrings', 'diamond-jewellery', 'Precision-cut diamond studs and drop earrings.'),
    ('Diamond pendants', 'diamond-pendants', 'diamond-jewellery', 'Delicate solitaire and halo diamond pendants.'),
]

SAMPLE_PRODUCTS = [
    {
        'name': 'Classic Gold Necklace',
        'slug': 'classic-gold-necklace',
        'sku': 'AUR-GLD-001',
        'category_slug': 'gold-necklaces',
        'metal_type': 'Gold',
        'description': 'A timeless 22K yellow gold collar necklace featuring delicate filigree detailing and a luminous satin finish, crafted for weddings and heirloom gifting.',
        'price': Decimal('68500.00'),
        'stock': 8,
        'image': 'products/classic-gold-necklace.jpg',
        'extra_images': '/media/products/gold-temple-earrings.jpg',
        'is_featured': True,
        'is_new_arrival': False,
        'is_best_seller': True,
    },
    {
        'name': 'Traditional Gold Bangles',
        'slug': 'traditional-gold-bangles',
        'sku': 'AUR-GLD-002',
        'category_slug': 'gold-bracelets',
        'metal_type': 'Gold',
        'description': 'Matched pair of 22K solid gold carved bangles with classic floral motif engraving and secure hinged clasp.',
        'price': Decimal('82000.00'),
        'stock': 6,
        'image': 'products/traditional-gold-bangles.jpg',
        'extra_images': '/media/products/classic-gold-necklace.jpg',
        'is_featured': True,
        'is_new_arrival': False,
        'is_best_seller': True,
    },
    {
        'name': 'Gold Temple Earrings',
        'slug': 'gold-temple-earrings',
        'sku': 'AUR-GLD-003',
        'category_slug': 'gold-earrings',
        'metal_type': 'Gold',
        'description': 'Artisan 22K gold temple jhumka drop earrings adorned with subtle crimson accents and hand-beaded gold drops.',
        'price': Decimal('44500.00'),
        'stock': 10,
        'image': 'products/gold-temple-earrings.jpg',
        'extra_images': '/media/products/classic-gold-necklace.jpg',
        'is_featured': True,
        'is_new_arrival': True,
        'is_best_seller': False,
    },
    {
        'name': 'Royal Heritage Gold Band Ring',
        'slug': 'royal-heritage-gold-band-ring',
        'sku': 'AUR-GLD-004',
        'category_slug': 'gold-rings',
        'metal_type': 'Gold',
        'description': 'Sculpted 22K hallmarked yellow gold ring with brushed matte center and mirror-polished beveled edges.',
        'price': Decimal('29800.00'),
        'stock': 12,
        'image': 'products/royal-heritage-gold-ring.jpg',
        'extra_images': '',
        'is_featured': False,
        'is_new_arrival': True,
        'is_best_seller': False,
    },
    {
        'name': 'Silver Anklet',
        'slug': 'silver-anklet',
        'sku': 'AUR-SLV-001',
        'category_slug': 'silver-anklets',
        'metal_type': 'Silver',
        'description': 'Graceful 925 sterling silver anklet crafted with fine braided links and gentle handcrafted ghungroo bells.',
        'price': Decimal('3400.00'),
        'stock': 20,
        'image': 'products/silver-anklet.jpg',
        'extra_images': '/media/products/silver-bracelet.jpg',
        'is_featured': False,
        'is_new_arrival': False,
        'is_best_seller': True,
    },
    {
        'name': 'Silver Bracelet',
        'slug': 'silver-bracelet',
        'sku': 'AUR-SLV-002',
        'category_slug': 'silver-bracelets',
        'metal_type': 'Silver',
        'description': 'Modern 925 sterling silver link bracelet with a rhodium anti-tarnish finish for effortless everyday wear.',
        'price': Decimal('4250.00'),
        'stock': 15,
        'image': 'products/silver-bracelet.jpg',
        'extra_images': '/media/products/silver-pendant.jpg',
        'is_featured': True,
        'is_new_arrival': True,
        'is_best_seller': False,
    },
    {
        'name': 'Silver Pendant',
        'slug': 'silver-pendant',
        'sku': 'AUR-SLV-003',
        'category_slug': 'silver-chains',
        'metal_type': 'Silver',
        'description': 'Minimalist 925 sterling silver teardrop pendant paired with an 18-inch diamond-cut box chain.',
        'price': Decimal('2950.00'),
        'stock': 18,
        'image': 'products/silver-pendant.jpg',
        'extra_images': '/media/products/silver-bracelet.jpg',
        'is_featured': True,
        'is_new_arrival': False,
        'is_best_seller': True,
    },
    {
        'name': 'Sterling Silver Signet Ring',
        'slug': 'sterling-silver-signet-ring',
        'sku': 'AUR-SLV-004',
        'category_slug': 'silver-rings',
        'metal_type': 'Silver',
        'description': 'Hand-finished 925 sterling silver textured band ring with subtle oxidized grooves.',
        'price': Decimal('2450.00'),
        'stock': 14,
        'image': 'products/sterling-silver-ring.jpg',
        'extra_images': '',
        'is_featured': False,
        'is_new_arrival': True,
        'is_best_seller': False,
    },
    {
        'name': 'Diamond Engagement Ring',
        'slug': 'diamond-engagement-ring',
        'sku': 'AUR-DMD-001',
        'category_slug': 'diamond-rings',
        'metal_type': 'Diamond',
        'description': 'Certified 1.0-carat brilliant-cut solitaire diamond in an 18K gold four-prong cathedral setting.',
        'price': Decimal('125000.00'),
        'stock': 5,
        'image': 'products/diamond-engagement-ring.jpg',
        'extra_images': '/media/products/diamond-necklace.jpg,/media/products/diamond-stud-earrings.jpg',
        'is_featured': True,
        'is_new_arrival': False,
        'is_best_seller': True,
    },
    {
        'name': 'Diamond Necklace',
        'slug': 'diamond-necklace',
        'sku': 'AUR-DMD-002',
        'category_slug': 'diamond-necklaces',
        'metal_type': 'Diamond',
        'description': 'Luminous graduated tennis necklace featuring VS-clarity round brilliant diamonds set in 18K white gold.',
        'price': Decimal('185000.00'),
        'stock': 4,
        'image': 'products/diamond-necklace.jpg',
        'extra_images': '/media/products/diamond-stud-earrings.jpg',
        'is_featured': True,
        'is_new_arrival': True,
        'is_best_seller': False,
    },
    {
        'name': 'Diamond Stud Earrings',
        'slug': 'diamond-stud-earrings',
        'sku': 'AUR-DMD-003',
        'category_slug': 'diamond-earrings',
        'metal_type': 'Diamond',
        'description': 'Classic matched pair of round solitaire diamond stud earrings in 18K white gold with screw-back posts.',
        'price': Decimal('54000.00'),
        'stock': 9,
        'image': 'products/diamond-stud-earrings.jpg',
        'extra_images': '/media/products/diamond-pendant.jpg',
        'is_featured': False,
        'is_new_arrival': False,
        'is_best_seller': True,
    },
    {
        'name': 'Solitaire Halo Diamond Pendant',
        'slug': 'solitaire-halo-diamond-pendant',
        'sku': 'AUR-DMD-004',
        'category_slug': 'diamond-pendants',
        'metal_type': 'Diamond',
        'description': 'Delicate round diamond framed by a micro-pave halo suspended on an 18K gold cable chain.',
        'price': Decimal('46500.00'),
        'stock': 7,
        'image': 'products/diamond-pendant.jpg',
        'extra_images': '/media/products/diamond-stud-earrings.jpg',
        'is_featured': False,
        'is_new_arrival': True,
        'is_best_seller': False,
    },
]


class Command(BaseCommand):
    help = 'Seed Aurelia Jewellery main categories, subcategories, and sample products into MongoDB.'

    def handle(self, *args, **options):
        parent_map = {}
        for item in MAIN_CATEGORIES:
            category, created = Category.objects.update_or_create(
                slug=item['slug'],
                defaults={
                    'name': item['name'],
                    'parent': None,
                    'description': item['description'],
                    'image': item['image'],
                },
            )
            parent_map[item['slug']] = category
            action = 'Created' if created else 'Updated'
            self.stdout.write(f'{action} main category: {category.name}')

        category_map = dict(parent_map)
        for name, slug, parent_slug, desc in SUBCATEGORIES:
            category, created = Category.objects.update_or_create(
                slug=slug,
                defaults={
                    'name': name,
                    'parent': parent_map[parent_slug],
                    'description': desc,
                },
            )
            category_map[slug] = category
            action = 'Created' if created else 'Updated'
            self.stdout.write(f'{action} subcategory: {category.parent.name} > {category.name}')

        for item in SAMPLE_PRODUCTS:
            category = category_map[item['category_slug']]
            product, created = Product.objects.update_or_create(
                sku=item['sku'],
                defaults={
                    'name': item['name'],
                    'slug': item['slug'],
                    'category': category,
                    'metal_type': item['metal_type'],
                    'description': item['description'],
                    'price': item['price'],
                    'stock': item['stock'],
                    'image': item['image'],
                    'extra_images': item['extra_images'],
                    'is_featured': item['is_featured'],
                    'is_new_arrival': item['is_new_arrival'],
                    'is_best_seller': item['is_best_seller'],
                },
            )
            action = 'Created' if created else 'Updated'
            self.stdout.write(f'{action} product: {product.name} ({product.sku})')

        self.stdout.write(
            self.style.SUCCESS(
                f'Seeding complete: {Category.objects.count()} categories, {Product.objects.count()} products.'
            )
        )
