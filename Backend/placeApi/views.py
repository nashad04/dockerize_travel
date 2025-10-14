from django.shortcuts import render
from rest_framework.decorators import api_view,parser_classes
from rest_framework.response import Response
from rest_framework import status
from .models import Place, PlaceImage, ItineraryDay, ItineraryPhoto, Booking, Item, Service, GalleryPhoto, Post,Contact, Front, AboutUsContent, AboutFeature, TeamMember,     Place, PlaceImage, ItineraryDay, ItineraryPhoto, Booking, Item, Service, GalleryPhoto, Post, Contact, Front, AboutUsContent, AboutFeature, TeamMember,ContactAdmin, ContactMessage  # Add this

from .serializers import PlaceSerializer, BookingSerializer, ItemSerializer, ServiceSerializer, GalleryPhotoSerializer, PostSerializer,ContactSerializer, FrontSerializer, AboutUsContentSerializer, AboutFeatureSerializer, TeamMemberSerializer, PlaceSerializer, BookingSerializer, ItemSerializer, ServiceSerializer, GalleryPhotoSerializer, PostSerializer, ContactSerializer, FrontSerializer, AboutUsContentSerializer, AboutFeatureSerializer, TeamMemberSerializer,ContactAdminSerializer, ContactMessageSerializer, ContactMessageCreateSerializer, ContactMessageStatsSerializer  # Add this
import os
import json
from django.core.mail import send_mail
from django.conf import settings
import logging
from rest_framework.parsers import MultiPartParser, FormParser, JSONParser
from django.shortcuts import get_object_or_404
from django.core.files.storage import default_storage
from django.core.files.base import ContentFile
import csv
from django.http import HttpResponse
import logging



# Set up logging
logger = logging.getLogger(__name__)

@api_view(['GET'])
def get_places(request):
    places = Place.objects.all()
    serialized_data = PlaceSerializer(places, many=True).data
    return Response(serialized_data)

@api_view(['GET'])
def place_detail(request, pk):
    try:
        place = Place.objects.get(pk=pk)
    except Place.DoesNotExist:
        return Response({'detail': 'Not found.'}, status=status.HTTP_404_NOT_FOUND)
    serializer = PlaceSerializer(place)
    return Response(serializer.data)

@api_view(['POST'])
def create_places(request):
    serializer = PlaceSerializer(data=request.data)
    if serializer.is_valid():
        place = serializer.save()
        # Handle main images
        images = request.FILES.getlist('sub_images')
        for img in images:
            PlaceImage.objects.create(place=place, image=img)
        # Handle itinerary data
        itinerary_data = request.data.get('itinerary', [])
        if isinstance(itinerary_data, str):
            itinerary_data = json.loads(itinerary_data)
        for day_data in itinerary_data:
            day = ItineraryDay.objects.create(
                place=place,
                day=day_data.get('day'),
                sub_iterative_description=day_data.get('sub_iterative_description', ''),
                sub_description=day_data.get('sub_description', '')
            )
            # Handle photos for this day
            photos = request.FILES.getlist(f'itinerary_photos')
            for photo in photos:
                if photo.name.startswith(f'day{day_data.get("day")}_'):
                    ItineraryPhoto.objects.create(itinerary_day=day, image=photo)
        return Response(PlaceSerializer(place).data, status=status.HTTP_201_CREATED)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

@api_view(['DELETE'])
def place_delete(request, pk):
    try:
        place = Place.objects.get(pk=pk)
        # Delete all itinerary photos from storage
        for day in place.itinerary_days.all():
            for photo in day.photos.all():
                if photo.image and photo.image.path and os.path.isfile(photo.image.path):
                    os.remove(photo.image.path)
                photo.delete()
            day.delete()
        # Delete main image if exists
        if place.main_image and place.main_image.path and os.path.isfile(place.main_image.path):
            os.remove(place.main_image.path)
        # Delete sub images
        for sub_image in place.sub_images.all():
            if sub_image.image and sub_image.image.path and os.path.isfile(sub_image.image.path):
                os.remove(sub_image.image.path)
            sub_image.delete()
        place.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)
    except Place.DoesNotExist:
        return Response(status=status.HTTP_404_NOT_FOUND)
    except Exception as e:
        return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

@api_view(['PUT'])
def place_update(request, pk):
    try:
        place = Place.objects.get(pk=pk)
    except Place.DoesNotExist:
        return Response(status=status.HTTP_404_NOT_FOUND)
    data = request.data
    serializer = PlaceSerializer(place, data=data, partial=True)
    if serializer.is_valid():
        # Handle main image
        main_image = request.FILES.get('main_image')
        if main_image:
            if place.main_image and place.main_image.path and os.path.isfile(place.main_image.path):
                os.remove(place.main_image.path)
            place.main_image = main_image
        elif data.get('main_image_clear') == 'true':
            if place.main_image and place.main_image.path and os.path.isfile(place.main_image.path):
                os.remove(place.main_image.path)
            place.main_image = None

        # Handle sub images
        sub_images = request.FILES.getlist('sub_images')
        if sub_images:
            for img in place.sub_images.all():
                img.delete()
            for img in sub_images:
                PlaceImage.objects.create(place=place, image=img)
        elif data.get('sub_images_clear') == 'true':
            for img in place.sub_images.all():
                img.delete()

        # Handle itinerary data
        itinerary_data = data.get('itinerary', [])
        if isinstance(itinerary_data, str):
            itinerary_data = json.loads(itinerary_data)

        # Build a map of existing days by 'day' field
        existing_days = {d.day: d for d in place.itinerary_days.all()}
        new_days = set()

        for day_data in itinerary_data:
            day_num = day_data.get('day')
            new_days.add(day_num)
            if day_num in existing_days:
                # Update existing day
                day = existing_days[day_num]
                day.sub_iterative_description = day_data.get('sub_iterative_description', '')
                day.sub_description = day_data.get('sub_description', '')
                day.save()
                # Optionally handle photos for this day
                photos = request.FILES.getlist('itinerary_photos')
                for photo in photos:
                    if photo.name.startswith(f'day{day_num}_'):
                        ItineraryPhoto.objects.create(itinerary_day=day, image=photo)
            else:
                # Create new day
                day = ItineraryDay.objects.create(
                    place=place,
                    day=day_num,
                    sub_iterative_description=day_data.get('sub_iterative_description', ''),
                    sub_description=day_data.get('sub_description', '')
                )
                photos = request.FILES.getlist('itinerary_photos')
                for photo in photos:
                    if photo.name.startswith(f'day{day_num}_'):
                        ItineraryPhoto.objects.create(itinerary_day=day, image=photo)

        # Delete days that are not in the new data
        for day_num, day in existing_days.items():
            if day_num not in new_days:
                for photo in day.photos.all():
                    if photo.image and photo.image.path and os.path.isfile(photo.image.path):
                        os.remove(photo.image.path)
                    photo.delete()
                day.delete()

        serializer.save()
        return Response(PlaceSerializer(place).data)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

