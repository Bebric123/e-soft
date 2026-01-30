-- Топ-10 объектов по убыванию цены в районе «Советский»
SELECT id, title, price, area, rooms
FROM properties
WHERE district = 'Советский'
ORDER BY price DESC
LIMIT 10;

-- Средняя цена за квадратный метр по типам объектов
SELECT 
    type,
    ROUND(AVG(price / area), 2) AS avg_price_per_sqm
FROM properties
WHERE area > 0 AND price > 0
GROUP BY type
ORDER BY avg_price_per_sqm DESC;

-- Объекты, у которых цена упала более чем на 10% за последний месяц
SELECT DISTINCT p.id, p.title, p.price, ph.new_price, ph.changed_at
FROM properties p
JOIN price_history ph ON p.id = ph.property_id
WHERE ph.changed_at >= NOW() - INTERVAL '1 month'
  AND ph.old_price IS NOT NULL
  AND (ph.old_price - ph.new_price) / ph.old_price > 0.10;

--Индексы
--properties - district - часто используется фильтр по району
--properties - type - часто используется фильтр по типу помещения
--properties - price - часто используется фильтр по цене
--price_history - changed_at - фильтрация по дате
--favorites - user_id - получение избранного у пользователя

--Узкие места и решения
--price_history будет слищком быстро расти, поэтому данные старше года можно чистить
--замудренные поиски лучше остановиться только на elasticsearch
--большой объем данных рассмотреть шардинг по району