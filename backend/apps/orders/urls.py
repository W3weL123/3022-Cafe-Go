from django.urls import path
from . import views

urlpatterns = [
    path('orders/', views.orders, name='orders'),
    path('orders/create/', views.create_order, name='create-order'),
    path('orders/<int:order_id>/', views.order_detail, name='order-detail'),
    path('orders/<int:order_id>/status/', views.update_order_status, name='update-order-status'),
    path('orders/queue/', views.order_queue, name='order-queue'),
    path('orders/history/', views.order_history, name='order-history'),
]
