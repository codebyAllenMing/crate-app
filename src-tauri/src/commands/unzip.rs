use std::fs::File;
use std::path::PathBuf;

use serde::Serialize;
use zip::ZipArchive;

#[derive(Serialize)]
pub struct UnzipResult {
    pub dest: String,
    pub file_count: usize,
}

#[tauri::command]
pub fn unzip_file(path: String, dest: Option<String>) -> Result<UnzipResult, String> {
    let zip_path = PathBuf::from(&path);

    let dest_path = match dest {
        Some(d) => PathBuf::from(d),
        None => {
            let parent = zip_path
                .parent()
                .ok_or_else(|| "無法取得父目錄".to_string())?;
            let stem = zip_path
                .file_stem()
                .ok_or_else(|| "無法取得檔名".to_string())?;
            parent.join(stem)
        }
    };

    let file = File::open(&zip_path).map_err(|e| format!("打不開檔案:{e}"))?;
    let mut archive = ZipArchive::new(file).map_err(|e| format!("讀 zip 失敗:{e}"))?;

    let file_count = archive.len();
    archive
        .extract(&dest_path)
        .map_err(|e| format!("解壓失敗:{e}"))?;

    Ok(UnzipResult {
        dest: dest_path.to_string_lossy().into_owned(),
        file_count,
    })
}
