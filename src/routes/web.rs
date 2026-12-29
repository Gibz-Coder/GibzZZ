use crate::http::handlers::{administration, operations_command_center};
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
        route
            .get("/forgot-password/employees/{id}", passwords::show)
            .middleware(Throttle::per_minute(10).bucket("reset-lookup"));
        route.get("/forgot-password", passwords::show_forgot_password);
        route
            .post("/forgot-password", passwords::store)
            .middleware(Throttle::per_minute(5).bucket("forgot"));
        route.get("/reset-password", passwords::edit);
        route
            .post("/reset-password", passwords::update)
            .middleware(Throttle::per_minute(5).bucket("reset"));
    });
    route.middleware(Authenticate).group(|route| {
        route.get("/administration", administration::index);
        route.get("/administration/directory/{view}", administration::directory::index);
        route.put("/administration/branding", administration::branding::update);
        route
            .post("/administration/roles", administration::roles::store)
            .middleware(Throttle::per_minute(5).bucket("role-confirmation"));
        route.put("/administration/users/{id}/approval", administration::approvals::update);
        route.put("/administration/users/{id}", administration::assignments::update);
        route
            .post("/administration/resets/{id}", administration::resets::store)
            .middleware(Throttle::per_minute(5).bucket("admin-resets"));
        route
            .delete("/administration/resets/{id}", administration::resets::destroy)
            .middleware(Throttle::per_minute(5).bucket("admin-resets"));
        route.get("/dashboard", dashboard::show);
        route.get("/operations-command-center", operations_command_center::show);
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
