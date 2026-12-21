use crate::http::handlers::administration;
use laravel::auth::{Authenticate, RedirectIfAuthenticated};
use laravel::http::middleware::Throttle;
use laravel::prelude::*;

use crate::http::handlers::{appearance, dashboard, passwords, profile, registrations, security, sessions, welcome};

pub fn routes(route: &mut Router) {
    route.get("/", welcome::show);
    route.middleware(RedirectIfAuthenticated).group(|route| {
        route.get("/login", sessions::create);
        route
            .post("/login", sessions::store)
            .middleware(Throttle::per_minute(30).bucket("login"));
        route
            .get("/register/employees/{id}", registrations::show)
            .middleware(Throttle::per_minute(15).bucket("employee-lookup"));
        route.get("/register", registrations::create);
        route
            .post("/register", registrations::store)
            .middleware(Throttle::per_minute(5).bucket("register"));
        route.get("/forgot-password", passwords::show_forgot_password);
        route
            .post("/forgot-password", passwords::send_reset_link)
            .middleware(Throttle::per_minute(5).bucket("forgot"));
        route.get("/reset-password/{token}", passwords::show_reset_password);
        route
            .post("/reset-password", passwords::reset_password)
            .middleware(Throttle::per_minute(5).bucket("reset"));
    });
    route.middleware(Authenticate).group(|route| {
        route.get("/administration", administration::index);
        route.put("/administration/branding", administration::branding::update);
        route.post("/administration/roles", administration::roles::store);
        route.put("/administration/users/{id}/approval", administration::approvals::update);
        route.put("/administration/users/{id}", administration::assignments::update);
        route
            .post("/administration/resets/{id}", administration::resets::store)
            .middleware(Throttle::per_minute(5).bucket("admin-resets"));
        route.get("/dashboard", dashboard::show);
        route.get("/settings/profile", profile::edit);
        route
            .patch("/settings/profile", profile::update)
            .middleware(Throttle::per_minute(10).bucket("profile"));
        route
            .delete("/settings/profile", profile::destroy)
            .middleware(Throttle::per_minute(5).bucket("delete-account"));
        route.get("/settings/security", security::edit);
        route
            .put("/settings/security", security::update)
            .middleware(Throttle::per_minute(5).bucket("update-password"));
        route.get("/settings/appearance", appearance::edit);
        route.post("/logout", sessions::destroy);
    });
    route.fallback(async || laravel::abort(404));
}