@api_view(['DELETE'])
def delete_itinerary_photo(request, photo_id):
    try:
        photo = ItineraryPhoto.objects.get(pk=photo_id)
        if photo.image and photo.image.path and os.path.isfile(photo.image.path):
            os.remove(photo.image.path)
        photo.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)
    except ItineraryPhoto.DoesNotExist:
        return Response(status=status.HTTP_404_NOT_FOUND)
    except Exception as e:
        return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

@api_view(['GET'])
def get_places_for_booking(request):
    places = Place.objects.all()
    if not places.exists():
        return Response({
            "message": "No places available. Please create a place first.",
            "places": []
        })
    data = [{
        'id': place.id,
        'title': place.title,
        'price': str(place.price),
        'place_type': place.place_type
    } for place in places]
    return Response({
        "message": "Available places for booking",
        "places": data
    })

@api_view(['POST'])
def create_booking(request):
    data = request.data.copy()
    if request.user.is_authenticated:
        data['user'] = request.user.id
    # Check if place exists
    place_id = data.get('place')
    if place_id:
        try:
            place = Place.objects.get(id=place_id)
        except Place.DoesNotExist:
            available_places = list(Place.objects.values_list('id', flat=True))
            return Response({
                "error": f"Place with ID {place_id} does not exist. Please check available places first.",
                "available_places_url": "/bookings/places/",
                "debug_info": {
                    "requested_place_id": place_id,
                    "available_place_ids": available_places,
                    "suggestion": "Use one of the available place IDs from /bookings/places/"
                }
            }, status=status.HTTP_400_BAD_REQUEST)
    # Save children_ages if present
    if 'children_ages' in data:
        if isinstance(data['children_ages'], str):
            try:
                data['children_ages'] = json.loads(data['children_ages'])
            except Exception:
                pass
    serializer = BookingSerializer(data=data)
    if serializer.is_valid():
        booking = serializer.save()

        # Send confirmation email to admin
        admin_subject = f'New Booking Received for {booking.place.title}'
        admin_message = f"""
        A new booking has been made.

        Details:
        - User: {booking.user_name}
        - Email: {booking.email}
        - Phone: {booking.phone}
        - Place: {booking.place.title}
        - Arrival Date: {booking.arrival_date}
        - Adults: {booking.adults}
        - Children: {booking.children}
        - Price: {booking.price}
        """
        try:
            send_mail(
                admin_subject,
                admin_message,
                settings.DEFAULT_FROM_EMAIL,
                [settings.ADMIN_EMAIL],
                fail_silently=False,
            )
        except Exception as e:
            logger.error(f"Failed to send admin notification email: {str(e)}")

        # Send confirmation email to user
        user_subject = 'Your Booking Confirmation'
        user_message = f"""
        Dear {booking.user_name},

        Thank you for your booking!

        Details:
        - Place: {booking.place.title}
        - Arrival Date: {booking.arrival_date}
        - Adults: {booking.adults}
        - Children: {booking.children}
        - Price: {booking.price}

        We will notify you once your booking is approved.

        Best regards,
        Your Travel Team
        """
        try:
            send_mail(
                user_subject,
                user_message,
                settings.DEFAULT_FROM_EMAIL,
                [booking.email],
                fail_silently=False,
            )
        except Exception as e:
            logger.error(f"Failed to send user confirmation email: {str(e)}")

        return Response(serializer.data, status=status.HTTP_201_CREATED)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

@api_view(['GET'])
def get_bookings(request):
    bookings = Booking.objects.all()
    serializer = BookingSerializer(bookings, many=True)
    return Response(serializer.data)

@api_view(['GET'])
def get_booking(request, pk):
    try:
        booking = Booking.objects.get(pk=pk)
        serializer = BookingSerializer(booking)
        return Response(serializer.data)
    except Booking.DoesNotExist:
        return Response(status=status.HTTP_404_NOT_FOUND)

@api_view(['PUT'])
def update_booking(request, pk):
    try:
        booking = Booking.objects.get(pk=pk)
        data = request.data.copy()
        if 'children_ages' in data:
            if isinstance(data['children_ages'], str):
                try:
                    data['children_ages'] = json.loads(data['children_ages'])
                except Exception:
                    pass
        serializer = BookingSerializer(booking, data=data, partial=True)
        if serializer.is_valid():
            # Check if status is being updated to approved
                subject = 'Your Booking Has Been Approved!'
                message = f"""
                Dear {booking.user_name},

                We are pleased to inform you that your booking for {booking.place.title} has been approved!

                Booking Details:
                - Package: {booking.place.package_title}
                - Arrival Date: {booking.arrival_date}
                - Number of Adults: {booking.adults}
                - Number of Children: {booking.children}
                - Total Price: ${booking.price}

                We look forward to welcoming you!

                Best regards,
                Your Travel Team
                """
                try:
                    logger.info(f"Attempting to send email to {booking.email}")
                    if not settings.EMAIL_HOST_USER or not settings.EMAIL_HOST_PASSWORD:
                        raise ValueError("Email settings are not properly configured")
                    send_mail(
                        subject,
                        message,
                        settings.EMAIL_HOST_USER,
                        [booking.email],
                        fail_silently=False,
                    )
                    logger.info(f"Successfully sent email to {booking.email}")
                except Exception as e:
                    logger.error(f"Failed to send email: {str(e)}")
                    serializer.save()
                    return Response({
                        'message': 'Booking approved but email sending failed',
                        'error': str(e)
                    }, status=status.HTTP_200_OK)
                serializer.save()
                return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    except Booking.DoesNotExist:
        return Response(status=status.HTTP_404_NOT_FOUND)
    except Exception as e:
        logger.error(f"Unexpected error in update_booking: {str(e)}")
        return Response({
            'error': 'An unexpected error occurred',
            'details': str(e)
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

@api_view(['DELETE'])
def delete_booking(request, pk):
    try:
        booking = Booking.objects.get(pk=pk)
        booking.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)
    except Booking.DoesNotExist:
        return Response(status=status.HTTP_404_NOT_FOUND)

# Item CRUD views
@api_view(['GET'])
def list_items(request):
    items = Item.objects.all()
    serializer = ItemSerializer(items, many=True)
    return Response(serializer.data)

@api_view(['POST'])
def create_item(request):
    logger.info(f"Request method: {request.method}")
    logger.info(f"Request data: {request.data}")
    
    serializer = ItemSerializer(data=request.data)
    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data, status=status.HTTP_201_CREATED)
    logger.error(f"Serializer errors: {serializer.errors}")
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

