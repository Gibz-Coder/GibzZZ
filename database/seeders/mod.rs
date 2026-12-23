use crate::models::Employee;
use calamine::{DataType, Reader, Xlsx, open_workbook};
use csv::StringRecord;
use laravel::db::seeder;
use laravel::model::row;
use std::{collections::HashSet, io, path::Path};

const TEXT_FILE: &str = "database/seeders/employee.txt";
const HEADERS: [&str; 7] = [
    "employee_id",
    "employee_name",
    "process",
    "department",
    "position",
    "gender",
    "date_hired",
];

fn text_records(input: impl io::Read) -> io::Result<Vec<StringRecord>> {
    csv::ReaderBuilder::new()
        .delimiter(b'\t')
        .has_headers(false)
        .flexible(true)
        .trim(csv::Trim::All)
        .from_reader(input)
        .records()
        .map(|record| {
            record.map_err(|e| {
                io::Error::other(format!(
                    "Cannot read employee.txt. Save as UTF-8 with tab separators. {e}"
                ))
            })
        })
        .collect()
}

fn records() -> io::Result<Vec<StringRecord>> {
    if Path::new(TEXT_FILE).try_exists()? {
        return text_records(std::fs::File::open(TEXT_FILE)?);
    }
    if !Path::new("database/seeders/employee.xlsx").try_exists()? {
        return Err(io::Error::other(format!(
            "Missing {TEXT_FILE}. Paste Excel columns B:H including headers and save as UTF-8."
        )));
    }
    let mut book: Xlsx<_> = open_workbook("database/seeders/employee.xlsx").map_err(io::Error::other)?;
    let sheet = book.worksheet_range("employee").map_err(io::Error::other)?;
    Ok(sheet
        .rows()
        .map(|cells| {
            cells
                .iter()
                .enumerate()
                .map(|(i, cell)| {
                    if i == 7
                        && let Some(date) = cell.as_date()
                    {
                        return date.to_string();
                    }
                    cell.to_string().trim().to_owned()
                })
                .collect()
        })
        .collect())
}

fn column_offset(headers: &StringRecord) -> io::Result<usize> {
    for offset in 0..=1 {
        if headers.iter().skip(offset).take(7).eq(HEADERS) {
            return Ok(offset);
        }
    }
    Err(io::Error::other(format!(
        "Expected tab-separated headers (optional leading no column): {}",
        HEADERS.join(", ")
    )))
}

#[seeder(default, without_events)]
pub async fn database() -> laravel::Result<()> {
    let mut records = records()?.into_iter();
    let headers = records
        .next()
        .ok_or_else(|| io::Error::other("Missing employee headers"))?;
    let offset = column_offset(&headers)?;
    let mut seen = HashSet::new();
    let mut rows = Vec::new();
    for (i, cells) in records.enumerate() {
        if cells.iter().all(str::is_empty) {
            continue;
        }
        if cells.len() < offset + HEADERS.len() || cells.iter().skip(offset + 7).any(|v| !v.is_empty()) {
            return Err(io::Error::other(format!(
                "Unexpected columns on employee row {}. Copy all seven fields including empty cells.",
                i + 2
            ))
            .into());
        }
        let text = |n: usize| cells.get(offset + n).map(str::to_owned).filter(|s| !s.is_empty());
        let invalid = || io::Error::other(format!("Invalid or duplicate employee record on row {}", i + 2));
        let id = text(0).ok_or_else(invalid)?;
        if id.len() != 8 || !id.bytes().all(|c| c.is_ascii_digit()) || !seen.insert(id.clone()) {
            return Err(invalid().into());
        }
        let name = text(1).ok_or_else(invalid)?;
        let date: Option<laravel::time::civil::Date> =
            text(6).map(|value| value.parse()).transpose().map_err(|_| {
                io::Error::other(format!(
                    "Invalid date_hired on employee row {}. Use YYYY-MM-DD or leave blank.",
                    i + 2
                ))
            })?;
        rows.push(row!(Employee {
            employee_id: id,
            employee_name: name,
            process: text(2),
            department: text(3),
            position: text(4),
            gender: text(5),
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

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn excel_paste_preserves_unicode_leading_zeroes_and_empty_cells() {
        for (prefix, offset) in [("", 0), ("no\t", 1)] {
            let input = format!(
                "\u{feff}{prefix}{}\r\n{}00123456\tPeña, Test\t\tQA\t\t\t\r\n",
                HEADERS.join("\t"),
                if offset == 1 { "1\t" } else { "" }
            );
            let rows = text_records(input.as_bytes()).unwrap();
            assert_eq!(column_offset(&rows[0]).unwrap(), offset);
            assert_eq!(&rows[1][offset], "00123456");
            assert_eq!(&rows[1][offset + 1], "Peña, Test");
            assert_eq!(&rows[1][offset + 6], "");
        }
    }

    #[test]
    fn rejects_space_separated_headers() {
        let rows = text_records(HEADERS.join(" ").as_bytes()).unwrap();
        assert!(column_offset(&rows[0]).is_err());
    }
}
