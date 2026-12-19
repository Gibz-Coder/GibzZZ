use laravel::inertia::{self, Page, props};
use laravel::prelude::*;

use crate::models::User;

pub async fn edit(Authenticated(user): Authenticated<User>) -> Page {
    inertia::render(
        "Appearance",
        props! { user => serde_json::json!({"name":user.name,"email":user.email}) },
    )
}
