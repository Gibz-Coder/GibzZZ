use app::models::User;
use laravel::testing::prelude::*;

#[laravel::test]
async fn guests_can_view_auth_forms_but_not_the_dashboard(app: Application) {
    for (path, component) in [
        ("/login", "auth/Login"),
        ("/register", "auth/Register"),
        ("/forgot-password", "auth/ForgotPassword"),
    ] {
        app.get(path).await.assert_ok().assert_inertia().component(component);
    }
    app.get("/dashboard").await.assert_redirect_to("/login");
    app.get("/operations-command-center").await.assert_redirect_to("/login");
}

#[laravel::test]
async fn members_can_open_the_operations_command_center(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;
    app.get("/operations-command-center")
        .acting_as(&user)
        .await
        .assert_ok()
        .assert_inertia()
        .component("dashboard/OperationsCommandCenter")
        .equals("user.employee_id", &user.employee_id)
        .equals("user.name", &user.name)
        .equals("user.email", &user.email)
        .missing("user.password")
        .missing("user.remember_token");
    Ok(())
}

#[laravel::test]
async fn registration_uses_directory_and_requires_approval(app: Application) -> laravel::Result<()> {
    use app::models::Employee;
    use laravel::model::create;
    create!(Employee {
        employee_id: "12345678",
        employee_name: "Test User",
        department: "QA",
        process: "Inspection",
        gender: "Female"
    })
    .await?;
    app.get("/register/employees/12345678")
        .await
        .assert_ok()
        .assert_json(json!({"status":"available","employee_name":"Test User"}));
    app.get("/register/employees/99999999")
        .await
        .assert_ok()
        .assert_json(json!({"status":"unavailable","employee_name":null}));
    let mut data = [
        ("employee_id", "99999999"),
        ("name", "Spoofed"),
        ("email", "Test@Example.com"),
        ("password", "Test-pass123!"),
        ("password_confirmation", "Test-pass123!"),
    ];
    app.post("/register")
        .from("/register")
        .form(data)
        .await
        .assert_redirect_back_with_errors(&["employee_id"]);
    data[0].1 = "12345678";
    app.post("/register")
        .form(data)
        .await
        .assert_redirect_to("/login")
        .assert_guest();
    let mut user = User::first_where(User::employee_id.eq("12345678")).await?.unwrap();
    assert_eq!(user.name, "Test User");
    assert_eq!(user.department.as_deref(), Some("QA"));
    assert_eq!(user.email.as_deref(), Some("test@example.com"));
    assert_eq!(user.login_method, "id,email");
    assert!(!user.active);
    app.get("/register/employees/12345678")
        .await
        .assert_ok()
        .assert_json(json!({"status":"registered","employee_name":null}));
    app.post("/register")
        .from("/register")
        .form(data)
        .await
        .assert_redirect_back_with_errors(&["employee_id"]);
    app.post("/login")
        .from("/login")
        .form([("employee_id", "12345678"), ("password", "Test-pass123!")])
        .await
        .assert_guest()
        .assert_redirect_back_with_errors(&["employee_id"]);
    let owner = User::first_where(User::employee_id.eq("90000001")).await?.unwrap();
    assert!(owner.owner());
    let member = User::factory().create().await?;
    let path = format!("/administration/users/{}/approval", user.id);
    app.put(&path).acting_as(&member).await.assert_forbidden();
    app.put(&path)
        .acting_as(&owner)
        .await
        .assert_redirect_to("/administration");
    user.refresh().await?;
    assert!(user.active);
    assert!(!user.pending_approval);
    for login in ["12345678", "TEST@example.com", "TeSt"] {
        app.post("/login")
            .form([("employee_id", login), ("password", "Test-pass123!")])
            .await
            .assert_authenticated_as(&user);
    }
    app.get("/dashboard")
        .acting_as(&user)
        .await
        .assert_ok()
        .assert_inertia()
        .component("dashboard/Index")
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
            ("employee_id", "23456789"),
            ("email", "test@example.com"),
            ("password", "Test-pass123!"),
            ("password_confirmation", "mismatch"),
        ])
        .await
        .assert_redirect_back_with_errors(&["password"])
        .assert_guest();
}

