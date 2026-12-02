-- Add the display fields used by the CampusConnect event experience.
-- Safe to apply to an existing database; existing registrations are preserved.
ALTER TABLE events ADD COLUMN IF NOT EXISTS category TEXT;
ALTER TABLE events ADD COLUMN IF NOT EXISTS description TEXT;
ALTER TABLE events ADD COLUMN IF NOT EXISTS event_date TIMESTAMPTZ;
ALTER TABLE events ADD COLUMN IF NOT EXISTS location TEXT;
ALTER TABLE events ADD COLUMN IF NOT EXISTS cover_key TEXT;

UPDATE events SET
    category = COALESCE(category, 'AI'),
    description = COALESCE(description, 'Bring an idea, meet your future teammates, and build a small AI project in one evening.'),
    event_date = COALESCE(event_date, '2026-12-12 17:30:00+05:30'::timestamptz),
    location = COALESCE(location, 'Innovation Lab · Block C'),
    cover_key = COALESCE(cover_key, 'ai')
WHERE title = 'AI Build Night';

UPDATE events SET
    category = COALESCE(category, 'Robotics'),
    description = COALESCE(description, 'Design, wire, and test a tiny rover with the campus robotics crew.'),
    event_date = COALESCE(event_date, '2026-12-17 16:00:00+05:30'::timestamptz),
    location = COALESCE(location, 'Robotics Studio · Engineering Wing'),
    cover_key = COALESCE(cover_key, 'robotics')
WHERE title = 'Robotics Sprint';

UPDATE events SET
    category = COALESCE(category, 'Open Source'),
    description = COALESCE(description, 'Pair with a maintainer and make your first open source contribution.'),
    event_date = COALESCE(event_date, '2027-01-09 11:00:00+05:30'::timestamptz),
    location = COALESCE(location, 'Library Collaboration Hub'),
    cover_key = COALESCE(cover_key, 'opensource')
WHERE title = 'Open Source Jam';
