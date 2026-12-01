import uuid
from decimal import Decimal
from django.conf import settings
from django.contrib.auth import authenticate
from django.contrib.auth.models import User
from django.db import connection
from django.shortcuts import get_object_or_404
from django.utils import timezone
from rest_framework import status
from rest_framework.authtoken.models import Token
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from .models import (
    Cart,
    CartItem,
    Category,
    CustomerProfile,
    Order,
    OrderItem,
    Payment,
    Product,
    Wishlist,
)
from .permissions import IsAdminStaff
from .serializers import (
    AdminCategoryWriteSerializer,
    AdminProductWriteSerializer,
    CartItemSerializer,
    CategorySerializer,
    CheckoutSerializer,
    OrderSerializer,
    ProductSerializer,
    ProfileUpdateSerializer,
    RegisterSerializer,
    UserSerializer,
    WishlistSerializer,
    generate_unique_slug,
    to_decimal,
)


@api_view(['GET'])
def api_root(request):
    """Friendly root endpoint so opening port 8000 directly shows useful API info."""
    return Response({
        'service': 'Aurelia Jewellery API',
        'health_endpoint': '/api/health/',
        'categories_endpoint': '/api/categories/',
        'products_endpoint': '/api/products/',
        'admin_panel': '/admin/',
        'storefront_url': 'http://localhost:5173',
    })


@api_view(['GET'])
def health_check(request):
    """Verify Django, DRF, and active database connectivity."""
    db_engine = settings.DATABASES['default']['ENGINE']
    db_name = str(settings.DATABASES['default']['NAME'])
    db_connected = False
    db_error = None

    try:
        connection.ensure_connection()
        db_connected = connection.is_usable()
    except Exception as exc:
        db_error = str(exc)

    http_status = status.HTTP_200_OK if db_connected else status.HTTP_503_SERVICE_UNAVAILABLE
    return Response(
        {
            'status': 'ok' if db_connected else 'error',
            'service': 'Aurelia Jewellery API',
            'database_engine': db_engine,
            'database_name': db_name,
            'database_connected': db_connected,
            'error': db_error,
        },
        status=http_status,
    )


@api_view(['GET'])
def category_list(request):
    """Return main categories (with nested subcategories) or all categories."""
    main_only = request.query_params.get('main_only', 'true').lower() == 'true'
    if main_only:
        categories = Category.objects.filter(parent__isnull=True)
    else:
        categories = Category.objects.all()
    serializer = CategorySerializer(categories, many=True)
    return Response(serializer.data)


@api_view(['GET'])
def category_detail(request, slug_or_id):
    """Return a single category by slug or ID along with its matching products."""
    if str(slug_or_id).isdigit():
        category = get_object_or_404(Category, id=int(slug_or_id))
    else:
        category = get_object_or_404(Category, slug=slug_or_id)

    child_ids = list(Category.objects.filter(parent_id=category.id).values_list('id', flat=True))
    target_ids = [category.id] + child_ids
    products = Product.objects.filter(category_id__in=target_ids)

    return Response({
        'category': CategorySerializer(category).data,
        'products': ProductSerializer(products, many=True).data,
    })


