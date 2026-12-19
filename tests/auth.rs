use app::models::User;
use laravel::auth::ResetPasswordEmail;
use laravel::mail;
use laravel::testing::prelude::*;

#[laravel::test]
async fn guests_can_view_auth_forms_but_not_the_dashboard(app: Application) {
    for (path, component) in [
        ("/login", "auth/Login"),
        ("/register", "auth/Register"),
        ("/forgot-password", "auth/ForgotPassword"),
        ("/reset-password/token?email=test@example.com", "auth/ResetPassword"),
    ] {
        app.get(path).await.assert_ok().assert_inertia().component(component);
    }
    app.get("/dashboard").await.assert_redirect_to("/login");
}

#[laravel::test]
async fn registration_signs_in_and_normalizes_email(app: Application) -> laravel::Result<()> {
    app.post("/register")
        .form([
            ("name", "Test User"),
            ("email", "Test@Example.com"),
            ("password", "Test-pass123!"),
            ("password_confirmation", "Test-pass123!"),
        ])
        .await
        .assert_redirect_to("/dashboard")
        .assert_authenticated();
    let user = User::query()
        .filter(User::email.eq("test@example.com"))
        .first()
        .await?
        .unwrap();
    app.get("/dashboard")
        .acting_as(&user)
        .await
        .assert_ok()
        .assert_inertia()
        .component("Dashboard")
        .has("user.name")
        .missing("user.password");
    app.get("/login")
        .acting_as(&user)
        .await
        .assert_redirect_to("/dashboard");
    app.post("/logout")
        .acting_as(&user)
        .await
        .assert_redirect_to("/")
        .assert_guest();
    Ok(())
}

#[laravel::test]
async fn registration_requires_matching_passwords(app: Application) {
    app.post("/register")
        .from("/register")
        .form([
            ("name", "Test User"),
            ("email", "test@example.com"),
            ("password", "Test-pass123!"),
            ("password_confirmation", "mismatch"),
        ])
        .await
        .assert_redirect_back_with_errors(&["password"])
        .assert_guest();
}

#[laravel::test]
async fn login_checks_credentials(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;
    app.post("/login")
        .from("/login")
        .form([("email", user.email.as_str()), ("password", "wrong")])
        .await
        .assert_redirect_back_with_errors(&["email"])
        .assert_guest();
    app.post("/login")
        .form([
            ("email", user.email.as_str()),
            ("password", "password"),
            ("remember", "1"),
        ])
        .await
        .assert_redirect_to("/dashboard")
        .assert_authenticated_as(&user);
    Ok(())
}

#[laravel::test]
async fn users_can_reset_their_password(app: Application) -> laravel::Result<()> {
    let mail = mail::fake();
    let user = User::factory().create().await?;
    app.post("/forgot-password")
        .from("/forgot-password")
        .form([("email", user.email.as_str())])
        .await
        .assert_redirect_back_without_errors();
    let emails = mail.queued::<ResetPasswordEmail>();
    let token = &emails[0].mailable().token;
    app.post("/reset-password")
        .form([
            ("token", token.as_str()),
            ("email", user.email.as_str()),
            ("password", "New-password123!"),
            ("password_confirmation", "New-password123!"),
        ])
        .await
        .assert_redirect_to("/login");
    app.post("/login")
        .form([("email", user.email.as_str()), ("password", "New-password123!")])
        .await
        .assert_authenticated_as(&user);
    Ok(())
}