#[laravel::test]
async fn short_login_requires_a_unique_exact_email_prefix(app: Application) -> laravel::Result<()> {
    let mut first = User::factory().create().await?;
    first.update().email("alex.smith@example.org").await?;
    let login = |name| [("employee_id", name), ("password", "password")];
    app.post("/login")
        .form(login("Alex.Smith"))
        .await
        .assert_authenticated_as(&first);
    let mut second = User::factory().create().await?;
    second.update().email("alex.smith@example.net").await?;
    for name in ["alex.smith", "alex", "alex.%"] {
        app.post("/login")
            .from("/login")
            .form(login(name))
            .await
            .assert_redirect_back_with_errors(&["employee_id"])
            .assert_guest();
    }
    app.post("/login")
        .form(login("alex.smith@example.net"))
        .await
        .assert_authenticated_as(&second);
    Ok(())
}

#[laravel::test]
async fn login_checks_credentials(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;
    app.post("/login")
        .from("/login")
        .form([("email", user.email.as_deref().unwrap()), ("password", "wrong")])
        .await
        .assert_redirect_back_with_errors(&["password"])
        .assert_guest();
    app.post("/login")
        .form([
            ("email", user.email.as_deref().unwrap()),
            ("password", "password"),
            ("remember", "1"),
        ])
        .await
        .assert_redirect_to("/dashboard")
        .assert_authenticated_as(&user);
    Ok(())
}

#[laravel::test]
async fn employee_reset_requires_hire_date_approval_and_first_login_change(app: Application) -> laravel::Result<()> {
    use app::models::Employee;
    use laravel::model::create;
    let owner = User::first_where(User::employee_id.eq("90000001")).await?.unwrap();
    let id = "00123456";
    let date = "2022-09-07";
    create!(Employee {
        employee_id: id,
        employee_name: "Test Member",
        date_hired: date.parse::<laravel::time::civil::Date>()?
    })
    .await?;
    let user = create!(User {
        employee_id: id,
        name: "Test Member",
        login_method: "id",
        active: true,
        password: "original-password"
    })
    .await?;
    let approve = format!("/administration/resets/{}", user.id);
    app.get("/forgot-password/employees/00123456")
        .await
        .assert_json(json!({"name":"Test Member"}));
    app.post(&approve)
        .acting_as(&owner)
        .from("/administration")
        .await
        .assert_redirect_back_with_errors(&["employee_id"]);
    let request = [("employee_id", id), ("date_hired", date)];
    app.post("/forgot-password")
        .from("/forgot-password")
        .form([("employee_id", id), ("date_hired", "2022-09-08")])
        .await
        .assert_redirect_back_with_errors(&["date_hired"]);
    assert!(User::find_or_fail(user.id).await?.reset_requested_at.is_none());
    app.post("/forgot-password")
        .form(request)
        .await
        .assert_redirect_to("/login");
    app.post("/forgot-password")
        .from("/forgot-password")
        .form(request)
        .await
        .assert_redirect_back_with_errors(&["employee_id"]);
    app.post(&approve).acting_as(&user).await.assert_forbidden();
    app.post("/login")
        .form([("employee_id", id), ("password", "original-password")])
        .await
        .assert_authenticated_as(&user);
    app.post(&approve)
        .acting_as(&owner)
        .await
        .assert_redirect_to("/administration");
    let temp = User::find_or_fail(user.id).await?;
    assert!(temp.must_change_password && temp.reset_requested_at.is_none());
    app.get("/reset-password").await.assert_redirect_to("/login");
    let new_password = "New-password123!";
    let change = [
        ("date_hired", date),
        ("password", new_password),
        ("password_confirmation", new_password),
    ];
    app.post("/reset-password")
        .from("/login")
        .form(change)
        .await
        .assert_redirect_back_with_errors(&["date_hired"]);
    let login = app
        .post("/login")
        .form([("employee_id", id), ("password", id), ("remember", "1")])
        .await;
    login
        .assert_session_present("password_change")
        .assert_redirect_to("/reset-password")
        .assert_guest();
    app.get("/dashboard")
        .with_cookies_from(&login)
        .await
        .assert_redirect_to("/login");
    app.get("/reset-password")
        .with_cookies_from(&login)
        .await
        .assert_ok()
        .assert_inertia()
        .component("auth/ResetPassword");
    app.post("/reset-password")
        .with_cookies_from(&login)
        .from("/reset-password")
        .form([("date_hired", date), ("password", id), ("password_confirmation", id)])
        .await
        .assert_redirect_back_with_errors(&["password"]);
    app.post("/reset-password")
        .with_cookies_from(&login)
        .form(change)
        .await
        .assert_redirect_to("/login");
    assert!(!User::find_or_fail(user.id).await?.must_change_password);
    app.post("/login")
        .form([("employee_id", id), ("password", new_password)])
        .await
        .assert_authenticated_as(&user);
    Ok(())
}

