# Database Migrations

This directory contains database migration files managed by `golang-migrate`.

## Setup

Install golang-migrate:
```bash
# macOS
brew install golang-migrate

# Linux
curl -L https://github.com/golang-migrate/migrate/releases/download/v4.16.2/migrate.linux-amd64.tar.gz | tar xvz
sudo mv migrate /usr/local/bin/migrate

# Or use Go install
go install -tags 'postgres' github.com/golang-migrate/migrate/v4/cmd/migrate@latest
```

## Usage

**Create a new migration:**
```bash
migrate create -ext sql -dir migrations -seq create_organizations_table
```

This creates two files:
- `000001_create_organizations_table.up.sql` (migration)
- `000001_create_organizations_table.down.sql` (rollback)

**Run migrations:**
```bash
migrate -path migrations -database "postgres://rootd:rootd@localhost:5432/rootd?sslmode=disable" up
```

**Rollback last migration:**
```bash
migrate -path migrations -database "postgres://rootd:rootd@localhost:5432/rootd?sslmode=disable" down 1
```

**Check migration version:**
```bash
migrate -path migrations -database "postgres://rootd:rootd@localhost:5432/rootd?sslmode=disable" version
```

## Migration Naming Convention

- Use descriptive names: `create_organizations_table`, `add_index_to_projects`
- Always include both `.up.sql` and `.down.sql` files
- Test migrations in both directions

