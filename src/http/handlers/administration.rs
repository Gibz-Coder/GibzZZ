use crate::models::{Role, User};
use laravel::inertia::{self, Page, props};
use laravel::prelude::*;
use serde_json::json;

pub async fn index(Authenticated(user): Authenticated<User>) -> laravel::Result<Page> {
    let access = user.access().await?;
    if !access.branding && !access.directory && !access.resets {
        laravel::abort!(403);
    }
    let mut roles = Role::all().await?;
    let mut users = Vec::new();
    if access.directory || access.resets {
        for member in User::query().order_by(User::name.asc()).get().await? {
            users.push(json!({
                "id": member.id,
                "name": member.name,
                "email": member.email,
                "role": roles.iter().find(|r|Some(r.id)==member.role_id).map_or("Member",|r|r.name.as_str()),
                "employee_id":member.employee_id,
                "active": member.active,
                "pending_approval":member.pending_approval,
            }));
        }
    }
    roles.retain(|r| access.owner && r.id != User::OWNER_ROLE_ID);
    Ok(inertia::render(
        "Administration",
        props! {
            user => json!({"name":user.name,"employee_id":user.employee_id,"email":user.email}),
            members => users,
            roles => roles
        },
    ))
}

pub mod branding {
    use crate::models::{Brand, User};
    use laravel::model::create;
    use laravel::prelude::*;
    use laravel::validation::invalid;

    #[laravel::input]
    #[validate(authenticated)]
    pub struct Settings {
        #[validate(required, max_length(32))]
        name: String,
        #[validate(required, max_length(64))]
        subtitle: String,
        #[validate(required, max_length(96))]
        tagline: String,
        #[validate(required)]
        palette: String,
        #[validate(required, max_length(65000))]
        logo: String,
        #[validate(required, max_length(240000))]
        banner: String,
        #[validate(required, max_length(65000))]
        logo_light: String,
        #[validate(required, max_length(240000))]
        banner_light: String,
    }

    fn webp(value: &str) -> bool {
        value.strip_prefix("data:image/webp;base64,").is_some_and(|data| {
            data.starts_with("UklGR")
                && data.len() > 24
                && data.len() % 4 == 0
                && data.bytes().all(|c| c.is_ascii_alphanumeric() || b"+/=".contains(&c))
        })
    }

    pub async fn update(
        Authenticated(user): Authenticated<User>,
        Valid(form): Valid<Settings>,
    ) -> laravel::Result<Redirect> {
        if !user.access().await?.branding {
            laravel::abort!(403);
        }
        if !matches!(
            form.palette.as_str(),
            "default" | "blue" | "teal" | "violet" | "amber" | "rose"
        ) {
            invalid!(palette => "Select a supported theme.");
        }
        if form.logo != "/mark.svg" && !webp(&form.logo) {
            invalid!(logo => "Choose a valid logo.");
        }
        if form.banner != "/inspection.png" && !webp(&form.banner) {
            invalid!(banner => "Choose a valid banner.");
        }
        if form.logo_light != "/mark.svg" && !webp(&form.logo_light) {
            invalid!(logo_light => "Choose a valid light logo.");
        }
        if form.banner_light != "/inspection-light.png" && !webp(&form.banner_light) {
            invalid!(banner_light => "Choose a valid light banner.");
        }
        Brand::update_or_create(
            Brand::scope.eq("app"),
            create!(Brand {
                scope: "app",
                name: &form.name,
                subtitle: &form.subtitle,
                tagline: &form.tagline,
                palette: &form.palette,
                logo: &form.logo,
                banner: &form.banner,
                logo_light: Some(form.logo_light),
                banner_light: Some(form.banner_light)
            }),
        )
        .await?;
        Ok(redirect!(super::index).with("status", "System settings saved."))
    }
}

pub mod roles {
    use crate::models::{Role, User};
    use laravel::model::create;
    use laravel::prelude::*;
    use laravel::validation::invalid;
    #[laravel::input]
    #[validate(authenticated)]
    pub struct Permissions {
        #[serde(default)]
        editing: bool,
        #[validate(required, max_length(32))]
        name: String,
        #[serde(default)]
        branding: bool,
        #[serde(default)]
        directory: bool,
        #[serde(default)]
        resets: bool,
    }
    pub async fn store(
        Authenticated(user): Authenticated<User>,
        Valid(form): Valid<Permissions>,
    ) -> laravel::Result<Redirect> {
        if !user.owner() {
            laravel::abort!(403);
        }
        let name = form.name.trim();
        if name.is_empty() || matches!(name.to_ascii_lowercase().as_str(), "owner" | "member") {
            invalid!(name => "Choose a different role name.");
        }
        if !form.editing && Role::first_where(Role::name.eq(name)).await?.is_some() {
            invalid!(name => "This role exists. Use Edit to change its permissions.");
        }
        Role::update_or_create(
            Role::name.eq(name),
            create!(Role {
                name,
                branding: form.branding,
                directory: form.directory,
                resets: form.resets
            }),
        )
        .await?;
        Ok(redirect!(super::index).with("status", "Role permissions saved."))
    }
}

pub mod assignments {
    use crate::models::{Role, User};
    use laravel::prelude::*;
    use laravel::validation::invalid;
    #[laravel::input]
    #[validate(authenticated)]
    pub struct Assignment {
        #[validate(required)]
        role: String,
    }
    pub async fn update(
        Authenticated(user): Authenticated<User>,
        Params(id): Params<u64>,
        Valid(form): Valid<Assignment>,
    ) -> laravel::Result<Redirect> {
        if !user.owner() {
            laravel::abort!(403);
        }
        let mut target = User::find_or_fail(id).await?;
        if target.owner() {
            laravel::abort!(403);
        }
        let role = if form.role == "Member" {
            None
        } else {
            let Some(role) = Role::first_where(Role::name.eq(&form.role))
                .await?
                .filter(|r| r.id != User::OWNER_ROLE_ID)
            else {
                invalid!(role => "Select an existing role.");
            };
            Some(role.id)
        };
        target.update().role_id(role).await?;
        Ok(redirect!(super::index).with("status", "User role updated."))
    }
}

pub mod approvals {
    use crate::models::User;
    use laravel::prelude::*;
    pub async fn update(
        Authenticated(user): Authenticated<User>,
        Params(id): Params<u64>,
    ) -> laravel::Result<Redirect> {
        if !user.owner() {
            laravel::abort!(403);
        }
        let mut target = User::find_or_fail(id).await?;
        let status = if target.pending_approval {
            "Account approved."
        } else {
            "Account enabled."
        };
        target.update().active(true).pending_approval(false).await?;
        Ok(redirect!(super::index).with("status", status))
    }
}

pub mod resets {
    use crate::models::User;
    use laravel::auth::Passwords;
    use laravel::prelude::*;
    pub async fn store(
        Authenticated(user): Authenticated<User>,
        Params(id): Params<u64>,
        passwords: Passwords<User>,
    ) -> laravel::Result<Redirect> {
        if !user.access().await?.resets {
            laravel::abort!(403);
        }
        let target = User::find_or_fail(id).await?;
        let Some(email) = target.email else {
            laravel::validation::invalid!(email => "This account has no email address.");
        };
        passwords.send_reset_link(&email).await?;
        Ok(redirect!(super::index).with(
            "status",
            "Reset link requested. Allow a minute before requesting another.",
        ))
    }
}