@api_view(['GET'])
def product_list(request):
    """List jewellery products with optional search, category, metal, collection flags, and sorting."""
    queryset = Product.objects.all()

    metal = request.query_params.get('metal', '').strip()
    if metal:
        queryset = queryset.filter(metal_type__iexact=metal)

    category_param = request.query_params.get('category', '').strip()
    if category_param:
        if category_param.isdigit():
            cat_obj = Category.objects.filter(id=int(category_param)).first()
        else:
            cat_obj = Category.objects.filter(slug=category_param).first()

        if cat_obj:
            child_ids = list(Category.objects.filter(parent_id=cat_obj.id).values_list('id', flat=True))
            queryset = queryset.filter(category_id__in=[cat_obj.id] + child_ids)
        else:
            return Response([])

    # Safe boolean filters compatible with Djongo (__in=[True])
    if request.query_params.get('featured', '').lower() == 'true':
        queryset = queryset.filter(is_featured__in=[True])
    if request.query_params.get('new_arrival', '').lower() == 'true':
        queryset = queryset.filter(is_new_arrival__in=[True])
    if request.query_params.get('best_seller', '').lower() == 'true':
        queryset = queryset.filter(is_best_seller__in=[True])

    sort_by = request.query_params.get('sort', 'newest').strip()
    if sort_by == 'price_asc':
        queryset = queryset.order_by('price')
    elif sort_by == 'price_desc':
        queryset = queryset.order_by('-price')
    else:
        queryset = queryset.order_by('-created_at')

    # Apply search in Python across name, description, and SKU to avoid Djongo Q() OR bugs
    search_query = request.query_params.get('search', '').strip().lower()
    products = list(queryset)
    if search_query:
        products = [
            p for p in products
            if search_query in p.name.lower()
            or search_query in p.description.lower()
            or search_query in p.sku.lower()
            or search_query in p.metal_type.lower()
        ]

    serializer = ProductSerializer(products, many=True)
    return Response(serializer.data)


@api_view(['GET'])
def product_detail(request, slug_or_id):
    """Return full details for a single jewellery piece by slug or numeric ID."""
    if str(slug_or_id).isdigit():
        product = get_object_or_404(Product, id=int(slug_or_id))
    else:
        product = get_object_or_404(Product, slug=slug_or_id)

    serializer = ProductSerializer(product)
    return Response(serializer.data)


@api_view(['POST'])
def register_view(request):
    """Register a new customer with hashed password, profile, cart, and auth token."""
    serializer = RegisterSerializer(data=request.data)
    if not serializer.is_valid():
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    data = serializer.validated_data
    user = User.objects.create_user(
        username=data['username'],
        email=data['email'],
        password=data['password'],
        first_name=data.get('first_name', '').strip(),
        last_name=data.get('last_name', '').strip(),
    )
    CustomerProfile.objects.create(
        user=user,
        phone=data.get('phone', '').strip(),
    )
    Cart.objects.create(user=user)
    token, _ = Token.objects.get_or_create(user=user)

    return Response(
        {
            'message': 'Registration successful.',
            'token': token.key,
            'user': UserSerializer(user).data,
        },
        status=status.HTTP_201_CREATED,
    )


@api_view(['POST'])
def login_view(request):
    """Authenticate customer or admin by username or email and return an auth token."""
    identifier = str(request.data.get('username', '')).strip()
    password = str(request.data.get('password', ''))

    if not identifier or not password:
        return Response(
            {'detail': 'Username (or email) and password are required.'},
            status=status.HTTP_400_BAD_REQUEST,
        )

    matched_user = None
    for candidate in User.objects.all():
        if candidate.username.lower() == identifier.lower() or (
            candidate.email and candidate.email.lower() == identifier.lower()
        ):
            matched_user = candidate
            break

    if not matched_user:
        return Response(
            {'detail': 'Invalid username/email or password.'},
            status=status.HTTP_401_UNAUTHORIZED,
        )

    user = authenticate(username=matched_user.username, password=password)
    if user is None:
        return Response(
            {'detail': 'Invalid username/email or password.'},
            status=status.HTTP_401_UNAUTHORIZED,
        )

    if not user.is_active:
        return Response(
            {'detail': 'This account is inactive.'},
            status=status.HTTP_403_FORBIDDEN,
        )

    token, _ = Token.objects.get_or_create(user=user)
    return Response({
        'message': 'Login successful.',
        'token': token.key,
        'user': UserSerializer(user).data,
    })


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def logout_view(request):
    """Invalidate the current user's auth token."""
    Token.objects.filter(user_id=request.user.id).delete()
    return Response({'message': 'Logged out successfully.'})


