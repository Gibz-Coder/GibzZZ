use laravel::inertia::{self, Props, props};
use laravel::prelude::*;

use crate::models::{Access, Brand, User};

pub struct HandleInertiaRequests;

impl inertia::Middleware for HandleInertiaRequests {
    async fn share(&self, request: &Request) -> laravel::Result<Props> {
        let access = match request.user::<User>().await? {
            Some(user) => user.access().await?,
            None => Access::default(),
        };
        let brand = Brand::current().await?;
        Ok(props! {
            brand => &brand,
            access => access,
            name => brand["name"].as_str(),
            status => request.session().ok().and_then(|session| session.get::<String>("status")),
        })
    }

    fn error_page(&self) -> Option<&str> {
        Some("Error")
    }
}
