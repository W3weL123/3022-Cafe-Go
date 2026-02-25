from django.db import models
from django.utils import timezone

class Announcement(models.Model):
    announcement_id = models.AutoField(primary_key=True)
    title = models.CharField(max_length=255)
    content = models.TextField()
    posted_by = models.IntegerField()
    date_posted = models.DateTimeField()
    duration = models.IntegerField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'announcements'
        managed = False  # Use existing table

    def __str__(self):
        return self.title
    
    @property
    def expires_at(self):
        """Get the generated expires_at from database"""
        try:
            from django.db import connection
            with connection.cursor() as cursor:
                cursor.execute("""
                    SELECT expires_at 
                    FROM announcements 
                    WHERE announcement_id = %s
                """, [self.announcement_id])
                result = cursor.fetchone()
                return result[0] if result else None
        except:
            return None
    
    @property
    def is_active(self):
        """Determine if announcement is active based on expiration"""
        if not self.expires_at:
            return True  # No expiration means always active
        from django.utils import timezone
        now = timezone.now()
        # Make expires_at timezone-aware if it's naive
        if self.expires_at.tzinfo is None:
            expires_at = timezone.make_aware(self.expires_at)
        else:
            expires_at = self.expires_at
        return now <= expires_at
    
    @property
    def posted_by_name(self):
        """Get poster name from posted_by using raw SQL"""
        try:
            from django.db import connection
            with connection.cursor() as cursor:
                cursor.execute("""
                    SELECT CONCAT(first_name, ' ', last_name) 
                    FROM users 
                    WHERE user_id = %s
                """, [self.posted_by])
                result = cursor.fetchone()
                return result[0] if result else "Unknown User"
        except:
            return "Unknown User"
