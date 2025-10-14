from django.db import models
from django.contrib.auth.models import User
import os
from django.core.exceptions import ValidationError


def validate_image_size(image):
    max_size_mb = 60
    if image.size > max_size_mb * 1024 * 1024:
        raise ValidationError(f"Image size cannot exceed {max_size_mb} MB")
    


class Place(models.Model):
    place_type = [
        ('trending', 'Trending Places'),
        ('five_day', '5 Days Package'),
        ('seven_days', '7 Days Package'),
        ('eight_days', '8 Days Package'),
        ('ten_days', '10 Days Package'),
        ('fourteen_days', '14 Days Pakage'),
        ('eighteen_days', '18 Days Pakage'),

    ]
    
    title = models.CharField(blank=True, default='')
    subtitle = models.TextField()
    price = models.DecimalField(max_digits=10, decimal_places=2)
    about_place = models.TextField()
    tour_highlights = models.CharField(blank=True, default='')
    include = models.CharField(blank=True, default='')
    exclude = models.CharField(blank=True, default='')
    price_title = models.CharField(blank=True, default='')
    main_image = models.ImageField(upload_to='places/main_images/', null=True, blank=True, max_length=255, validators=[validate_image_size])
    place_type = models.CharField(max_length=50, choices=place_type, default='trending')
    package_title = models.CharField(blank=True, default='')

    def __str__(self):
        return self.title

    def delete(self, *args, **kwargs):
        if self.main_image and self.main_image.path and os.path.isfile(self.main_image.path):
            os.remove(self.main_image.path)
        for sub_image in self.sub_images.all():
            sub_image.delete()
        super().delete(*args, **kwargs)

class PlaceImage(models.Model):
    place = models.ForeignKey(Place, related_name='sub_images', on_delete=models.CASCADE)
    image = models.ImageField(upload_to='places/sub_images/', null=True, blank=True, max_length=255, validators=[validate_image_size])

    def delete(self, *args, **kwargs):
        if self.image and self.image.path and os.path.isfile(self.image.path):
            os.remove(self.image.path)
        super().delete(*args, **kwargs)

class ItineraryDay(models.Model):
    place = models.ForeignKey(Place, related_name='itinerary_days', on_delete=models.CASCADE)
    day = models.PositiveIntegerField()
    sub_iterative_description = models.TextField()
    sub_description = models.TextField(blank=True, default='')

    class Meta:
        ordering = ['day']

    def __str__(self):
        return f"Day {self.day} - {self.place.title}"

class ItineraryPhoto(models.Model):
    itinerary_day = models.ForeignKey(ItineraryDay, related_name='photos', on_delete=models.CASCADE)
    image = models.ImageField(upload_to='places/itinerary_photos/', null=True, blank=True, max_length=255, validators=[validate_image_size])

    def delete(self, *args, **kwargs):
        if self.image and self.image.path and os.path.isfile(self.image.path):
            os.remove(self.image.path)
        super().delete(*args, **kwargs)


# new booking model

class Booking(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, null=True, blank=True)
    user_name = models.CharField(max_length=100)
    email = models.EmailField()
    phone = models.CharField(max_length=20)
    place = models.ForeignKey(Place, on_delete=models.CASCADE, related_name='bookings')
    arrival_date = models.DateField()
    price = models.DecimalField(max_digits=10, decimal_places=2)
    adults = models.PositiveIntegerField(default=1)
    children = models.PositiveIntegerField(default=0)
    children_ages = models.JSONField(blank=True, null=True, default=list)
    description = models.TextField(blank=True, default='')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    status = models.CharField(
        max_length=20,
        choices=[
            ('pending', 'pending'),
            ('approved', 'approved'),
            ('cancelled', 'Cancelled')
        ],
        default='pending'
    )
    def __str__(self):
        return f"Booking by {self.user_name} for {self.place.title} on {self.arrival_date}"

    class Meta:
        ordering = ['arrival_date']


class Item(models.Model):
    title = models.CharField(max_length=255)
    description = models.TextField()
    image = models.ImageField(upload_to='items/images/', null=True, blank=True, max_length=255, validators=[validate_image_size])
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.title

class Service(models.Model):
    service_title = models.CharField(max_length=255)
    service_description = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    def __str__(self):
        return self.service_title

class GalleryPhoto(models.Model):
    CATEGORY_CHOICES = [
        ('Nature', 'Nature'),
        ('Culture', 'Culture'),
        ('Adventure', 'Adventure'),
        ('Beaches', 'Beaches'),
    ]
    
    image = models.ImageField(upload_to='gallery/photos/', validators=[validate_image_size])
    title = models.CharField(max_length=100, blank=True, default='')
    category = models.CharField(max_length=20, choices=CATEGORY_CHOICES, default='Nature')
    uploaded_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.title or f"Gallery Photo {self.id}"
    
