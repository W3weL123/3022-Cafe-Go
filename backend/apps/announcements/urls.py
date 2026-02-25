from django.urls import path
from . import views

urlpatterns = [
    path('announcements/', views.announcements, name='announcements'),
    path('announcements/create/', views.create_announcement, name='create-announcement'),
    path('announcements/<int:announcement_id>/', views.announcement_detail, name='announcement-detail'),
    path('announcements/<int:announcement_id>/update/', views.update_announcement, name='update-announcement'),
    path('announcements/<int:announcement_id>/delete/', views.delete_announcement, name='delete-announcement'),
]
