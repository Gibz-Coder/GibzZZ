use crate::models::{Role, User};
use laravel::inertia::{self, Page, props};
use laravel::prelude::*;
use serde_json::json;

pub async fn index(Authenticated(user): Authenticated<User>) -> laravel::Result<Page> {
    let access = user.access().await?;
    if !access.branding && !access.directory && !access.resets {
        laravel::abort!(403);
    }
    let roles = if access.owner {
        Role::query()
            .filter(Role::id.ne(User::OWNER_ROLE_ID))
            .with_count(Role::users)
            .order_by(Role::name.asc())
            .get()
            .await?
    } else {
        Vec::new()
    };
    let mut counts = std::collections::BTreeMap::new();
    if access.owner {
        counts.insert("Member", User::query().filter(User::role_id.is_null()).count().await?);
        counts.insert(
            "Owner",
            User::query()
                .filter(User::role_id.eq(User::OWNER_ROLE_ID))
                .count()
                .await?,
        );
        for role in &roles {
            counts.insert(role.name.as_str(), role.users.count());
        }
    }
    Ok(inertia::render(
        "administration/Index",
        props! {
            user => json!({"name":user.name,"employee_id":user.employee_id,"email":user.email}),
            role_counts => counts,
            roles => &roles
        },
    ))
}

pub mod directory {
    use crate::models::{Role, User};
    use laravel::prelude::*;
    use serde_json::{Value, json};

    #[laravel::query]
    pub struct Filters {
        #[validate(max_length(100))]
        search: Option<String>,
    }

