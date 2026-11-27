-- Optional starter seed for Foodsy campus shops & menus
-- Run AFTER supabase/schema.sql in Supabase SQL Editor

insert into public.shops (id, name, location, timings, tagline, cuisines, hero_image, open_min, close_min, offer_text, is_featured, is_accepting_bookings)
values
  ('shop-spice-junction', 'Campus Spice Junction', 'Academic Block Food Court · Stall 2', '09:00 AM – 10:30 PM', 'Dum biryani, tikka rolls, chole bhature & north Indian thalis', 'Biryani · North Indian · Rolls', '/dishes/biryani.webp', 540, 1350, 'Student Combo: Biryani + Chaas at ₹135', true, true),
  ('shop-chai-sutta-corner', 'Hostel Gate Chai & Snacks', 'Boys Hostel 3 Gate · Kiosk 1', '06:00 AM – 01:30 AM', 'Crispy samosas, kulhad chai, bun maska & late-night Maggi', 'Chai · Samosa · Maggi', '/dishes/samosa-kachouri.webp', 360, 1530, 'Morning Combo: Kulhad Chai + Bun Maska ₹50', true, true),
  ('shop-south-express', 'Dosa & Idli Express', 'Central Plaza · Counter 5', '08:00 AM – 09:00 PM', 'Ghee roast dosas, steamed idli vada & Madras filter coffee', 'South Indian · Dosa · Filter Coffee', '/dishes/idli-sambhar.webp', 480, 1260, 'All Breakfast Combos starting at ₹50', false, true),
  ('shop-momo-hub', 'Night Owl Momo & Shake Bar', 'Night Canteen · Hostel Lane', '05:00 PM – 02:00 AM', 'Steamed & kurkure momos, hakka noodles & thick cold coffee', 'Momos · Chinese · Cold Coffee', '/dishes/noodles-fried-rice.webp', 1020, 1560, 'Late-Night Special: Momos + Cold Coffee ₹139', false, true),
  ('shop-campus-grill', 'Campus Grill & Sandwich Co.', 'Library Lawn · Kiosk 4', '08:30 AM – 10:00 PM', 'Grilled sandwiches, burgers, peri-peri fries & fresh juices', 'Sandwiches · Burgers · Juices', '/dishes/sandwich.webp', 510, 1320, 'Items starting at ₹50 · Freshly Grilled', false, true)
on conflict (id) do nothing;

insert into public.menu_items (id, shop_id, name, price_inr, category, description, tags, sponsored_keywords)
values
  ('sj-biryani', 'shop-spice-junction', 'Hyderabadi Veg Dum Biryani', 120, 'meals', 'Served with mirchi ka salan and boondi raita', array['biryani','rice','lunch','dinner','spicy'], array['biryani','veg biryani','rice']),
  ('sj-paneer-roll', 'shop-spice-junction', 'Double Paneer Tikka Roll', 90, 'meals', 'Charred paneer, mint chutney, crisp laccha onion', array['paneer','roll','wrap','lunch','dinner'], array['paneer','roll']),
  ('sj-chhole-bhature', 'shop-spice-junction', 'Amritsari Chhole Bhature', 80, 'meals', '2 fluffy bhaturas, pindi chhole & pickled onion', array['chhole','bhature','breakfast','lunch'], array[]::text[]),
  ('sj-dal-bowl', 'shop-spice-junction', 'Dal Makhni & Jeera Rice Bowl', 110, 'meals', 'Slow-cooked creamy dal makhni over fragrant jeera rice', array['dal','dal makhni','rice','lunch','dinner'], array[]::text[]),
  ('sj-kadai-thali', 'shop-spice-junction', 'Mini Paneer Kadai Meal Box', 140, 'meals', 'Kadai paneer, 3 butter rotis, dal & salad', array['paneer','thali','roti','dinner'], array[]::text[]),
  ('sj-chaas', 'shop-spice-junction', 'Roasted Jeera Masala Chaas', 25, 'beverages', 'Chilled spiced buttermilk', array['chaas','buttermilk','drinks','beverages'], array[]::text[]),
  ('hc-samosa', 'shop-chai-sutta-corner', 'Crispy Punjabi Samosa (2 pcs)', 30, 'snacks', 'Served hot with green mint & sweet tamarind chutney', array['samosa','snacks','evening','aloo'], array['samosa','snacks']),
  ('hc-kulhad-chai', 'shop-chai-sutta-corner', 'Adrak Elaichi Kulhad Chai', 20, 'beverages', 'Fresh ginger-cardamom milk tea in clay kulhad', array['chai','tea','coffee','beverages'], array['chai','tea']),
  ('hc-cheese-maggi', 'shop-chai-sutta-corner', 'Tadka Cheese Maggi', 55, 'snacks', 'Veggies, butter tadka & melted cheddar', array['maggi','noodles','late night','snacks'], array['maggi']),
  ('se-masala-dosa', 'shop-south-express', 'Ghee Masala Dosa', 75, 'meals', 'Crispy golden dosa with potato masala, sambhar & 2 chutneys', array['dosa','south indian','breakfast','lunch'], array['dosa']),
  ('se-idli', 'shop-south-express', 'Steamed Idli Vada Combo', 50, 'meals', '2 soft idlis + 1 crispy medu vada with hot sambhar', array['idli','vada','sambhar','south indian'], array[]::text[]),
  ('mh-momos', 'shop-momo-hub', 'Steamed Paneer Momos (8 pcs)', 80, 'snacks', 'With fiery red chilli-garlic chutney & mayo', array['momos','paneer','snacks','night'], array['momos']),
  ('mh-cold-coffee', 'shop-momo-hub', 'Thick Oreo Cold Coffee', 70, 'beverages', 'Blended espresso, vanilla ice cream & crushed Oreo', array['cold coffee','coffee','shake','beverages'], array['cold coffee','coffee']),
  ('cg-burger', 'shop-campus-grill', 'Crispy Aloo Tikki Cheese Burger', 65, 'snacks', 'Toasted brioche bun, herb patty, cheese slice & chipotle sauce', array['burger','snacks','lunch','evening'], array['burger']),
  ('cg-sandwich', 'shop-campus-grill', 'Bombay Cheese Grilled Sandwich', 70, 'snacks', '3-layer jumbo toast with mint chutney, veggies & mozzarella', array['sandwich','grilled sandwich','snacks','breakfast'], array['sandwich'])
on conflict (id) do nothing;
