from django.urls import path
from . import views

urlpatterns = [
    path('sales/', views.sales_analytics, name='sales-analytics'),
]