@api_view(['GET', 'PUT', 'PATCH'])
@permission_classes([IsAuthenticated])
def me_view(request):
    """Retrieve or update the currently authenticated user's profile."""
    user = request.user
    if request.method == 'GET':
        return Response(UserSerializer(user).data)

    serializer = ProfileUpdateSerializer(data=request.data, partial=True)
    if not serializer.is_valid():
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    data = serializer.validated_data
    new_email = data.get('email')
    if new_email is not None:
        cleaned_email = new_email.strip().lower()
        for existing in User.objects.all():
            if existing.id != user.id and existing.email and existing.email.lower() == cleaned_email:
                return Response(
                    {'email': ['Another account already uses this email.']},
                    status=status.HTTP_400_BAD_REQUEST,
                )
        user.email = cleaned_email

    if 'first_name' in data:
        user.first_name = data['first_name'].strip()
    if 'last_name' in data:
        user.last_name = data['last_name'].strip()
    user.save()

    profile, _ = CustomerProfile.objects.get_or_create(user=user)
    for field in ('phone', 'address', 'city', 'state', 'postal_code'):
        if field in data:
            setattr(profile, field, data[field].strip())
    profile.save()

    return Response({
        'message': 'Profile updated successfully.',
        'user': UserSerializer(user).data,
    })


def _get_or_create_cart(user):
    cart = Cart.objects.filter(user_id=user.id).first()
    if not cart:
        cart = Cart.objects.create(user=user)
    return cart


def _serialize_cart(cart):
    items = list(CartItem.objects.filter(cart_id=cart.id))
    total_items = sum(item.quantity for item in items)
    total_amount = sum(
        (to_decimal(item.product.price) * item.quantity for item in items),
        Decimal('0.00'),
    )
    return {
        'id': cart.id,
        'items': CartItemSerializer(items, many=True).data,
        'total_items': total_items,
        'total_amount': float(total_amount),
    }


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def cart_view(request):
    """Return the authenticated customer's cart with server-calculated totals."""
    cart = _get_or_create_cart(request.user)
    return Response(_serialize_cart(cart))


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def cart_add_view(request):
    """Add a product to the authenticated user's cart with stock validation."""
    product_id = request.data.get('product_id')
    if not product_id:
        return Response({'detail': 'product_id is required.'}, status=status.HTTP_400_BAD_REQUEST)

    try:
        quantity = int(request.data.get('quantity', 1))
    except (TypeError, ValueError):
        return Response({'detail': 'Quantity must be a whole number.'}, status=status.HTTP_400_BAD_REQUEST)

    if quantity < 1:
        return Response({'detail': 'Quantity must be at least 1.'}, status=status.HTTP_400_BAD_REQUEST)

    product = get_object_or_404(Product, id=product_id)
    if product.stock <= 0:
        return Response({'detail': f'{product.name} is currently out of stock.'}, status=status.HTTP_400_BAD_REQUEST)

    cart = _get_or_create_cart(request.user)
    cart_item = CartItem.objects.filter(cart_id=cart.id, product_id=product.id).first()

    new_qty = (cart_item.quantity + quantity) if cart_item else quantity
    if new_qty > product.stock:
        return Response(
            {'detail': f'Only {product.stock} unit(s) of {product.name} available in stock.'},
            status=status.HTTP_400_BAD_REQUEST,
        )

    if cart_item:
        cart_item.quantity = new_qty
        cart_item.save()
    else:
        CartItem.objects.create(cart=cart, product=product, quantity=quantity)

    payload = _serialize_cart(cart)
    payload['message'] = f'Added {product.name} to your cart.'
    return Response(payload, status=status.HTTP_200_OK)


