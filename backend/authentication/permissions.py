from rest_framework import permissions
from authentication.models import CustomUser

class IsAdminUser(permissions.BasePermission):
    """
    Allows access only to admin users (role_id 3 for owner, 4 for admin).
    """
    
    def has_permission(self, request, view):
        return (
            request.user and 
            request.user.is_authenticated and 
            hasattr(request.user, 'role_id') and 
            request.user.role_id.role_id in [3, 4]
        )

class IsOwnerOrAdmin(permissions.BasePermission):
    """
    Allows access to resource owners or admin users.
    """
    
    def has_object_permission(self, request, view, obj):
        # Admin users can access any object
        if (
            request.user and 
            request.user.is_authenticated and 
            hasattr(request.user, 'role_id') and 
            request.user.role_id.role_id in [3, 4]
        ):
            return True
        
        # Check if object has a user_id field and matches the current user
        if hasattr(obj, 'user_id') and obj.user_id == request.user.user_id:
            return True
            
        # Check if object is a user and matches the current user
        if isinstance(obj, CustomUser) and obj.user_id == request.user.user_id:
            return True
            
        return False

class IsCustomerUser(permissions.BasePermission):
    """
    Allows access only to customer users (role_id 1).
    """
    
    def has_permission(self, request, view):
        return (
            request.user and 
            request.user.is_authenticated and 
            hasattr(request.user, 'role_id') and 
            request.user.role_id.role_id == 1
        )

class IsSuperAdmin(permissions.BasePermission):
    """
    Allows access only to super admin users (role_id 4).
    """
    
    def has_permission(self, request, view):
        return (
            request.user and 
            request.user.is_authenticated and 
            hasattr(request.user, 'role_id') and 
            request.user.role_id.role_id == 4
        )
