use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("brands", |t| {
            t.id();
            t.string("scope").unique();
            t.string("name");
            t.string("subtitle");
            t.string("palette");
            t.long_text("logo");
            t.long_text("banner");
            t.string("tagline");
            t.timestamps();
        })
        .await
}
