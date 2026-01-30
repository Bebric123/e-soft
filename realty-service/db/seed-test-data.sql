TRUNCATE TABLE price_history, favorites, saved_searches, users, properties RESTART IDENTITY CASCADE;

INSERT INTO users (external_id) VALUES
  ('user_001'),
  ('user_002'),
  ('user_003'),
  ('user_004'),
  ('user_005'),
  ('user_006');

INSERT INTO properties (id, title, price, area, rooms, district, type, created_at, updated_at) VALUES
  ('prop-1', 'Элитная квартира в центре', 25000000, 120.5, 3, 'Советский', 'apartment', NOW() - INTERVAL '10 days', NOW() - INTERVAL '1 day'),
  ('prop-2', 'Новостройка у метро', 8500000, 55.0, 2, 'Советский', 'apartment', NOW() - INTERVAL '20 days', NOW() - INTERVAL '2 days'),
  ('prop-3', 'Квартира-студия', 4200000, 32.0, 1, 'Советский', 'apartment', NOW() - INTERVAL '5 days', NOW() - INTERVAL '5 hours'),
  ('prop-4', 'Частный дом с участком', 18000000, 180.0, 5, 'Ленинский', 'house', NOW() - INTERVAL '30 days', NOW() - INTERVAL '3 days'),
  ('prop-5', 'Дом для большой семьи', 22000000, 210.0, 6, 'Ленинский', 'house', NOW() - INTERVAL '40 days', NOW() - INTERVAL '4 days'),
  ('prop-6', 'Офис в бизнес-центре', 12000000, 95.5, NULL, 'Октябрьский', 'commercial', NOW() - INTERVAL '15 days', NOW() - INTERVAL '12 hours'),
  ('prop-7', 'Торговое помещение', 9500000, 75.0, NULL, 'Октябрьский', 'commercial', NOW() - INTERVAL '25 days', NOW() - INTERVAL '1 day'),
  ('prop-8', 'Квартира с видом на парк', 10000000, 65.0, 2, 'Центральный', 'apartment', NOW() - INTERVAL '45 days', NOW() - INTERVAL '5 days');

INSERT INTO price_history (property_id, old_price, new_price, changed_at) VALUES
  ('prop-8', 10000000, 9200000, NOW() - INTERVAL '25 days'),
  ('prop-8', 9200000, 8500000, NOW() - INTERVAL '10 days'),
  ('prop-1', 24000000, 25000000, NOW() - INTERVAL '1 day'),
  ('prop-4', 19000000, 18000000, NOW() - INTERVAL '3 days');

INSERT INTO favorites (user_id, property_id, added_at) VALUES
  (1, 'prop-1', NOW() - INTERVAL '6 days 23 hours'),
  (2, 'prop-1', NOW() - INTERVAL '5 days'),
  (3, 'prop-1', NOW() - INTERVAL '4 days'),
  (4, 'prop-1', NOW() - INTERVAL '3 days'),
  (5, 'prop-1', NOW() - INTERVAL '2 days'),
  (6, 'prop-1', NOW() - INTERVAL '1 day'),
  (1, 'prop-2', NOW() - INTERVAL '1 day'),
  (2, 'prop-4', NOW() - INTERVAL '2 days'),
  (3, 'prop-6', NOW() - INTERVAL '3 days');
