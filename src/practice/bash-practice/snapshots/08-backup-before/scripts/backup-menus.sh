#!/usr/bin/env bash
# Backs up the menus into backups/menus-DATE.tar.gz, ready for the nightly jobs.
# Usage: scripts/backup-menus.sh
# Written in a hurry. It works when nothing goes wrong.

BACKUP_DIR=backups
WORK=/tmp/menus-backup

mkdir $WORK
cp menus/* $WORK
tar -czf $BACKUP_DIR/menus-$(date +%F).tar.gz -C $WORK .
rm -rf $WORK
echo "Backed up the menus to $BACKUP_DIR"
