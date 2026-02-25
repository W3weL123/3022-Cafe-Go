from django.urls import path
from . import views

urlpatterns = [
    path('inventory/', views.inventory_items, name='inventory-items'),
    path('inventory/create/', views.create_inventory_item, name='create-inventory-item'),
    path('inventory/<int:ingredient_id>/', views.inventory_item_detail, name='inventory-item-detail'),
]
