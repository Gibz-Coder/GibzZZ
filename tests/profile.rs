use app::models::User;
use laravel::testing::prelude::*;

const PROFILE: &str = "/settings/profile";

#[laravel::test]
async fn profile_requires_authentication(app: Application) {
    app.get(PROFILE).await.assert_redirect_to("/login");
    app.patch(PROFILE).await.assert_redirect_to("/login");
    app.delete(PROFILE).await.assert_redirect_to("/login");
}

#[laravel::test]
async fn editing_profile_keeps_login_method_in_sync(app: Application) -> laravel::Result<()> {
    let mut user = User::factory().create().await?;
    app.get(PROFILE)
        .acting_as(&user)
        .await
        .assert_ok()
        .assert_inertia()
        .component("settings/Profile")
        .has("user.email")
        .missing("user.password");
    app.patch(PROFILE)
        .acting_as(&user)
        .form([("name", "New Name"), ("email", user.email.as_deref().unwrap())])
        .await
        .assert_redirect_to(PROFILE);
    user.refresh().await?;
    assert_eq!(user.name, "New Name");
    assert_eq!(user.login_method, "id,email");
    app.patch(PROFILE)
        .acting_as(&user)
        .form([
            ("name", "New Name"),
            ("email", "New@example.com"),
            ("current_password", "password"),
        ])
        .await
        .assert_redirect_to(PROFILE);
    user.refresh().await?;
    assert_eq!(user.email.as_deref(), Some("new@example.com"));
    assert_eq!(user.login_method, "id,email");
    app.patch(PROFILE)
        .acting_as(&user)
        .form([("name", "New Name"), ("email", ""), ("current_password", "password")])
        .await
        .assert_redirect_to(PROFILE);
    user.refresh().await?;
    assert_eq!(user.email, None);
    assert_eq!(user.login_method, "id");
    Ok(())
}

#[laravel::test]
async fn email_change_requires_a_unique_address_and_password(app: Application) -> laravel::Result<()> {
    let mut user = User::factory().create().await?;
    let original = user.email.clone();
    let other = User::factory().create().await?;
    for (email, password, field) in [
        (other.email.as_deref().unwrap(), "password", "email"),
        ("new@example.com", "wrong", "current_password"),
        ("new@example.com", "", "current_password"),
    ] {
        app.patch(PROFILE)
            .from(PROFILE)
            .acting_as(&user)
            .form([("name", "New Name"), ("email", email), ("current_password", password)])
            .await
            .assert_redirect_back_with_errors(&[field]);
    }
    user.refresh().await?;
    assert_eq!(user.email, original);
    Ok(())
}

#[laravel::test]
async fn deleting_an_account_requires_the_password_and_ends_the_session(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;
    app.delete(PROFILE)
        .from(PROFILE)
        .acting_as(&user)
        .form([("password", "wrong")])
        .await
        .assert_redirect_back_with_errors(&["password"]);
    app.assert_model_exists(&user).await;
    app.delete(PROFILE)
        .acting_as(&user)
        .form([("password", "password")])
        .await
        .assert_redirect_to("/")
        .assert_guest();
    app.assert_model_missing(&user).await;
    Ok(())
}