class Post(models.Model):
    CATEGORY_CHOICES = [
        ('Travel Guide', 'Travel Guide'),
        ('Culture', 'Culture'),
        ('Adventure', 'Adventure'),
        ('Beaches', 'Beaches'),
        ('Food & Cuisine', 'Food & Cuisine'),
        ('Wildlife', 'Wildlife'),
        ('Travel', 'Travel'),
    ]
    
    post_title = models.CharField(max_length=255)
    post_excerpt = models.TextField(max_length=300, blank=True, help_text="Short description of the post")
    post_content = models.TextField()
    post_image = models.ImageField(upload_to='post_images/', validators=[validate_image_size])
    post_author = models.CharField(max_length=100, default='Travel Team')
    post_category = models.CharField(max_length=50, choices=CATEGORY_CHOICES, default='Travel')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def save(self, *args, **kwargs):
        # Auto-generate excerpt if not provided
        if not self.post_excerpt and self.post_content:
            self.post_excerpt = self.post_content[:150] + '...' if len(self.post_content) > 150 else self.post_content
        super().save(*args, **kwargs)

    def __str__(self):
        return self.post_title
    
class Contact(models.Model):
    contact_number = models.CharField(max_length=20)
    instagram_link = models.URLField(max_length=200)
    facebook_link = models.URLField(max_length=200)
    whatsapp_link = models.URLField(max_length=200)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    def __str__(self):
        return self.contact_number

from django.db import models

class Front(models.Model):
    company_logo = models.ImageField(upload_to="company_logos/", null=True, blank=True, max_length=255,validators=[validate_image_size])
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"Company Logo {self.id}"



# about us

# About Us Models
class AboutUsContent(models.Model):
    """Main About Us page content"""
    title = models.CharField(max_length=200, default='About Us')
    paragraph1 = models.TextField(help_text="First paragraph of about us content")
    paragraph2 = models.TextField(help_text="Second paragraph of about us content")
    vision_title = models.CharField(max_length=200, default='Our Vision')
    vision_text = models.TextField(help_text="Vision statement text")
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        verbose_name = "About Us Content"
        verbose_name_plural = "About Us Content"
    
    def __str__(self):
        return self.title

class AboutFeature(models.Model):
    """Features/Reasons section items"""
    ICON_CHOICES = [
        ('Shield', 'Shield'),
        ('Heart', 'Heart'),
        ('Award', 'Award'),
        ('TrendingUp', 'Trending Up'),
    ]
    
    icon = models.CharField(max_length=50, choices=ICON_CHOICES, default='Shield')
    title = models.CharField(max_length=200)
    description = models.TextField(max_length=500)
    order = models.IntegerField(default=0, help_text="Display order")
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        ordering = ['order', 'created_at']
        verbose_name = "About Feature"
        verbose_name_plural = "About Features"
    
    def __str__(self):
        return self.title


class TeamMember(models.Model):
    name = models.CharField(max_length=255)
    role = models.CharField(max_length=255, blank=True, null=True)
    bio = models.TextField(blank=True, null=True)
    image = models.ImageField(upload_to="team/", blank=True, null=True)
    linkedin = models.URLField(blank=True, null=True)
    facebook = models.URLField(blank=True, null=True)  
    instagram = models.URLField(blank=True, null=True)  
    order = models.IntegerField(default=0)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True, null=True, blank=True)  # Allow null

    class Meta:
        ordering = ['order']

    def __str__(self):
        return self.name
    
    
# contactUs admin
class ContactAdmin(models.Model):
    CONTACT_TYPES = [
        ('email', 'Email'),
        ('phone', 'Phone'),
        ('whatsapp', 'WhatsApp'),
        ('address', 'Address'),
    ]

    title = models.CharField(max_length=100)
    type = models.CharField(max_length=20, choices=CONTACT_TYPES)
    primary = models.CharField(max_length=255)
    secondary = models.CharField(max_length=255, blank=True, null=True)
    description = models.TextField(blank=True, null=True)
    icon = models.CharField(max_length=50, blank=True, null=True)
    gradient = models.CharField(max_length=100, blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['title']

    def __str__(self):
        return f"{self.title} ({self.type})"



# users
class ContactMessage(models.Model):
    STATUS_CHOICES = [
        ('unread', 'Unread'),
        ('read', 'Read'),
    ]
    
    name = models.CharField(max_length=200)
    email = models.EmailField()
    phone = models.CharField(max_length=20, blank=True, null=True)
    message = models.TextField()
    status = models.CharField(max_length=10, choices=STATUS_CHOICES, default='unread')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        ordering = ['-created_at']
        verbose_name = 'Contact Message'
        verbose_name_plural = 'Contact Messages'
    
    def __str__(self):
        return f"{self.name} - {self.email}"