@api_view(['PATCH', 'PUT', 'DELETE'])
@permission_classes([IsAuthenticated])
def cart_item_detail_view(request, item_id):
    """Update quantity or remove a cart item belonging to the authenticated user."""
    cart = _get_or_create_cart(request.user)
    cart_item = CartItem.objects.filter(id=item_id, cart_id=cart.id).first()
    if not cart_item:
        return Response({'detail': 'Cart item not found.'}, status=status.HTTP_404_NOT_FOUND)

    if request.method == 'DELETE':
        cart_item.delete()
        payload = _serialize_cart(cart)
        payload['message'] = 'Item removed from cart.'
        return Response(payload)

    try:
        quantity = int(request.data.get('quantity'))
    except (TypeError, ValueError):
        return Response({'detail': 'Valid integer quantity is required.'}, status=status.HTTP_400_BAD_REQUEST)

    if quantity <= 0:
        cart_item.delete()
        payload = _serialize_cart(cart)
        payload['message'] = 'Item removed from cart.'
        return Response(payload)

    if quantity > cart_item.product.stock:
        return Response(
            {'detail': f'Only {cart_item.product.stock} unit(s) available in stock.'},
            status=status.HTTP_400_BAD_REQUEST,
        )

    cart_item.quantity = quantity
    cart_item.save()
    payload = _serialize_cart(cart)
    payload['message'] = 'Cart updated.'
    return Response(payload)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def wishlist_view(request):
    """Return all saved wishlist items for the authenticated user."""
    items = Wishlist.objects.filter(user_id=request.user.id)
    return Response(WishlistSerializer(items, many=True).data)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def wishlist_add_view(request):
    """Save a product to the customer's wishlist."""
    product_id = request.data.get('product_id')
    if not product_id:
        return Response({'detail': 'product_id is required.'}, status=status.HTTP_400_BAD_REQUEST)

    product = get_object_or_404(Product, id=product_id)
    existing = Wishlist.objects.filter(user_id=request.user.id, product_id=product.id).first()
    if not existing:
        Wishlist.objects.create(user=request.user, product=product)

    items = Wishlist.objects.filter(user_id=request.user.id)
    return Response({
        'message': f'{product.name} saved to your wishlist.',
        'items': WishlistSerializer(items, many=True).data,
    })


@api_view(['DELETE'])
@permission_classes([IsAuthenticated])
def wishlist_remove_view(request, product_id):
    """Remove a product from the customer's wishlist by product_id."""
    deleted_count, _ = Wishlist.objects.filter(user_id=request.user.id, product_id=product_id).delete()
    if deleted_count == 0:
        return Response({'detail': 'Wishlist item not found.'}, status=status.HTTP_404_NOT_FOUND)

    items = Wishlist.objects.filter(user_id=request.user.id)
    return Response({
        'message': 'Removed from wishlist.',
        'items': WishlistSerializer(items, many=True).data,
    })


def _generate_order_number():
    date_part = timezone.now().strftime('%Y%m%d')
    rand_part = uuid.uuid4().hex[:6].upper()
    return f'AUR-{date_part}-{rand_part}'


