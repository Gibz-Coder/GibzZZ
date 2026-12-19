use crate::models::User;
use laravel::inertia::{self, Page, props};
use laravel::prelude::*;

pub async fn show(user: Option<Authenticated<User>>) -> Page {
    inertia::render("Welcome", props! { authenticated => user.is_some() })
}
