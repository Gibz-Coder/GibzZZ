# Laravel Rust 0.7.0 upgrade checklist

[Documentation index](README.md)

## Windows executable

Run `cargo build --release --locked` and package `target/release/Laravel-Rust.exe` with its matching assets. When upgrading an older installation, update the executable path in the server, worker and scheduled task settings. Preserve the arguments and working directory. Stop the old processes before starting the replacement.

## Prepare

This project moved from 0.4.0 to exactly 0.7.0 with SQLite, Redis and SQS support retained. Build the locked Rust application and the matching frontend together. Keep the previous executable, assets and configuration for rollback. Test the package against a private copy of each installation before cutover. Do not copy development data or credentials into a deployment.

1. Stop writers, workers and the scheduler for the cutover. Make a consistent database backup and verify SQLite integrity and foreign keys. Back up the current installation including its private environment and encryption key.
2. Review `Laravel-Rust.exe migrate:status`. A current 0.4 installation with the consolidated schema should have only the new workflow migration pending. Older installations must also check the [existing schema transition](admin/administration.md). A historical entry marked ran, not registered is not a pending migration. Investigate mismatches before changing the ledger.
3. Keep the existing database and environment. Run `Laravel-Rust.exe migrate --force` from the application directory after validating the pending list. The workflow migration adds five tables in one framework macro. Never run migrate:fresh on existing data. Verify row values, integrity, foreign keys and migration status again.
4. Restart the application and existing workers using the new executable. Verify `/api/version`, login by ID and Knox ID, account settings, role counts and password confirmation, reset approval and rejection. Verify the browser loads local assets without Internet access.
5. If checks fail, stop writes and restore the matching backup, executable, assets and configuration together. Verify the restored service before allowing writes. Reconcile new activity before restoring an older backup.

## IIS and assets

Leave `TRUST_IIS_LOOPBACK=false` for direct access. Set it to true only when ARR connects from 127.0.0.1 or ::1, the backend listener is restricted to loopback and IIS overwrites untrusted forwarded values. Preserve the public Host, supply the original protocol and client IP, and disable the client TCP port in the forwarded address. Check the effective HTTPS redirects and rate limits from two authorized clients. Restart after environment changes.

Keep `ASSET_URL` unset for the standard offline installation. Version 0.7 honors it at runtime. A configured internal asset origin must serve the same public/build files. Keep APP_URL equal to the public browser origin. If SQS is used, verify SQS_REGION because it now overrides AWS_DEFAULT_REGION.

## Language and recovery

APP_LOCALE and APP_FALLBACK_LOCALE default to en. Login errors use English source keys. Supply reviewed local language JSON catalogs under lang and include them when deploying a translated installation. The React interface remains English.

The schedule lists workflow:recover every five minutes. To run scheduled tasks, configure the server scheduler to invoke `Laravel-Rust.exe schedule:run` once per minute with the application directory as its working directory. Check `Laravel-Rust.exe schedule:list` for all scheduled tasks first. Keep a queue worker running for queued workflow jobs. The framework waits until a run is at least 15 minutes overdue for delayed recovery. This does not create reports or automatically start a scheduler.
