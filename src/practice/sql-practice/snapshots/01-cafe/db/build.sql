-- Builds the café database from nothing. Run by initdb.sh the first time the server starts, and by reset.sh.
-- It puts the whole server back as it started: every other database and every role you made are dropped.
\set ON_ERROR_STOP on
SET client_min_messages = warning;

-- Databases and roles made in the Lessons (Users, Roles & Permissions; Backup & Restore).
SELECT format('DROP DATABASE %I WITH (FORCE)', datname)
FROM pg_database
WHERE datname NOT IN ('postgres', 'template0', 'template1')
\gexec
SELECT format('DROP OWNED BY %I', rolname), format('DROP ROLE %I', rolname)
FROM pg_roles
WHERE rolname !~ '^pg_' AND rolname <> 'postgres'
\gexec
-- Settings changed with ALTER SYSTEM.
SELECT count(*) > 0 AS had_settings FROM pg_file_settings WHERE sourcefile LIKE '%postgresql.auto.conf' \gset
ALTER SYSTEM RESET ALL;
\if :had_settings
  SELECT pg_reload_conf() \g /dev/null
\endif

CREATE DATABASE cafe;
\connect cafe
SET client_min_messages = warning;
\ir schema.sql
\ir data.sql
VACUUM (ANALYZE);
