use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.schema().alter("users", |table| {
        table.boolean("pending_approval").default(false);
    }).await?;
    // Before this migration only unapproved registrations were inactive.
    tx.query("UPDATE users SET pending_approval = true WHERE active = false").statement().await?;
    Ok(())
}
