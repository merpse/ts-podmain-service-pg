CREATE TABLE IF NOT EXISTS weather_observations (
  id SERIAL PRIMARY KEY,
  city TEXT NOT NULL,
  country TEXT NOT NULL,
  condition TEXT NOT NULL,
  temperature_c NUMERIC(4, 1) NOT NULL,
  observed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO weather_observations (city, country, condition, temperature_c, observed_at)
VALUES
  ('Manila', 'Philippines', 'Partly Cloudy', 31.2, NOW() - INTERVAL '30 minutes'),
  ('Tokyo', 'Japan', 'Clear', 27.8, NOW() - INTERVAL '45 minutes'),
  ('London', 'United Kingdom', 'Rain', 18.4, NOW() - INTERVAL '60 minutes'),
  ('Sydney', 'Australia', 'Sunny', 22.9, NOW() - INTERVAL '20 minutes'),
  ('New York', 'United States', 'Cloudy', 24.1, NOW() - INTERVAL '35 minutes');
