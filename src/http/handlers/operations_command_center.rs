use laravel::inertia::{self, Page, props};
use laravel::prelude::*;

use crate::models::User;

pub async fn show(Authenticated(user): Authenticated<User>) -> Page {
    inertia::render(
        "dashboard/OperationsCommandCenter",
        props! { user => serde_json::json!({"name": user.name, "employee_id": user.employee_id, "email": user.email}) },
    )
}
