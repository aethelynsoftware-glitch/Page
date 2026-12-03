CREATE TABLE inquiries (
    id uuid PRIMARY KEY,
    name varchar(120) NOT NULL,
    email varchar(254) NOT NULL,
    company varchar(160),
    service varchar(120),
    budget varchar(80),
    message varchar(4000) NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now()
);
