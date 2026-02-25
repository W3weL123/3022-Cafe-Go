from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.response import Response
from .models import CustomerFeedback, Feedback, ProductReview, FeedbackReply, ProductReviewResponse

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def feedbacks(request):
    """
    Get all customer feedbacks
    """
    try:
        feedbacks = CustomerFeedback.objects.all().order_by('-created_at')
        
        feedback_data = []
        for feedback in feedbacks:
            feedback_data.append({
                'feedback_id': feedback.feedback_id,
                'user_id': feedback.user_id,
                'customer_name': feedback.customer_name,
                'rating': feedback.rating,
                'comment': feedback.comment,
                'created_at': feedback.created_at.strftime('%Y-%m-%d %H:%M:%S')
            })
        
        return Response(feedback_data, status=200)
        
    except Exception as e:
        return Response({
            'error': 'Failed to fetch feedbacks',
            'details': str(e)
        }, status=500)

@api_view(['GET'])
@permission_classes([AllowAny])
def order_feedbacks(request):
    """
    Get all order-specific feedbacks
    """
    try:
        feedbacks = Feedback.objects.all().order_by('-feedback_date')
        
        feedback_data = []
        for feedback in feedbacks:
            feedback_data.append({
                'feedback_id': feedback.feedback_id,
                'order_id': feedback.order_id,
                'customer_name': feedback.customer_name,
                'rating': feedback.rating,
                'comments': feedback.comments,
                'feedback_date': feedback.feedback_date.strftime('%Y-%m-%d %H:%M:%S')
            })
        
        return Response(feedback_data, status=200)
        
    except Exception as e:
        return Response({
            'error': 'Failed to fetch order feedbacks',
            'details': str(e)
        }, status=500)

@api_view(['GET'])
@permission_classes([AllowAny])
def product_reviews(request):
    """
    Get all product reviews
    """
    try:
        reviews = ProductReview.objects.all().order_by('-created_at')
        
        review_data = []
        for review in reviews:
            review_data.append({
                'review_id': review.review_id,
                'user_id': review.user_id,
                'item_id': review.item_id,
                'customer_name': review.customer_name,
                'rating': review.rating,
                'comment': review.comment,
                'created_at': review.created_at.strftime('%Y-%m-%d %H:%M:%S')
            })
        
        return Response(review_data, status=200)
        
    except Exception as e:
        return Response({
            'error': 'Failed to fetch product reviews',
            'details': str(e)
        }, status=500)

@api_view(['GET'])
@permission_classes([AllowAny])
def customer_feedback_list(request):
    """
    Get all customer feedbacks (alias for feedbacks)
    """
    try:
        # Debug: Print request info
        print(f"Request user: {request.user}")
        print(f"Request auth: {request.auth}")
        
        feedbacks = CustomerFeedback.objects.all().order_by('-created_at')
        
        feedback_data = []
        for feedback in feedbacks:
            try:
                customer_name = feedback.customer_name
            except Exception as name_error:
                print(f"Error getting customer name for feedback {feedback.feedback_id}: {name_error}")
                customer_name = "Unknown Customer"
            
            feedback_data.append({
                'feedback_id': feedback.feedback_id,
                'user_id': feedback.user_id,
                'customer_name': customer_name,
                'rating': feedback.rating,
                'comment': feedback.comment,
                'created_at': feedback.created_at.strftime('%Y-%m-%d %H:%M:%S')
            })
        
        return Response(feedback_data, status=200)
        
    except Exception as e:
        import traceback
        error_details = traceback.format_exc()
        print(f"Error in customer_feedback_list: {error_details}")
        return Response({
            'error': 'Failed to fetch customer feedbacks',
            'details': str(e),
            'traceback': error_details
        }, status=500)