@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
def orders_view(request):
    """List customer's order history or place a new order from the user's cart."""
    if request.method == 'GET':
        orders = Order.objects.filter(user_id=request.user.id).order_by('-created_at')
        return Response(OrderSerializer(orders, many=True).data)

    serializer = CheckoutSerializer(data=request.data)
    if not serializer.is_valid():
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    cart = _get_or_create_cart(request.user)
    cart_items = list(CartItem.objects.filter(cart_id=cart.id))
    if not cart_items:
        return Response(
            {'detail': 'Your shopping cart is empty. Add jewellery before placing an order.'},
            status=status.HTTP_400_BAD_REQUEST,
        )

    # Validate stock for every item before creating the order
    total_amount = Decimal('0.00')
    validated_lines = []
    for ci in cart_items:
        product = Product.objects.filter(id=ci.product_id).first()
        if not product:
            return Response(
                {'detail': 'One of the products in your cart is no longer available.'},
                status=status.HTTP_400_BAD_REQUEST,
            )
        if product.stock < ci.quantity:
            return Response(
                {'detail': f'Insufficient stock for {product.name}. Only {product.stock} left.'},
                status=status.HTTP_400_BAD_REQUEST,
            )
        unit_price = to_decimal(product.price)
        total_amount += unit_price * ci.quantity
        validated_lines.append((ci, product, unit_price))

    data = serializer.validated_data
    order_number = _generate_order_number()
    while Order.objects.filter(order_number=order_number).exists():
        order_number = _generate_order_number()

    order = Order.objects.create(
        order_number=order_number,
        user=request.user,
        full_name=data['full_name'],
        phone=data['phone'],
        email=data['email'],
        address=data['address'],
        city=data['city'],
        state=data['state'],
        postal_code=data['postal_code'],
        total_amount=total_amount,
        order_status='Pending',
        payment_status='Pending',
    )

    for ci, product, unit_price in validated_lines:
        OrderItem.objects.create(
            order=order,
            product=product,
            product_name=product.name,
            price_snapshot=unit_price,
            quantity=ci.quantity,
        )
        product.stock -= ci.quantity
        product.save()
        ci.delete()

    Payment.objects.create(
        order=order,
        amount=total_amount,
        method='Simulated Payment (Test Mode)',
        status='Pending',
    )

    return Response(
        {
            'message': f'Order {order.order_number} placed successfully!',
            'order': OrderSerializer(order).data,
        },
        status=status.HTTP_201_CREATED,
    )


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def order_detail_view(request, order_number):
    """Retrieve full details for one order owned by the user (or any order for staff)."""
    order = get_object_or_404(Order, order_number=order_number)
    if order.user_id != request.user.id and not request.user.is_staff:
        return Response(
            {'detail': 'You do not have permission to view this order.'},
            status=status.HTTP_403_FORBIDDEN,
        )
    return Response(OrderSerializer(order).data)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def simulate_payment_view(request, order_number):
    """Clearly labeled test-mode payment simulation updating Payment and Order status."""
    order = get_object_or_404(Order, order_number=order_number)
    if order.user_id != request.user.id and not request.user.is_staff:
        return Response(
            {'detail': 'You do not have permission to pay for this order.'},
            status=status.HTTP_403_FORBIDDEN,
        )

    if order.order_status == 'Cancelled':
        return Response(
            {'detail': 'Cannot process payment for a cancelled order.'},
            status=status.HTTP_400_BAD_REQUEST,
        )

    if order.payment_status == 'Paid':
        return Response(
            {'detail': 'This order is already marked as Paid.'},
            status=status.HTTP_400_BAD_REQUEST,
        )

    outcome = str(request.data.get('outcome', '')).strip().lower()
    if outcome not in ('success', 'failed'):
        return Response(
            {'detail': 'Payment outcome must be either "success" or "failed".'},
            status=status.HTTP_400_BAD_REQUEST,
        )

    method = str(request.data.get('method', '')).strip() or 'Simulated Payment (Test Mode)'
    payment = Payment.objects.filter(order_id=order.id).first()
    if not payment:
        payment = Payment.objects.create(
            order=order,
            amount=to_decimal(order.total_amount),
            method=method,
            status='Pending',
        )

    payment.method = method
    if outcome == 'success':
        payment.status = 'Paid'
        payment.transaction_id = f'SIM-TXN-{uuid.uuid4().hex[:10].upper()}'
        order.payment_status = 'Paid'
        if order.order_status == 'Pending':
            order.order_status = 'Confirmed'
        msg = f'Simulated test payment succeeded for {order.order_number}. Order confirmed!'
    else:
        payment.status = 'Failed'
        payment.transaction_id = f'SIM-FAIL-{uuid.uuid4().hex[:8].upper()}'
        order.payment_status = 'Failed'
        msg = f'Simulated test payment failed for {order.order_number}. You may retry anytime.'

    payment.save()
    order.save()

    return Response({
        'message': msg,
        'order': OrderSerializer(order).data,
    })


