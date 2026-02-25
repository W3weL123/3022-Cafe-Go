from django.urls import path
from . import views

urlpatterns = [
    path('', views.feedbacks, name='feedbacks'),
    path('orders/', views.order_feedbacks, name='order_feedbacks'),
    path('products/', views.product_reviews, name='product_reviews'),
    path('customer/', views.customer_feedback_list, name='customer_feedback_list'),
    path('replies/', views.feedback_replies, name='feedback_replies'),
    path('replies/create/', views.create_feedback_reply, name='create_feedback_reply'),
    path('product-responses/', views.product_review_responses, name='product_review_responses'),
    path('product-responses/create/', views.create_product_review_response, name='create_product_review_response'),
]
