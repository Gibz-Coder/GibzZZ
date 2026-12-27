use laravel::auth::Auth;
use laravel::hash::Password;
use laravel::inertia::{self, Inertia, Page, props};
use laravel::prelude::*;
use laravel::validation::invalid;

use crate::models::User;

pub async fn edit(Authenticated(user): Authenticated<User>) -> Page {
    inertia::render(
        "settings/Profile",
        props! {user=>serde_json::json!({"name":user.name,"employee_id":user.employee_id,"email":user.email})},
    )
}

#[laravel::input]
#[validate(authenticated)]
pub struct UpdateProfile {
    #[validate(required, max_length(255))]
    name: String,
    #[transform(lowercase)]
    #[validate(email,max_length(255),unique(User::email,ignore = user))]
    email: Option<String>,
    #[validate(current_password)]
    current_password: Option<Password>,
}

pub async fn update(
    Authenticated(mut user): Authenticated<User>,
    Valid(form): Valid<UpdateProfile>,
) -> laravel::Result<Redirect> {
    let changed = user.email != form.email;
    if changed && form.current_password.is_none() {
        invalid!(current_password => "Enter your current password to change your email.");
    }
    let mut update = user.update().name(&form.name);
    if changed {
        update = update
            .login_method(if form.email.is_some() { "id,email" } else { "id" })
            .email(form.email);
    }
    update.await?;
    Ok(redirect!(edit).with("status", "Profile updated."))
}

#[laravel::input]
#[validate(authenticated)]
pub struct DeleteAccount {
    #[validate(required, current_password)]
    password: Password,
}

pub async fn destroy(
    Authenticated(user): Authenticated<User>,
    auth: Auth<User>,
    inertia: Inertia,
    _form: Valid<DeleteAccount>,
) -> laravel::Result<Redirect> {
    if user.owner() {
        invalid!(password => "The platform owner cannot be deleted.");
    }
    auth.logout().await?;
    user.delete().await?;
    inertia.clear_history();
    Ok(Redirect::to("/"))
}