# -------------------- ADMIN DASHBOARD APIs --------------------

@api_view(['GET'])
@permission_classes([IsAdminStaff])
def admin_stats_view(request):
    """Return store metrics, sales breakdown, low-stock items, and recent orders."""
    all_users = list(User.objects.all())
    customers = [u for u in all_users if not u.is_staff]
    all_products = list(Product.objects.all())
    all_orders = list(Order.objects.all().order_by('-created_at'))
    all_order_items = list(OrderItem.objects.all())

    non_cancelled_orders = [o for o in all_orders if o.order_status != 'Cancelled']
    total_sales = sum((to_decimal(o.total_amount) for o in non_cancelled_orders), Decimal('0.00'))
    paid_sales = sum(
        (to_decimal(o.total_amount) for o in non_cancelled_orders if o.payment_status == 'Paid'),
        Decimal('0.00'),
    )

    orders_by_status = {}
    for status_key, _ in Order.ORDER_STATUS_CHOICES:
        orders_by_status[status_key] = sum(1 for o in all_orders if o.order_status == status_key)

    product_map = {p.id: p for p in all_products}
    cancelled_order_ids = {o.id for o in all_orders if o.order_status == 'Cancelled'}
    sales_by_metal = {'Gold': 0.0, 'Silver': 0.0, 'Diamond': 0.0}
    for oi in all_order_items:
        if oi.order_id in cancelled_order_ids:
            continue
        prod = product_map.get(oi.product_id)
        metal = prod.metal_type if prod else 'Gold'
        if metal in sales_by_metal:
            sales_by_metal[metal] += float(to_decimal(oi.price_snapshot) * oi.quantity)

    low_stock = [p for p in all_products if p.stock <= 5]

    return Response({
        'total_products': len(all_products),
        'total_categories': Category.objects.count(),
        'total_customers': len(customers),
        'total_orders': len(all_orders),
        'total_sales': float(total_sales),
        'paid_sales': float(paid_sales),
        'orders_by_status': orders_by_status,
        'sales_by_metal': sales_by_metal,
        'low_stock_products': ProductSerializer(low_stock, many=True).data,
        'recent_orders': OrderSerializer(all_orders[:5], many=True).data,
    })


@api_view(['GET', 'POST'])
@permission_classes([IsAdminStaff])
def admin_products_view(request):
    """Admin list or create products with validated image upload."""
    if request.method == 'GET':
        queryset = Product.objects.all().order_by('-created_at')
        metal = request.query_params.get('metal', '').strip()
        if metal:
            queryset = queryset.filter(metal_type__iexact=metal)
        products = list(queryset)
        search = request.query_params.get('search', '').strip().lower()
        if search:
            products = [
                p for p in products
                if search in p.name.lower() or search in p.sku.lower()
            ]
        return Response(ProductSerializer(products, many=True).data)

    serializer = AdminProductWriteSerializer(data=request.data)
    if not serializer.is_valid():
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    data = serializer.validated_data
    sku = data.get('sku', '').strip().upper()
    if not sku:
        sku = f"AUR-{data['metal_type'][:3].upper()}-{uuid.uuid4().hex[:5].upper()}"

    if any(p.sku.lower() == sku.lower() for p in Product.objects.all()):
        return Response({'sku': ['A product with this SKU already exists.']}, status=status.HTTP_400_BAD_REQUEST)

    category = Category.objects.get(id=data['category'])
    product = Product.objects.create(
        name=data['name'].strip(),
        slug=generate_unique_slug(Product, data['name']),
        sku=sku,
        category=category,
        metal_type=data['metal_type'],
        description=data['description'].strip(),
        price=data['price'],
        stock=data['stock'],
        image=data.get('image'),
        extra_images=data.get('extra_images', '').strip(),
        is_featured=data.get('is_featured', False),
        is_new_arrival=data.get('is_new_arrival', False),
        is_best_seller=data.get('is_best_seller', False),
    )
    return Response(
        {'message': f'Product "{product.name}" created.', 'product': ProductSerializer(product).data},
        status=status.HTTP_201_CREATED,
    )


