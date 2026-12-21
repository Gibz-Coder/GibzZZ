use app::models::{Brand, User};
use laravel::testing::prelude::*;
use laravel::{auth::ResetPasswordEmail, mail};

async fn owner() -> laravel::Result<User> {
    let mut user = User::factory().create().await?;
    user.update().role_id(User::OWNER_ROLE_ID).await?;
    Ok(user)
}

#[laravel::test]
async fn members_cannot_grant_themselves_access(app: Application) -> laravel::Result<()> {
    let member = User::factory().create().await?;
    app.get("/administration").await.assert_redirect_to("/login");
    app.get("/administration").acting_as(&member).await.assert_forbidden();
    app.post("/administration/roles")
        .acting_as(&member)
        .form([("name", "Manager"), ("directory", "1")])
        .await
        .assert_forbidden();
    app.put(format!("/administration/users/{}", member.id))
        .acting_as(&member)
        .form([("role", "Owner")])
        .await
        .assert_forbidden();
    Ok(())
}

#[laravel::test]
async fn owner_can_delegate_and_revoke_user_directory_access(app: Application) -> laravel::Result<()> {
    let owner = owner().await?;
    let mut member = User::factory().create().await?;
    app.post("/administration/roles")
        .acting_as(&owner)
        .form([("name", "Supervisor"), ("directory", "1")])
        .await
        .assert_redirect_to("/administration");
    app.put(format!("/administration/users/{}", member.id))
        .acting_as(&owner)
        .form([("role", "Supervisor")])
        .await
        .assert_redirect_to("/administration");
    member.refresh().await?;
    app.get("/administration")
        .acting_as(&member)
        .await
        .assert_ok()
        .assert_inertia()
        .component("Administration")
        .has("members.0.email")
        .missing("members.0.password");
    app.post(format!("/administration/resets/{}", owner.id))
        .acting_as(&member)
        .await
        .assert_forbidden();
    app.post("/administration/roles")
        .acting_as(&owner)
        .form([("name", "Supervisor"), ("directory", "0"), ("editing", "1")])
        .await
        .assert_redirect_to("/administration");
    app.get("/administration").acting_as(&member).await.assert_forbidden();
    Ok(())
}

#[laravel::test]
async fn branding_changes_persist_and_reject_external_assets(app: Application) -> laravel::Result<()> {
    let owner = owner().await?;
    let member = User::factory().create().await?;
    let mut data = [
        ("name", "Optics"),
        ("subtitle", "Inspection"),
        ("tagline", "Operations"),
        ("logo", "/mark.svg"),
        ("banner", "/inspection.png"),
        ("palette", "violet"),
        ("logo_light", "/mark.svg"),
        ("banner_light", "/inspection-light.png"),
    ];
    app.put("/administration/branding")
        .acting_as(&member)
        .form(data)
        .await
        .assert_forbidden();
    assert_eq!(Brand::current().await?["palette"], "default");
    for palette in ["blue", "teal", "violet", "amber", "rose", "default"] {
        data[5].1 = palette;
        app.put("/administration/branding")
            .acting_as(&owner)
            .form(data)
            .await
            .assert_redirect_to("/administration");
        assert_eq!(Brand::current().await?["palette"], palette);
    }
    data[5].1 = "unsupported";
    app.put("/administration/branding")
        .from("/administration")
        .acting_as(&owner)
        .form(data)
        .await
        .assert_redirect_back_with_errors(&["palette"]);
    data[5].1 = "default";
    let image = "data:image/webp;base64,UklGRiIAAABXRUJQVlA4IBYAAAAwAQCdASoBAAEADsD+JaQAA3AAAAAA";
    data[6].1 = image;
    data[7].1 = image;
    app.put("/administration/branding")
        .acting_as(&owner)
        .form(data)
        .await
        .assert_redirect_to("/administration");
    let saved = Brand::current().await?;
    assert_eq!(saved["logo_light"], image);
    assert_eq!(saved["banner_light"], image);
    assert_eq!(saved["logo"], "/mark.svg");
    assert_eq!(saved["banner"], "/inspection.png");
    for index in [6, 7] {
        let mut invalid = data;
        invalid[index].1 = "https://example.com/image.webp";
        app.put("/administration/branding")
            .from("/administration")
            .acting_as(&owner)
            .form(invalid)
            .await
            .assert_redirect_back_with_errors(&[data[index].0]);
    }
    assert_eq!(Brand::current().await?, saved);
    data[3].1 = "https://example.com/other.svg";
    app.put("/administration/branding")
        .from("/administration")
        .acting_as(&owner)
        .form(data)
        .await
        .assert_redirect_back_with_errors(&["logo"]);
    assert_eq!(Brand::current().await?["name"], "Optics");
    app.get("/").await.assert_inertia().has("brand.name");
    Ok(())
}

#[laravel::test]
async fn owners_request_reset_links_for_registered_accounts(app: Application) -> laravel::Result<()> {
    let owner = owner().await?;
    let member = User::factory().create().await?;
    let mail = mail::fake();
    app.post(format!("/administration/resets/{}", member.id))
        .acting_as(&owner)
        .await
        .assert_redirect_to("/administration");
    assert_eq!(mail.queued::<ResetPasswordEmail>().len(), 1);
    Ok(())
}

#[laravel::test]
async fn granting_owner_access_requires_console_confirmation(app: Application) -> laravel::Result<()> {
    let mut member = User::factory().create().await?;
    for confirm in [false, true] {
        app.command("admin:grant-owner")
            .expects_question("Account email", member.email.as_deref().unwrap())
            .expects_confirmation("Grant full platform access?", confirm)
            .await
            .assert_successful();
        member.refresh().await?;
        assert_eq!(member.owner(), confirm);
    }
    Ok(())
}
