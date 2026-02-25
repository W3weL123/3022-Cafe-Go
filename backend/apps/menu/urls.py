from django.urls import path
from . import views

urlpatterns = [
    path('items/', views.menu_items, name='menu-items'),
    path('items/create/', views.create_menu_item_with_ingredients, name='create-menu-item-with-ingredients'),
    path('items/<int:item_id>/', views.update_menu_item, name='update-menu-item'),
]
