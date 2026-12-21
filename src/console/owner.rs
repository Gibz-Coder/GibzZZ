use crate::models::User;
use laravel::console::{Console, command};

/// Grant owner access to an existing account after checking its identity.
#[command("admin:grant-owner")]
async fn grant_owner(console: &mut Console) -> laravel::Result<()> {
    let email = console.ask("Account email").required(true).await?;
    let Some(mut user) = User::first_where(User::email.eq(email.trim().to_lowercase())).await? else {
        console.line("No matching account.");
        return Ok(());
    };
    console.line(format!("Account #{} ({})", user.id, email));
    if console.confirm("Grant full platform access?").default(false).await? {
        user.update()
            .role_id(User::OWNER_ROLE_ID)
            .active(true)
            .pending_approval(false)
            .await?;
        console.success("Owner access granted.");
    }
    Ok(())
}
