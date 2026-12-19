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
async fn editing_profile_preserves_verification_until_email_changes(app: Application) -> laravel::Result<()> {
    let mut user = User::factory().create().await?;
    app.get(PROFILE)
        .acting_as(&user)
        .await
        .assert_ok()
        .assert_inertia()
        .component("Profile")
        .has("user.email")
        .missing("user.password");
    app.patch(PROFILE)
        .acting_as(&user)
        .form([("name", "New Name"), ("email", user.email.as_str())])
        .await
        .assert_redirect_to(PROFILE);
    user.refresh().await?;
    assert_eq!(user.name, "New Name");
    assert!(user.email_verified_at.is_some());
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
    assert_eq!(user.email, "new@example.com");
    assert!(user.email_verified_at.is_none());
    Ok(())
}

#[laravel::test]
async fn email_change_requires_a_unique_address_and_password(app: Application) -> laravel::Result<()> {
    let mut user = User::factory().create().await?;
    let original = user.email.clone();
    let other = User::factory().create().await?;
    for (email, password, field) in [
        (other.email.as_str(), "password", "email"),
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