    pub async fn index(
        Authenticated(user): Authenticated<User>,
        Params(view): Params<String>,
        Query(filters): Query<Filters>,
    ) -> laravel::Result<Json<Value>> {
        let access = user.access().await?;
        let resets = match view.as_str() {
            "users" if access.directory => false,
            "resets" if access.resets => true,
            _ => laravel::abort!(403),
        };
        let roles = Role::all().await?;
        let mut query = User::query();
        if resets {
            query = query.filter(
                User::reset_requested_at.is_not_null()
                    & User::active.eq(true)
                    & User::pending_approval.eq(false)
                    & User::id.ne(user.id),
            );
            if !access.owner {
                query = query.filter(User::role_id.is_null() | User::role_id.ne(User::OWNER_ROLE_ID));
            }
        }
        if let Some(search) = filters.search.as_deref().map(str::trim).filter(|s| !s.is_empty()) {
            let term = search.to_lowercase();
            let mut matches = User::name.contains(search) | User::employee_id.contains(search);
            if !resets {
                matches |= User::email.contains(search);
            }
            if "member".contains(&term) {
                matches |= User::role_id.is_null();
            }
            for role in roles.iter().filter(|role| role.name.to_lowercase().contains(&term)) {
                matches |= User::role_id.eq(role.id);
            }
            query = query.filter(matches);
        }
        let page = query
            .order_by(User::name.asc())
            .order_by(User::id.asc())
            .paginate(12)
            .await?;
        let members: Vec<_> = page
            .items()
            .iter()
            .map(|member| {
                let role = roles.iter().find(|r| Some(r.id) == member.role_id);
                json!({
                    "id":member.id, "name":member.name,
                    "email":if resets { None } else { member.email.as_ref() },
                    "role":role.map_or("Member", |r| r.name.as_str()),
                    "employee_id":member.employee_id, "active":member.active,
                    "pending_approval":member.pending_approval,
                    "reset_requested_at":member.reset_requested_at.as_ref().filter(|_| resets),
                })
            })
            .collect();
        Ok(Json(
            json!({"members": members, "total":page.total(), "pages":page.last_page().max(1)}),
        ))
    }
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
    use laravel::auth::Auth;
    use laravel::hash::Password;
    use laravel::model::create;
    use laravel::prelude::*;
    use laravel::validation::invalid;
    #[laravel::input]
    #[validate(authenticated)]
    pub struct Permissions {
        password: Option<Password>,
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
        auth: Auth<User>,
        Valid(form): Valid<Permissions>,
    ) -> laravel::Result<Redirect> {
        if !user.owner() {
            laravel::abort!(403);
        }
        let Some(password) = &form.password else {
            invalid!(password => "Confirm your current password.");
        };
        auth.confirm_password(password).await?;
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
    use laravel::model::update;
    use laravel::prelude::*;
    use laravel::time::Timestamp;
    use laravel::validation::invalid;

    #[laravel::input]
    #[validate(authenticated)]
    pub struct Approval {
        requested_at: Option<String>,
        #[serde(default)]
        custom: bool,
        #[validate(password, confirmed)]
        password: Option<laravel::hash::Password>,
        require_change: Option<bool>,
        #[validate(min_value(5), max_value(1440))]
        minutes: Option<i64>,
    }

    pub async fn store(
        Authenticated(user): Authenticated<User>,
        Params(id): Params<u64>,
        Valid(form): Valid<Approval>,
    ) -> laravel::Result<Redirect> {
        let (target, requested) = pending_request(&user, id, form.requested_at.as_deref()).await?;
        let require_change = form.require_change.unwrap_or(true);
        let minutes = form.minutes.unwrap_or(30);
        let password = if form.custom {
            let Some(password) = form.password.as_ref() else {
                invalid!(password => "Enter and confirm the custom password.");
            };
            if password.as_str().trim() == target.employee_id {
                invalid!(password => "Choose a custom password different from the employee ID.");
            }
            password.as_str()
        } else {
            if !require_change {
                invalid!(require_change => "An employee ID must be changed at first login.");
            }
            target.employee_id.as_str()
        };
        let pending = User::id.eq(id)
            & User::active.eq(true)
            & User::pending_approval.eq(false)
            & User::reset_requested_at.eq(requested);
        let count = update!(User::query().filter(pending) {
            password: password,
            must_change_password: require_change,
            reset_window_minutes: minutes,
            reset_requested_at: None::<Timestamp>,
            reset_approved_at: require_change.then(|| laravel::now().timestamp())
        })
        .await?;
        if count == 0 {
            invalid!(employee_id => "This request is no longer available.");
        }
        let status = if require_change {
            format!("Reset approved. The employee has {minutes} minutes to change the temporary password.")
        } else {
            "Reset approved. The employee can sign in with the custom password.".to_owned()
        };
        Ok(redirect!(super::index).with("status", status))
    }

    #[laravel::input]
    #[validate(authenticated)]
    pub struct Rejection {
        #[validate(required)]
        requested_at: String,
    }

    pub async fn destroy(
        Authenticated(user): Authenticated<User>,
        Params(id): Params<u64>,
        Valid(form): Valid<Rejection>,
    ) -> laravel::Result<Redirect> {
        let (_, requested) = pending_request(&user, id, Some(&form.requested_at)).await?;
        let pending = User::id.eq(id)
            & User::active.eq(true)
            & User::pending_approval.eq(false)
            & User::reset_requested_at.eq(requested);
        let count = update!(User::query().filter(pending) {
            reset_requested_at: None::<Timestamp>
        })
        .await?;
        if count == 0 {
            invalid!(employee_id => "This request is no longer available.");
        }
        Ok(redirect!(super::index).with("status", "Reset rejected. The current password is unchanged."))
    }

    async fn pending_request(user: &User, id: u64, expected: Option<&str>) -> laravel::Result<(User, Timestamp)> {
        if !user.access().await?.resets || user.id == id {
            laravel::abort!(403);
        }
        let target = User::find_or_fail(id).await?;
        if target.owner() && !user.owner() {
            laravel::abort!(403);
        }
        let Some(requested) = target.reset_requested_at else {
            invalid!(employee_id => "There is no pending reset for this account.");
        };
        if expected.is_some_and(|value| value.parse::<Timestamp>().ok() != Some(requested)) {
            invalid!(employee_id => "This request has changed. Refresh the page before reviewing it again.");
        }
        Ok((target, requested))
    }
}
