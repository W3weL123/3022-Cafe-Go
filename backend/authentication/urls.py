from django.urls import path
from . import views

urlpatterns = [
    # Admin authentication
    path('admin/login/', views.admin_login, name='admin-login'),
    path('admin/logout/', views.admin_logout, name='admin-logout'),
    path('admin/refresh/', views.admin_refresh_token, name='admin-refresh-token'),
    
    # Customer authentication
    path('customer/login/', views.customer_login, name='customer-login'),
    path('customer/register/', views.customer_register, name='customer-register'),
    path('customer/register/step1/', views.customer_register_step1, name='customer-register-step1'),
    path('customer/register/step2/', views.customer_register_step2, name='customer-register-step2'),
    path('customer/me/', views.customer_profile, name='customer-profile'),
    path('customer/me/update/', views.customer_update_profile, name='customer-update-profile'),
    path('customer/logout/', views.customer_logout, name='customer-logout'),
    path('customer/refresh/', views.customer_refresh_token, name='customer-refresh-token'),
]
