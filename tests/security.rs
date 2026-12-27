use app::models::User;
use laravel::testing::prelude::*;

const SECURITY: &str = "/settings/security";

#[laravel::test]
async fn settings_require_a_session(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;
    for (path, page) in [
        (SECURITY, "settings/Security"),
        ("/settings/appearance", "settings/Appearance"),
    ] {
        app.get(path).await.assert_redirect_to("/login");
        app.get(path)
            .acting_as(&user)
            .await
            .assert_ok()
            .assert_inertia()
            .component(page)
            .has("user.email")
            .missing("user.password");
    }
    app.put(SECURITY).await.assert_redirect_to("/login");
    Ok(())
}

#[laravel::test]
async fn password_change_requires_current_password_and_confirmation(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;
    for (current, confirmation, field) in [
        ("wrong", "New-password123!", "current_password"),
        ("password", "different", "password"),
    ] {
        app.put(SECURITY)
            .acting_as(&user)
            .from(SECURITY)
            .form([
                ("current_password", current),
                ("password", "New-password123!"),
                ("password_confirmation", confirmation),
            ])
            .await
            .assert_redirect_back_with_errors(&[field]);
    }
    app.post("/login")
        .form([("email", user.email.as_deref().unwrap()), ("password", "password")])
        .await
        .assert_authenticated_as(&user);
    Ok(())
}

#[laravel::test]
async fn password_change_keeps_current_session_and_replaces_credentials(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;
    app.put(SECURITY)
        .acting_as(&user)
        .form([
            ("current_password", "password"),
            ("password", "New-password123!"),
            ("password_confirmation", "New-password123!"),
        ])
        .await
        .assert_redirect_to(SECURITY)
        .assert_authenticated_as(&user);
    app.post("/login")
        .from("/login")
        .form([("email", user.email.as_deref().unwrap()), ("password", "password")])
        .await
        .assert_redirect_back_with_errors(&["password"]);
    app.post("/login")
        .form([
            ("email", user.email.as_deref().unwrap()),
            ("password", "New-password123!"),
        ])
        .await
        .assert_authenticated_as(&user);
    Ok(())
}
