use std::fs::File;
use std::io::{Read, Write};
use std::path::{Path, PathBuf};

use serde::Serialize;
use walkdir::WalkDir;
use zip::write::{SimpleFileOptions, ZipWriter};
use zip::CompressionMethod;

#[derive(Serialize)]
pub struct CompressResult {
    pub dest: String,
    pub file_count: usize,
    pub skipped_count: usize,
}

#[tauri::command]
pub fn compress_files(paths: Vec<String>, name: Option<String>) -> Result<CompressResult, String> {
    if paths.is_empty() {
        return Err("沒有檔案".into());
    }

    let inputs: Vec<PathBuf> = paths.iter().map(PathBuf::from).collect();

    // Output dir = parent of first item; name = user override, else file_stem (single) or "archive"
    let first = &inputs[0];
    let out_dir = first
        .parent()
        .ok_or_else(|| "無法取得輸出目錄".to_string())?
        .to_path_buf();
    let override_name = name
        .as_deref()
        .map(str::trim)
        .filter(|s| !s.is_empty())
        .map(|s| s.strip_suffix(".zip").unwrap_or(s).to_string());
    let base_name = match override_name {
        Some(n) => n,
        None if inputs.len() == 1 => first
            .file_stem()
            .ok_or_else(|| "無法取得檔名".to_string())?
            .to_string_lossy()
            .into_owned(),
        None => "archive".to_string(),
    };
    let dest_path = unique_path(&out_dir, &base_name, "zip");

    let file = File::create(&dest_path).map_err(|e| format!("建立輸出檔失敗:{e}"))?;
    let mut writer = ZipWriter::new(file);
    let options = SimpleFileOptions::default().compression_method(CompressionMethod::Deflated);

    let mut file_count = 0usize;
    let mut skipped_count = 0usize;

    for input in &inputs {
        let parent = input
            .parent()
            .ok_or_else(|| format!("無法取得 {} 的父目錄", input.display()))?;
        for entry in WalkDir::new(input)
            .into_iter()
            .filter_entry(|e| !is_excluded(e.path()))
        {
            let entry = entry.map_err(|e| format!("讀取項目失敗:{e}"))?;
            let path = entry.path();

            if is_excluded(path) {
                skipped_count += 1;
                continue;
            }

            let rel = path
                .strip_prefix(parent)
                .map_err(|e| format!("相對路徑計算失敗:{e}"))?;
            let name = rel.to_string_lossy();

            if entry.file_type().is_dir() {
                if !name.is_empty() {
                    writer
                        .add_directory(name.as_ref(), options)
                        .map_err(|e| format!("加目錄失敗:{e}"))?;
                }
            } else if entry.file_type().is_file() {
                writer
                    .start_file(name.as_ref(), options)
                    .map_err(|e| format!("開始寫檔失敗:{e}"))?;
                let mut f = File::open(path).map_err(|e| format!("讀取 {} 失敗:{e}", path.display()))?;
                let mut buf = Vec::new();
                f.read_to_end(&mut buf)
                    .map_err(|e| format!("讀取 {} 失敗:{e}", path.display()))?;
                writer.write_all(&buf).map_err(|e| format!("寫入失敗:{e}"))?;
                file_count += 1;
            }
        }
    }

    writer.finish().map_err(|e| format!("關閉 zip 失敗:{e}"))?;

    Ok(CompressResult {
        dest: dest_path.to_string_lossy().into_owned(),
        file_count,
        skipped_count,
    })
}

fn is_excluded(path: &Path) -> bool {
    path.components().any(|c| {
        let s = c.as_os_str();
        s == ".DS_Store" || s == "__MACOSX"
    })
}

fn unique_path(dir: &Path, base: &str, ext: &str) -> PathBuf {
    let first = dir.join(format!("{base}.{ext}"));
    if !first.exists() {
        return first;
    }
    for n in 1.. {
        let candidate = dir.join(format!("{base} ({n}).{ext}"));
        if !candidate.exists() {
            return candidate;
        }
    }
    unreachable!()
}
