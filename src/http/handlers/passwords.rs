use super::sessions;
use crate::models::{Employee, User};
use laravel::hash::Password;
use laravel::inertia::{self, Page, props};
use laravel::model::update;
use laravel::prelude::*;
use laravel::rate_limit::{self, Limit};
use laravel::time::Timestamp;
use laravel::validation::invalid;
use serde_json::{Value, json};

pub async fn show_forgot_password() -> Page {
    inertia::render("auth/ForgotPassword", props! {})
}

async fn eligible(id: &str) -> laravel::Result<User> {
    if id.len() == 8
        && id.bytes().all(|b| b.is_ascii_digit())
        && let Some(user) = User::first_where(User::employee_id.eq(id)).await?
        && user.active
        && !user.pending_approval
    {
        return Ok(user);
    }
    invalid!(employee_id => "No active account found. Contact your administrator.");
}

pub async fn show(Params(id): Params<String>) -> laravel::Result<Json<Value>> {
    let user = eligible(&id).await?;
    Ok(Json(json!({"name":user.name})))
}

async fn verify_date(id: &str, date: &str) -> laravel::Result<()> {
    let key = format!("reset-date:{id}");
    if rate_limit::attempt(&key, Limit::per_minute(5)).await?.is_err() {
        invalid!(date_hired => "Too many attempts. Wait a minute before trying again.");
    }
    let employee = Employee::first_where(Employee::employee_id.eq(id)).await?;
    let Some(hired) = employee.and_then(|e| e.date_hired) else {
        invalid!(date_hired => "Hire date unavailable. Contact your administrator.");
    };
    if hired.to_string() != date {
        invalid!(date_hired => "Hire date does not match. Use YYYY-MM-DD.");
    }
    rate_limit::clear(&key).await?;
    Ok(())
}

#[laravel::input]
#[validate(anyone)]
pub struct ForgotPassword {
    #[validate(required, max_length(8))]
    employee_id: String,
    #[validate(required, max_length(10))]
    date_hired: String,
}

pub async fn store(Valid(form): Valid<ForgotPassword>) -> laravel::Result<Redirect> {
    let user = eligible(&form.employee_id).await?;
    verify_date(&user.employee_id, &form.date_hired).await?;
    if valid_approval(&user).is_some() {
        invalid!(employee_id => "Already approved. Use the temporary password issued by your administrator.");
    }
    let eligible = User::id.eq(user.id)
        & User::reset_requested_at.is_null()
        & User::active.eq(true)
        & User::pending_approval.eq(false);
    let count = update!(User::query().filter(eligible) {
        reset_requested_at: laravel::now().timestamp()
    })
    .await?;
    if count == 0 {
        invalid!(employee_id => "A password reset request is already pending.");
    }
    Ok(redirect!(sessions::create).with(
        "status",
        "Request submitted. Contact your administrator for approval before logging in.",
    ))
}

pub fn valid_approval(user: &User) -> Option<Timestamp> {
    user.reset_approved_at.filter(|at| {
        user.active
            && !user.pending_approval
            && user.must_change_password
            && at.as_second() + user.reset_window_minutes * 60 > laravel::now().timestamp().as_second()
    })
}

async fn authorized(session: &Session) -> laravel::Result<Option<(User, Timestamp)>> {
    if let Some((id, approved)) = session.get::<(u64, Timestamp)>("password_change")
        && let Some(user) = User::find(id).await?
        && valid_approval(&user) == Some(approved)
    {
        return Ok(Some((user, approved)));
    }
    Ok(None)
}

pub async fn edit(session: Session) -> laravel::Result<Response> {
    if authorized(&session).await?.is_none() {
        return Ok(redirect!(sessions::create).into_response());
    }
    Ok(inertia::render("auth/ResetPassword", props! {}).into_response())
}

#[laravel::input]
#[validate(anyone)]
pub struct ResetPassword {
    #[validate(required, max_length(10))]
    date_hired: String,
    #[validate(required, password, confirmed)]
    password: Password,
}

pub async fn update(session: Session, Valid(form): Valid<ResetPassword>) -> laravel::Result<Redirect> {
    let Some((user, approved)) = authorized(&session).await? else {
        invalid!(date_hired => "Temporary login expired. Return to login and request a new reset.");
    };
    verify_date(&user.employee_id, &form.date_hired).await?;
    if form.password.as_str() == user.employee_id || laravel::hash::check(&form.password, &user.password).await {
        invalid!(password => "Choose a password different from your employee ID and temporary password.");
    }
    let valid = User::id.eq(user.id)
        & User::reset_approved_at.eq(approved)
        & User::must_change_password.eq(true)
        & User::active.eq(true);
    let changed = update!(User::query().filter(valid) {
        password: &form.password,
        must_change_password: false,
        reset_approved_at: None::<Timestamp>,
        reset_requested_at: None::<Timestamp>
    })
    .await?;
    session.forget("password_change");
    if changed == 0 {
        laravel::abort!(403);
    }
    Ok(redirect!(sessions::create).with("status", "Password changed. Log in with your new password."))
}
