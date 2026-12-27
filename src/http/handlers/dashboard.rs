use crate::models::User;
use laravel::inertia::{self, Page, props};
use laravel::prelude::*;

#[laravel::auth::page(home)]
pub async fn show(Authenticated(user): Authenticated<User>) -> Page {
    inertia::render(
        "dashboard/Index",
        props! { user => serde_json::json!({"name":user.name,"employee_id":user.employee_id,"email":user.email}) },
    )
}