@api_view(['GET'])
def get_item(request, pk):
    try:
        item = Item.objects.get(pk=pk)
        serializer = ItemSerializer(item)
        return Response(serializer.data)
    except Item.DoesNotExist:
        return Response(status=status.HTTP_404_NOT_FOUND)

@api_view(['PUT', 'POST'])
def update_item(request, pk):
    try:
        item = Item.objects.get(pk=pk)
    except Item.DoesNotExist:
        return Response(status=status.HTTP_404_NOT_FOUND)
    
    serializer = ItemSerializer(item, data=request.data, partial=True)
    if serializer.is_valid():
        # Handle image update
        if 'image' in request.FILES:
            # Delete old image if exists
            if item.image and item.image.path and os.path.isfile(item.image.path):
                os.remove(item.image.path)
        serializer.save()
        return Response(serializer.data)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

@api_view(['DELETE'])
def delete_item(request, pk):
    try:
        item = Item.objects.get(pk=pk)
        # Delete image file if exists
        if item.image and item.image.path and os.path.isfile(item.image.path):
            os.remove(item.image.path)
        item.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)
    except Item.DoesNotExist:
        return Response(status=status.HTTP_404_NOT_FOUND)
    except Exception as e:
        return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

# Service CRUD views
from rest_framework.parsers import MultiPartParser, FormParser

@api_view(['GET'])
def list_services(request):
    try:
        services = Service.objects.all()
        serializer = ServiceSerializer(services, many=True)
        return Response(serializer.data)
    except Exception as e:
        logger.error(f"Error in list_services: {str(e)}")
        return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

@api_view(['POST'])
def create_service(request):
    serializer = ServiceSerializer(data=request.data)
    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data, status=status.HTTP_201_CREATED)
    # Add this line to log the errors
    logger.error(f"ServiceSerializer errors: {serializer.errors}")
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

@api_view(['GET'])
def get_service(request, pk):
    try:
        service = Service.objects.get(pk=pk)
        serializer = ServiceSerializer(service)
        return Response(serializer.data)
    except Service.DoesNotExist:
        return Response(status=status.HTTP_404_NOT_FOUND)

@api_view(['PUT', 'POST'])
def update_service(request, pk):
    try:
        service = Service.objects.get(pk=pk)
    except Service.DoesNotExist:
        return Response(status=status.HTTP_404_NOT_FOUND)
    serializer = ServiceSerializer(service, data=request.data, partial=True)
    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

@api_view(['DELETE'])
def delete_service(request, pk):
    try:
        service = Service.objects.get(pk=pk)
        service.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)
    except Service.DoesNotExist:
        return Response(status=status.HTTP_404_NOT_FOUND)
    except Exception as e:
        return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

# Gallery CRUD views

@api_view(['GET'])
def list_gallery_photos(request):
    photos = GalleryPhoto.objects.all().order_by('-uploaded_at')
    serializer = GalleryPhotoSerializer(photos, many=True, context={'request': request})
    return Response(serializer.data)

@api_view(['POST'])
def create_gallery_photo(request):
    serializer = GalleryPhotoSerializer(data=request.data, context={'request': request})
    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data, status=status.HTTP_201_CREATED)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

@api_view(['DELETE'])
def delete_gallery_photo(request, pk):
    try:
        photo = GalleryPhoto.objects.get(pk=pk)
        if photo.image and photo.image.path and os.path.isfile(photo.image.path):
            os.remove(photo.image.path)
        photo.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)
    except GalleryPhoto.DoesNotExist:
        return Response(status=status.HTTP_404_NOT_FOUND)
    except Exception as e:
        return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

# Post CRUD views
@api_view(['GET'])
def list_posts(request):
    posts = Post.objects.all().order_by('-created_at')
    serializer = PostSerializer(posts, many=True, context={'request': request})
    return Response(serializer.data)

@api_view(['POST'])
def create_post(request):
    serializer = PostSerializer(data=request.data)
    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data, status=status.HTTP_201_CREATED)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

@api_view(['GET'])
def get_post(request, pk):
    try:
        post = Post.objects.get(pk=pk)
        serializer = PostSerializer(post, context={'request': request})
        return Response(serializer.data)
    except Post.DoesNotExist:
        return Response(status=status.HTTP_404_NOT_FOUND)
    

@api_view(['PUT', 'POST'])
def update_post(request, pk):
    try:
        post = Post.objects.get(pk=pk)
    except Post.DoesNotExist:
        return Response(status=status.HTTP_404_NOT_FOUND)
    
    serializer = PostSerializer(post, data=request.data, partial=True)
    if serializer.is_valid():
        # Handle image update
        if 'post_image' in request.FILES:
            # Delete old image if exists
            if post.post_image and post.post_image.path and os.path.isfile(post.post_image.path):
                os.remove(post.post_image.path)
        serializer.save()
        return Response(serializer.data)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

@api_view(['DELETE'])
def delete_post(request, pk):
    try:
        post = Post.objects.get(pk=pk)
        # Delete image file if exists
        if post.post_image and post.post_image.path and os.path.isfile(post.post_image.path):
            os.remove(post.post_image.path)
        post.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)
    except Post.DoesNotExist:
        return Response(status=status.HTTP_404_NOT_FOUND)
    except Exception as e:
        return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
    

@api_view(['GET'])
def list_contacts(request):
    contacts = Contact.objects.all()
    serializer = ContactSerializer(contacts, many=True)
    return Response(serializer.data)

@api_view(['POST'])
def create_contact(request):
    serializer = ContactSerializer(data=request.data)
    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data, status=status.HTTP_201_CREATED)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

