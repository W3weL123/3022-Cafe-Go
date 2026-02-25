from django.urls import path
from . import views

urlpatterns = [
    path('', views.feedbacks, name='feedbacks'),
    path('orders/', views.order_feedbacks, name='order-feedbacks'),
    path('products/', views.product_reviews, name='product-reviews'),
    path('customer/', views.customer_feedback_list, name='customer-feedback'),
    path('replies/', views.feedback_replies, name='feedback-replies'),
    path('replies/create/', views.create_feedback_reply, name='create-feedback-reply'),
    path('product-responses/', views.product_review_responses, name='product-review-responses'),
    path('product-responses/create/', views.create_product_review_response, name='create-product-review-response'),
]
