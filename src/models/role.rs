use super::User;
use laravel::model::model;
use laravel::time::Timestamp;

#[model]
pub struct Role {
    pub id: u64,
    pub name: String,
    pub branding: bool,
    pub directory: bool,
    pub resets: bool,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
}

#[derive(Default, serde::Serialize)]
pub struct Access {
    pub owner: bool,
    pub branding: bool,
    pub directory: bool,
    pub resets: bool,
}
impl User {
    pub fn owner(&self) -> bool {
        self.role.as_deref() == Some("Owner")
    }
    pub async fn access(&self) -> laravel::Result<Access> {
        if self.owner() {
            return Ok(Access {
                owner: true,
                branding: true,
                directory: true,
                resets: true,
            });
        }
        if let Some(name) = &self.role
            && let Some(r) = Role::first_where(Role::name.eq(name)).await?
        {
            return Ok(Access {
                owner: false,
                branding: r.branding,
                directory: r.directory,
                resets: r.resets,
            });
        }
        Ok(Access::default())
    }
}
