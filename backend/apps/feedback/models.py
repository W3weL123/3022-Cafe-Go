from django.db import models

class CustomerFeedback(models.Model):
    feedback_id = models.AutoField(primary_key=True)
    user_id = models.IntegerField()
    rating = models.IntegerField(null=True, blank=True)
    comment = models.TextField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'customer_feedback'
        managed = False  # Use existing table

    def __str__(self):
        return f"Feedback {self.feedback_id}"
    
    @property
    def customer_name(self):
        """Get customer name from user_id using raw SQL"""
        try:
            from django.db import connection
            with connection.cursor() as cursor:
                cursor.execute("""
                    SELECT CONCAT(first_name, ' ', last_name) 
                    FROM users 
                    WHERE user_id = %s
                """, [self.user_id])
                result = cursor.fetchone()
                return result[0] if result else "Unknown Customer"
        except:
            return "Unknown Customer"

class Feedback(models.Model):
    feedback_id = models.AutoField(primary_key=True)
    order_id = models.IntegerField()
    rating = models.IntegerField()
    comments = models.TextField(blank=True, null=True)
    feedback_date = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'feedback'
        managed = False  # Use existing table

    def __str__(self):
        return f"Feedback {self.feedback_id}"
    
    @property
    def customer_name(self):
        """Get customer name from order_id using raw SQL"""
        try:
            from django.db import connection
            with connection.cursor() as cursor:
                cursor.execute("""
                    SELECT CONCAT(u.first_name, ' ', u.last_name) 
                    FROM users u
                    JOIN orders o ON u.user_id = o.user_id
                    WHERE o.order_id = %s
                """, [self.order_id])
                result = cursor.fetchone()
                return result[0] if result else "Unknown Customer"
        except:
            return "Unknown Customer"

class ProductReview(models.Model):
    review_id = models.AutoField(primary_key=True)
    user_id = models.IntegerField()
    item_id = models.IntegerField()
    rating = models.IntegerField(null=True, blank=True)
    comment = models.TextField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'product_reviews'
        managed = False  # Use existing table

    def __str__(self):
        return f"ProductReview {self.review_id}"
    
    @property
    def customer_name(self):
        """Get customer name from user_id using raw SQL"""
        try:
            from django.db import connection
            with connection.cursor() as cursor:
                cursor.execute("""
                    SELECT CONCAT(first_name, ' ', last_name) 
                    FROM users 
                    WHERE user_id = %s
                """, [self.user_id])
                result = cursor.fetchone()
                return result[0] if result else "Unknown Customer"
        except:
            return "Unknown Customer"

class FeedbackReply(models.Model):
    reply_id = models.AutoField(primary_key=True)
    feedback_id = models.IntegerField()
    admin_id = models.IntegerField()
    reply = models.TextField()
    replied_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'feedback_replies'
        managed = False  # Use existing table

    def __str__(self):
        return f"FeedbackReply {self.reply_id}"
    
    @property
    def admin_name(self):
        """Get admin name from admin_id using raw SQL"""
        try:
            from django.db import connection
            with connection.cursor() as cursor:
                cursor.execute("""
                    SELECT CONCAT(first_name, ' ', last_name) 
                    FROM users 
                    WHERE user_id = %s
                """, [self.admin_id])
                result = cursor.fetchone()
                return result[0] if result else "Unknown Admin"
        except:
            return "Unknown Admin"

class ProductReviewResponse(models.Model):
    reply_id = models.AutoField(primary_key=True)
    review_id = models.IntegerField()
    admin_user_id = models.IntegerField(null=True, blank=True)
    response = models.TextField()
    responded_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'product_review_responses'
        managed = False  # Use existing table

    def __str__(self):
        return f"ProductReviewResponse {self.reply_id}"
    
    @property
    def admin_name(self):
        """Get admin name from admin_user_id using raw SQL"""
        try:
            from django.db import connection
            with connection.cursor() as cursor:
                cursor.execute("""
                    SELECT CONCAT(first_name, ' ', last_name) 
                    FROM users 
                    WHERE user_id = %s
                """, [self.admin_user_id])
                result = cursor.fetchone()
                return result[0] if result else "Unknown Admin"
        except:
            return "Unknown Admin"
