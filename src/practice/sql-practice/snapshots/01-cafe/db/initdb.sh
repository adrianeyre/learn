#!/bin/sh
# Run by the postgres image the first time the server starts, while its data folder is still empty.
set -e
psql --quiet --no-psqlrc --set ON_ERROR_STOP=1 --username postgres --dbname postgres --file /learn-cafe/build.sql
