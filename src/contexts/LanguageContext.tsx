import { createContext, useContext, useState, useCallback, useRef, useEffect, ReactNode } from 'react';

type Language = 'en' | 'ur';

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const translations: Record<string, Record<Language, string>> = {
  // Header
  'skill_serve': { en: 'Skill Serve', ur: 'سکل سرو' },
  'home': { en: 'Home', ur: 'ہوم' },
  'find_services': { en: 'Find Services', ur: 'خدمات تلاش کریں' },
  'emergency': { en: 'Emergency', ur: 'ہنگامی مدد' },
  'become_provider': { en: 'Become a Provider', ur: 'اپنی خدمات پیش کریں' },
  'account': { en: 'Account', ur: 'اکاؤنٹ' },
  'login': { en: 'Login', ur: 'داخل ہوں' },
  'profile': { en: 'Profile', ur: 'پروفائل' },
  'my_bookings': { en: 'My Bookings', ur: 'میری طے شدہ خدمات' },
  'messages': { en: 'Messages', ur: 'پیغامات' },
  'logout': { en: 'Logout', ur: 'اکاؤنٹ سے باہر نکلیں' },
  
  // Hero
  'hero_title_1': { en: 'Find Trusted Service Providers', ur: 'قابلِ اعتماد ماہرینِ خدمات تلاش کریں' },
  'hero_title_2': { en: 'Near You', ur: 'آپ کے قریب' },
  'hero_subtitle': { en: 'Connect with verified professionals for all your home and business needs. Available 24/7 for emergencies.', ur: 'گھر اور کاروبار کے ہر کام کے لیے جانچے پرکھے ماہرین سے رابطہ کریں۔ ہنگامی ضرورت کے وقت دن رات مدد دستیاب ہے۔' },
  'search_placeholder': { en: 'Search for services (plumber, electrician...)', ur: 'درکار کام تلاش کریں، مثلاً نل ساز یا بجلی کا ماہر' },
  'location_placeholder': { en: 'Your location', ur: 'آپ کا مقام' },
  
  // Service Categories
  'popular_services': { en: 'Popular Services', ur: 'مقبول خدمات' },
  'providers_count': { en: 'providers', ur: 'ماہرین' },
  
  // Why Choose
  'why_choose': { en: 'Why Choose Skill Serve?', ur: 'سکل سرو ہی کیوں منتخب کریں؟' },
  'verified_providers': { en: 'Verified Providers', ur: 'جانچے پرکھے ماہرین' },
  'verified_desc': { en: 'All service providers are background checked and verified', ur: 'ہر ماہر کی شناخت اور فراہم کردہ معلومات کی جانچ کی جاتی ہے۔' },
  'secure_contact': { en: 'Secure Contact', ur: 'محفوظ رابطہ' },
  'secure_desc': { en: 'Your privacy is protected with our secure messaging system', ur: 'محفوظ پیغام رسانی کے ذریعے آپ کی ذاتی معلومات اور گفتگو کو تحفظ دیا جاتا ہے۔' },
  'quick_response': { en: 'Quick Response', ur: 'فوری جواب' },
  'quick_desc': { en: 'Get connected with nearby providers in seconds', ur: 'اپنے آس پاس موجود ماہرین سے چند لمحوں میں رابطہ قائم کریں۔' },
  
  // Emergency
  'emergency_services': { en: 'Emergency Services', ur: 'ہنگامی خدمات' },
  'emergency_24_7': { en: '24/7 Emergency Services', ur: '24/7 ایمرجنسی خدمات' },
  'emergency_desc': { en: 'Need urgent help? Our verified emergency service providers are available round the clock. Quick response time guaranteed.', ur: 'فوری مدد چاہیے؟ ہمارے تصدیق شدہ ایمرجنسی خدمات فراہم کنندگان چوبیس گھنٹے دستیاب ہیں۔' },
  'view_emergency': { en: 'View Emergency Services', ur: 'ہنگامی خدمات دیکھیں' },
  'available_24_7': { en: 'Available 24/7', ur: '24/7 دستیاب' },
  
  // Stats
  'stat_providers': { en: 'Verified Providers', ur: 'تصدیق شدہ فراہم کنندگان' },
  'stat_emergency': { en: 'Emergency Support', ur: 'ایمرجنسی سپورٹ' },
  'stat_customers': { en: 'Happy Customers', ur: 'خوش صارفین' },
  'stat_categories': { en: 'Service Categories', ur: 'خدمات کے زمرے' },

  // Testimonials
  'testimonials_title': { en: 'What Our Customers Say', ur: 'ہمارے صارفین کیا کہتے ہیں' },
  'testimonials_subtitle': { en: 'Trusted by thousands of homeowners and businesses across Pakistan', ur: 'پاکستان بھر میں ہزاروں گھر مالکان اور کاروباری اداروں کا اعتماد' },
  'testimonial_1_name': { en: 'Ahmed Khan', ur: 'احمد خان' },
  'testimonial_1_role': { en: 'Homeowner', ur: 'گھر مالک' },
  'testimonial_1_quote': { en: 'Found an excellent electrician within minutes. Professional service and fair pricing. Highly recommended!', ur: 'منٹوں میں ایک بہترین الیکٹریشن مل گیا۔ پیشہ ورانہ خدمت اور مناسب قیمت۔' },
  'testimonial_2_name': { en: 'Fatima Ali', ur: 'فاطمہ علی' },
  'testimonial_2_role': { en: 'Business Owner', ur: 'کاروبار مالک' },
  'testimonial_2_quote': { en: 'Skill Serve has been a game-changer for our office maintenance. Quick response and verified professionals every time.', ur: 'سکل سرو نے ہمارے دفتر کی دیکھ بھال کو آسان بنا دیا۔ ہر بار فوری جواب اور تصدیق شدہ پیشہ ور۔' },
  'testimonial_3_name': { en: 'Hassan Raza', ur: 'حسن رضا' },
  'testimonial_3_role': { en: 'Property Manager', ur: 'پراپرٹی مینیجر' },
  'testimonial_3_quote': { en: 'Managing multiple properties is so much easier now. The emergency service feature has saved us many times.', ur: 'اب کئی جائیدادوں کا انتظام بہت آسان ہو گیا ہے۔ ایمرجنسی سروس نے کئی بار ہماری مدد کی۔' },
  'testimonial_4_name': { en: 'Ayesha Malik', ur: 'عائشہ ملک' },
  'testimonial_4_role': { en: 'Homeowner', ur: 'گھر مالک' },
  'testimonial_4_quote': { en: 'The plumber arrived in under 30 minutes for our emergency. Excellent platform with reliable service providers!', ur: 'پلمبر ہماری ایمرجنسی کے لیے 30 منٹ سے بھی کم وقت میں پہنچ گیا۔ بہترین پلیٹ فارم!' },
  'testimonial_5_name': { en: 'Usman Sheikh', ur: 'عثمان شیخ' },
  'testimonial_5_role': { en: 'Restaurant Owner', ur: 'ریسٹورنٹ مالک' },
  'testimonial_5_quote': { en: 'We use Skill Serve for all our HVAC and cleaning needs. Consistent quality and transparent pricing.', ur: 'ہم اپنی تمام ایچ وی اے سی اور صفائی کی ضروریات کے لیے سکل سرو استعمال کرتے ہیں۔' },

  // Common
  'search': { en: 'Search', ur: 'تلاش کریں' },
  'filter': { en: 'Filter', ur: 'فلٹر' },
  'category': { en: 'Category', ur: 'زمرہ' },
  'location': { en: 'Location', ur: 'مقام' },
  'rating': { en: 'Rating', ur: 'درجہ بندی' },
  'price': { en: 'Price', ur: 'قیمت' },
  'availability': { en: 'Availability', ur: 'دستیابی' },
  
  // Provider
  'providers': { en: 'Service Providers', ur: 'خدمات فراہم کرنے والے' },
  'nearby_providers': { en: 'Nearby Service Providers', ur: 'قریبی خدمات فراہم کنندہ' },
  'hourly_rate': { en: 'Hourly Rate', ur: 'فی گھنٹہ شرح' },
  'experience': { en: 'Experience', ur: 'تجربہ' },
  'years': { en: 'years', ur: 'سال' },
  'contact': { en: 'Contact', ur: 'رابطہ کریں' },
  
  // Messages
  'all_messages': { en: 'All Messages', ur: 'تمام پیغامات' },
  'no_messages': { en: 'No messages yet', ur: 'ابھی تک کوئی پیغام نہیں' },
  'send_message': { en: 'Send Message', ur: 'پیغام بھیجیں' },
  'type_message': { en: 'Type your message...', ur: 'اپنا پیغام لکھیں...' },

  // Favorites
  'empty_bookings_title': { en: 'Your next service starts here', ur: 'آپ کی اگلی خدمت یہیں سے شروع ہوتی ہے' },
  'empty_bookings_desc': { en: 'No bookings yet — find an electrician or plumber for your next home project.', ur: 'ابھی کوئی بکنگ نہیں — اپنے اگلے گھریلو کام کے لیے الیکٹریشن یا پلمبر تلاش کریں۔' },
  'empty_messages_desc': { en: 'Find a provider and book a service. Chat opens when your booking is confirmed.', ur: 'فراہم کنندہ تلاش کریں اور خدمت بک کریں۔ بکنگ کی تصدیق پر چیٹ کھل جائے گی۔' },
  'empty_requests_title': { en: 'Ready for your first request', ur: 'اپنی پہلی درخواست کے لیے تیار' },
  'empty_requests_desc': { en: 'Keep your service details and availability up to date for your next client.', ur: 'اپنے اگلے کلائنٹ کے لیے خدمت کی تفصیلات اور دستیابی تازہ رکھیں۔' },
  'empty_filtered_requests': { en: 'No requests with this status', ur: 'اس اسٹیٹس کی کوئی درخواست نہیں' },
  'empty_filtered_desc': { en: 'See all your requests to find what needs your attention.', ur: 'تمام درخواستیں دیکھیں تاکہ ضروری کام مل سکے۔' },
  'view_all_requests': { en: 'View all requests', ur: 'تمام درخواستیں دیکھیں' },
  'update_profile': { en: 'Update profile', ur: 'پروفائل اپ ڈیٹ کریں' },
  'select_conversation': { en: 'A little hello goes a long way', ur: 'ایک سلام سے بات شروع کریں' },
  'select_conversation_desc': { en: 'Choose a conversation to discuss your service, timing, and job details.', ur: 'خدمت، وقت اور کام کی تفصیلات کے لیے ایک گفتگو منتخب کریں۔' },
  'view_bookings': { en: 'View bookings', ur: 'بکنگز دیکھیں' },
  'say_hello': { en: 'Say hello', ur: 'سلام بھیجیں' },
  'first_message_desc': { en: 'Start with a greeting and share what you need help with.', ur: 'سلام سے آغاز کریں اور بتائیں کہ کس کام میں مدد چاہیے۔' },
  'hello_message': { en: 'Hello! I would like to discuss my service request.', ur: 'السلام علیکم! میں اپنی خدمت کی درخواست کے بارے میں بات کرنا چاہتا ہوں۔' },
  'favorite_error': { en: 'Could not update favorites. Please try again.', ur: 'پسندیدہ اپ ڈیٹ نہیں ہو سکے۔ دوبارہ کوشش کریں۔' },
  'add_favorite': { en: 'Add to favorites', ur: 'پسندیدہ میں شامل کریں' },
  'remove_favorite': { en: 'Remove from favorites', ur: 'پسندیدہ سے ہٹائیں' },
  'favorites': { en: 'Favorites', ur: 'پسندیدہ' },
  'no_favorites': { en: 'No favorites yet', ur: 'ابھی کوئی پسندیدہ نہیں' },
  'no_favorites_desc': { en: 'Build your go-to shortlist of electricians, plumbers, and more for the next time you need a hand.', ur: 'الیکٹریشن، پلمبر اور دیگر ماہرین کی پسندیدہ فہرست بنائیں تاکہ ضرورت پر فوراً مدد مل سکے۔' },
  'browse_providers': { en: 'Browse Providers', ur: 'فراہم کنندگان دیکھیں' },
  'saved': { en: 'Saved', ur: 'محفوظ کر لیا' },
  'removed': { en: 'Removed', ur: 'ہٹا دیا گیا' },

  // Packages
  'service_packages': { en: 'Service Packages', ur: 'سروس پیکیجز' },
  'packages_desc': { en: 'Offer fixed-price bundles to attract more bookings', ur: 'زیادہ بکنگ کے لیے مقررہ قیمت والے پیکیج پیش کریں' },
  'no_packages': { en: 'No packages offered yet.', ur: 'ابھی کوئی پیکیج پیش نہیں کیا گیا۔' },
  'no_packages_own': { en: 'No packages yet. Add your first above.', ur: 'ابھی کوئی پیکیج نہیں۔ اوپر سے پہلا شامل کریں۔' },
  'add_package': { en: 'Add Package', ur: 'پیکیج شامل کریں' },
  'title': { en: 'Title', ur: 'عنوان' },
  'description': { en: 'Description', ur: 'تفصیل' },
  'duration_minutes': { en: 'Duration (minutes)', ur: 'دورانیہ (منٹ)' },
  'minutes_short': { en: 'min', ur: 'منٹ' },

  // Portfolio
  'portfolio': { en: 'Portfolio', ur: 'پورٹ فولیو' },
  'portfolio_desc': { en: 'Show off your past work', ur: 'اپنا پچھلا کام دکھائیں' },
  'no_portfolio': { en: 'No portfolio photos yet.', ur: 'ابھی کوئی تصویر نہیں۔' },
  'add_photo': { en: 'Add Photo', ur: 'تصویر شامل کریں' },
  'uploading': { en: 'Uploading…', ur: 'اپ لوڈ ہو رہا ہے…' },
  'limit_reached': { en: 'Limit reached', ur: 'حد پوری ہو گئی' },

  // Provider detail
  'back': { en: 'Back', ur: 'واپس' },
  'book': { en: 'Book', ur: 'بک کریں' },
  'call': { en: 'Call', ur: 'کال' },
  'message': { en: 'Message', ur: 'پیغام' },
  'reviews': { en: 'Reviews', ur: 'جائزے' },
  'no_reviews': { en: 'No reviews yet.', ur: 'ابھی کوئی جائزہ نہیں۔' },
  'provider_not_found': { en: 'Provider not found.', ur: 'فراہم کنندہ نہیں ملا۔' },
  'verified': { en: 'Verified', ur: 'تصدیق شدہ' },
  'insured': { en: 'Insured', ur: 'بیمہ شدہ' },
  'new_provider': { en: 'New', ur: 'نیا' },

  // Common actions
  'loading': { en: 'Loading…', ur: 'لوڈ ہو رہا ہے…' },
  'delete': { en: 'Delete', ur: 'حذف کریں' },
  'cancel': { en: 'Cancel', ur: 'منسوخ' },
  'save': { en: 'Save', ur: 'محفوظ کریں' },

  // Phase 4 — chat images
  'attach_photo': { en: 'Attach photo', ur: 'تصویر منسلک کریں' },
  'attached_photo': { en: 'Attached photo', ur: 'منسلک تصویر' },
  'remove_photo': { en: 'Remove photo', ur: 'تصویر ہٹائیں' },
  'chat_photo': { en: 'Chat photo', ur: 'چیٹ تصویر' },
  'invalid_image': { en: 'Unsupported file', ur: 'غیر معاون فائل' },
  'invalid_image_desc': { en: 'Only JPG, PNG and WebP images are allowed.', ur: 'صرف JPG، PNG اور WebP تصاویر کی اجازت ہے۔' },
  'image_too_large': { en: 'Image too large', ur: 'تصویر بہت بڑی ہے' },
  'image_too_large_desc': { en: 'Each image must be 5MB or smaller.', ur: 'ہر تصویر 5MB یا اس سے کم ہونی چاہیے۔' },
  'too_many_images': { en: 'Too many images', ur: 'بہت زیادہ تصاویر' },
  'too_many_images_desc': { en: 'You can send up to 3 images per message.', ur: 'آپ ہر پیغام میں زیادہ سے زیادہ 3 تصاویر بھیج سکتے ہیں۔' },
  'photo': { en: 'Photo', ur: 'تصویر' },
  'close': { en: 'Close', ur: 'بند کریں' },
  'previous': { en: 'Previous', ur: 'پچھلا' },
  'next': { en: 'Next', ur: 'اگلا' },

  // Phase 4 — referrals
  'referrals': { en: 'Invite & Earn', ur: 'دعوت دیں اور کمائیں' },
  'referrals_desc': { en: 'Share your code and earn points when friends complete their first booking.', ur: 'اپنا کوڈ شیئر کریں اور دوستوں کی پہلی بکنگ مکمل ہونے پر پوائنٹس کمائیں۔' },
  'your_points': { en: 'Your points', ur: 'آپ کے پوائنٹس' },
  'people_invited': { en: 'People invited', ur: 'مدعو افراد' },
  'rewarded_referrals': { en: 'Rewarded', ur: 'انعام یافتہ' },
  'your_referral_code': { en: 'Your referral code', ur: 'آپ کا ریفرل کوڈ' },
  'copy_link': { en: 'Copy link', ur: 'لنک کاپی کریں' },
  'share': { en: 'Share', ur: 'شیئر کریں' },
  'copied': { en: 'Copied', ur: 'کاپی ہو گیا' },
  'referral_link_copied': { en: 'Invite link copied to clipboard.', ur: 'دعوتی لنک کلپ بورڈ پر کاپی ہو گیا۔' },
  'copy_failed': { en: 'Could not copy the link.', ur: 'لنک کاپی نہیں ہو سکا۔' },
  'referral_share_text': { en: 'Join me on Skill Serve to find trusted service providers:', ur: 'قابل اعتماد سروس فراہم کنندگان کے لیے سکل سرو پر میرے ساتھ شامل ہوں:' },
  'invited_people': { en: 'Your invites', ur: 'آپ کی دعوتیں' },
  'no_referrals_yet': { en: 'No invites yet. Share your code to get started.', ur: 'ابھی کوئی دعوت نہیں۔ اپنا کوڈ شیئر کریں۔' },
  'rewarded': { en: 'Rewarded', ur: 'انعام مل گیا' },
  'pending_first_booking': { en: 'Awaiting first booking', ur: 'پہلی بکنگ کا انتظار' },
  'referral_rules': { en: 'You earn 100 points and your friend earns 50 points after their first completed booking.', ur: 'دوست کی پہلی مکمل بکنگ پر آپ کو 100 اور انہیں 50 پوائنٹس ملتے ہیں۔' },
  'referral_code_unavailable': { en: 'Referral code unavailable right now.', ur: 'ریفرل کوڈ ابھی دستیاب نہیں۔' },

  // Phase 4 — earnings
  'earnings': { en: 'Earnings & Performance', ur: 'آمدنی اور کارکردگی' },
  'earnings_desc': { en: 'Track your jobs, income and ratings.', ur: 'اپنے کام، آمدنی اور ریٹنگ کا جائزہ لیں۔' },
  'total_earned': { en: 'Total earned', ur: 'کل آمدنی' },
  'this_month': { en: 'This month', ur: 'اس مہینے' },
  'upcoming_earnings': { en: 'Upcoming', ur: 'آنے والی' },
  'jobs_completed': { en: 'Jobs completed', ur: 'مکمل کام' },
  'average_job_value': { en: 'Average job value', ur: 'اوسط کام کی قیمت' },
  'average_rating': { en: 'Average rating', ur: 'اوسط ریٹنگ' },
  'earnings_last_6_months': { en: 'Earnings (last 6 months)', ur: 'آمدنی (گزشتہ 6 ماہ)' },
  'booking_status_mix': { en: 'Booking status mix', ur: 'بکنگ اسٹیٹس' },
  'recent_completed_jobs': { en: 'Recent completed jobs', ur: 'حالیہ مکمل کام' },
  'no_completed_jobs': { en: 'No completed jobs yet.', ur: 'ابھی کوئی مکمل کام نہیں۔' },
  'no_earnings_yet': { en: 'No bookings yet — your earnings will appear here.', ur: 'ابھی کوئی بکنگ نہیں — آپ کی آمدنی یہاں ظاہر ہوگی۔' },
  'service': { en: 'Service', ur: 'خدمت' },
  'date': { en: 'Date', ur: 'تاریخ' },
  'amount': { en: 'Amount', ur: 'رقم' },

  // Phase 4 — saved searches
  'saved_searches': { en: 'Saved searches', ur: 'محفوظ تلاشیں' },
  'no_saved_searches': { en: 'No saved searches yet.', ur: 'ابھی کوئی محفوظ تلاش نہیں۔' },
  'save_this_search': { en: 'Save this search', ur: 'یہ تلاش محفوظ کریں' },
  'save_search_desc': { en: 'Give this filter combination a name so you can reuse it later.', ur: 'اس فلٹر کو ایک نام دیں تاکہ بعد میں دوبارہ استعمال کر سکیں۔' },
  'search_name_placeholder': { en: 'e.g. Cheap electricians nearby', ur: 'مثلاً سستے الیکٹریشن' },
  'search_saved': { en: 'Search saved.', ur: 'تلاش محفوظ ہو گئی۔' },
  'save_search_failed': { en: 'Could not save this search.', ur: 'تلاش محفوظ نہیں ہو سکی۔' },
  'name_required': { en: 'Please enter a name.', ur: 'براہ کرم نام درج کریں۔' },
  'delete_failed': { en: 'Could not delete.', ur: 'حذف نہیں ہو سکا۔' },
  

  // Homepage headings and service categories
  'category_eyebrow': { en: 'Find the right professional', ur: 'اپنے کام کے لیے درست ماہر منتخب کریں' },
  'categories_description': { en: 'Browse trusted professionals by service category and find the help you need near you.', ur: 'کام کی قسم کے مطابق قابلِ اعتماد ماہرین دیکھیں اور اپنے قریب مطلوبہ مدد حاصل کریں۔' },
  'electrician': { en: 'Electrician', ur: 'بجلی کا ماہر' },
  'plumber': { en: 'Plumber', ur: 'نل اور پانی کی مرمت کا ماہر' },
  'painter': { en: 'Painter', ur: 'رنگ و روغن کا ماہر' },
  'carpenter': { en: 'Carpenter', ur: 'بڑھئی' },
  'cleaner': { en: 'Cleaner', ur: 'صفائی کا کارکن' },
  'hvac': { en: 'Heating & Cooling', ur: 'گرمی اور ٹھنڈک کے نظام کا ماہر' },
  'landscaping': { en: 'Landscaping', ur: 'باغبانی اور سبزہ کاری' },
  'handyman': { en: 'Handyman', ur: 'گھریلو مرمت کا ماہر' },
  'roofing': { en: 'Roofing', ur: 'چھت کی مرمت کا ماہر' },
  'pest_control': { en: 'Pest Control', ur: 'کیڑے مکوڑوں سے نجات' },
  'appliance_repair': { en: 'Appliance Repair', ur: 'گھریلو برقی آلات کی مرمت' },
  'moving': { en: 'Movers & Packers', ur: 'سامان کی منتقلی اور پیکنگ' },
  'security': { en: 'Security & CCTV', ur: 'حفاظتی انتظامات اور نگرانی کے کیمرے' },
  'tiling': { en: 'Tiling & Flooring', ur: 'ٹائلیں لگانے اور فرش بنانے کا کام' },
  'view_providers': { en: 'View providers', ur: 'ماہرین دیکھیں' },
  'view_all_providers': { en: 'View all service providers', ur: 'تمام ماہرینِ خدمات دیکھیں' },
  'why_skill_serve': { en: 'Why Skill Serve', ur: 'سکل سرو کی خصوصیات' },
  'why_skill_serve_desc': { en: 'Find trusted professionals with confidence through a platform built around verification, privacy, and fast connections.', ur: 'ایسے قابلِ اعتماد پلیٹ فارم کے ذریعے ماہرین منتخب کریں جہاں شناخت کی جانچ، ذاتی معلومات کا تحفظ اور فوری رابطے کو ترجیح دی جاتی ہے۔' },


  'faq_label': { en: 'FAQ', ur: 'عام سوالات' },
  'faq_title': { en: 'Frequently Asked Questions', ur: 'اکثر پوچھے جانے والے سوالات' },
  'faq_intro': { en: 'Find answers to common questions about Skill Serve, service providers, bookings, and emergency services.', ur: 'سکل سرو، خدمات فراہم کرنے والے ماہرین، کام طے کرنے اور ہنگامی مدد سے متعلق عام سوالات کے جواب یہاں پڑھیں۔' },
  'faq_q1': { en: "What is Skill Serve?", ur: "سکل سرو کیا ہے؟" },
  'faq_a1': { en: "Skill Serve connects customers with local service providers for home, business, and emergency services.", ur: "سکل سرو ایک ایسا پلیٹ فارم ہے جو گھر، کاروبار اور ہنگامی کاموں کے لیے صارفین کو مقامی ماہرین سے ملاتا ہے۔" },
  'faq_q2': { en: "How do I find a service provider?", ur: "مجھے اپنی ضرورت کے مطابق ماہر کیسے ملے گا؟" },
  'faq_a2': { en: "Search for the service you need, enter your location, and browse available providers near you.", ur: "اپنے مطلوبہ کام کا نام تلاش کریں، اپنا علاقہ درج کریں اور قریب دستیاب ماہرین کی فہرست دیکھیں۔" },
  'faq_q3': { en: "Are service providers verified?", ur: "کیا خدمات فراہم کرنے والے ماہرین کی جانچ کی جاتی ہے؟" },
  'faq_a3': { en: "Skill Serve is designed to help customers find trusted professionals. Verification information is displayed on provider profiles where available.", ur: "سکل سرو صارفین کو قابلِ اعتماد ماہرین تلاش کرنے میں مدد دیتا ہے۔ جہاں تصدیق مکمل ہو، اس کی معلومات متعلقہ پروفائل پر دکھائی جاتی ہیں۔" },
  'faq_q4': { en: "How close are the service providers to me?", ur: "ماہرین میرے علاقے سے کتنے قریب ہیں؟" },
  'faq_a4': { en: "Skill Serve helps you discover service providers based on your location and the service you are looking for.", ur: "آپ کے درج کردہ علاقے اور مطلوبہ کام کی بنیاد پر قریب موجود ماہرین دکھائے جاتے ہیں۔" },
  'faq_q5': { en: "Can I contact a service provider before booking?", ur: "کیا کام طے کرنے سے پہلے ماہر سے رابطہ کیا جا سکتا ہے؟" },
  'faq_a5': { en: "Yes. You can communicate with providers through the platform where messaging is available.", ur: "جی ہاں، جہاں پیغام رسانی کی سہولت موجود ہو وہاں آپ کام طے کرنے سے پہلے ماہر سے گفتگو کر سکتے ہیں۔" },
  'faq_q6': { en: "Does Skill Serve offer emergency services?", ur: "کیا سکل سرو ہنگامی خدمات بھی فراہم کرتا ہے؟" },
  'faq_a6': { en: "Yes. Skill Serve has a dedicated emergency-services area for customers who need urgent assistance.", ur: "جی ہاں، فوری مدد کے ضرورت مند صارفین کے لیے سکل سرو پر ہنگامی خدمات کا الگ حصہ موجود ہے۔" },
  'faq_q7': { en: "Can I become a service provider on Skill Serve?", ur: "کیا میں سکل سرو پر اپنی خدمات پیش کر سکتا ہوں؟" },
  'faq_a7': { en: "Yes. Professionals can register as service providers and offer their skills to customers through the platform.", ur: "جی ہاں، ہنرمند افراد خدمات فراہم کرنے والے کے طور پر اندراج کروا کر اپنی مہارتیں صارفین کو پیش کر سکتے ہیں۔" },
  'faq_q8': { en: "Can I leave a review after receiving a service?", ur: "کیا کام مکمل ہونے کے بعد اپنی رائے دے سکتا ہوں؟" },
  'faq_a8': { en: "Yes, where reviews are enabled, customers can share their experience to help other users choose providers.", ur: "جی ہاں، جہاں جائزے دینے کی سہولت موجود ہو وہاں آپ اپنا تجربہ بیان کر کے دوسرے صارفین کی رہنمائی کر سکتے ہیں۔" },
  'faq_q9': { en: "Is Skill Serve available 24/7?", ur: "کیا سکل سرو ہر وقت دستیاب ہے؟" },
  'faq_a9': { en: "The platform is available online at any time. Individual providers may have their own availability and working hours.", ur: "یہ پلیٹ فارم انٹرنیٹ پر ہر وقت دستیاب ہے، تاہم ہر ماہر کے کام کے اوقات اور دستیابی مختلف ہو سکتی ہے۔" },
  'faq_q10': { en: "How does Skill Serve protect my information?", ur: "سکل سرو میری معلومات کو کیسے محفوظ رکھتا ہے؟" },
  'faq_a10': { en: "Skill Serve uses account authentication and access controls designed to help protect user information and platform data.", ur: "سکل سرو صارفین کی معلومات اور پلیٹ فارم کے ڈیٹا کے تحفظ کے لیے اکاؤنٹ کی تصدیق اور رسائی کے حفاظتی انتظامات استعمال کرتا ہے۔" },
  'testimonials_intro': { en: 'Trusted by thousands of homeowners and businesses across Pakistan', ur: 'پاکستان بھر میں گھرانوں اور کاروباری اداروں کا اعتماد' },
  'verified_professionals_short': { en: 'Verified professionals', ur: 'جانچے پرکھے ماہرین' },
  'fast_response': { en: 'Fast response', ur: 'فوری جواب' },
  'footer_tagline': { en: 'Your trusted platform for professional services.', ur: 'پیشہ ورانہ خدمات حاصل کرنے کے لیے آپ کا قابلِ اعتماد پلیٹ فارم۔' },
  'footer_services': { en: 'Services', ur: 'خدمات' },
  'footer_quick_links': { en: 'Quick Links', ur: 'اہم روابط' },
  'footer_home': { en: 'Home', ur: 'صفحۂ اول' },
  'footer_contact': { en: 'Contact Us', ur: 'ہم سے رابطہ کریں' },
  'footer_terms': { en: 'Terms of Service', ur: 'استعمال کی شرائط' },
  'footer_privacy': { en: 'Privacy Policy', ur: 'رازداری کی پالیسی' },
  'footer_country': { en: 'Pakistan', ur: 'پاکستان' },
  'footer_rights': { en: 'All rights reserved.', ur: 'جملہ حقوق محفوظ ہیں۔' },

  'auth_welcome': { en: "Welcome Back", ur: "خوش آمدید" },
  'auth_create': { en: "Create Account", ur: "اکاؤنٹ بنائیں" },
  'auth_login_continue': { en: "Login to continue", ur: "جاری رکھنے کے لیے لاگ اِن کریں" },
  'auth_signup_start': { en: "Sign up to get started", ur: "آغاز کے لیے رجسٹر کریں" },
  'auth_account_type': { en: "Account Type", ur: "اکاؤنٹ کی قسم" },
  'auth_user': { en: "User", ur: "صارف" },
  'auth_provider': { en: "Provider", ur: "سروس فراہم کنندہ" },
  'auth_email': { en: "Email", ur: "ای میل" },
  'auth_password': { en: "Password", ur: "پاس ورڈ" },
  'auth_full_name': { en: "Full Name", ur: "پورا نام" },
  'auth_phone_optional': { en: "Phone (Optional)", ur: "فون نمبر (اختیاری)" },
  'auth_enter_email': { en: "Enter your email", ur: "اپنا ای میل درج کریں" },
  'auth_enter_password': { en: "Enter your password", ur: "اپنا پاس ورڈ درج کریں" },
  'auth_forgot_password': { en: "Forgot Password?", ur: "پاس ورڈ بھول گئے؟" },
  'auth_logging_in': { en: "Logging in...", ur: "لاگ اِن ہو رہا ہے..." },
  'auth_login': { en: "Login", ur: "لاگ اِن" },
  'auth_or_continue': { en: "Or continue with", ur: "یا اس کے ذریعے جاری رکھیں" },
  'auth_google': { en: "Sign in with Google", ur: "گوگل کے ذریعے لاگ اِن کریں" },
  'auth_sign_up': { en: "Sign Up", ur: "رجسٹر کریں" },
  'auth_creating': { en: "Creating account...", ur: "اکاؤنٹ بنایا جا رہا ہے..." },
  'auth_create_password': { en: "Create a password", ur: "پاس ورڈ بنائیں" },
  'auth_enter_name': { en: "Enter your full name", ur: "اپنا پورا نام درج کریں" },
  'providers_heading': { en: "Find a provider", ur: "سروس فراہم کنندہ تلاش کریں" },
  'providers_search': { en: "Search plumber, electrician, cleaner…", ur: "پلمبر، الیکٹریشن، صفائی کے ماہر کو تلاش کریں…" },
  'providers_search_label': { en: "Search providers", ur: "ماہرین تلاش کریں" },
  'providers_filters': { en: "Filters", ur: "فلٹرز" },
  'providers_sort': { en: "Sort by", ur: "ترتیب دیں" },
  'providers_sort_placeholder': { en: "Sort", ur: "ترتیب" },
  'providers_top_rated': { en: "Top rated", ur: "بہترین درجہ بندی" },
  'providers_low_price': { en: "Lowest price", ur: "کم ترین قیمت" },
  'providers_high_price': { en: "Highest price", ur: "زیادہ ترین قیمت" },
  'providers_experienced': { en: "Most experienced", ur: "زیادہ تجربہ کار" },
  'providers_newest': { en: "Newest", ur: "تازہ ترین" },
  'providers_price_range': { en: "Price range", ur: "قیمت کی حد" },
  'providers_min_rating': { en: "Minimum rating", ur: "کم از کم درجہ بندی" },
  'providers_experience': { en: "Experience", ur: "تجربہ" },
  'providers_verified': { en: "Verified providers only", ur: "صرف تصدیق شدہ ماہرین" },
  'providers_247': { en: "Available 24/7", ur: "24/7 دستیاب" },
  'providers_clear': { en: "Clear all", ur: "سب صاف کریں" },
  'providers_none': { en: "No providers match your filters", ur: "آپ کے فلٹرز کے مطابق کوئی ماہر نہیں ملا" },
  'providers_clear_filters': { en: "Clear all filters", ur: "تمام فلٹرز ختم کریں" },
  'emergency_heading': { en: "24/7 Emergency Services", ur: "24/7 ہنگامی خدمات" },
  'emergency_intro': { en: "Need urgent help? Our verified emergency service providers are available round the clock. Only providers who have opted in for 24/7 availability are shown here.", ur: "فوری مدد درکار ہے؟ ہمارے تصدیق شدہ ہنگامی خدمات فراہم کنندگان چوبیس گھنٹے دستیاب ہیں۔ یہاں صرف وہ ماہرین دکھائے جاتے ہیں جنہوں نے 24/7 دستیابی منتخب کی ہے۔" },
  'emergency_loading': { en: "Loading emergency providers...", ur: "ہنگامی خدمات کے ماہرین لوڈ ہو رہے ہیں..." },
  'emergency_empty': { en: "No Emergency Providers Available", ur: "فی الحال کوئی ہنگامی سروس فراہم کنندہ دستیاب نہیں" },
  'emergency_empty_desc': { en: "No providers have opted for 24/7 emergency availability yet.", ur: "ابھی کسی ماہر نے 24/7 ہنگامی دستیابی فعال نہیں کی۔" },
  'emergency_nearby': { en: "Nearby", ur: "قریب" },
  'emergency_years': { en: "years exp", ur: "سال کا تجربہ" },
  'emergency_call': { en: "Call", ur: "کال کریں" },
  'emergency_msg': { en: "Msg", ur: "پیغام" },
  'profile_manage': { en: "Manage your personal information", ur: "اپنی ذاتی معلومات کا انتظام کریں" },
  'profile_name': { en: "Full Name", ur: "پورا نام" },
  'profile_phone': { en: "Phone Number", ur: "فون نمبر" },
  'profile_address': { en: "Address Information", ur: "پتے کی معلومات" },
  'profile_street': { en: "Street Address", ur: "گلی/سڑک کا پتہ" },
  'profile_city': { en: "City", ur: "شہر" },
  'profile_zip': { en: "ZIP Code", ur: "پوسٹل کوڈ" },
  'profile_provider_details': { en: "Provider Details", ur: "فراہم کنندہ کی تفصیلات" },
  'profile_provider_info': { en: "Your service provider information", ur: "آپ کی سروس فراہم کنندہ کی معلومات" },
  'profile_business': { en: "Business Name", ur: "کاروبار کا نام" },
  'profile_category': { en: "Category", ur: "زمرہ" },
  'profile_rate': { en: "Hourly Rate", ur: "فی گھنٹہ معاوضہ" },
  'profile_experience': { en: "Experience", ur: "تجربہ" },
  'profile_specialization': { en: "Specialization", ur: "مہارت" },
  'profile_favorites': { en: "My Favorites", ur: "میرے پسندیدہ" },
  'profile_saved': { en: "Providers you've saved", ur: "آپ کے محفوظ کردہ ماہرین" },
  'profile_danger': { en: "Danger Zone", ur: "حساس کارروائی" },
  'profile_save': { en: "Save Changes", ur: "تبدیلیاں محفوظ کریں" },
  'profile_saving': { en: "Saving...", ur: "محفوظ ہو رہا ہے..." },
  'registration_business': { en: "Business Name *", ur: "کاروبار کا نام *" },
  'registration_category': { en: "Service Category *", ur: "سروس کا زمرہ *" },
  'registration_rate': { en: "Hourly Rate (PKR) *", ur: "فی گھنٹہ معاوضہ (روپے) *" },
  'registration_years': { en: "Years of Experience", ur: "تجربے کے سال" },
  'registration_specialization': { en: "Specialization", ur: "مہارت" },
  'registration_247': { en: "Available 24/7 for Emergency Services", ur: "ہنگامی خدمات کے لیے 24/7 دستیاب" },
  'registration_247_desc': { en: "Check this if you are available round the clock for emergency calls", ur: "اگر آپ ہنگامی کالز کے لیے چوبیس گھنٹے دستیاب ہیں تو اسے منتخب کریں" },
  'registration_bio': { en: "Bio *", ur: "تعارف *" },
  'registration_plumbing': { en: "Plumbing", ur: "پلمبنگ" },
  'registration_electrical': { en: "Electrical", ur: "الیکٹریشن" },
  'registration_carpentry': { en: "Carpentry", ur: "بڑھئی کا کام" },
  'registration_painting': { en: "Painting", ur: "رنگ و روغن" },
  'registration_hvac': { en: "HVAC", ur: "اے سی اور وینٹیلیشن" },
  'registration_cleaning': { en: "Cleaning", ur: "صفائی" },
  'registration_landscaping': { en: "Landscaping", ur: "باغبانی" },
  'registration_handyman': { en: "Handyman", ur: "عمومی مرمت" },
  'bookings_title': { en: "Manage your service appointments", ur: "اپنی سروس بکنگز کا انتظام کریں" },
  'bookings_all': { en: "All Requests", ur: "تمام درخواستیں" },
  'bookings_pending': { en: "Pending", ur: "زیرِ التوا" },
  'bookings_confirmed': { en: "Confirmed", ur: "تصدیق شدہ" },
  'bookings_progress': { en: "In Progress", ur: "جاری ہے" },
  'bookings_completed': { en: "Completed", ur: "مکمل" },
  'bookings_cancelled': { en: "Cancelled", ur: "منسوخ" },
  'common_loading': { en: "Loading...", ur: "لوڈ ہو رہا ہے..." },
  'common_cancel': { en: "Cancel", ur: "منسوخ کریں" },
  'common_delete': { en: "Delete", ur: "حذف کریں" },
  'common_confirm': { en: "Are you sure?", ur: "کیا آپ کو یقین ہے؟" },
  'common_save': { en: "Save Changes", ur: "تبدیلیاں محفوظ کریں" },
  'admin_panel': { en: "Admin Panel", ur: "ایڈمن پینل" },
  'admin_manage': { en: "Manage your platform", ur: "اپنے پلیٹ فارم کا انتظام کریں" },
  'admin_dashboard': { en: "Dashboard", ur: "ڈیش بورڈ" },
  'admin_analytics': { en: "Analytics", ur: "تجزیات" },
  'admin_users': { en: "Users", ur: "صارفین" },
  'admin_providers': { en: "Providers", ur: "ماہرین" },
  'admin_verification': { en: "Verification", ur: "تصدیق" },
  'admin_disputes': { en: "Disputes", ur: "تنازعات" },
  'admin_bookings': { en: "Bookings", ur: "بکنگز" },
  'admin_content': { en: "Content", ur: "مواد" },
  'admin_settings': { en: "Settings", ur: "ترتیبات" },
  'admin_loading': { en: "Loading...", ur: "لوڈ ہو رہا ہے..." },
  'admin_no_users': { en: "No users found", ur: "کوئی صارف نہیں ملا" },
  'admin_no_providers': { en: "No providers found", ur: "کوئی فراہم کنندہ نہیں ملا" },
  'admin_pending': { en: "Pending", ur: "زیرِ التوا" },
  'admin_active': { en: "Active", ur: "فعال" },
  'admin_approved': { en: "Approved & Active", ur: "منظور شدہ اور فعال" },
  'admin_suspended': { en: "Suspended", ur: "معطل" },
  'admin_business': { en: "Business Name", ur: "کاروبار کا نام" },
  'admin_owner': { en: "Owner", ur: "مالک" },
  'admin_category': { en: "Category", ur: "زمرہ" },
  'admin_rate': { en: "Rate", ur: "معاوضہ" },
  'admin_status': { en: "Status", ur: "حیثیت" },
  'admin_actions': { en: "Actions", ur: "اقدامات" },
  'admin_all_status': { en: "All Statuses", ur: "تمام حیثیتیں" },
  'admin_confirmed': { en: "Confirmed", ur: "تصدیق شدہ" },
  'admin_progress': { en: "In Progress", ur: "جاری ہے" },
  'admin_completed': { en: "Completed", ur: "مکمل" },
  'admin_cancelled': { en: "Cancelled", ur: "منسوخ" },
  'admin_service': { en: "Service", ur: "سروس" },
  'admin_date': { en: "Date", ur: "تاریخ" },
  'admin_amount': { en: "Amount", ur: "رقم" },
  'admin_no_bookings': { en: "No bookings found", ur: "کوئی بکنگ نہیں ملی" },
  'admin_testimonials': { en: "Testimonials", ur: "صارفین کی آرا" },
  'admin_feedback': { en: "Website Feedback", ur: "ویب سائٹ پر رائے" },
  'admin_no_feedback': { en: "No feedback yet", ur: "ابھی کوئی رائے موصول نہیں ہوئی" },
  'admin_settings_title': { en: "Contact & Platform Settings", ur: "رابطہ اور پلیٹ فارم کی ترتیبات" },
  'admin_contact_phone': { en: "Contact Phone", ur: "رابطہ فون" },
  'admin_contact_email': { en: "Contact Email", ur: "رابطہ ای میل" },
  'admin_support_hours': { en: "Support Hours", ur: "معاونت کے اوقات" },
  'admin_terms_version': { en: "Terms Version", ur: "شرائط کا ورژن" },
  'admin_account': { en: "Admin Account", ur: "ایڈمن اکاؤنٹ" },
  'profile_title': { en: "Manage your personal information", ur: "اپنی ذاتی معلومات کا انتظام کریں" },
  'profile_name': { en: "Full Name", ur: "پورا نام" },
  'profile_phone': { en: "Phone Number", ur: "فون نمبر" },
  'profile_address': { en: "Address Information", ur: "پتے کی معلومات" },
  'profile_street': { en: "Street Address", ur: "گلی/سڑک کا پتہ" },
  'profile_city': { en: "City", ur: "شہر" },
  'profile_zip': { en: "ZIP Code", ur: "پوسٹل کوڈ" },
  'profile_provider_details': { en: "Provider Details", ur: "فراہم کنندہ کی تفصیلات" },
  'profile_provider_info': { en: "Your service provider information", ur: "آپ کی سروس فراہم کنندہ کی معلومات" },
  'profile_business': { en: "Business Name", ur: "کاروبار کا نام" },
  'profile_category': { en: "Category", ur: "زمرہ" },
  'profile_rate': { en: "Hourly Rate", ur: "فی گھنٹہ معاوضہ" },
  'profile_experience': { en: "Experience", ur: "تجربہ" },
  'profile_specialization': { en: "Specialization", ur: "مہارت" },
  'profile_favorites': { en: "My Favorites", ur: "میرے پسندیدہ" },
  'profile_saved': { en: "Providers you've saved", ur: "آپ کے محفوظ کردہ ماہرین" },
  'profile_danger': { en: "Danger Zone", ur: "حساس کارروائی" },
  'profile_save': { en: "Save Changes", ur: "تبدیلیاں محفوظ کریں" },
  'profile_saving': { en: "Saving...", ur: "محفوظ ہو رہا ہے..." },
  'bookings_description': { en: "Service Description", ur: "سروس کی تفصیل" },
  'bookings_loading': { en: "Loading...", ur: "لوڈ ہو رہا ہے..." },
  'bookings_manage': { en: "Manage your service appointments", ur: "اپنی سروس بکنگز کا انتظام کریں" },
  'bookings_all_requests': { en: "All Requests", ur: "تمام درخواستیں" },
  'bookings_pending': { en: "Pending", ur: "زیرِ التوا" },
  'bookings_confirmed': { en: "Confirmed", ur: "تصدیق شدہ" },
  'bookings_progress': { en: "In Progress", ur: "جاری ہے" },
  'bookings_completed': { en: "Completed", ur: "مکمل" },
  'bookings_cancelled': { en: "Cancelled", ur: "منسوخ" },
  'common_are_sure': { en: "Are you sure?", ur: "کیا آپ کو یقین ہے؟" },
  'common_cancel': { en: "Cancel", ur: "منسوخ کریں" },
  'common_delete': { en: "Delete", ur: "حذف کریں" },
  'common_back': { en: "Back", ur: "واپس" },
  'reset_updated': { en: "Password Updated!", ur: "پاس ورڈ تبدیل ہو گیا!" },
  'reset_redirect': { en: "Redirecting you to login...", ur: "آپ کو لاگ اِن صفحے پر منتقل کیا جا رہا ہے..." },
  'reset_invalid': { en: "Invalid or Expired Link", ur: "لنک غلط یا میعاد ختم ہو چکی ہے" },
  'reset_verify': { en: "Verifying your reset link...", ur: "پاس ورڈ ری سیٹ لنک کی تصدیق ہو رہی ہے..." },
  'reset_title': { en: "Set New Password", ur: "نیا پاس ورڈ مقرر کریں" },
  'reset_desc': { en: "Enter your new password below", ur: "اپنا نیا پاس ورڈ درج کریں" },
  'reset_new': { en: "New Password", ur: "نیا پاس ورڈ" },
  'reset_confirm': { en: "Confirm Password", ur: "پاس ورڈ کی تصدیق کریں" },
  'reset_submit': { en: "Update Password", ur: "پاس ورڈ اپ ڈیٹ کریں" },
  'reset_back': { en: "Back to Login", ur: "لاگ اِن پر واپس جائیں" },
  'contact_title': { en: "Contact Us", ur: "ہم سے رابطہ کریں" },
  'contact_intro': { en: "Have a question, concern, or need help? Reach out to us.", ur: "کوئی سوال ہے یا مدد درکار ہے؟ ہم سے رابطہ کریں۔" },
  'contact_phone': { en: "Phone", ur: "فون" },
  'contact_email': { en: "Email", ur: "ای میل" },
  'contact_hours': { en: "Support Hours", ur: "معاونت کے اوقات" },
  'contact_send': { en: "Send a Message", ur: "پیغام بھیجیں" },
  'contact_name': { en: "Name", ur: "نام" },
  'contact_subject': { en: "Subject", ur: "موضوع" },
  'contact_message': { en: "Message", ur: "پیغام" },
  'contact_faq': { en: "Frequently Asked Questions", ur: "اکثر پوچھے گئے سوالات" },
  'legal_terms': { en: "Terms of Service", ur: "استعمال کی شرائط" },
  'legal_privacy': { en: "Privacy Policy", ur: "رازداری کی پالیسی" },
  'not_found': { en: "Page Not Found", ur: "صفحہ نہیں ملا" },
  'not_found_desc': { en: "The page you are looking for doesn't exist or has been moved.", ur: "آپ جس صفحے کو تلاش کر رہے ہیں وہ موجود نہیں یا منتقل ہو چکا ہے۔" },
  'not_found_home': { en: "Go Home", ur: "صفحۂ اول پر جائیں" },
  'error': { en: 'Error', ur: 'خرابی' },
};

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);


