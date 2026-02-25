from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from django.db.models import Q
from django.utils import timezone
from .models import Announcement

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def announcements(request):
    """
    Get all announcements from the database
    """
    try:
        # Get query parameters for filtering
        status_filter = request.GET.get('status', 'all')
        search_query = request.GET.get('search', '')
        
        # Start with base queryset - sort by date_posted descending (newest first)
        announcements_queryset = Announcement.objects.all().order_by('-date_posted')
        
        # Apply search filter (title, content)
        if search_query:
            announcements_queryset = announcements_queryset.filter(
                Q(title__icontains=search_query) |
                Q(content__icontains=search_query)
            )
        
        # Convert to list of dictionaries
        announcements_data = []
        for announcement in announcements_queryset:
            # Get the is_active status from the property
            is_active = announcement.is_active
            
            # Apply status filter after getting the property
            if status_filter == 'active' and not is_active:
                continue
            elif status_filter == 'inactive' and is_active:
                continue
            
            announcements_data.append({
                'announcement_id': announcement.announcement_id,
                'title': announcement.title,
                'content': announcement.content,
                'posted_by': announcement.posted_by,
                'posted_by_name': announcement.posted_by_name,
                'date_posted': announcement.date_posted.isoformat() if announcement.date_posted else None,
                'duration': announcement.duration,
                'expires_at': announcement.expires_at.isoformat() if announcement.expires_at else None,
                'created_at': announcement.created_at.isoformat() if announcement.created_at else None,
                'is_active': is_active
            })
        
        return Response(announcements_data, status=200)
        
    except Exception as e:
        import traceback
        error_details = traceback.format_exc()
        return Response({
            'error': 'Failed to fetch announcements',
            'details': str(e)
        }, status=500)

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def create_announcement(request):
    """
    Create a new announcement
    """
    try:
        data = request.data
        
        # Validate required fields
        if not data.get('title') or not data.get('content'):
            return Response({
                'error': 'Title and content are required'
            }, status=400)
        
        # Get the current user ID (for now, we'll use user_id=1 as default)
        # In a real implementation, you'd get this from the authenticated user
        posted_by = 1  # Default user for admin-created announcements
        
        # Create the announcement
        announcement = Announcement.objects.create(
            title=data.get('title'),
            content=data.get('content'),
            posted_by=posted_by,
            date_posted=timezone.now(),
            duration=data.get('duration', None)  # Optional duration in days
        )
        
        # Return the created announcement
        announcement_data = {
            'announcement_id': announcement.announcement_id,
            'title': announcement.title,
            'content': announcement.content,
            'posted_by': announcement.posted_by,
            'posted_by_name': announcement.posted_by_name,
            'date_posted': announcement.date_posted.isoformat(),
            'duration': announcement.duration,
            'expires_at': announcement.expires_at.isoformat() if announcement.expires_at else None,
            'created_at': announcement.created_at.isoformat(),
            'is_active': announcement.is_active
        }
        
        return Response(announcement_data, status=201)
        
    except Exception as e:
        import traceback
        error_details = traceback.format_exc()
        return Response({
            'error': 'Failed to create announcement',
            'details': str(e)
        }, status=500)

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def announcement_detail(request, announcement_id):
    """
    Get detailed information for a specific announcement
    """
    try:
        announcement = Announcement.objects.get(announcement_id=announcement_id)
        
        announcement_data = {
            'announcement_id': announcement.announcement_id,
            'title': announcement.title,
            'content': announcement.content,
            'posted_by': announcement.posted_by,
            'posted_by_name': announcement.posted_by_name,
            'date_posted': announcement.date_posted.isoformat() if announcement.date_posted else None,
            'duration': announcement.duration,
            'expires_at': announcement.expires_at.isoformat() if announcement.expires_at else None,
            'created_at': announcement.created_at.isoformat() if announcement.created_at else None,
            'is_active': announcement.is_active
        }
        
        return Response(announcement_data, status=200)
        
    except Announcement.DoesNotExist:
        return Response({
            'error': 'Announcement not found'
        }, status=404)
    except Exception as e:
        return Response({
            'error': 'Failed to fetch announcement details',
            'details': str(e)
        }, status=500)

@api_view(['PUT'])
@permission_classes([IsAuthenticated])
def update_announcement(request, announcement_id):
    """
    Update an announcement
    """
    try:
        announcement = Announcement.objects.get(announcement_id=announcement_id)
        
        # Update only the fields that are provided
        if 'title' in request.data:
            announcement.title = request.data['title']
        if 'content' in request.data:
            announcement.content = request.data['content']
        if 'duration' in request.data:
            announcement.duration = request.data['duration']
        
        announcement.save()
        
        # Return the updated announcement
        announcement_data = {
            'announcement_id': announcement.announcement_id,
            'title': announcement.title,
            'content': announcement.content,
            'posted_by': announcement.posted_by,
            'posted_by_name': announcement.posted_by_name,
            'date_posted': announcement.date_posted.isoformat() if announcement.date_posted else None,
            'duration': announcement.duration,
            'expires_at': announcement.expires_at.isoformat() if announcement.expires_at else None,
            'created_at': announcement.created_at.isoformat() if announcement.created_at else None,
            'is_active': announcement.is_active
        }
        
        return Response(announcement_data, status=200)
        
    except Announcement.DoesNotExist:
        return Response({
            'error': 'Announcement not found'
        }, status=404)
    except Exception as e:
        return Response({
            'error': 'Failed to update announcement',
            'details': str(e)
        }, status=500)

@api_view(['DELETE'])
@permission_classes([IsAuthenticated])
def delete_announcement(request, announcement_id):
    """
    Delete an announcement
    """
    try:
        announcement = Announcement.objects.get(announcement_id=announcement_id)
        announcement.delete()
        
        return Response({
            'message': 'Announcement deleted successfully'
        }, status=200)
        
    except Announcement.DoesNotExist:
        return Response({
            'error': 'Announcement not found'
        }, status=404)
    except Exception as e:
        return Response({
            'error': 'Failed to delete announcement',
            'details': str(e)
        }, status=500)
