use laravel::db::Transaction;
use laravel::hash::{self, Password};

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    let config = laravel::config();
    let secret = config.section::<crate::config::services::Bootstrap>();
    let employee_id = secret
        .id
        .as_deref()
        .filter(|id| id.len() == 8 && id.bytes().all(|b| b.is_ascii_digit()))
        .ok_or_else(|| std::io::Error::other("Set INITIAL_ADMIN_ID to an eight-digit employee ID."))?;
    let name = secret
        .name
        .as_deref()
        .map(str::trim)
        .filter(|n| !n.is_empty())
        .ok_or_else(|| std::io::Error::other("Set INITIAL_ADMIN_NAME before the initial migration."))?;
    let gender = secret.gender.as_deref();
    let department = secret.department.as_deref();
    let process = secret.process.as_deref();
    let password = secret.password.as_deref().filter(|s| s.len() >= 8).ok_or_else(|| {
        std::io::Error::other("Set INITIAL_ADMIN_PASSWORD before the initial migration (8+ characters).")
    })?;
    let hash = hash::make(&Password::from(password)).await?;
    tx.schema()
        .create("roles", |t| {
            t.id();
            t.string("name").unique();
            t.boolean("branding");
            t.boolean("directory");
            t.boolean("resets");
            t.timestamps();
        })
        .await?;

    tx.query("INSERT INTO roles (name,branding,directory,resets,created_at,updated_at) VALUES ('Owner',true,true,true,CURRENT_TIMESTAMP,CURRENT_TIMESTAMP)").statement().await?;
    tx.schema()
        .create("users", |t| {
            t.id();
            t.string("employee_id").unique();
            t.foreign_id("role_id").nullable().constrained();
            t.string("name");
            t.string("gender").length(10).nullable();
            t.string("email").nullable().unique();
            t.string("password");
            t.string("login_method").length(8).default("id");
            for col in ["department", "process", "group", "tribe"] {
                t.string(col).nullable();
            }
            t.text("bio").nullable();
            t.boolean("active").default(true);
            t.boolean("pending_approval").default(false);
            t.boolean("must_change_password").default(false);
            t.timestamp("reset_requested_at").nullable();
            t.timestamp("reset_approved_at").nullable();
            t.integer("reset_window_minutes").default(30);
            t.medium_text("avatar").nullable();
            t.remember_token();
            t.timestamps();
        })
        .await?;
    let password_hash = hash.as_str();
    laravel::db::query!(tx, "INSERT INTO users (employee_id,role_id,name,gender,department,process,password,created_at,updated_at)
        SELECT {employee_id},id,{name},{gender},{department},{process},{password_hash},CURRENT_TIMESTAMP,CURRENT_TIMESTAMP FROM roles WHERE name='Owner'")
        .statement().await?;
    Ok(())
}