@api_view(['PUT', 'PATCH', 'DELETE'])
@permission_classes([IsAdminStaff])
def admin_product_detail_view(request, product_id):
    """Admin edit or safely delete a jewellery product."""
    product = get_object_or_404(Product, id=product_id)

    if request.method == 'DELETE':
        # Clear dependent rows safely without triggering Djongo CASCADE SQLDecodeError
        for ci in CartItem.objects.filter(product_id=product.id):
            ci.delete()
        for wi in Wishlist.objects.filter(product_id=product.id):
            wi.delete()
        for oi in OrderItem.objects.filter(product_id=product.id):
            oi.product = None
            oi.save()
        name = product.name
        product.delete()
        return Response({'message': f'Product "{name}" deleted.'})

    serializer = AdminProductWriteSerializer(data=request.data, partial=True)
    if not serializer.is_valid():
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    data = serializer.validated_data
    if 'sku' in data and data['sku'].strip():
        new_sku = data['sku'].strip().upper()
        for existing in Product.objects.all():
            if existing.id != product.id and existing.sku.lower() == new_sku.lower():
                return Response({'sku': ['Another product already uses this SKU.']}, status=status.HTTP_400_BAD_REQUEST)
        product.sku = new_sku

    if 'name' in data:
        product.name = data['name'].strip()
        product.slug = generate_unique_slug(Product, product.name, instance_id=product.id)
    if 'category' in data:
        product.category = Category.objects.get(id=data['category'])
    if 'metal_type' in data:
        product.metal_type = data['metal_type']
    if 'description' in data:
        product.description = data['description'].strip()
    if 'price' in data:
        product.price = data['price']
    if 'stock' in data:
        product.stock = data['stock']
    if 'extra_images' in data:
        product.extra_images = data['extra_images'].strip()
    if 'is_featured' in data:
        product.is_featured = data['is_featured']
    if 'is_new_arrival' in data:
        product.is_new_arrival = data['is_new_arrival']
    if 'is_best_seller' in data:
        product.is_best_seller = data['is_best_seller']
    if data.get('image'):
        product.image = data['image']

    product.save()
    return Response({'message': f'Product "{product.name}" updated.', 'product': ProductSerializer(product).data})


@api_view(['GET', 'POST'])
@permission_classes([IsAdminStaff])
def admin_categories_view(request):
    """Admin list all categories with product counts, or create a new category."""
    if request.method == 'GET':
        categories = list(Category.objects.all())
        products = list(Product.objects.all())
        counts = {}
        for p in products:
            counts[p.category_id] = counts.get(p.category_id, 0) + 1

        serialized = []
        for cat in categories:
            item = CategorySerializer(cat).data
            item['product_count'] = counts.get(cat.id, 0)
            serialized.append(item)
        return Response(serialized)

    serializer = AdminCategoryWriteSerializer(data=request.data)
    if not serializer.is_valid():
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    data = serializer.validated_data
    parent_obj = None
    if data.get('parent'):
        parent_obj = get_object_or_404(Category, id=data['parent'])

    category = Category.objects.create(
        name=data['name'],
        slug=generate_unique_slug(Category, data['name']),
        parent=parent_obj,
        description=data.get('description', '').strip(),
        image=data.get('image'),
    )
    return Response(
        {'message': f'Category "{category.name}" created.', 'category': CategorySerializer(category).data},
        status=status.HTTP_201_CREATED,
    )