const STORAGE_KEY = 'skillserve-language';

export const LanguageProvider = ({ children }: { children: ReactNode }) => {
  const [language, setLanguageState] = useState<Language>(() => {
    if (typeof window === 'undefined') return 'en';
    return localStorage.getItem(STORAGE_KEY) === 'ur' ? 'ur' : 'en';
  });
  const [isTransitioning, setIsTransitioning] = useState(false);
  const pendingLang = useRef<Language | null>(null);

  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = language === 'ur' ? 'rtl' : 'ltr';
  }, [language]);

  const setLanguage = useCallback((lang: Language) => {
    if (lang === language) return;
    pendingLang.current = lang;
    setIsTransitioning(true);
    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch {
      // ignore storage failures (private mode)
    }
    // After fade-out completes, swap language then fade back in
    setTimeout(() => {
      setLanguageState(lang);
      pendingLang.current = null;
      // Small delay to let DOM update with new dir before fading in
      requestAnimationFrame(() => setIsTransitioning(false));
    }, 300);
  }, [language]);

  const t = (key: string): string => {
    return translations[key]?.[language] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      <div
        className={language === 'ur' ? 'font-urdu urdu-content' : ''}
        dir={language === 'ur' ? 'rtl' : 'ltr'}
        style={{
          transition: 'opacity 0.3s ease',
          opacity: isTransitioning ? 0 : 1,
        }}
      >
        {children}
      </div>
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
