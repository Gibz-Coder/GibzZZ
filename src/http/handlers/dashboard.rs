use crate::models::User;
use laravel::inertia::{self, Page, props};
use laravel::prelude::*;

#[laravel::auth::page(home)]
pub async fn show(Authenticated(user): Authenticated<User>) -> Page {
    inertia::render(
        "Dashboard",
        props! { user => serde_json::json!({"name":user.name,"email":user.email}) },
    )
}
