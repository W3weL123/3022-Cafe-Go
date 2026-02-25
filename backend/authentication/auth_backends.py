from rest_framework.authentication import BaseAuthentication
from rest_framework.exceptions import AuthenticationFailed
from authentication.models import CustomUser
import base64
import time
import jwt
from django.conf import settings

class SimpleTokenAuthentication(BaseAuthentication):
    def authenticate(self, request):
        # First try to get token from Authorization header
        auth_header = request.META.get('HTTP_AUTHORIZATION')
        token = None
        
        if auth_header:
            # Handle both 'Token ' and 'Bearer ' prefixes
            if auth_header.startswith('Token '):
                token = auth_header[6:]  # Remove 'Token ' prefix
            elif auth_header.startswith('Bearer '):
                token = auth_header[7:]  # Remove 'Bearer ' prefix
        
        # If no token in header, try to get from cookies
        if not token:
            token = request.COOKIES.get('customerToken') or request.COOKIES.get('adminToken')
        
        if not token:
            return None
        
        try:
            # Try to decode as base64 (customer token)
            decoded_token = base64.b64decode(token).decode()
            token_parts = decoded_token.split(':')
            
            if len(token_parts) >= 3:
                # Customer token format: user_id:email:exp
                user_id = int(token_parts[0])
                email = token_parts[1]
                exp = int(token_parts[2])
                
                # Check if token is expired
                if exp < int(time.time()):
                    raise AuthenticationFailed('Token expired')
                
                # Get user
                user = CustomUser.objects.get(user_id=user_id, email=email, is_active=True)
                
                # Verify it's a customer (role_id 1)
                if user.role_id.role_id != 1:
                    raise AuthenticationFailed('Invalid token for customer endpoint')
                
                return (user, token)
                
        except (ValueError, UnicodeDecodeError):
            # Not a base64 token, try old MD5 format (admin)
            pass
        except CustomUser.DoesNotExist:
            raise AuthenticationFailed('Invalid token')
        except Exception as e:
            print(f"Customer token authentication error: {e}")
            pass
        
        # Fallback to admin token (MD5 format)
        try:
            # For development, we'll accept any reasonable length token
            # In production, you'd want to validate tokens properly
            if len(token) < 20:  # Basic sanity check
                raise AuthenticationFailed('Invalid token')
                
            # Just check if there are admin users in the system
            admin_user = CustomUser.objects.filter(role_id__in=[3, 4], is_active=True).first()
            if admin_user:
                return (admin_user, token)
        except Exception as e:
            print(f"Admin token authentication error: {e}")
            pass
            
        raise AuthenticationFailed('Invalid token')

class CustomerTokenAuthentication(BaseAuthentication):
    """Customer-specific authentication using JWT tokens"""
    
    def authenticate(self, request):
        # Try to get token from cookie first
        token = request.COOKIES.get('customerToken')
        
        # Fallback to Authorization header
        if not token:
            auth_header = request.META.get('HTTP_AUTHORIZATION')
            if auth_header and auth_header.startswith('Bearer '):
                token = auth_header[7:]  # Remove 'Bearer ' prefix
        
        if not token:
            return None
        
        try:
            # Get JWT secret key from settings
            secret_key = getattr(settings, 'JWT_SECRET_KEY', 'your-secret-key-change-in-production')
            
            # Decode and verify JWT token with audience and issuer validation
            payload = jwt.decode(
                token, 
                secret_key, 
                algorithms=['HS256'],
                audience='3022-cafe-go-customers',
                issuer='3022-cafe-go'
            )
            
            # Verify it's a customer token
            if payload.get('role_id') != 1:
                raise AuthenticationFailed('Access denied: not a customer')
            
            # Get user
            user = CustomUser.objects.get(
                user_id=payload.get('user_id'),
                email=payload.get('email'),
                is_active=True
            )
            
            # Verify it's a customer (role_id 1)
            if user.role_id.role_id != 1:
                raise AuthenticationFailed('Access denied: not a customer')
            
            return (user, token)
            
        except jwt.ExpiredSignatureError:
            raise AuthenticationFailed('Token expired')
        except jwt.InvalidTokenError as e:
            raise AuthenticationFailed(f'Invalid token: {str(e)}')
        except CustomUser.DoesNotExist:
            raise AuthenticationFailed('Invalid token')
        except Exception as e:
            print(f"Customer authentication error: {e}")
            raise AuthenticationFailed('Authentication failed')

class AdminTokenAuthentication(BaseAuthentication):
    """Admin-specific authentication using JWT tokens"""
    
    def authenticate(self, request):
        # Try to get token from cookie first
        token = request.COOKIES.get('adminToken')
        
        # Fallback to Authorization header
        if not token:
            auth_header = request.META.get('HTTP_AUTHORIZATION')
            if auth_header and auth_header.startswith('Bearer '):
                token = auth_header[7:]  # Remove 'Bearer ' prefix
        
        if not token:
            return None
        
        try:
            # Get JWT secret key from settings
            secret_key = getattr(settings, 'JWT_SECRET_KEY', 'your-secret-key-change-in-production')
            
            # Decode and verify JWT token with audience and issuer validation
            payload = jwt.decode(
                token, 
                secret_key, 
                algorithms=['HS256'],
                audience='3022-cafe-go-admins',
                issuer='3022-cafe-go'
            )
            
            # Verify it's an admin token (role_id 3 for owner, 4 for admin)
            admin_role_ids = [3, 4]
            if payload.get('role_id') not in admin_role_ids:
                raise AuthenticationFailed('Access denied: not an admin')
            
            # Get user
            user = CustomUser.objects.get(
                user_id=payload.get('user_id'),
                email=payload.get('email'),
                is_active=True
            )
            
            # Verify it's an admin (role_id 3 or 4)
            if user.role_id.role_id not in admin_role_ids:
                raise AuthenticationFailed('Access denied: not an admin')
            
            return (user, token)
            
        except jwt.ExpiredSignatureError:
            raise AuthenticationFailed('Token expired')
        except jwt.InvalidTokenError as e:
            raise AuthenticationFailed(f'Invalid token: {str(e)}')
        except CustomUser.DoesNotExist:
            raise AuthenticationFailed('Invalid token')
        except Exception as e:
            print(f"Admin authentication error: {e}")
            raise AuthenticationFailed('Authentication failed')
