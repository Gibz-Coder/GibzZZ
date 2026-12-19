use laravel::model::model;
use laravel::time::Timestamp;
use serde_json::{Value, json};
#[model]
pub struct Brand {
    pub id: u64,
    pub scope: String,
    pub name: String,
    pub subtitle: String,
    pub tagline: String,
    pub palette: String,
    pub logo: String,
    pub banner: String,
    pub logo_light: Option<String>,
    pub banner_light: Option<String>,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
}
impl Brand {
    pub async fn current() -> laravel::Result<Value> {
        Ok(match Self::first_where(Self::scope.eq("app")).await? {
            Some(b) => {
                json!({
                    "name": b.name, "subtitle": b.subtitle, "tagline": b.tagline, "palette": b.palette,
                    "logo": b.logo, "banner": b.banner,
                    "logo_light": b.logo_light.as_deref().unwrap_or(&b.logo),
                    "banner_light": b.banner_light.as_deref().unwrap_or(match b.banner.as_str() {
                        "/inspection.png" => "/inspection-light.png",
                        custom => custom,
                    }),
                })
            }
            None => {
                json!({"name":"AOI-OPS","subtitle":"MLCC Visual Inspection","tagline":"Operations Platform","palette":"default","logo":"/mark.svg","banner":"/inspection.png","logo_light":"/mark.svg","banner_light":"/inspection-light.png"})
            }
        })
    }
}