@api_view(['GET'])
def get_contact(request, pk):
    try:
        contact = Contact.objects.get(pk=pk)
    except Contact.DoesNotExist:
        return Response({'error':'Contact not found'},status=status.HTTP_404_NOT_FOUND)
    
    serializer = ContactSerializer(contact)
    return Response(serializer.data)

@api_view(['PUT', 'POST'])
def update_contact(request,pk):
    try:
        contact = Contact.objects.get(pk=pk)
    except Contact.DoesNotExist:
        return Response({'error':'Contact not found'},status=status.HTTP_404_NOT_FOUND)
    
    serializer = ContactSerializer(contact,data=request.data, partial=(request.method == 'PATCH '))
    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data)
    return Response(serializer.errors,status=status.HTTP_400_BAD_REQUEST)


@api_view(['DELETE'])
def delete_contact(request,pk):
    try:
        contact = Contact.objects.get(pk=pk)
    except Contact.DoesNotExist:
        return Response({'error':'Contact not found'}, status=status.HTTP_404_NOT_FOUND)
    
    contact.delete()
    return Response({'message':'Contact delete successfully'}, status=status.HTTP_204_NO_CONTENT)

@api_view(['GET'])
def get_latest_social_links(request):
    contact = Contact.objects.last()
    if contact:
        return Response({
            'facebook_link': contact.facebook_link,
            'whatsapp_link': contact.whatsapp_link,
            'instagram_link': contact.instagram_link,
        })
    return Response({'error': 'No contact found'}, status=404)


# List all Front records
@api_view(['GET'])
def list_front(request):
    front = Front.objects.all()
    serializer = FrontSerializer(front, many=True)
    return Response(serializer.data)


# Create a new Front record
@api_view(['POST'])
def create_front(request):
    logger.info(f"Request method: {request.method}")
    logger.info(f"Request data: {request.data}")
    logger.info(f"Request FILES: {request.FILES}")
    logger.info(f"Request FILES keys: {list(request.FILES.keys()) if request.FILES else 'No files'}")

    serializer = FrontSerializer(data=request.data)
    if serializer.is_valid():
        logger.info("Create Front - Serializer is valid")
        serializer.save()
        return Response(serializer.data, status=status.HTTP_201_CREATED)
    logger.error(f"Serializer errors: {serializer.errors}")
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


# Retrieve a specific Front record
@api_view(['GET'])
def get_front(request, pk):
    try:
        front = Front.objects.get(pk=pk)
        serializer = FrontSerializer(front)
        return Response(serializer.data)
    except Front.DoesNotExist:
        return Response(status=status.HTTP_404_NOT_FOUND)


# Update a Front record
@api_view(['PUT', 'POST'])
def update_front(request, pk):
    try:
        front = Front.objects.get(pk=pk)
    except Front.DoesNotExist:
        return Response(status=status.HTTP_404_NOT_FOUND)

    logger.info(f"Update Front - Request method: {request.method}")
    logger.info(f"Request data: {request.data}")
    logger.info(f"Request FILES: {request.FILES}")

    serializer = FrontSerializer(front, data=request.data, partial=True)
    if serializer.is_valid():
        logger.info("Update Front - Serializer is valid")

        # If a new file is uploaded, overwrite the old one
        if 'company_logo' in request.FILES:
            front.company_logo = request.FILES['company_logo']
        serializer.save()
        return Response(serializer.data)
    else:
        logger.error(f"Update Front - Serializer errors: {serializer.errors}")
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


# Delete a Front record
@api_view(['DELETE'])
def delete_front(request, pk):
    try:
        front = Front.objects.get(pk=pk)
        if front.company_logo:
            front.company_logo.delete(save=False)  # delete file from disk
        front.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)
    except Front.DoesNotExist:
        return Response(status=status.HTTP_404_NOT_FOUND)
    except Exception as e:
        return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
    
    
# about us


# ============= ABOUT US CONTENT CRUD =============

# List/Get About Us Content (Singleton - only one instance)
@api_view(['GET'])
def get_about_content(request):
    """Get or create the single About Us content instance"""
    try:
        about_content = AboutUsContent.objects.first()
        if not about_content:
            # Create default content if none exists
            about_content = AboutUsContent.objects.create(
                title='About Us',
                paragraph1='We are a passionate team of travel experts dedicated to showcasing the incredible beauty and rich culture of Sri Lanka.',
                paragraph2='Our mission is to create unforgettable experiences while promoting sustainable tourism and supporting local communities.',
                vision_title='Our Vision',
                vision_text="To be Sri Lanka's most trusted travel partner."
            )
        serializer = AboutUsContentSerializer(about_content)
        return Response(serializer.data)
    except Exception as e:
        logger.error(f"Error in get_about_content: {str(e)}")
        return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

# Create/Update About Us Content
@api_view(['POST'])
def create_or_update_about_content(request):
    """Create or update About Us content (singleton pattern)"""
    try:
        about_content = AboutUsContent.objects.first()
        
        if about_content:
            # Update existing
            serializer = AboutUsContentSerializer(about_content, data=request.data, partial=True)
        else:
            # Create new
            serializer = AboutUsContentSerializer(data=request.data)
        
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED if not about_content else status.HTTP_200_OK)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    except Exception as e:
        logger.error(f"Error in create_or_update_about_content: {str(e)}")
        return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

