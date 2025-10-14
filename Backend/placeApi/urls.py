from django.urls import path
from .views import (
    get_latest_social_links, get_places, create_places, place_delete, place_update, place_detail, 
    delete_itinerary_photo, create_booking, get_bookings, get_booking, 
    update_booking, delete_booking, get_places_for_booking,
    list_items, create_item, get_item, update_item, delete_item,
    list_gallery_photos, create_gallery_photo, delete_gallery_photo,
    list_services, create_service, get_service, update_service, delete_service,
    list_posts, create_post, get_post, update_post, delete_post , list_contacts, create_contact,get_contact,update_contact,delete_contact, list_front, create_front, get_front, update_front, delete_front,
     get_about_content, create_or_update_about_content, update_about_content, delete_about_content,
    list_about_features, create_about_feature, get_about_feature, update_about_feature, delete_about_feature,
    get_complete_about, save_all_about, reorder_about_features, list_team_members, create_team_member, update_team_member, delete_team_member, reorder_team_members,     # ... your existing imports ...
    list_contact_admin, create_contact_admin, get_contact_admin, 
    update_contact_admin, delete_contact_admin, filter_contact_admin_by_type,  list_contact_messages,
    create_contact_message,
    get_contact_message,
    update_contact_message,
    delete_contact_message,
    mark_message_as_read,
    mark_message_as_unread,
    get_contact_messages_stats,
    export_contact_messages_csv,
    bulk_delete_contact_messages,

)

urlpatterns = [
    path('places/', get_places, name='get_places'),
    path('places/create/', create_places, name='create_places'),
    path('places/<int:pk>/', place_detail, name='place-detail'),
    path('places/<int:pk>/delete/', place_delete, name='place-delete'),
    path('places/<int:pk>/update/', place_update, name='place-update'),
    path('places/itinerary-photo/<int:photo_id>/delete/', delete_itinerary_photo, name='delete_itinerary_photo'),
    
    # Booking URLs
    path('bookings/places/', get_places_for_booking, name='get_places_for_booking'),
    path('bookings/', get_bookings, name='get_bookings'),
    path('bookings/create/', create_booking, name='create_booking'),
    path('bookings/<int:pk>/', get_booking, name='get_booking'),
    path('bookings/<int:pk>/update/', update_booking, name='update_booking'),
    path('bookings/<int:pk>/delete/', delete_booking, name='delete_booking'),
    
    # Item URLs
    path('items/', list_items, name='list_items'),
    path('items/create/', create_item, name='create_item'),
    path('items/<int:pk>/', get_item, name='get_item'),
    path('items/<int:pk>/update/', update_item, name='update_item'),
    path('items/<int:pk>/delete/', delete_item, name='delete_item'),

    # GalleryPhoto URLs
    path('gallery/photos/', list_gallery_photos, name='list_gallery_photos'),
    path('gallery/photos/create/', create_gallery_photo, name='create_gallery_photo'),
    path('gallery/photos/<int:pk>/delete/', delete_gallery_photo, name='delete_gallery_photo'),

    # Service URLs
    path('services/', list_services, name='list_services'),
    path('services/create/', create_service, name='create_service'),
    path('services/<int:pk>/', get_service, name='get_service'),
    path('services/<int:pk>/update/', update_service, name='update_service'),
    path('services/<int:pk>/delete/', delete_service, name='delete_service'),

    # Post URLs
        path('posts/', list_posts, name='list_posts'),
        path('posts/create/', create_post, name='create_post'),
        path('posts/<int:pk>/', get_post, name='get_post'),
        path('posts/<int:pk>/update/', update_post, name='update_post'),
        path('posts/<int:pk>/delete/', delete_post, name='delete_post'),


    # CONTACTS INFORMATION

    path('contact/', list_contacts, name='list_contacts'),
    path('contacts/create', create_contact, name='create_contact'),
    path('contacts/<int:pk>', get_contact,name='get_contact'),
    path('contacts/<int:pk>/update', update_contact,name='update_contact'),
    path('contacts/<int:pk>/delete', delete_contact, name='delete_contact'),
    path('social-links/', get_latest_social_links, name='get_latest_social_links'),
    
    
    # Front URLs
    path('front/', list_front, name='list_front'),
    path('front/create/', create_front, name='create_front'),
    path('front/<int:pk>/', get_front, name='get_front'),
    path('front/<int:pk>/update/', update_front, name='update_front'),
    path('front/<int:pk>/delete/', delete_front, name='delete_front'),
    
    #about us
    
        # About Us Content URLs (CRUD) # About Content URLs (CRUD)
    path('about/content/', get_about_content, name='get_about_content'),
    path('about/content/create/', create_or_update_about_content, name='create_or_update_about_content'),
    path('about/content/update/', update_about_content, name='update_about_content'),
    path('about/content/delete/', delete_about_content, name='delete_about_content'),
    
    # About Features URLs (CRUD)
    path('about/features/', list_about_features, name='list_about_features'),
    path('about/features/create/', create_about_feature, name='create_about_feature'),
    path('about/features/<int:pk>/', get_about_feature, name='get_about_feature'),
    path('about/features/<int:pk>/update/', update_about_feature, name='update_about_feature'),
    path('about/features/<int:pk>/delete/', delete_about_feature, name='delete_about_feature'),
    path('about/features/reorder/', reorder_about_features, name='reorder_about_features'),
    
    # Combined About Us URLs
    path('about/complete/', get_complete_about, name='get_complete_about'),
    path('about/save-all/', save_all_about, name='save_all_about'),
    
    
    
    path("team/members/", list_team_members, name="team-list"),
    path("team/members/create/", create_team_member, name="team-create"),
    path("team/members/<int:pk>/update/", update_team_member, name="team-update"),
    path("team/members/<int:pk>/delete/", delete_team_member, name="team-delete"),
    path("team/members/reorder/", reorder_team_members, name="team-reorder"),

    
    # contact
    
      # ContactAdmin URLs
    path('contact-admin/', list_contact_admin, name='list_contact_admin'),
    path('contact-admin/create/', create_contact_admin, name='create_contact_admin'),
    path('contact-admin/<int:pk>/',get_contact_admin, name='get_contact_admin'),
    path('contact-admin/<int:pk>/update/',update_contact_admin, name='update_contact_admin'),
    path('contact-admin/<int:pk>/delete/',delete_contact_admin, name='delete_contact_admin'),
    path('contact-admin/filter/', filter_contact_admin_by_type, name='filter_contact_admin_by_type'),
    
    
    #user messages
    
    
    path('contact-messages/', list_contact_messages, name='list_contact_messages'),
    path('contact-messages/create/', create_contact_message, name='create_contact_message'),
    path('contact-messages/<int:pk>/', get_contact_message, name='get_contact_message'),
    path('contact-messages/<int:pk>/update/', update_contact_message, name='update_contact_message'),
    path('contact-messages/<int:pk>/delete/', delete_contact_message, name='delete_contact_message'),
    path('contact-messages/<int:pk>/mark-read/', mark_message_as_read, name='mark_message_as_read'),
    path('contact-messages/<int:pk>/mark-unread/', mark_message_as_unread, name='mark_message_as_unread'),
    path('contact-messages/stats/', get_contact_messages_stats, name='get_contact_messages_stats'),
    path('contact-messages/export-csv/', export_contact_messages_csv, name='export_contact_messages_csv'),
    path('contact-messages/bulk-delete/', bulk_delete_contact_messages, name='bulk_delete_contact_messages'),

 
    

]