from rest_framework import serializers
from .models import Place, PlaceImage, ItineraryDay, ItineraryPhoto, Booking, Item, Service, GalleryPhoto, Post, Contact, Front, AboutFeature, AboutUsContent, TeamMember, ContactAdmin, ContactMessage



class PlaceImageSerializer(serializers.ModelSerializer):
    class Meta:
        model = PlaceImage
        fields = ['id', 'image']

class ItineraryPhotoSerializer(serializers.ModelSerializer):
    class Meta:
        model = ItineraryPhoto
        fields = ['id', 'image']

class ItineraryDaySerializer(serializers.ModelSerializer):
    photos = ItineraryPhotoSerializer(many=True, read_only=True)

    class Meta:
        model = ItineraryDay
        fields = ['id', 'day', 'sub_iterative_description', 'sub_description', 'photos']

class PlaceSerializer(serializers.ModelSerializer):
    sub_images = PlaceImageSerializer(many=True, read_only=True)
    itinerary_days = ItineraryDaySerializer(many=True, read_only=True)

    class Meta:
        model = Place
        fields = '__all__'

class BookingSerializer(serializers.ModelSerializer):
    class Meta:
        model = Booking
        fields = '__all__'
        read_only_fields = ('user',)
        # children_ages will be included automatically if present in the model

class ItemSerializer(serializers.ModelSerializer):
    class Meta:
        model = Item
        fields = '__all__'

class ServiceSerializer(serializers.ModelSerializer):
    class Meta:
        model = Service
        fields = '__all__'

class GalleryPhotoSerializer(serializers.ModelSerializer):
    image = serializers.SerializerMethodField()
    
    def get_image(self, obj):
        request = self.context.get('request')
        if obj.image and hasattr(obj.image, 'url'):
            return request.build_absolute_uri(obj.image.url) if request else obj.image.url
        return None
    
    class Meta:
        model = GalleryPhoto
        fields = ['id', 'image', 'title', 'category', 'uploaded_at']

class PostSerializer(serializers.ModelSerializer):
    class Meta:
        model = Post
        fields = '__all__'

class ContactSerializer(serializers.ModelSerializer):
    class Meta:
        model = Contact
        fields = '__all__'
        
class FrontSerializer(serializers.ModelSerializer):
    class Meta:
        model = Front
        fields = '__all__'
        
        
# About Us Serializers
class AboutFeatureSerializer(serializers.ModelSerializer):
    class Meta:
        model = AboutFeature
        fields = '__all__'

class AboutUsContentSerializer(serializers.ModelSerializer):
    class Meta:
        model = AboutUsContent
        fields = '__all__'
        

class TeamMemberSerializer(serializers.ModelSerializer):
    image_url = serializers.SerializerMethodField(read_only=True)

    class Meta:
        model = TeamMember
        fields = [
            'id', 'name', 'role', 'image', 'image_url', 'bio',
            'linkedin', 'facebook', 'instagram', 'order', 'is_active', 'created_at'
        ]
        read_only_fields = ['id', 'created_at', 'image_url']

    def get_image_url(self, obj):
        request = self.context.get('request')
        if obj.image:
            if request:
                return request.build_absolute_uri(obj.image.url)
            return obj.image.url
        return ''
    
    def to_internal_value(self, data):
        # Convert string boolean to actual boolean
        if 'is_active' in data:
            if isinstance(data['is_active'], str):
                data = data.copy()
                data['is_active'] = data['is_active'].lower() in ['true', '1', 'yes']
        
        # Convert order to integer if it's a string
        if 'order' in data:
            if isinstance(data['order'], str):
                data = data.copy()
                try:
                    data['order'] = int(data['order'])
                except (ValueError, TypeError):
                    data['order'] = 0
                    
        return super().to_internal_value(data)
    
class ContactAdminSerializer(serializers.ModelSerializer):
    class Meta:
        model = ContactAdmin
        fields = '__all__'


class ContactMessageSerializer(serializers.ModelSerializer):
    date = serializers.SerializerMethodField()
    time = serializers.SerializerMethodField()
    
    class Meta:
        model = ContactMessage
        fields = ['id', 'name', 'email', 'phone', 'message', 'status', 
                  'created_at', 'updated_at', 'date', 'time']
        read_only_fields = ['created_at', 'updated_at']
    
    def get_date(self, obj):
        return obj.created_at.strftime('%Y-%m-%d')
    
    def get_time(self, obj):
        return obj.created_at.strftime('%I:%M %p')


class ContactMessageCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = ContactMessage
        fields = ['name', 'email', 'phone', 'message']
    
    def validate_email(self, value):
        if not value:
            raise serializers.ValidationError("Email is required")
        return value.lower()


class ContactMessageStatsSerializer(serializers.Serializer):
    total = serializers.IntegerField()
    unread = serializers.IntegerField()
    read = serializers.IntegerField()
