-- Create workers table
CREATE TABLE IF NOT EXISTS workers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create services table
CREATE TABLE IF NOT EXISTS services (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  default_price DECIMAL(10, 2) NOT NULL DEFAULT 0,
  is_autre BOOLEAN DEFAULT FALSE,
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create daily_tasks table
CREATE TABLE IF NOT EXISTS daily_tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  date DATE NOT NULL,
  worker_id UUID NOT NULL REFERENCES workers(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(date, worker_id)
);

-- Create task_entries table (services performed in a daily task)
CREATE TABLE IF NOT EXISTS task_entries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  daily_task_id UUID NOT NULL REFERENCES daily_tasks(id) ON DELETE CASCADE,
  service_id UUID NOT NULL REFERENCES services(id) ON DELETE CASCADE,
  quantity INTEGER NOT NULL DEFAULT 0,
  custom_price DECIMAL(10, 2),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Insert default services
INSERT INTO services (id, name, default_price, is_autre, sort_order) VALUES
  (gen_random_uuid(), 'Chambre D', 50, FALSE, 1),
  (gen_random_uuid(), 'Chambre M', 45, FALSE, 2),
  (gen_random_uuid(), 'Chambre C', 40, FALSE, 3),
  (gen_random_uuid(), 'Reception', 60, FALSE, 4),
  (gen_random_uuid(), 'Couloir', 30, FALSE, 5),
  (gen_random_uuid(), 'Autre', 0, TRUE, 999)
ON CONFLICT DO NOTHING;

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_daily_tasks_date ON daily_tasks(date);
CREATE INDEX IF NOT EXISTS idx_daily_tasks_worker_id ON daily_tasks(worker_id);
CREATE INDEX IF NOT EXISTS idx_task_entries_daily_task_id ON task_entries(daily_task_id);
CREATE INDEX IF NOT EXISTS idx_task_entries_service_id ON task_entries(service_id);
