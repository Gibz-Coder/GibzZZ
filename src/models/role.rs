use super::User;
use laravel::model::{HasMany, model};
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
    #[has_many]
    pub users: HasMany<User>,
}

#[derive(Default, serde::Serialize)]
pub struct Access {
    pub owner: bool,
    pub branding: bool,
    pub directory: bool,
    pub resets: bool,
}
impl User {
    // The initial migration creates the reserved owner role first.
    pub const OWNER_ROLE_ID: u64 = 1;
    pub fn owner(&self) -> bool {
        self.role_id == Some(Self::OWNER_ROLE_ID)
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
        if let Some(id) = self.role_id
            && let Some(r) = Role::find(id).await?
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
