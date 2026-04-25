-- ============================================================================
-- Sample seed data for Local Business Lead Engine (MySQL)
-- Run AFTER lead_engine_mysql.sql.
--
--   mysql -u root -p lead_engine < database/lead_engine_seed.sql
-- ============================================================================

SET NAMES utf8mb4;

INSERT INTO `leads`
  (`name`, `category`, `address`, `phone`, `rating`, `reviews`, `website`, `city`, `country`, `score`, `stage`, `status`, `notes`, `contacted`)
VALUES
  ('Mama Cass Kitchen',     'Restaurant',  '14 Wuse II, Abuja',                 '+2348012345001', 4.8, 312, NULL,                          'Abuja',  'Nigeria', 27.32, 'new',        'active', NULL,                                  0),
  ('Crown Auto Repair',     'Auto Repair', '5 Allen Avenue, Ikeja, Lagos',      '+2348012345002', 4.6, 184, NULL,                          'Lagos',  'Nigeria', 24.10, 'contacted',  'active', 'Owner picked up the call, asking demo', 1),
  ('Glow Beauty Salon',     'Beauty',      '22 Oak Street, Lekki Phase 1',      '+2348012345003', 4.7, 207, NULL,                          'Lagos',  'Nigeria', 25.04, 'replied',    'active', 'Replied: send pricing',                 1),
  ('Sunrise Bakery',        'Bakery',      '7 Garki Mall, Abuja',               '+2348012345004', 4.4, 132, NULL,                          'Abuja',  'Nigeria', 21.50, 'new',        'active', NULL,                                  0),
  ('Tasty Bites Pizzeria',  'Restaurant',  '88 Ahmadu Bello Way, Kaduna',       '+2348012345005', 4.5, 96,  'https://facebook.com/tasty',  'Kaduna', 'Nigeria', 22.27, 'new',        'active', 'Only social presence, no real site',    0),
  ('Smith Dental Clinic',   'Healthcare',  '101 Independence Way, Port Harcourt','+2348012345006',4.9, 421, NULL,                          'Port Harcourt','Nigeria', 28.63, 'interested', 'active', 'Wants meeting next week',          1),
  ('Iron Forge Gym',        'Fitness',     '3 Ringroad, Ibadan',                '+2348012345007', 4.3, 67,  NULL,                          'Ibadan', 'Nigeria', 19.10, 'lost',       'active', 'Said no thanks',                       1),
  ('Café Lumière',          'Café',        '12 Adeola Odeku, Victoria Island',  '+2348012345008', 4.7, 254, NULL,                          'Lagos',  'Nigeria', 25.93, 'closed',     'active', 'Signed monthly maintenance plan',      1);

INSERT INTO `messages`
  (`lead_id`, `message`, `direction`, `channel`, `sent_at`)
VALUES
  (2, 'Hello, I saw your business on Google and noticed your amazing reviews. I noticed you don''t have a website yet. I built a quick demo for you — can I send it?', 'outbound', 'whatsapp', NOW() - INTERVAL 3 DAY),
  (3, 'Hello, I saw your business on Google and noticed your amazing reviews. I noticed you don''t have a website yet. I built a quick demo for you — can I send it?', 'outbound', 'whatsapp', NOW() - INTERVAL 4 DAY),
  (3, 'Sounds interesting, please share pricing.',                                          'inbound',  'whatsapp', NOW() - INTERVAL 2 DAY),
  (6, 'Hello, I built a demo website for Smith Dental Clinic — would love to share it.',  'outbound', 'whatsapp', NOW() - INTERVAL 6 DAY),
  (6, 'Yes please send a meeting invite for next week.',                                   'inbound',  'whatsapp', NOW() - INTERVAL 1 DAY),
  (8, 'Site is live: https://cafelumiere.demo  —  let me know what you think.',           'outbound', 'whatsapp', NOW() - INTERVAL 8 DAY),
  (8, 'Looks great. Let''s sign for the monthly plan.',                                    'inbound',  'whatsapp', NOW() - INTERVAL 5 DAY);

INSERT INTO `followups`
  (`lead_id`, `scheduled_at`, `message`, `channel`, `sent`)
VALUES
  (2, NOW() + INTERVAL 1 DAY, 'Just checking if you saw my message.',     'whatsapp', 0),
  (3, NOW() + INTERVAL 2 DAY, 'I''d love to show you the demo I created.', 'whatsapp', 0),
  (4, NOW() + INTERVAL 3 DAY, 'Just checking if you saw my message.',     'whatsapp', 0),
  (5, NOW() + INTERVAL 5 DAY, 'I''d love to show you the demo I created.', 'whatsapp', 0);

INSERT INTO `pipeline_history`
  (`lead_id`, `stage`, `notes`)
VALUES
  (2, 'contacted',  'Initial WhatsApp message sent'),
  (3, 'contacted',  'Initial WhatsApp message sent'),
  (3, 'replied',    'Owner replied requesting pricing'),
  (6, 'contacted',  'Initial WhatsApp message sent'),
  (6, 'replied',    'Owner asked for a meeting'),
  (6, 'interested', 'Meeting scheduled'),
  (7, 'contacted',  'Owner declined politely'),
  (7, 'lost',       'Closed-lost'),
  (8, 'contacted',  'Initial outreach'),
  (8, 'replied',    'Owner replied'),
  (8, 'interested', 'Demo approved'),
  (8, 'closed',     'Signed monthly plan');
