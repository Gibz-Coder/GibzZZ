use laravel::config::Section;

#[derive(Clone, Section)]
pub struct Deployment {
    #[env("TRUST_IIS_LOOPBACK")]
    pub trust_iis_loopback: Option<bool>,
}

#[derive(Debug, Clone, Section)]
pub struct Sentry {
    #[env("SENTRY_DSN")]
    pub dsn: Option<String>,
}

#[derive(Clone, Section)]
pub struct Bootstrap {
    #[env("INITIAL_ADMIN_ID")]
    pub id: Option<String>,
    #[env("INITIAL_ADMIN_NAME")]
    pub name: Option<String>,
    #[env("INITIAL_ADMIN_GENDER")]
    pub gender: Option<String>,
    #[env("INITIAL_ADMIN_DEPARTMENT")]
    pub department: Option<String>,
    #[env("INITIAL_ADMIN_PROCESS")]
    pub process: Option<String>,
    #[env("INITIAL_ADMIN_PASSWORD")]
    pub password: Option<String>,
}