@api_view(['PUT', 'PATCH', 'DELETE'])
@permission_classes([IsAdminStaff])
def admin_category_detail_view(request, category_id):
    """Admin edit or delete a category (blocked cleanly if products/subcategories exist)."""
    category = get_object_or_404(Category, id=category_id)

    if request.method == 'DELETE':
        if Product.objects.filter(category_id=category.id).exists():
            return Response(
                {'detail': 'Cannot delete category while products are assigned to it.'},
                status=status.HTTP_400_BAD_REQUEST,
            )
        if Category.objects.filter(parent_id=category.id).exists():
            return Response(
                {'detail': 'Cannot delete main category while subcategories exist under it.'},
                status=status.HTTP_400_BAD_REQUEST,
            )
        name = category.name
        category.delete()
        return Response({'message': f'Category "{name}" deleted.'})

    serializer = AdminCategoryWriteSerializer(data=request.data, partial=True)
    if not serializer.is_valid():
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    data = serializer.validated_data
    if 'name' in data:
        category.name = data['name']
        category.slug = generate_unique_slug(Category, category.name, instance_id=category.id)
    if 'description' in data:
        category.description = data['description'].strip()
    if 'parent' in data:
        parent_id = data['parent']
        if parent_id == category.id:
            return Response({'parent': ['Category cannot be its own parent.']}, status=status.HTTP_400_BAD_REQUEST)
        category.parent = get_object_or_404(Category, id=parent_id) if parent_id else None
    if data.get('image'):
        category.image = data['image']

    category.save()
    return Response({'message': f'Category "{category.name}" updated.', 'category': CategorySerializer(category).data})


@api_view(['GET'])
@permission_classes([IsAdminStaff])
def admin_orders_view(request):
    """Admin view all orders with optional status and search filtering."""
    orders = list(Order.objects.all().order_by('-created_at'))
    status_filter = request.query_params.get('status', '').strip()
    if status_filter:
        orders = [o for o in orders if o.order_status.lower() == status_filter.lower()]

    search = request.query_params.get('search', '').strip().lower()
    if search:
        orders = [
            o for o in orders
            if search in o.order_number.lower()
            or search in o.full_name.lower()
            or search in o.email.lower()
            or search in o.phone.lower()
        ]
    return Response(OrderSerializer(orders, many=True).data)


@api_view(['PATCH', 'PUT'])
@permission_classes([IsAdminStaff])
def admin_order_status_view(request, order_number):
    """Admin update order fulfillment status."""
    order = get_object_or_404(Order, order_number=order_number)
    new_status = str(request.data.get('order_status', '')).strip()
    valid_statuses = {choice[0] for choice in Order.ORDER_STATUS_CHOICES}

    if new_status not in valid_statuses:
        return Response(
            {'detail': f'Invalid status. Choose one of: {", ".join(sorted(valid_statuses))}.'},
            status=status.HTTP_400_BAD_REQUEST,
        )

    order.order_status = new_status
    order.save()
    return Response({
        'message': f'Order {order.order_number} updated to {new_status}.',
        'order': OrderSerializer(order).data,
    })


@api_view(['GET'])
@permission_classes([IsAdminStaff])
def admin_customers_view(request):
    """Admin list customer profiles with order count and total spend."""
    all_users = list(User.objects.all().order_by('-date_joined'))
    customers = [u for u in all_users if not u.is_staff]
    all_orders = list(Order.objects.all())

    search = request.query_params.get('search', '').strip().lower()
    if search:
        customers = [
            u for u in customers
            if search in u.username.lower()
            or search in (u.email or '').lower()
            or search in (u.first_name or '').lower()
            or search in (u.last_name or '').lower()
        ]

    results = []
    for cust in customers:
        cust_orders = [o for o in all_orders if o.user_id == cust.id]
        total_spent = sum(
            (to_decimal(o.total_amount) for o in cust_orders if o.order_status != 'Cancelled'),
            Decimal('0.00'),
        )
        data = UserSerializer(cust).data
        data['order_count'] = len(cust_orders)
        data['total_spent'] = float(total_spent)
        results.append(data)

    return Response(results)
