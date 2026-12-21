use laravel::auth::Auth;
use laravel::hash::Password;
use laravel::inertia::{self, Inertia, Page, props};
use laravel::prelude::*;
use laravel::rate_limit::{self, Limit};
use laravel::validation::{ValidRequest, invalid};

use super::dashboard;
use crate::models::User;

#[laravel::auth::page(login)]
pub async fn create() -> Page {
    inertia::render("auth/Login", props! {})
}

#[laravel::input]
#[validate(anyone)]
pub struct Login {
    #[transform(lowercase)]
    #[validate(required, max_length(255))]
    #[serde(alias = "email")]
    employee_id: String,
    #[validate(required)]
    password: Password,
    #[serde(default)]
    remember: bool,
}

pub async fn store(auth: Auth<User>, form: ValidRequest<Login>) -> laravel::Result<Redirect> {
    let login = &form.employee_id;
    let account = if login.len() == 8 && login.bytes().all(|c| c.is_ascii_digit()) {
        User::first_where(User::employee_id.eq(login)).await?
    } else {
        let email = if login.contains('@') {
            User::email.eq(login)
        } else {
            User::email.starts_with(format!("{login}@"))
        };
        let mut matches = User::query().filter(email).limit(2).get().await?;
        if matches.len() > 1 {
            invalid!(employee_id => "Enter your full email address or employee ID.");
        }
        matches.pop().filter(|u| u.login_method == "id,email")
    };
    let Some(account) = account else {
        invalid!(employee_id => "No account found for this employee ID or Knox ID.");
    };
    let key = format!("login:{}|{}", account.employee_id, form.request().ip());
    if let Err(limit) = rate_limit::attempt(&key, Limit::per_minute(5)).await? {
        let seconds = limit.retry_after().as_secs().max(1);
        invalid!(employee_id => format!("Too many login attempts. Try again in {seconds} seconds."));
    }
    let Some(user) = auth.validate(&account.employee_id, &form.password).await? else {
        invalid!(password => "Incorrect password. Please try again.");
    };
    if !user.active {
        if user.pending_approval {
            invalid!(employee_id => "Your account is pending administrator approval.");
        }
        invalid!(employee_id => "Your account is disabled. Contact the program administrator to restore access.");
    }
    auth.login(&user).remember(form.remember).await?;
    rate_limit::clear(&key).await?;
    Ok(Redirect::intended(dashboard::show, ()))
}

pub async fn destroy(auth: Auth<User>, inertia: Inertia) -> laravel::Result<Redirect> {
    auth.logout().await?;
    inertia.clear_history();
    Ok(Redirect::to("/"))
}
