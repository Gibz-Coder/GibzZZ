# Employee registration

For a new database, supply INITIAL_ADMIN_ID (eight digits), INITIAL_ADMIN_NAME and INITIAL_ADMIN_PASSWORD through the environment before the initial migration. Use a private password of at least eight characters and remove the password variable after migration. The migration creates the active Owner account for the configured employee with ID-only sign-in. Existing installations with the former email-only users schema require a separate, backed-up transition. Running migrate alone will not replay the initial migration.

Copy Excel cells B1:H through the last employee, including the header row. A1:H also works with the leading no column. Paste directly into Notepad so the tab separators and blank cells are preserved. Save as UTF-8 in database/seeders/employee.txt. Verify the extension and format dates as YYYY-MM-DD before copying. Keep names and eight-digit IDs intact.

The text file takes priority. If absent, the importer reads employee.xlsx instead. A malformed text file stops the import. Back up the database before updating the employee directory. On a deployed installation, run this from the folder containing the new executable and the existing .env.

~~~cmd
GibzZZ.exe db:seed --force
~~~

For local development, run the following from the application root.

~~~powershell
cargo run -- migrate
cargo run -- db:seed
~~~

The employee sheet uses columns B through H in this order.

    employee_id  employee_name  process  department  position  gender  date_hired

Use unique eight-digit IDs, storing leading zeroes as text. Hire dates can be Excel dates or ISO dates (YYYY-MM-DD). Seeding updates matching directory entries and inserts new ones. It leaves existing accounts and employees omitted from the file unchanged.

Register with an employee ID. Enter a Knox ID or full email address if needed. The owner must confirm the employee's identity and approve the new account under Administration > Users. Email-free accounts use their employee ID and cannot receive reset links.