#[laravel::test]
async fn id_only_registration_and_bootstrap_owner(app: Application) -> laravel::Result<()> {
    use app::models::Employee;
    use laravel::model::create;
    app.post("/login")
        .form([("employee_id", "90000001"), ("password", "test-only-password")])
        .await
        .assert_authenticated();
    create!(Employee {
        employee_id: "00112233",
        employee_name: "No Mail"
    })
    .await?;
    app.post("/register")
        .form([
            ("employee_id", "00112233"),
            ("email", ""),
            ("password", "Test-pass123!"),
            ("password_confirmation", "Test-pass123!"),
        ])
        .await
        .assert_redirect_to("/login");
    let user = User::first_where(User::employee_id.eq("00112233")).await?.unwrap();
    assert_eq!(user.email, None);
    assert_eq!(user.login_method, "id");
    Ok(())
}

#[laravel::test]
async fn login_discloses_inactive_status_only_after_password_check(app: Application) -> laravel::Result<()> {
    let mut user = User::factory().create().await?;
    for (pending, password, message) in [
        (true, "wrong", "Incorrect password. Please try again."),
        (false, "wrong", "Incorrect password. Please try again."),
        (true, "password", "Your account is pending administrator approval."),
        (
            false,
            "password",
            "Your account is disabled. Contact the program administrator to restore access.",
        ),
    ] {
        user.update().active(false).pending_approval(pending).await?;
        app.post("/login")
            .json(json!({"employee_id":user.email,"password":password}))
            .await
            .assert_status(422)
            .assert_json_path(
                if password == "wrong" {
                    "errors.password.0"
                } else {
                    "errors.employee_id.0"
                },
                message,
            )
            .assert_guest();
    }
    Ok(())
}

#[laravel::test]
async fn login_distinguishes_unknown_id_wrong_password_and_throttling(app: Application) {
    app.post("/login")
        .json(json!({"employee_id":"00000000","password":"wrong"}))
        .await
        .assert_status(422)
        .assert_json_path(
            "errors.employee_id.0",
            "No account found for this employee ID or Knox ID.",
        );
    for _ in 0..5 {
        app.post("/login")
            .json(json!({"employee_id":"90000001","password":"wrong"}))
            .await
            .assert_status(422)
            .assert_json_path("errors.password.0", "Incorrect password. Please try again.")
            .assert_guest();
    }
    app.post("/login")
        .json(json!({"employee_id":"90000001","password":"test-only-password"}))
        .await
        .assert_status(429)
        .assert_json_path_where("errors.employee_id.0", |message: String| {
            message.starts_with("Too many login attempts")
        })
        .assert_guest();
}

#[laravel::test]
async fn expired_temporary_password_does_not_grant_access(app: Application) -> laravel::Result<()> {
    use laravel::model::create;
    use laravel::time::{Dates, ToSpan};
    let id = "00887766";
    create!(User {
        employee_id: id,
        name: "Expired",
        login_method: "id",
        active: true,
        password: id,
        must_change_password: true,
        reset_approved_at: laravel::now().minus(31.minutes()).timestamp()
    })
    .await?;
    app.post("/login")
        .json(json!({"employee_id":id,"password":id}))
        .await
        .assert_status(422)
        .assert_guest()
        .assert_session_missing("password_change")
        .assert_json_path(
            "errors.password.0",
            "Your temporary password expired. Request another reset.",
        );
    Ok(())
}
