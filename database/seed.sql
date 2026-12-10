-- Populate the categories table with the application's categories.
-- Run this after creating the categories table.
-- categoryId is omitted because PostgreSQL generates it automatically.
INSERT INTO categories (category, "categoryLabel")
VALUES
    ('videoStreaming', 'Video Streaming'),
    ('musicStreaming', 'Music Streaming'),
    ('fitnessWellness', 'Fitness & Wellness'),
    ('softwareProductivity', 'Software & Productivity'),
    ('gaming', 'Gaming'),
    ('learningEducation', 'Learning & Education');

-- Add fictional subscriptions for demonstration and testing.
INSERT INTO subscriptions (
    "subscriptionName",
    "categoryId",
    "amountPerPayment",
    "frequency",
    "importance",
    "startDate"
)
VALUES
    (
        'Cartoon Mania',
        (SELECT "categoryId" FROM categories WHERE category = 'videoStreaming'),
        25.00, 'monthly', 2, '2026-01-05'
    ),
    (
        'Popcorn & Chill',
        (SELECT "categoryId" FROM categories WHERE category = 'videoStreaming'),
        45.00, 'monthly', 2, '2026-03-10'
    ),
    (
        'JAMS',
        (SELECT "categoryId" FROM categories WHERE category = 'musicStreaming'),
        22.00, 'monthly', 4, '2026-01-12'
    ),
    (
        'Gym Bro',
        (SELECT "categoryId" FROM categories WHERE category = 'fitnessWellness'),
        180.00, 'monthly', 5, '2026-01-15'
    ),
    (
        'Yogi Life',
        (SELECT "categoryId" FROM categories WHERE category = 'fitnessWellness'),
        35.00, 'weekly', 3, '2026-04-06'
    ),
    (
        'Eat Green',
        (SELECT "categoryId" FROM categories WHERE category = 'fitnessWellness'),
        75.00, 'weekly', 4, '2026-06-01'
    ),
    (
        'Chess World',
        (SELECT "categoryId" FROM categories WHERE category = 'gaming'),
        120.00, 'yearly', 2, '2026-02-20'
    ),
    (
        'UniLibrary',
        (SELECT "categoryId" FROM categories WHERE category = 'learningEducation'),
        240.00, 'yearly', 5, '2026-01-08'
    ),
    (
        'Flash Cards PRO',
        (SELECT "categoryId" FROM categories WHERE category = 'learningEducation'),
        18.00, 'monthly', 4, '2026-09-01'
    );

-- Add 20 selected fictional payments, not a complete payment schedule.
-- Subscription IDs match the nine subscriptions inserted above
-- when setting up a fresh database.
INSERT INTO payments (
    "subscriptionId",
    "amountPerPayment",
    "paymentDate"
)
VALUES
    -- Cartoon Mania
    (1, 25.00, '2026-01-05'),
    (1, 25.00, '2026-02-05'),
    (1, 25.00, '2026-03-05'),

    -- Popcorn & Chill
    (2, 45.00, '2026-03-10'),
    (2, 45.00, '2026-04-10'),

    -- JAMS
    (3, 22.00, '2026-01-12'),
    (3, 22.00, '2026-02-12'),
    (3, 22.00, '2026-03-12'),

    -- Gym Bro
    (4, 180.00, '2026-01-15'),
    (4, 180.00, '2026-02-15'),
    (4, 180.00, '2026-03-15'),

    -- Yogi Life
    (5, 35.00, '2026-04-06'),
    (5, 35.00, '2026-04-13'),

    -- Eat Green
    (6, 75.00, '2026-06-01'),
    (6, 75.00, '2026-06-08'),

    -- Chess World
    (7, 120.00, '2026-02-20'),

    -- UniLibrary
    (8, 240.00, '2026-01-08'),

    -- Flash Cards PRO
    (9, 18.00, '2026-09-01'),
    (9, 18.00, '2026-10-01'),
    (9, 18.00, '2026-11-01');