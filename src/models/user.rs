use laravel::auth::{Authenticatable, RememberToken};
use laravel::hash::PasswordHash;
use laravel::model::{Faker, IntoCreate, create, factory, model};
use laravel::time::Timestamp;

#[model]
#[derive(Authenticatable)]
pub struct User {
    pub id: u64,
    #[auth(username)]
    pub employee_id: String,
    pub role_id: Option<u64>,
    pub name: String,
    pub gender: Option<String>,
    pub email: Option<String>,
    pub login_method: String,
    pub department: Option<String>,
    pub process: Option<String>,
    pub group: Option<String>,
    pub tribe: Option<String>,
    pub bio: Option<String>,
    pub active: bool,
    #[default]
    pub pending_approval: bool,
    #[default]
    pub must_change_password: bool,
    #[serde(skip)]
    pub reset_requested_at: Option<Timestamp>,
    #[serde(skip)]
    pub reset_approved_at: Option<Timestamp>,
    #[default]
    #[serde(skip)]
    pub reset_window_minutes: i64,
    pub avatar: Option<String>,
    #[serde(skip)]
    pub password: PasswordHash,
    #[serde(skip)]
    pub remember_token: Option<RememberToken>,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
}

#[factory(User)]
pub struct UserFactory;

impl UserFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<User> {
        create!(User {
            name: fake.name(),
            email: fake.unique().email(),
            employee_id: fake.alphanumeric(8),
            active: true,
            login_method: "id,email",
            password: "password",
        })
    }
}

impl From<&User> for laravel::mail::Address {
    fn from(user: &User) -> Self {
        laravel::mail::Address::new(user.email.as_deref().unwrap_or_default()).with_name(&user.name)
    }
}
