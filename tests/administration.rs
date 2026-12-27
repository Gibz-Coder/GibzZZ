use app::models::{Brand, User};
use laravel::testing::prelude::*;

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
        .form([("password", "password"), ("name", "Supervisor"), ("directory", "1")])
        .await
        .assert_redirect_to("/administration");
    app.put(format!("/administration/users/{}", member.id))
        .acting_as(&owner)
        .form([("role", "Supervisor")])
        .await
        .assert_redirect_to("/administration");
    app.get("/administration")
        .acting_as(&owner)
        .await
        .assert_inertia()
        .equals("role_counts.Supervisor", 1);
    member.refresh().await?;
    app.get("/administration")
        .acting_as(&member)
        .await
        .assert_ok()
        .assert_inertia()
        .component("administration/Index")
        .missing("members");
    app.get("/administration/directory/users?search=supervisor")
        .acting_as(&member)
        .await
        .assert_ok()
        .assert_json_path("total", 1)
        .assert_json_path("members.0.id", member.id);
    app.get("/administration/directory/resets")
        .acting_as(&member)
        .await
        .assert_forbidden();
    app.post(format!("/administration/resets/{}", owner.id))
        .acting_as(&member)
        .await
        .assert_forbidden();
    app.post("/administration/roles")
        .acting_as(&owner)
        .form([
            ("password", "password"),
            ("name", "Supervisor"),
            ("directory", "0"),
            ("editing", "1"),
        ])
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

#[laravel::test]
async fn invalid_reset_options_leave_the_request_pending(app: Application) -> laravel::Result<()> {
    let admin = owner().await?;
    let mut member = User::factory().create().await?;
    member
        .update()
        .employee_id("00112233")
        .reset_requested_at(laravel::now().timestamp())
        .await?;
    let url = format!("/administration/resets/{}", member.id);
    for (payload, field) in [
        (json!({"require_change":false}), "require_change"),
        (json!({"minutes":4}), "minutes"),
        (json!({"minutes":1441}), "minutes"),
        (
            json!({"custom":true,"password":"00112233","password_confirmation":"00112233","require_change":false}),
            "password",
        ),
        (
            json!({"custom":true,"password":"Strong-password1!","password_confirmation":"mismatch"}),
            "password",
        ),
    ] {
        app.post(&url)
            .acting_as(&admin)
            .json(payload)
            .await
            .assert_status(422)
            .assert_invalid(&[field]);
    }
    assert!(User::find_or_fail(member.id).await?.reset_requested_at.is_some());
    Ok(())
}

#[laravel::test]
async fn admins_can_configure_reset_credentials_and_deadlines(app: Application) -> laravel::Result<()> {
    use laravel::time::{Dates, ToSpan};
    let admin = owner().await?;
    let mut member = User::factory().create().await?;
    member
        .update()
        .employee_id("00112233")
        .reset_requested_at(laravel::now().timestamp())
        .await?;
    let url = format!("/administration/resets/{}", member.id);
    app.post(&url)
        .acting_as(&admin)
        .json(json!({"custom":true}))
        .await
        .assert_status(422)
        .assert_invalid(&["password"]);
    let password = "Strong-password1!";
    for required in [true, false] {
        member.update().reset_requested_at(laravel::now().timestamp()).await?;
        app.post(&url)
            .acting_as(&admin)
            .json(json!({
                "custom":true,"password":password,"password_confirmation":password,
                "require_change":required,"minutes":10
            }))
            .await
            .assert_redirect_to("/administration");
        member = User::find_or_fail(member.id).await?;
        assert_eq!(member.must_change_password, required);
        assert_eq!(member.reset_approved_at.is_some(), required);
        assert_eq!(member.reset_window_minutes, 10);
        let login = [("employee_id", "00112233"), ("password", password)];
        if required {
            app.post("/login")
                .form(login)
                .await
                .assert_redirect_to("/reset-password")
                .assert_guest();
            member
                .update()
                .reset_approved_at(laravel::now().minus(11.minutes()).timestamp())
                .await?;
            app.post("/login")
                .from("/login")
                .form(login)
                .await
                .assert_redirect_back_with_errors(&["password"])
                .assert_guest();
        } else {
            app.post("/login").form(login).await.assert_authenticated_as(&member);
        }
    }
    Ok(())
}