# Update About Us Content
@api_view(['PUT', 'PATCH'])
def update_about_content(request):
    """Update the About Us content"""
    try:
        about_content = AboutUsContent.objects.first()
        if not about_content:
            return Response({'error': 'About Us content not found'}, status=status.HTTP_404_NOT_FOUND)
        
        serializer = AboutUsContentSerializer(about_content, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    except Exception as e:
        logger.error(f"Error in update_about_content: {str(e)}")
        return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

# Delete About Us Content
@api_view(['DELETE'])
def delete_about_content(request):
    """Delete the About Us content"""
    try:
        about_content = AboutUsContent.objects.first()
        if not about_content:
            return Response({'error': 'About Us content not found'}, status=status.HTTP_404_NOT_FOUND)
        
        about_content.delete()
        return Response({'message': 'About Us content deleted successfully'}, status=status.HTTP_204_NO_CONTENT)
    except Exception as e:
        logger.error(f"Error in delete_about_content: {str(e)}")
        return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

# ============= ABOUT FEATURES CRUD =============

# List all About Features
@api_view(['GET'])
def list_about_features(request):
    """List all active About features"""
    try:
        features = AboutFeature.objects.filter(is_active=True).order_by('order')
        serializer = AboutFeatureSerializer(features, many=True)
        return Response(serializer.data)
    except Exception as e:
        logger.error(f"Error in list_about_features: {str(e)}")
        return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

# Create About Feature
@api_view(['POST'])
def create_about_feature(request):
    """Create a new About feature"""
    try:
        serializer = AboutFeatureSerializer(data=request.data)
        if serializer.is_valid():
            # Auto-set the order to be last
            max_order = AboutFeature.objects.aggregate(models.Max('order'))['order__max'] or 0
            serializer.save(order=max_order + 1)
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    except Exception as e:
        logger.error(f"Error in create_about_feature: {str(e)}")
        return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

# Get single About Feature
@api_view(['GET'])
def get_about_feature(request, pk):
    """Get a single About feature"""
    try:
        feature = AboutFeature.objects.get(pk=pk)
        serializer = AboutFeatureSerializer(feature)
        return Response(serializer.data)
    except AboutFeature.DoesNotExist:
        return Response({'error': 'Feature not found'}, status=status.HTTP_404_NOT_FOUND)
    except Exception as e:
        logger.error(f"Error in get_about_feature: {str(e)}")
        return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

# Update About Feature
@api_view(['PUT', 'PATCH'])
def update_about_feature(request, pk):
    """Update an About feature"""
    try:
        feature = AboutFeature.objects.get(pk=pk)
        serializer = AboutFeatureSerializer(feature, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    except AboutFeature.DoesNotExist:
        return Response({'error': 'Feature not found'}, status=status.HTTP_404_NOT_FOUND)
    except Exception as e:
        logger.error(f"Error in update_about_feature: {str(e)}")
        return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

# Delete About Feature
@api_view(['DELETE'])
def delete_about_feature(request, pk):
    """Delete (soft delete) an About feature"""
    try:
        feature = AboutFeature.objects.get(pk=pk)
        # Soft delete - just mark as inactive
        feature.is_active = False
        feature.save()
        return Response({'message': 'Feature deleted successfully'}, status=status.HTTP_204_NO_CONTENT)
    except AboutFeature.DoesNotExist:
        return Response({'error': 'Feature not found'}, status=status.HTTP_404_NOT_FOUND)
    except Exception as e:
        logger.error(f"Error in delete_about_feature: {str(e)}")
        return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

# ============= ABOUT FEATURES CRUD =============

# Create About Feature
@api_view(['POST'])
def create_about_feature(request):
    """Create a new about feature"""
    try:
        serializer = AboutFeatureSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    except Exception as e:
        logger.error(f"Error in create_about_feature: {str(e)}")
        return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

# List About Features
@api_view(['GET'])
def list_about_features(request):
    """List all about features"""
    try:
        features = AboutFeature.objects.filter(is_active=True).order_by('order')
        serializer = AboutFeatureSerializer(features, many=True)
        return Response(serializer.data)
    except Exception as e:
        logger.error(f"Error in list_about_features: {str(e)}")
        return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

# Get single About Feature
@api_view(['GET'])
def get_about_feature(request, pk):
    """Get a single about feature"""
    try:
        feature = AboutFeature.objects.get(pk=pk)
        serializer = AboutFeatureSerializer(feature)
        return Response(serializer.data)
    except AboutFeature.DoesNotExist:
        return Response({'error': 'Feature not found'}, status=status.HTTP_404_NOT_FOUND)
    except Exception as e:
        logger.error(f"Error in get_about_feature: {str(e)}")
        return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

# Update About Feature
@api_view(['PUT', 'PATCH'])
def update_about_feature(request, pk):
    """Update an about feature"""
    try:
        feature = AboutFeature.objects.get(pk=pk)
        serializer = AboutFeatureSerializer(feature, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    except AboutFeature.DoesNotExist:
        return Response({'error': 'Feature not found'}, status=status.HTTP_404_NOT_FOUND)
    except Exception as e:
        logger.error(f"Error in update_about_feature: {str(e)}")
        return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

# Delete About Feature
@api_view(['DELETE'])
def delete_about_feature(request, pk):
    """Delete an about feature"""
    try:
        feature = AboutFeature.objects.get(pk=pk)
        feature.delete()
        return Response({'message': 'Feature deleted successfully'}, status=status.HTTP_204_NO_CONTENT)
    except AboutFeature.DoesNotExist:
        return Response({'error': 'Feature not found'}, status=status.HTTP_404_NOT_FOUND)
    except Exception as e:
        logger.error(f"Error in delete_about_feature: {str(e)}")
        return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

# ============= ABOUT CONTENT CRUD =============

# Get About Content
@api_view(['GET'])
def get_about_content(request):
    """Get about us content"""
    try:
        content = AboutUsContent.objects.first()
        if content:
            serializer = AboutUsContentSerializer(content)
            return Response(serializer.data)
        return Response({'message': 'No content found'}, status=status.HTTP_404_NOT_FOUND)
    except Exception as e:
        logger.error(f"Error in get_about_content: {str(e)}")
        return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

# Create or Update About Content
@api_view(['POST', 'PUT'])
def create_or_update_about_content(request):
    """Create or update about us content"""
    try:
        content = AboutUsContent.objects.first()
        if content:
            serializer = AboutUsContentSerializer(content, data=request.data, partial=True)
        else:
            serializer = AboutUsContentSerializer(data=request.data)
        
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    except Exception as e:
        logger.error(f"Error in create_or_update_about_content: {str(e)}")
        return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

# Update About Content
@api_view(['PUT', 'PATCH'])
def update_about_content(request):
    """Update about us content"""
    try:
        content = AboutUsContent.objects.first()
        if not content:
            return Response({'error': 'Content not found'}, status=status.HTTP_404_NOT_FOUND)
        
        serializer = AboutUsContentSerializer(content, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    except Exception as e:
        logger.error(f"Error in update_about_content: {str(e)}")
        return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

# Delete About Content
@api_view(['DELETE'])
def delete_about_content(request):
    """Delete about us content"""
    try:
        content = AboutUsContent.objects.first()
        if content:
            content.delete()
            return Response({'message': 'Content deleted successfully'}, status=status.HTTP_204_NO_CONTENT)
        return Response({'error': 'Content not found'}, status=status.HTTP_404_NOT_FOUND)
    except Exception as e:
        logger.error(f"Error in delete_about_content: {str(e)}")
        return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

# ============= COMBINED OPERATIONS =============

# Get complete About Us data
@api_view(['GET'])
def get_complete_about(request):
    """Get all About Us content including features"""
    try:
        # Get or create main content
        about_content = AboutUsContent.objects.first()
        if not about_content:
            about_content = AboutUsContent.objects.create(
                title='About Us',
                paragraph1='We are a passionate team of travel experts dedicated to showcasing the incredible beauty and rich culture of Sri Lanka.',
                paragraph2='Our mission is to create unforgettable experiences while promoting sustainable tourism and supporting local communities.',
                vision_title='Our Vision',
                vision_text="To be Sri Lanka's most trusted travel partner."
            )
        
        # Get active features
        features = AboutFeature.objects.filter(is_active=True).order_by('order')
        
        # If no features exist, create default ones
        if not features.exists():
            default_features = [
                {
                    'icon': 'Shield',
                    'title': 'Trusted & Reliable',
                    'description': 'Over 10 years of excellence in Sri Lankan tourism with 5000+ happy travelers',
                    'order': 1
                },
                {
                    'icon': 'Heart',
                    'title': 'Local Experience',
                    'description': 'Authentic insider knowledge and genuine connections with local communities',
                    'order': 2
                },
                {
                    'icon': 'Award',
                    'title': 'Award Winning',
                    'description': 'Recognized for outstanding service and sustainable tourism practices',
                    'order': 3
                },
                {
                    'icon': 'TrendingUp',
                    'title': 'Best Value',
                    'description': 'Competitive pricing with no hidden costs and 24/7 customer support',
                    'order': 4
                }
            ]
            for feature_data in default_features:
                AboutFeature.objects.create(**feature_data)
            features = AboutFeature.objects.filter(is_active=True).order_by('order')
        
        data = {
            'main_content': AboutUsContentSerializer(about_content).data,
            'features': AboutFeatureSerializer(features, many=True).data
        }
        
        return Response(data)
    except Exception as e:
        logger.error(f"Error in get_complete_about: {str(e)}")
        return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

# Save all About Us data at once
@api_view(['POST', 'PUT'])
def save_all_about(request):
    """Save all About Us content at once (for admin panel)"""
    try:
        main_content_data = request.data.get('mainContent', {})
        features_data = request.data.get('reasons', [])
        
        # Update or create main content
        if main_content_data:
            about_content, created = AboutUsContent.objects.update_or_create(
                id=1,  # Always use ID 1 for singleton
                defaults={
                    'title': main_content_data.get('title', 'About Us'),
                    'paragraph1': main_content_data.get('paragraph1', ''),
                    'paragraph2': main_content_data.get('paragraph2', ''),
                    'vision_title': main_content_data.get('visionTitle', 'Our Vision'),
                    'vision_text': main_content_data.get('visionText', '')
                }
            )
        
        # Handle features
        if features_data is not None:
            # Soft delete all existing features
            AboutFeature.objects.all().update(is_active=False)
            
            # Create or update features
            for index, feature_data in enumerate(features_data):
                feature_id = feature_data.get('id')
                
                if feature_id:
                    # Update existing feature
                    try:
                        feature = AboutFeature.objects.get(id=feature_id)
                        feature.icon = feature_data.get('icon', 'Shield')
                        feature.title = feature_data.get('title', '')
                        feature.description = feature_data.get('description', '')
                        feature.order = index
                        feature.is_active = True
                        feature.save()
                    except AboutFeature.DoesNotExist:
                        # Create new if ID doesn't exist
                        AboutFeature.objects.create(
                            icon=feature_data.get('icon', 'Shield'),
                            title=feature_data.get('title', ''),
                            description=feature_data.get('description', ''),
                            order=index,
                            is_active=True
                        )
                else:
                    # Create new feature
                    AboutFeature.objects.create(
                        icon=feature_data.get('icon', 'Shield'),
                        title=feature_data.get('title', ''),
                        description=feature_data.get('description', ''),
                        order=index,
                        is_active=True
                    )
        
        return Response({
            'status': 'success',
            'message': 'About Us content updated successfully'
        })
    
    except Exception as e:
        logger.error(f"Error in save_all_about: {str(e)}")
        return Response({
            'status': 'error',
            'message': str(e)
        }, status=status.HTTP_400_BAD_REQUEST)

# Reorder features
@api_view(['POST'])
def reorder_about_features(request):
    """Reorder About features based on provided IDs list"""
    try:
        feature_ids = request.data.get('feature_ids', [])
        
        for index, feature_id in enumerate(feature_ids):
            AboutFeature.objects.filter(id=feature_id).update(order=index)
        
        return Response({'status': 'Features reordered successfully'})
    except Exception as e:
        logger.error(f"Error in reorder_about_features: {str(e)}")
        return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
    
    
# ✅ List all team members
@api_view(["GET"])
def list_team_members(request):
    members = TeamMember.objects.all().order_by("order")
    serializer = TeamMemberSerializer(members, many=True)
    return Response(serializer.data)

@api_view(["POST"])
@parser_classes([MultiPartParser, FormParser])
def create_team_member(request):
    try:
        # Log incoming data
        logger.info(f"Received data: {request.data}")
        logger.info(f"Received files: {request.FILES}")
        
        # Create serializer with context
        serializer = TeamMemberSerializer(
            data=request.data,
            context={'request': request}  # Important for image_url field
        )
        
        if serializer.is_valid():
            team_member = serializer.save()
            logger.info(f"Successfully created team member: {team_member.name}")
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        
        logger.error(f"TeamMember serializer errors: {serializer.errors}")
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
        
    except Exception as e:
        logger.error(f"Error creating team member: {str(e)}")
        logger.error(f"Error type: {type(e).__name__}")
        import traceback
        logger.error(f"Traceback: {traceback.format_exc()}")
        return Response(
            {"error": str(e), "detail": "Failed to create team member"},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )
        
        
# ✅ Update member
@api_view(["PUT"])
@parser_classes([MultiPartParser, FormParser])
def update_team_member(request, pk):
    member = get_object_or_404(TeamMember, pk=pk)
    serializer = TeamMemberSerializer(member, data=request.data, partial=True)
    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

# ✅ Delete member
@api_view(["DELETE"])
def delete_team_member(request, pk):
    member = get_object_or_404(TeamMember, pk=pk)
    member.delete()
    return Response({"message": "Deleted successfully"}, status=status.HTTP_204_NO_CONTENT)

# ✅ Reorder members
@api_view(["POST"])
def reorder_team_members(request):
    order_list = request.data.get("order", [])
    for index, member_id in enumerate(order_list):
        try:
            member = TeamMember.objects.get(id=member_id)
            member.order = index
            member.save()
        except TeamMember.DoesNotExist:
            continue
    return Response({"message": "Reordered successfully"})


# ContactAdmin CRUD views
@api_view(['GET'])
def list_contact_admin(request):
    """List all contact admin entries"""
    try:
        contacts = ContactAdmin.objects.all()
        serializer = ContactAdminSerializer(contacts, many=True)
        return Response({
            'success': True,
            'data': serializer.data
        })
    except Exception as e:
        logger.error(f"Error in list_contact_admin: {str(e)}")
        return Response({
            'success': False,
            'error': str(e)
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

@api_view(['POST'])
def create_contact_admin(request):
    """Create a new contact admin entry"""
    try:
        serializer = ContactAdminSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response({
                'success': True,
                'message': 'Contact admin created successfully',
                'data': serializer.data
            }, status=status.HTTP_201_CREATED)
        return Response({
            'success': False,
            'errors': serializer.errors
        }, status=status.HTTP_400_BAD_REQUEST)
    except Exception as e:
        logger.error(f"Error in create_contact_admin: {str(e)}")
        return Response({
            'success': False,
            'error': str(e)
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

@api_view(['GET'])
def get_contact_admin(request, pk):
    """Get a single contact admin entry"""
    try:
        contact = ContactAdmin.objects.get(pk=pk)
        serializer = ContactAdminSerializer(contact)
        return Response({
            'success': True,
            'data': serializer.data
        })
    except ContactAdmin.DoesNotExist:
        return Response({
            'success': False,
            'error': 'Contact admin not found'
        }, status=status.HTTP_404_NOT_FOUND)
    except Exception as e:
        logger.error(f"Error in get_contact_admin: {str(e)}")
        return Response({
            'success': False,
            'error': str(e)
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

@api_view(['PUT', 'PATCH'])
def update_contact_admin(request, pk):
    """Update a contact admin entry"""
    try:
        contact = ContactAdmin.objects.get(pk=pk)
        serializer = ContactAdminSerializer(
            contact, 
            data=request.data, 
            partial=(request.method == 'PATCH')
        )
        if serializer.is_valid():
            serializer.save()
            return Response({
                'success': True,
                'message': 'Contact admin updated successfully',
                'data': serializer.data
            })
        return Response({
            'success': False,
            'errors': serializer.errors
        }, status=status.HTTP_400_BAD_REQUEST)
    except ContactAdmin.DoesNotExist:
        return Response({
            'success': False,
            'error': 'Contact admin not found'
        }, status=status.HTTP_404_NOT_FOUND)
    except Exception as e:
        logger.error(f"Error in update_contact_admin: {str(e)}")
        return Response({
            'success': False,
            'error': str(e)
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

@api_view(['DELETE'])
def delete_contact_admin(request, pk):
    """Delete a contact admin entry"""
    try:
        contact = ContactAdmin.objects.get(pk=pk)
        contact.delete()
        return Response({
            'success': True,
            'message': 'Contact admin deleted successfully'
        }, status=status.HTTP_204_NO_CONTENT)
    except ContactAdmin.DoesNotExist:
        return Response({
            'success': False,
            'error': 'Contact admin not found'
        }, status=status.HTTP_404_NOT_FOUND)
    except Exception as e:
        logger.error(f"Error in delete_contact_admin: {str(e)}")
        return Response({
            'success': False,
            'error': str(e)
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

@api_view(['GET'])
def filter_contact_admin_by_type(request):
    """Filter contact admin entries by type"""
    try:
        contact_type = request.query_params.get('type', None)
        if not contact_type:
            return Response({
                'success': False,
                'error': 'Type parameter is required'
            }, status=status.HTTP_400_BAD_REQUEST)
        
        contacts = ContactAdmin.objects.filter(type=contact_type)
        serializer = ContactAdminSerializer(contacts, many=True)
        return Response({
            'success': True,
            'data': serializer.data
        })
    except Exception as e:
        logger.error(f"Error in filter_contact_admin_by_type: {str(e)}")
        return Response({
            'success': False,
            'error': str(e)
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
        
        
        
# User Massage


# List all contact messages (Admin only - add authentication if needed)
@api_view(['GET'])
def list_contact_messages(request):
    """List all contact messages with optional filtering"""
    try:
        messages = ContactMessage.objects.all()
        
        # Filter by status if provided
        status_filter = request.query_params.get('status', None)
        if status_filter and status_filter in ['read', 'unread']:
            messages = messages.filter(status=status_filter)
        
        # Search functionality
        search = request.query_params.get('search', None)
        if search:
            messages = messages.filter(
                models.Q(name__icontains=search) |
                models.Q(email__icontains=search) |
                models.Q(message__icontains=search)
            )
        
        serializer = ContactMessageSerializer(messages, many=True)
        return Response({
            'success': True,
            'data': serializer.data,
            'count': messages.count()
        })
    except Exception as e:
        logger.error(f"Error in list_contact_messages: {str(e)}")
        return Response({
            'success': False,
            'error': str(e)
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


# Create a new contact message (Public endpoint)
@api_view(['POST'])
def create_contact_message(request):
    """Create a new contact message from contact form"""
    try:
        serializer = ContactMessageCreateSerializer(data=request.data)
        if serializer.is_valid():
            message = serializer.save()
            
            # Send email notification to admin (optional)
            try:
                from django.core.mail import send_mail
                from django.conf import settings
                
                admin_subject = f'New Contact Message from {message.name}'
                admin_message = f"""
                New contact form submission:
                
                Name: {message.name}
                Email: {message.email}
                Phone: {message.phone or 'Not provided'}
                
                Message:
                {message.message}
                
                Received at: {message.created_at.strftime('%Y-%m-%d %I:%M %p')}
                """
                
                send_mail(
                    admin_subject,
                    admin_message,
                    settings.EMAIL_HOST_USER,
                    [settings.ADMIN_EMAIL],
                    fail_silently=True,
                )
            except Exception as e:
                logger.error(f"Failed to send email notification: {str(e)}")
            
            return Response({
                'success': True,
                'message': 'Thank you for your message! We will get back to you soon.',
                'data': ContactMessageSerializer(message).data
            }, status=status.HTTP_201_CREATED)
        
        return Response({
            'success': False,
            'errors': serializer.errors
        }, status=status.HTTP_400_BAD_REQUEST)
    except Exception as e:
        logger.error(f"Error in create_contact_message: {str(e)}")
        return Response({
            'success': False,
            'error': str(e)
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


# Get single contact message
@api_view(['GET'])
def get_contact_message(request, pk):
    """Get a single contact message"""
    try:
        message = ContactMessage.objects.get(pk=pk)
        serializer = ContactMessageSerializer(message)
        return Response({
            'success': True,
            'data': serializer.data
        })
    except ContactMessage.DoesNotExist:
        return Response({
            'success': False,
            'error': 'Contact message not found'
        }, status=status.HTTP_404_NOT_FOUND)
    except Exception as e:
        logger.error(f"Error in get_contact_message: {str(e)}")
        return Response({
            'success': False,
            'error': str(e)
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


# Update contact message
@api_view(['PUT', 'PATCH'])
def update_contact_message(request, pk):
    """Update a contact message"""
    try:
        message = ContactMessage.objects.get(pk=pk)
        serializer = ContactMessageSerializer(
            message,
            data=request.data,
            partial=(request.method == 'PATCH')
        )
        if serializer.is_valid():
            serializer.save()
            return Response({
                'success': True,
                'message': 'Contact message updated successfully',
                'data': serializer.data
            })
        return Response({
            'success': False,
            'errors': serializer.errors
        }, status=status.HTTP_400_BAD_REQUEST)
    except ContactMessage.DoesNotExist:
        return Response({
            'success': False,
            'error': 'Contact message not found'
        }, status=status.HTTP_404_NOT_FOUND)
    except Exception as e:
        logger.error(f"Error in update_contact_message: {str(e)}")
        return Response({
            'success': False,
            'error': str(e)
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


# Delete contact message
@api_view(['DELETE'])
def delete_contact_message(request, pk):
    """Delete a contact message"""
    try:
        message = ContactMessage.objects.get(pk=pk)
        message.delete()
        return Response({
            'success': True,
            'message': 'Contact message deleted successfully'
        }, status=status.HTTP_204_NO_CONTENT)
    except ContactMessage.DoesNotExist:
        return Response({
            'success': False,
            'error': 'Contact message not found'
        }, status=status.HTTP_404_NOT_FOUND)
    except Exception as e:
        logger.error(f"Error in delete_contact_message: {str(e)}")
        return Response({
            'success': False,
            'error': str(e)
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


# Mark as read
@api_view(['PATCH'])
def mark_message_as_read(request, pk):
    """Mark a message as read"""
    try:
        message = ContactMessage.objects.get(pk=pk)
        message.status = 'read'
        message.save()
        return Response({
            'success': True,
            'message': 'Message marked as read',
            'data': ContactMessageSerializer(message).data
        })
    except ContactMessage.DoesNotExist:
        return Response({
            'success': False,
            'error': 'Contact message not found'
        }, status=status.HTTP_404_NOT_FOUND)
    except Exception as e:
        logger.error(f"Error in mark_message_as_read: {str(e)}")
        return Response({
            'success': False,
            'error': str(e)
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


# Mark as unread
@api_view(['PATCH'])
def mark_message_as_unread(request, pk):
    """Mark a message as unread"""
    try:
        message = ContactMessage.objects.get(pk=pk)
        message.status = 'unread'
        message.save()
        return Response({
            'success': True,
            'message': 'Message marked as unread',
            'data': ContactMessageSerializer(message).data
        })
    except ContactMessage.DoesNotExist:
        return Response({
            'success': False,
            'error': 'Contact message not found'
        }, status=status.HTTP_404_NOT_FOUND)
    except Exception as e:
        logger.error(f"Error in mark_message_as_unread: {str(e)}")
        return Response({
            'success': False,
            'error': str(e)
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


# Get message statistics
@api_view(['GET'])
def get_contact_messages_stats(request):
    """Get statistics about contact messages"""
    try:
        total = ContactMessage.objects.count()
        unread = ContactMessage.objects.filter(status='unread').count()
        read = ContactMessage.objects.filter(status='read').count()
        
        stats = {
            'total': total,
            'unread': unread,
            'read': read
        }
        
        serializer = ContactMessageStatsSerializer(stats)
        return Response({
            'success': True,
            'data': serializer.data
        })
    except Exception as e:
        logger.error(f"Error in get_contact_messages_stats: {str(e)}")
        return Response({
            'success': False,
            'error': str(e)
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


# Export messages to CSV
@api_view(['GET'])
def export_contact_messages_csv(request):
    """Export all contact messages to CSV"""
    try:
        response = HttpResponse(content_type='text/csv')
        response['Content-Disposition'] = 'attachment; filename="contact_messages.csv"'
        
        writer = csv.writer(response)
        writer.writerow(['ID', 'Name', 'Email', 'Phone', 'Message', 'Date', 'Time', 'Status'])
        
        messages = ContactMessage.objects.all()
        for msg in messages:
            writer.writerow([
                msg.id,
                msg.name,
                msg.email,
                msg.phone or '',
                msg.message,
                msg.created_at.strftime('%Y-%m-%d'),
                msg.created_at.strftime('%I:%M %p'),
                msg.status
            ])
        
        return response
    except Exception as e:
        logger.error(f"Error in export_contact_messages_csv: {str(e)}")
        return Response({
            'success': False,
            'error': str(e)
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


# Bulk delete messages
@api_view(['DELETE'])
def bulk_delete_contact_messages(request):
    """Delete multiple contact messages"""
    try:
        ids = request.data.get('ids', [])
        if not ids:
            return Response({
                'success': False,
                'error': 'No message IDs provided'
            }, status=status.HTTP_400_BAD_REQUEST)
        
        deleted_count, _ = ContactMessage.objects.filter(id__in=ids).delete()
        
        return Response({
            'success': True,
            'message': f'{deleted_count} messages deleted successfully',
            'deleted_count': deleted_count
        })
    except Exception as e:
        logger.error(f"Error in bulk_delete_contact_messages: {str(e)}")
        return Response({
            'success': False,
            'error': str(e)
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
