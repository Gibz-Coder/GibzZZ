use crate::models::{Employee, User};
use laravel::hash::Password;
use laravel::inertia::{self, Page, props};
use laravel::model::create;
use laravel::prelude::*;
use laravel::validation::invalid;
use serde_json::{Value, json};

pub async fn create() -> Page {
    inertia::render("auth/Register", props! {})
}

pub async fn show(Params(id): Params<String>) -> laravel::Result<Json<Value>> {
    if id.len() != 8 || !id.bytes().all(|c| c.is_ascii_digit()) {
        laravel::abort!(404);
    }
    if User::first_where(User::employee_id.eq(&id)).await?.is_some() {
        return Ok(Json(json!({"status":"registered","employee_name":null})));
    }
    let result = match Employee::first_where(Employee::employee_id.eq(id)).await? {
        Some(employee) => json!({"status":"available","employee_name":employee.employee_name}),
        None => json!({"status":"unavailable","employee_name":null}),
    };
    Ok(Json(result))
}

#[laravel::input]
#[validate(anyone)]
pub struct SignUp {
    #[validate(required, max_length(8), unique(User::employee_id).message("This employee ID is already registered."))]
    employee_id: String,
    #[transform(lowercase)]
    #[validate(email, max_length(255), unique(User::email))]
    email: Option<String>,
    #[validate(required, password, confirmed)]
    password: Password,
}

pub async fn store(Valid(form): Valid<SignUp>) -> laravel::Result<Redirect> {
    let Some(employee) = Employee::first_where(Employee::employee_id.eq(&form.employee_id)).await? else {
        invalid!(employee_id => "This employee ID is unavailable. Contact the program administrator.");
    };
    let method = if form.email.is_some() { "id,email" } else { "id" };
    create!(User {
        employee_id: employee.employee_id,
        name: employee.employee_name,
        gender: employee.gender,
        department: employee.department,
        process: employee.process,
        email: form.email,
        login_method: method,
        active: false,
        pending_approval: true,
        password: &form.password,
    })
    .await?;
    Ok(redirect!(super::sessions::create).with(
        "status",
        "Account created. An administrator must approve it before you can log in.",
    ))
}
