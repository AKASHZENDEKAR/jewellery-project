from django.urls import path
from . import views

urlpatterns = [
    path('health/', views.health_check, name='health-check'),
    path('auth/register/', views.register_view, name='auth-register'),
    path('auth/login/', views.login_view, name='auth-login'),
    path('auth/logout/', views.logout_view, name='auth-logout'),
    path('auth/me/', views.me_view, name='auth-me'),
    path('categories/', views.category_list, name='category-list'),
    path('categories/<str:slug_or_id>/', views.category_detail, name='category-detail'),
    path('products/', views.product_list, name='product-list'),
    path('products/<str:slug_or_id>/', views.product_detail, name='product-detail'),
    path('cart/', views.cart_view, name='cart-detail'),
    path('cart/add/', views.cart_add_view, name='cart-add'),
    path('cart/items/<int:item_id>/', views.cart_item_detail_view, name='cart-item-detail'),
    path('wishlist/', views.wishlist_view, name='wishlist-list'),
    path('wishlist/add/', views.wishlist_add_view, name='wishlist-add'),
    path('wishlist/<int:product_id>/', views.wishlist_remove_view, name='wishlist-remove'),
    path('orders/', views.orders_view, name='order-list-create'),
    path('orders/<str:order_number>/', views.order_detail_view, name='order-detail'),
    path('orders/<str:order_number>/pay/', views.simulate_payment_view, name='order-simulate-payment'),
    # Admin APIs
    path('admin/stats/', views.admin_stats_view, name='admin-stats'),
    path('admin/products/', views.admin_products_view, name='admin-products'),
    path('admin/products/<int:product_id>/', views.admin_product_detail_view, name='admin-product-detail'),
    path('admin/categories/', views.admin_categories_view, name='admin-categories'),
    path('admin/categories/<int:category_id>/', views.admin_category_detail_view, name='admin-category-detail'),
    path('admin/orders/', views.admin_orders_view, name='admin-orders'),
    path('admin/orders/<str:order_number>/status/', views.admin_order_status_view, name='admin-order-status'),
    path('admin/customers/', views.admin_customers_view, name='admin-customers'),
]
