use crate::models::Employee;
use calamine::{DataType, Reader, Xlsx, open_workbook};
use laravel::db::seeder;
use laravel::model::row;
use std::{collections::HashSet, io};

#[seeder(default, without_events)]
pub async fn database() -> laravel::Result<()> {
    let mut book: Xlsx<_> = open_workbook("database/seeders/employee.xlsx").map_err(io::Error::other)?;
    let sheet = book.worksheet_range("employee").map_err(io::Error::other)?;
    let mut records = sheet.rows();
    let headers = records
        .next()
        .ok_or_else(|| io::Error::other("Missing employee headers"))?;
    let expected = [
        "employee_id",
        "employee_name",
        "process",
        "department",
        "position",
        "gender",
        "date_hired",
    ];
    if !headers.iter().skip(1).take(7).map(|cell| cell.to_string()).eq(expected) {
        return Err(io::Error::other("Unexpected employee.xlsx headers in B1:H1").into());
    }
    let mut seen = HashSet::new();
    let mut rows = Vec::new();
    for (i, cells) in records.enumerate() {
        if cells.iter().all(DataType::is_empty) {
            continue;
        }
        let text = |n: usize| {
            cells
                .get(n)
                .map(|v| v.to_string().trim().to_owned())
                .filter(|s| !s.is_empty())
        };
        let invalid = || io::Error::other(format!("Invalid or duplicate employee record on row {}", i + 2));
        let id = text(1).ok_or_else(invalid)?;
        if id.len() != 8 || !id.bytes().all(|c| c.is_ascii_digit()) || !seen.insert(id.clone()) {
            return Err(invalid().into());
        }
        let name = text(2).ok_or_else(invalid)?;
        let date: Option<laravel::time::civil::Date> = match text(7) {
            None => None,
            Some(value) => Some(
                cells[7]
                    .as_date()
                    .map(|d| d.to_string())
                    .unwrap_or(value)
                    .parse()
                    .map_err(|_| invalid())?,
            ),
        };
        rows.push(row!(Employee {
            employee_id: id,
            employee_name: name,
            process: text(3),
            department: text(4),
            position: text(5),
            gender: text(6),
            date_hired: date
        }));
    }
    if rows.is_empty() {
        return Err(io::Error::other("Empty employee directory").into());
    }
    Employee::upsert(
        rows,
        [Employee::employee_id],
        (
            Employee::employee_name,
            Employee::process,
            Employee::department,
            Employee::position,
            Employee::gender,
            Employee::date_hired,
        ),
    )
    .await?;
    Ok(())
}