@api_view(['GET'])
@permission_classes([AllowAny])
def feedback_replies(request):
    """
    Get all feedback replies
    """
    try:
        replies = FeedbackReply.objects.all().order_by('-replied_at')
        
        reply_data = []
        for reply in replies:
            reply_data.append({
                'reply_id': reply.reply_id,
                'feedback_id': reply.feedback_id,
                'admin_id': reply.admin_id,
                'admin_name': reply.admin_name,
                'reply': reply.reply,
                'replied_at': reply.replied_at.strftime('%Y-%m-%d %H:%M:%S')
            })
        
        return Response(reply_data, status=200)
        
    except Exception as e:
        return Response({
            'error': 'Failed to fetch feedback replies',
            'details': str(e)
        }, status=500)

@api_view(['GET'])
@permission_classes([AllowAny])
def product_review_responses(request):
    """
    Get all product review responses
    """
    try:
        responses = ProductReviewResponse.objects.all().order_by('-responded_at')
        
        response_data = []
        for response in responses:
            response_data.append({
                'reply_id': response.reply_id,
                'review_id': response.review_id,
                'admin_user_id': response.admin_user_id,
                'admin_name': response.admin_name,
                'response': response.response,
                'responded_at': response.responded_at.strftime('%Y-%m-%d %H:%M:%S')
            })
        
        return Response(response_data, status=200)
        
    except Exception as e:
        return Response({
            'error': 'Failed to fetch product review responses',
            'details': str(e)
        }, status=500)

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def create_feedback_reply(request):
    """
    Create a new feedback reply
    """
    try:
        # Get admin user from token - handle different authentication setups
        admin_id = 1  # Default fallback
        if hasattr(request, 'auth') and request.auth:
            # For Token authentication
            if hasattr(request.auth, 'user_id'):
                admin_id = request.auth.user_id
            elif hasattr(request.auth, 'id'):
                admin_id = request.auth.id
        elif hasattr(request, 'user') and request.user:
            # For Session authentication
            if hasattr(request.user, 'user_id'):
                admin_id = request.user.user_id
            elif hasattr(request.user, 'id'):
                admin_id = request.user.id
        
        reply = FeedbackReply.objects.create(
            feedback_id=request.data.get('feedback_id'),
            admin_id=admin_id,
            reply=request.data.get('reply')
        )
        
        return Response({
            'message': 'Feedback reply created successfully',
            'reply_id': reply.reply_id,
            'feedback_id': reply.feedback_id,
            'admin_id': reply.admin_id,
            'admin_name': reply.admin_name,
            'reply': reply.reply,
            'replied_at': reply.replied_at.strftime('%Y-%m-%d %H:%M:%S')
        }, status=201)
        
    except Exception as e:
        return Response({
            'error': 'Failed to create feedback reply',
            'details': str(e)
        }, status=500)

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def create_product_review_response(request):
    """
    Create a new product review response
    """
    try:
        # Get admin user from token - handle different authentication setups
        admin_id = 1  # Default fallback
        if hasattr(request, 'auth') and request.auth:
            # For Token authentication
            if hasattr(request.auth, 'user_id'):
                admin_id = request.auth.user_id
            elif hasattr(request.auth, 'id'):
                admin_id = request.auth.id
        elif hasattr(request, 'user') and request.user:
            # For Session authentication
            if hasattr(request.user, 'user_id'):
                admin_id = request.user.user_id
            elif hasattr(request.user, 'id'):
                admin_id = request.user.id
        
        response = ProductReviewResponse.objects.create(
            review_id=request.data.get('review_id'),
            admin_user_id=admin_id,
            response=request.data.get('response')
        )
        
        return Response({
            'message': 'Product review response created successfully',
            'reply_id': response.reply_id,
            'review_id': response.review_id,
            'admin_user_id': response.admin_user_id,
            'admin_name': response.admin_name,
            'response': response.response,
            'responded_at': response.responded_at.strftime('%Y-%m-%d %H:%M:%S')
        }, status=201)
        
    except Exception as e:
        return Response({
            'error': 'Failed to create product review response',
            'details': str(e)
        }, status=500)
