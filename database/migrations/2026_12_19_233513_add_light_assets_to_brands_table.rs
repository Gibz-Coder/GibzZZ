use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.schema().alter("brands", |table| {
        table.long_text("logo_light").nullable();
        table.long_text("banner_light").nullable();
    }).await
}
