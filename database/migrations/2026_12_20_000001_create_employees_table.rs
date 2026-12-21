use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("employees", |t| {
            t.id();
            t.string("employee_id").unique();
            t.string("employee_name");
            for col in ["process", "department", "position"] {
                t.string(col).nullable();
            }
            t.string("gender").length(10).nullable();
            t.date("date_hired").nullable();
            t.timestamps();
        })
        .await
}
