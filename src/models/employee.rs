use laravel::model::model;
use laravel::time::{Timestamp, civil::Date};
#[model]
pub struct Employee {
    pub id: u64,
    pub employee_id: String,
    pub employee_name: String,
    pub process: Option<String>,
    pub department: Option<String>,
    pub position: Option<String>,
    pub gender: Option<String>,
    pub date_hired: Option<Date>,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
}