#[laravel::test]
async fn rejection_only_clears_the_reviewed_request(app: Application) -> laravel::Result<()> {
    let admin = owner().await?;
    let mut member = User::factory().create().await?;
    let requested = laravel::now().timestamp();
    member.update().reset_requested_at(requested).await?;
    let path = format!("/administration/resets/{}", member.id);
    let requested = User::find_or_fail(member.id).await?.reset_requested_at.unwrap();
    let payload = json!({"requested_at": requested});
    app.delete(&path)
        .acting_as(&member)
        .json(payload.clone())
        .await
        .assert_forbidden();
    app.delete(&path)
        .acting_as(&admin)
        .json(json!({"requested_at":"2020-01-01T00:00:00Z"}))
        .await
        .assert_status(422);
    let before = User::find_or_fail(member.id).await?;
    assert_eq!(before.reset_requested_at, Some(requested));
    app.delete(&path)
        .acting_as(&admin)
        .json(payload.clone())
        .await
        .assert_redirect_to("/administration");
    let after = User::find_or_fail(member.id).await?;
    assert!(after.reset_requested_at.is_none());
    assert!(after.active && !after.must_change_password && after.reset_approved_at.is_none());
    assert_eq!(before.password.as_str(), after.password.as_str());
    app.delete(&path)
        .acting_as(&admin)
        .json(payload)
        .await
        .assert_status(422);
    Ok(())
}

#[laravel::test]
async fn directory_pages_and_search_are_scoped(app: Application) -> laravel::Result<()> {
    let owner = owner().await?;
    for i in 0..13 {
        let mut member = User::factory().create().await?;
        member.update().name(format!("Directory Test {i:02}")).await?;
    }
    app.get("/administration/directory/users?search=directory&page=2")
        .acting_as(&owner)
        .await
        .assert_ok()
        .assert_json_path("total", 13)
        .assert_json_path("members.0.name", "Directory Test 12");
    app.get("/administration/directory/resets")
        .acting_as(&owner)
        .await
        .assert_ok()
        .assert_json_path("total", 0);
    let member = User::factory().create().await?;
    app.get("/administration/directory/users")
        .acting_as(&member)
        .await
        .assert_forbidden();
    Ok(())
}

#[laravel::test]
async fn reset_reviewers_only_receive_eligible_requests(app: Application) -> laravel::Result<()> {
    let mut owner = owner().await?;
    let mut reviewer = User::factory().create().await?;
    let mut member = User::factory().create().await?;
    app.post("/administration/roles")
        .acting_as(&owner)
        .form([("password", "password"), ("name", "Reviewer"), ("resets", "1")])
        .await
        .assert_redirect_to("/administration");
    app.put(format!("/administration/users/{}", reviewer.id))
        .acting_as(&owner)
        .form([("role", "Reviewer")])
        .await
        .assert_redirect_to("/administration");
    reviewer.refresh().await?;
    for user in [&mut owner, &mut reviewer, &mut member] {
        user.update().reset_requested_at(laravel::now().timestamp()).await?;
    }
    app.get("/administration/directory/users")
        .acting_as(&reviewer)
        .await
        .assert_forbidden();
    app.get("/administration/directory/resets")
        .acting_as(&reviewer)
        .await
        .assert_ok()
        .assert_json_path("total", 1)
        .assert_json_path("members.0.id", member.id);
    Ok(())
}

#[laravel::test]
async fn changing_permissions_requires_owner_password(app: Application) -> laravel::Result<()> {
    let owner = owner().await?;
    for password in ["", "wrong"] {
        app.post("/administration/roles")
            .acting_as(&owner)
            .from("/administration")
            .form([("name", "Restricted"), ("directory", "1"), ("password", password)])
            .await
            .assert_redirect_back_with_errors(&["password"]);
    }
    assert!(
        app::models::Role::first_where(app::models::Role::name.eq("Restricted"))
            .await?
            .is_none()
    );
    Ok(())
}
