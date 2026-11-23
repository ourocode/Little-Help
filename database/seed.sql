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